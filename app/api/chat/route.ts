import { NextResponse } from "next/server";
import OpenAI from "openai";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    logger.warn("Chat API: unauthenticated request");
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { message, chatId } = await req.json();
  logger.info(`Chat API: user=${session.user.email} chatId=${chatId || "new"} message="${message}"`);

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });
  if (!user) {
    logger.error(`Chat API: user not found for email=${session.user.email}`);
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  // Create a new chat if none provided
  const chat = chatId
    ? await prisma.conversation.findUnique({ where: { id: chatId } })
    : await prisma.conversation.create({ data: { userId: user.id } });

  if (!chat) {
    logger.error(`Chat API: chat not found for chatId=${chatId}`);
    return NextResponse.json({ error: "Chat not found" }, { status: 404 });
  }

  // Save user message
  await prisma.message.create({
    data: { convoId: chat.id, role: "user", content: message },
  });

  // Fetch banking FAQs as context for the AI
  const faqs = await prisma.faq.findMany();
  const knowledgeBase = faqs
    .map((f: { question: string; answer: string }) => `Q: ${f.question}\nA: ${f.answer}`)
    .join("\n\n");

  // Call OpenAI with banking context
  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are a banking assistant chatbot. Answer customer questions about banking FAQs and digital services. Use the following knowledge base as reference. If a question is not in the knowledge base, provide a helpful general banking response.\n\nKnowledge Base:\n${knowledgeBase}`,
        },
        { role: "user", content: message },
      ],
    });

    const reply = completion.choices[0].message.content ?? "";
    logger.info(`Chat API: OpenAI reply received for chatId=${chat.id} length=${reply.length}`);

    // Save assistant reply
    await prisma.message.create({
      data: { convoId: chat.id, role: "assistant", content: reply },
    });

    // Log the interaction to database
    await prisma.systemLog.create({
      data: { userId: user.id, activity: `Chat query: ${message}`, status: "success" },
    });

    return NextResponse.json({ reply, chatId: chat.id });
  } catch (error) {
    logger.error(`Chat API: OpenAI request failed for chatId=${chat.id}`, error);
    return NextResponse.json(
      { error: "Failed to get response from AI" },
      { status: 500 }
    );
  }
}
