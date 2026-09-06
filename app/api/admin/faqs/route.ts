import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";

// GET - list all FAQs
export async function GET() {
  const faqs = await prisma.faq.findMany({
    orderBy: { createdAt: "desc" },
  });
  logger.info(`Admin FAQs API: fetched ${faqs.length} FAQs`);
  return NextResponse.json(faqs);
}

// POST - create a new FAQ
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    logger.warn("Admin FAQs API: unauthorized POST attempt");
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { question, answer, category } = await req.json();

  if (!question || !answer) {
    logger.warn("Admin FAQs API: POST missing question or answer");
    return NextResponse.json(
      { error: "Question and answer are required" },
      { status: 400 }
    );
  }

  const faq = await prisma.faq.create({
    data: { question, answer, category },
  });

  logger.info(`Admin FAQs API: created FAQ id=${faq.id} category=${category || "none"}`);
  return NextResponse.json(faq);
}

// PUT - update an FAQ
export async function PUT(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    logger.warn("Admin FAQs API: unauthorized PUT attempt");
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { id, question, answer, category } = await req.json();

  const faq = await prisma.faq.update({
    where: { id },
    data: { question, answer, category },
  });

  logger.info(`Admin FAQs API: updated FAQ id=${id}`);
  return NextResponse.json(faq);
}

// DELETE - remove an FAQ
export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    logger.warn("Admin FAQs API: unauthorized DELETE attempt");
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { id } = await req.json();

  await prisma.faq.delete({ where: { id } });
  logger.info(`Admin FAQs API: deleted FAQ id=${id}`);

  return NextResponse.json({ success: true });
}
