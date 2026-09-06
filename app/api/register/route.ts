import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";

export async function POST(req: Request) {
  const { email, password, name } = await req.json();

  if (!email || !password) {
    logger.warn("Register API: missing email or password");
    return NextResponse.json(
      { error: "Email and password are required" },
      { status: 400 }
    );
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    logger.warn(`Register API: duplicate registration attempt for email=${email}`);
    return NextResponse.json({ error: "User already exists" }, { status: 400 });
  }

  const hashed = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { email, password: hashed, name },
  });

  logger.info(`Register API: new user created id=${user.id} email=${email}`);

  return NextResponse.json({ id: user.id, email: user.email });
}
