import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET - dashboard stats
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const role = (session.user as { role?: string })?.role;
  if (role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const now = new Date();
  const startOfToday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));

  // Build last 7 days date range
  const sevenDaysAgo = new Date(startOfToday);
  sevenDaysAgo.setUTCDate(sevenDaysAgo.getUTCDate() - 6);

  const [totalUsers, totalFaqs, totalConversations, activeUsersToday, recentMessages] = await Promise.all([
    prisma.user.count(),
    prisma.faq.count(),
    prisma.conversation.count(),
    // Users who sent a message today
    prisma.message.findMany({
      where: {
        createdAt: { gte: startOfToday },
        role: "user",
      },
      select: { convoId: true },
      distinct: ["convoId"],
    }).then((msgs) => {
      const convoIds = msgs.map((m) => m.convoId);
      if (convoIds.length === 0) return 0;
      return prisma.conversation.findMany({
        where: { id: { in: convoIds } },
        select: { userId: true },
        distinct: ["userId"],
      }).then((convs) => convs.length);
    }),
    // All messages in the last 7 days (for chart data)
    prisma.message.findMany({
      where: {
        createdAt: { gte: sevenDaysAgo },
      },
      select: { role: true, createdAt: true },
    }),
  ]);

  // Build chart data for last 7 days
  const days: { date: string; label: string; messages: number; users: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const day = new Date(sevenDaysAgo);
    day.setUTCDate(day.getUTCDate() + (6 - i));
    const dayStart = new Date(day);
    const dayEnd = new Date(day);
    dayEnd.setUTCDate(dayEnd.getUTCDate() + 1);

    const dayMessages = recentMessages.filter(
      (m) => m.createdAt >= dayStart && m.createdAt < dayEnd
    );
    const dayLabel = day.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" });

    days.push({
      date: dayStart.toISOString().split("T")[0],
      label: dayLabel,
      messages: dayMessages.length,
      users: dayMessages.filter((m) => m.role === "user").length,
    });
  }

  return NextResponse.json({
    totalUsers,
    totalFaqs,
    totalConversations,
    activeToday: activeUsersToday,
    chartData: days,
  });
}
