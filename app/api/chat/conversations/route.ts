import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import logger from "@/lib/logger";

// GET /api/chat/conversations — list the current user's conversations
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const conversations = await prisma.conversation.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      messages: {
        orderBy: { createdAt: "asc" },
        take: 1, // just the first message for a preview
      },
    },
  });

  logger.info({ userId: user.id, count: conversations.length }, "Conversations: list fetched");

  return NextResponse.json(
    conversations.map((c: typeof conversations[number]) => ({
      id: c.id,
      title: c.title,
      createdAt: c.createdAt.toISOString(),
      preview: c.messages[0]?.content?.slice(0, 60) ?? "",
    }))
  );
}
