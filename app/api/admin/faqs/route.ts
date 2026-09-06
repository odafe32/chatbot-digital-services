import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import logger from "@/lib/logger";

// GET - list all FAQs
export async function GET() {
  const faqs = await prisma.faq.findMany({
    orderBy: { createdAt: "desc" },
  });
  logger.info({ count: faqs.length }, "Admin FAQs: fetched");
  return NextResponse.json(faqs);
}

// POST - create a new FAQ
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    logger.warn("Admin FAQs: unauthorized POST");
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { question, answer, category } = await req.json();

  if (!question || !answer) {
    logger.warn("Admin FAQs: POST missing question or answer");
    return NextResponse.json(
      { error: "Question and answer are required" },
      { status: 400 }
    );
  }

  const faq = await prisma.faq.create({
    data: { question, answer, category },
  });

  logger.info({ faqId: faq.id, category: category || "none" }, "Admin FAQs: created");
  return NextResponse.json(faq);
}

// PUT - update an FAQ
export async function PUT(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    logger.warn("Admin FAQs: unauthorized PUT");
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { id, question, answer, category } = await req.json();

  const faq = await prisma.faq.update({
    where: { id },
    data: { question, answer, category },
  });

  logger.info({ faqId: id }, "Admin FAQs: updated");
  return NextResponse.json(faq);
}

// DELETE - remove an FAQ
export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    logger.warn("Admin FAQs: unauthorized DELETE");
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { id } = await req.json();

  await prisma.faq.delete({ where: { id } });
  logger.info({ faqId: id }, "Admin FAQs: deleted");

  return NextResponse.json({ success: true });
}
