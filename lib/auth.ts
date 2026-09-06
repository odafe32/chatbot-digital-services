import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import logger from "@/lib/logger";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          logger.warn("Auth: missing credentials");
          return null;
        }

        // ==================== Check Admin table first ====================
        const admin = await prisma.admin.findUnique({
          where: { email: credentials.email },
        });

        if (admin) {
          const validAdmin = await bcrypt.compare(
            credentials.password,
            admin.passwordHash
          );
          if (validAdmin) {
            logger.info({ email: credentials.email }, "Auth: admin login success");
            return {
              id: admin.id,
              email: admin.email,
              name: admin.email,
              role: "admin",
            };
          }
          logger.warn({ email: credentials.email }, "Auth: admin invalid password");
          return null;
        }

        // ==================== Check User table ====================
        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        });

        if (!user) {
          logger.warn({ email: credentials.email }, "Auth: user not found");
          return null;
        }

        const validUser = await bcrypt.compare(credentials.password, user.password);
        if (!validUser) {
          logger.warn({ email: credentials.email }, "Auth: user invalid password");
          return null;
        }

        logger.info({ email: credentials.email }, "Auth: user login success");
        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: "user",
        };
      },
    }),
  ],
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  callbacks: {
    // Include role in the JWT token
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as { role?: string }).role || "user";
        token.id = user.id;
      }
      return token;
    },
    // Expose role in the session
    async session({ session, token }) {
      if (session.user) {
        (session.user as { role?: string }).role = token.role as string;
        (session.user as { id?: string }).id = token.id as string;
      }
      return session;
    },
  },
};
