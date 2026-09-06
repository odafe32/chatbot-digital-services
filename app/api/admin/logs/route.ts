import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET - list all system logs and conversations
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const [logs, conversations] = await Promise.all([
    prisma.systemLog.findMany({
      include: { user: true },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.conversation.findMany({
      include: {
        user: true,
        messages: true,
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
  ]);

  return NextResponse.json({ logs, conversations });
}
