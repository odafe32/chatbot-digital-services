"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

type Log = {
  id: string;
  activity: string;
  status: string;
  createdAt: string;
  user: { email: string; name: string | null } | null;
};

type Conversation = {
  id: string;
  title: string;
  createdAt: string;
  user: { email: string; name: string | null };
  messages: {
    id: string;
    role: string;
    content: string;
    createdAt: string;
  }[];
};

export default function AdminLogsPage() {
  const { status } = useSession();
  const router = useRouter();
  const [logs, setLogs] = useState<Log[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [tab, setTab] = useState<"logs" | "conversations">("logs");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }
    if (status === "authenticated") {
      fetch("/api/admin/logs")
        .then((res) => res.json())
        .then((data) => {
          setLogs(data.logs);
          setConversations(data.conversations);
        });
    }
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-zinc-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black p-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex items-center gap-2">
          <Link href="/admin" className="text-zinc-500 hover:text-zinc-900">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <h1 className="text-2xl font-bold">Logs &amp; Conversations</h1>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-zinc-200 dark:border-zinc-800">
          <button
            onClick={() => setTab("logs")}
            className={`px-4 py-2 text-sm font-medium border-b-2 ${
              tab === "logs"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-zinc-500"
            }`}
          >
            System Logs
          </button>
          <button
            onClick={() => setTab("conversations")}
            className={`px-4 py-2 text-sm font-medium border-b-2 ${
              tab === "conversations"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-zinc-500"
            }`}
          >
            Conversations
          </button>
        </div>

        {/* System Logs */}
        {tab === "logs" && (
          <div className="space-y-2">
            {logs.length === 0 && (
              <p className="text-center text-zinc-500 py-8">No logs yet.</p>
            )}
            {logs.map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-3"
              >
                <div>
                  <p className="text-sm">{log.activity}</p>
                  <p className="text-xs text-zinc-500">
                    {log.user?.email || "Unknown"} •{" "}
                    {new Date(log.createdAt).toLocaleString()}
                  </p>
                </div>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full ${
                    log.status === "success"
                      ? "bg-green-100 dark:bg-green-950 text-green-700 dark:text-green-300"
                      : log.status === "error"
                        ? "bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300"
                        : "bg-yellow-100 dark:bg-yellow-950 text-yellow-700 dark:text-yellow-300"
                  }`}
                >
                  {log.status}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Conversations */}
        {tab === "conversations" && (
          <div className="space-y-3">
            {conversations.length === 0 && (
              <p className="text-center text-zinc-500 py-8">
                No conversations yet.
              </p>
            )}
            {conversations.map((convo) => (
              <div
                key={convo.id}
                className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-4"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">
                    {convo.user?.name || convo.user?.email}
                  </span>
                  <span className="text-xs text-zinc-500">
                    {new Date(convo.createdAt).toLocaleString()}
                  </span>
                </div>
                <div className="space-y-1">
                  {convo.messages.map((msg) => (
                    <div key={msg.id} className="text-sm">
                      <span className="font-medium text-zinc-400">
                        {msg.role === "user" ? "User: " : "Bot: "}
                      </span>
                      <span>{msg.content}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
