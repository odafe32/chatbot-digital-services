"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BookOpen, ScrollText, LayoutDashboard } from "lucide-react";

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-zinc-500">Loading...</p>
      </div>
    );
  }

  if (status === "unauthenticated") {
    router.push("/login");
    return null;
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black p-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex items-center gap-2">
          <LayoutDashboard className="h-6 w-6 text-blue-600" />
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Link
            href="/admin/faqs"
            className="flex flex-col gap-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 hover:border-blue-500 transition-colors"
          >
            <BookOpen className="h-8 w-8 text-blue-600" />
            <h2 className="font-semibold text-lg">Knowledge Base</h2>
            <p className="text-sm text-zinc-500">
              Manage banking FAQs — add, edit, and delete questions and answers.
            </p>
          </Link>

          <Link
            href="/admin/logs"
            className="flex flex-col gap-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 hover:border-blue-500 transition-colors"
          >
            <ScrollText className="h-8 w-8 text-blue-600" />
            <h2 className="font-semibold text-lg">Logs &amp; Conversations</h2>
            <p className="text-sm text-zinc-500">
              View system logs and monitor user conversation history.
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
}
