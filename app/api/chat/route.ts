import { NextResponse } from "next/server";
import OpenAI from "openai";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import logger from "@/lib/logger";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// AI usage expiry — after this date, the chatbot falls back to
// keyword-based FAQ matching instead of calling OpenAI.
const AI_EXPIRY_DATE = new Date("2026-10-30");

// ============================================================
// Daily token limit — each user can use up to this many AI
// tokens per day. After the limit is reached, the chatbot
// falls back to FAQ matching only (no OpenAI calls).
// ============================================================
const DAILY_TOKEN_LIMIT = 200000;

function startOfTodayUTC(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

async function getTodayTokenUsage(userId: string): Promise<number> {
  const today = startOfTodayUTC();
  const record = await prisma.tokenUsage.findUnique({
    where: { userId_date: { userId, date: today } },
  });
  return record?.tokens ?? 0;
}

async function recordTokenUsage(userId: string, tokens: number): Promise<void> {
  const today = startOfTodayUTC();
  await prisma.tokenUsage.upsert({
    where: { userId_date: { userId, date: today } },
    create: { userId, tokens, date: today },
    update: { tokens: { increment: tokens } },
  });
}

function isAIActive(): boolean {
  return new Date() < AI_EXPIRY_DATE;
}

// ------------------------------------------------------------
// FAQ matching — find the best backend match for a user query.
// Only used for high-confidence direct hits (saves API calls)
// and as a fallback when AI is unavailable.
// ------------------------------------------------------------

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const STOP_WORDS = new Set([
  "the", "a", "an", "is", "are", "was", "were", "do", "does", "did",
  "i", "you", "me", "my", "we", "our", "to", "of", "in", "on", "for",
  "and", "or", "with", "how", "what", "when", "where", "why", "who",
  "can", "could", "would", "should", "will", "if", "that", "this",
  "it", "its", "at", "by", "from", "as", "be", "been", "have", "has",
  "had", "not", "no", "so", "than", "then", "there", "their", "they",
  "tell", "about", "like", "want", "need", "know", "get", "use",
  "please", "just", "also", "some", "any", "all", "more", "much",
  "very", "too", "out", "up", "down", "over", "into", "your",
  "bank", "banking",
]);

function findBestFaqMatch(
  message: string,
  faqs: { id: string; question: string; answer: string }[]
): { faq: { id: string; question: string; answer: string }; score: number } | null {
  const msgNorm = normalize(message);
  const msgWords = msgNorm.split(" ").filter((w) => w.length > 1 && !STOP_WORDS.has(w));

  let best: { faq: { id: string; question: string; answer: string }; score: number } | null = null;

  for (const faq of faqs) {
    const faqNorm = normalize(faq.question);
    const faqWords = faqNorm.split(" ").filter((w) => w.length > 1 && !STOP_WORDS.has(w));
    const faqWordSet = new Set(faqWords);

    if (msgNorm === faqNorm) {
      return { faq, score: 1.0 };
    }

    if (msgNorm.includes(faqNorm) || faqNorm.includes(msgNorm)) {
      const score = Math.min(msgNorm.length, faqNorm.length) / Math.max(msgNorm.length, faqNorm.length);
      if (!best || score > best.score) best = { faq, score: Math.max(score, 0.9) };
      continue;
    }

    let overlap = 0;
    for (const w of msgWords) {
      if (faqWordSet.has(w)) overlap++;
    }
    const union = new Set([...msgWords, ...faqWords]).size;
    const score = union > 0 ? overlap / union : 0;

    if (overlap >= 2 && (!best || score > best.score)) {
      best = { faq, score };
    }
  }

  return best;
}

// Confidence threshold above which we trust the backend FAQ answer
// and skip the OpenAI call entirely.
const FAQ_MATCH_THRESHOLD = 0.75;

// ------------------------------------------------------------
// Auto-title — generate a short conversation title from the
// user's first message.
// ------------------------------------------------------------
function generateChatTitle(message: string): string {
  let title = message.trim();

  const fillers = [
    "how do i", "how can i", "how to", "how do you",
    "what is", "what are", "what's", "whats",
    "can i", "can you", "could you",
    "i want to", "i need to", "i would like to",
    "tell me about", "tell me",
    "please", "hi ", "hello ", "hey ",
  ];
  const lower = title.toLowerCase();
  for (const filler of fillers) {
    if (lower.startsWith(filler)) {
      title = title.slice(filler.length).trim();
      break;
    }
  }

  title = title.replace(/[?.!,;:]+$/g, "").trim();

  if (title.length > 0) {
    title = title.charAt(0).toUpperCase() + title.slice(1);
  }

  if (!title) title = message.trim();

  if (title.length > 50) {
    title = title.slice(0, 47).trim() + "...";
  }

  return title;
}

// ------------------------------------------------------------
// Find the most relevant FAQs for a given message.
// Returns top N FAQs sorted by relevance score.
// Used to send only relevant FAQs to the AI (saves tokens).
// ------------------------------------------------------------
function findRelevantFaqs(
  message: string,
  faqs: { id: string; question: string; answer: string }[],
  limit: number = 20
): { id: string; question: string; answer: string }[] {
  const scored = faqs.map((faq) => {
    const match = findBestFaqMatch(message, [faq]);
    return { faq, score: match?.score ?? 0 };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.faq);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    logger.warn("Chat: unauthenticated request");
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { message: rawMessage, chatId } = await req.json();
  logger.info({ user: session.user.email, chatId: chatId || "new", message: rawMessage }, "Chat: new query");

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });
  if (!user) {
    logger.error({ email: session.user.email }, "Chat: user not found");
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  // Create a new chat if none provided
  const chat = chatId
    ? await prisma.conversation.findUnique({ where: { id: chatId } })
    : await prisma.conversation.create({ data: { userId: user.id } });

  if (!chat) {
    logger.error({ chatId }, "Chat: conversation not found");
    return NextResponse.json({ error: "Chat not found" }, { status: 404 });
  }

  // Auto-name the conversation based on the first user message
  if (chat.title === "New Chat") {
    const autoTitle = generateChatTitle(rawMessage);
    await prisma.conversation.update({
      where: { id: chat.id },
      data: { title: autoTitle },
    }).catch(() => {});
    logger.info({ chatId: chat.id, title: autoTitle }, "Chat: auto-titled conversation");
  }

  // Save user message
  await prisma.message.create({
    data: { convoId: chat.id, role: "user", content: rawMessage },
  });

  // Fetch banking FAQs
  const faqs = await prisma.faq.findMany();

  // Fetch recent conversation history for context (last 10 messages)
  const recentMessages = await prisma.message.findMany({
    where: { convoId: chat.id },
    orderBy: { createdAt: "desc" },
    take: 10,
  });
  // Reverse to chronological order, exclude the message we just saved
  const historyMessages = recentMessages
    .reverse()
    .slice(0, -1) // exclude the just-saved user message
    .map((m) => ({ role: m.role, content: m.content }));

  // ============================================================
  // Backend FAQ match — if the user's question closely matches a
  // stored FAQ, return that answer directly (saves an API call).
  // ============================================================
  const faqMatch = findBestFaqMatch(rawMessage, faqs);
  if (faqMatch && faqMatch.score >= FAQ_MATCH_THRESHOLD) {
    logger.info(
      { chatId: chat.id, matchedQuestion: faqMatch.faq.question, score: faqMatch.score },
      "Chat: direct FAQ match — skipping AI"
    );

    await prisma.message.create({
      data: { convoId: chat.id, role: "assistant", content: faqMatch.faq.answer },
    });

    await prisma.systemLog.create({
      data: { userId: user.id, activity: `Chat query (FAQ match): ${rawMessage}`, status: "success" },
    });

    return NextResponse.json({ reply: faqMatch.faq.answer, chatId: chat.id });
  }

  // ============================================================
  // AI-powered response
  // ============================================================
  if (isAIActive() && process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== "your_openai_api_key_here") {
    const tokensUsedToday = await getTodayTokenUsage(user.id);

    if (tokensUsedToday >= DAILY_TOKEN_LIMIT) {
      logger.info({ chatId: chat.id, userId: user.id, tokensUsedToday }, "Chat: daily token limit reached");

      const limitReply = "You've reached your daily limit for AI-powered responses. You can still ask questions — I'll do my best to match them with our FAQ knowledge base. The limit resets daily.";

      await prisma.message.create({
        data: { convoId: chat.id, role: "assistant", content: limitReply },
      });

      await prisma.systemLog.create({
        data: { userId: user.id, activity: `Chat query (token limit): ${rawMessage}`, status: "limited" },
      });

      // Fall through to FAQ fallback below
    } else {
      // Find relevant FAQs based on the current message + recent conversation
      const contextText = rawMessage + " " + historyMessages.map((m) => m.content).join(" ");
      const relevantFaqs = findRelevantFaqs(contextText, faqs, 25);
      const knowledgeBase = relevantFaqs
        .map((f: { question: string; answer: string }) => `Q: ${f.question}\nA: ${f.answer}`)
        .join("\n\n");

      logger.info({ chatId: chat.id, totalFaqs: faqs.length, relevantFaqs: relevantFaqs.length }, "Chat: relevant FAQs selected for AI");

      try {
        const completion = await openai.chat.completions.create({
          model: "gpt-4o-mini",
          temperature: 0.4,
          max_tokens: 400,
          messages: [
            {
              role: "system",
              content: `You are a friendly banking assistant chatbot. You answer general questions about banking and digital banking services based on a knowledge base of banking FAQs.

Important: You are a Q&A chatbot ABOUT banking — you are NOT a bank. Do not refer to "our mobile app", "our website", "our branch", or "your account with us". Instead, refer to banks and banking services in general (e.g. "banks typically require...", "you can visit a bank branch...", "most banking apps allow...").

Guidelines:
- Answer banking questions using the knowledge base below as your primary source. Rephrase naturally — don't copy verbatim.
- Greet users, make small talk, and be conversational. As long as the topic stays within banking, you can chat naturally.
- You can see the conversation history. Use it to understand context. If the user says "yes", "okay", "go ahead", "tell me more", "go on", or similar follow-ups, continue from what you were just discussing — don't start over.
- If the user asks what they can help with or what questions they can ask, give them a few example banking questions.
- If the user asks something completely unrelated to banking (politics, sports, coding, health, etc.), politely let them know you can only help with banking topics.
- If the knowledge base doesn't have information on a specific banking topic, say so honestly. Don't make up information.
- Keep answers concise — 2 to 4 sentences max for most questions. Be conversational and helpful, but don't over-explain. Don't use lists unless the user specifically asks for a list.
- The user may have typos. Understand what they meant, not just what they typed.
- The knowledge base below is a subset of relevant FAQs. If the user's question doesn't seem covered, you can still answer based on the conversation context.

Knowledge Base:
${knowledgeBase}`,
            },
            ...historyMessages.map((m) => ({
              role: m.role as "user" | "assistant",
              content: m.content,
            })),
            { role: "user", content: rawMessage },
          ],
        });

        const reply = completion.choices[0].message.content ?? "";
        const tokensUsed = completion.usage?.total_tokens ?? 0;
        logger.info({ chatId: chat.id, replyLength: reply.length, tokensUsed }, "Chat: OpenAI reply received");

        if (tokensUsed > 0) {
          await recordTokenUsage(user.id, tokensUsed).catch((err) => {
            logger.error({ err }, "Chat: failed to record token usage");
          });
        }

        await prisma.message.create({
          data: { convoId: chat.id, role: "assistant", content: reply },
        });

        await prisma.systemLog.create({
          data: { userId: user.id, activity: `Chat query: ${rawMessage}`, status: "success" },
        });

        return NextResponse.json({ reply, chatId: chat.id });
      } catch (error) {
        logger.error({ chatId: chat.id, err: error }, "Chat: OpenAI request failed, falling back to FAQ match");
        // Fall through to FAQ fallback below
      }
    }
  }

  // ============================================================
  // Fallback: FAQ matching (no AI needed)
  // Used when AI is unavailable, token limit reached, or API failed.
  // ============================================================
  const fallbackMatch = findBestFaqMatch(rawMessage, faqs);
  const LOW_THRESHOLD = 0.25;

  let reply: string;
  if (fallbackMatch && fallbackMatch.score >= LOW_THRESHOLD) {
    reply = fallbackMatch.faq.answer;
    logger.info(
      { chatId: chat.id, matchedQuestion: fallbackMatch.faq.question, score: fallbackMatch.score },
      "Chat: fallback FAQ match"
    );
  } else {
    reply = "I'm not sure about that one. Could you rephrase your question? I can help with banking topics like accounts, cards, loans, transfers, payments, BVN, security, and more.";
    logger.info({ chatId: chat.id }, "Chat: no match found");
  }

  await prisma.message.create({
    data: { convoId: chat.id, role: "assistant", content: reply },
  });

  await prisma.systemLog.create({
    data: { userId: user.id, activity: `Chat query: ${rawMessage}`, status: "success" },
  });

  return NextResponse.json({ reply, chatId: chat.id });
}
