"use client";

import { useState, useEffect } from "react";
import { ScrollText, MessageSquare, Inbox, Loader2 } from "lucide-react";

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
  const [logs, setLogs] = useState<Log[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [tab, setTab] = useState<"logs" | "conversations">("logs");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/logs")
      .then((res) => res.json())
      .then((data) => {
        setLogs(data.logs);
        setConversations(data.conversations);
        setLoading(false);
      });
  }, []);

  return (
    <div className="max-w-5xl space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Logs &amp; Conversations</h1>
        <p className="mt-1 text-zinc-500">
          View system activity and monitor user conversations
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 p-1">
        <button
          onClick={() => setTab("logs")}
          className={`flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-all ${
            tab === "logs"
              ? "bg-white dark:bg-zinc-950 text-blue-600 shadow-sm"
              : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
          }`}
        >
          <ScrollText className="h-4 w-4" />
          System Logs
          {logs.length > 0 && (
            <span className="ml-1 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-xs px-1.5 py-0.5">
              {logs.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setTab("conversations")}
          className={`flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-all ${
            tab === "conversations"
              ? "bg-white dark:bg-zinc-950 text-blue-600 shadow-sm"
              : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
          }`}
        >
          <MessageSquare className="h-4 w-4" />
          Conversations
          {conversations.length > 0 && (
            <span className="ml-1 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-xs px-1.5 py-0.5">
              {conversations.length}
            </span>
          )}
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        </div>
      )}

      {/* System Logs */}
      {!loading && tab === "logs" && (
        <div className="space-y-2">
          {logs.length === 0 && (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 py-16">
              <Inbox className="h-12 w-12 text-zinc-300 dark:text-zinc-700" />
              <p className="mt-4 text-sm text-zinc-500">No logs yet.</p>
            </div>
          )}
          {logs.map((log) => (
            <div
              key={log.id}
              className="flex items-center justify-between rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-4 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors"
            >
              <div className="flex-1">
                <p className="text-sm">{log.activity}</p>
                <p className="text-xs text-zinc-500 mt-0.5">
                  {log.user?.email || "Unknown"} •{" "}
                  {new Date(log.createdAt).toLocaleString()}
                </p>
              </div>
              <span
                className={`text-xs px-2.5 py-1 rounded-full font-medium ${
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
      {!loading && tab === "conversations" && (
        <div className="space-y-3">
          {conversations.length === 0 && (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 py-16">
              <MessageSquare className="h-12 w-12 text-zinc-300 dark:text-zinc-700" />
              <p className="mt-4 text-sm text-zinc-500">No conversations yet.</p>
            </div>
          )}
          {conversations.map((convo) => (
            <div
              key={convo.id}
              className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-4"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-white text-xs font-bold">
                    {(convo.user?.name || convo.user?.email || "U").charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <span className="text-sm font-medium">
                      {convo.user?.name || convo.user?.email}
                    </span>
                    <p className="text-xs text-zinc-500">
                      {new Date(convo.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
                <span className="text-xs text-zinc-400">
                  {convo.messages.length} messages
                </span>
              </div>
              <div className="space-y-2 border-t border-zinc-100 dark:border-zinc-800 pt-3">
                {convo.messages.map((msg) => (
                  <div key={msg.id} className="text-sm flex gap-2">
                    <span
                      className={`font-medium shrink-0 ${
                        msg.role === "user"
                          ? "text-blue-600"
                          : "text-green-600"
                      }`}
                    >
                      {msg.role === "user" ? "User:" : "Bot:"}
                    </span>
                    <span className="text-zinc-600 dark:text-zinc-400">
                      {msg.content}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
