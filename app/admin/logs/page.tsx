"use client";

import { useState, useEffect, useMemo } from "react";
import { ScrollText, MessageSquare, Inbox, Loader2, ChevronLeft, ChevronRight } from "lucide-react";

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

const ITEMS_PER_PAGE = 10;

function getPageNumbers(current: number, total: number): (number | "...")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages: (number | "...")[] = [1];
  if (current > 3) pages.push("...");
  for (let i = Math.max(2, current - 1); i <= Math.min(total - 1, current + 1); i++) {
    pages.push(i);
  }
  if (current < total - 2) pages.push("...");
  pages.push(total);
  return pages;
}

function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}: {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;
  const pages = getPageNumbers(currentPage, totalPages);

  return (
    <div className="flex items-center justify-between mt-6">
      <p className="text-sm text-zinc-500">
        Page {currentPage} of {totalPages}
      </p>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        {pages.map((page, i) =>
          page === "..." ? (
            <span key={`ellipsis-${i}`} className="px-2 text-sm text-zinc-400">
              ...
            </span>
          ) : (
            <button
              key={page}
              onClick={() => onPageChange(page)}
              className={`flex h-8 min-w-8 items-center justify-center rounded-md px-2 text-sm font-medium transition-colors ${
                page === currentPage
                  ? "bg-blue-600 text-white"
                  : "border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              }`}
            >
              {page}
            </button>
          )
        )}
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export default function AdminLogsPage() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [tab, setTab] = useState<"logs" | "conversations">("logs");
  const [loading, setLoading] = useState(true);
  const [logPage, setLogPage] = useState(1);
  const [convoPage, setConvoPage] = useState(1);

  useEffect(() => {
    fetch("/api/admin/logs")
      .then((res) => res.json())
      .then((data) => {
        setLogs(data.logs);
        setConversations(data.conversations);
        setLoading(false);
      });
  }, []);

  // Reset page when switching tabs
  const handleTabChange = (newTab: "logs" | "conversations") => {
    setTab(newTab);
  };

  // Pagination for logs
  const logTotalPages = Math.max(1, Math.ceil(logs.length / ITEMS_PER_PAGE));
  const logCurrentPage = Math.min(logPage, logTotalPages);
  const logStart = (logCurrentPage - 1) * ITEMS_PER_PAGE;
  const logEnd = logStart + ITEMS_PER_PAGE;
  const paginatedLogs = useMemo(
    () => logs.slice(logStart, logEnd),
    [logs, logStart, logEnd]
  );

  // Pagination for conversations
  const convoTotalPages = Math.max(1, Math.ceil(conversations.length / ITEMS_PER_PAGE));
  const convoCurrentPage = Math.min(convoPage, convoTotalPages);
  const convoStart = (convoCurrentPage - 1) * ITEMS_PER_PAGE;
  const convoEnd = convoStart + ITEMS_PER_PAGE;
  const paginatedConversations = useMemo(
    () => conversations.slice(convoStart, convoEnd),
    [conversations, convoStart, convoEnd]
  );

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
          onClick={() => handleTabChange("logs")}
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
          onClick={() => handleTabChange("conversations")}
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
        <div>
          <div className="space-y-2">
            {logs.length === 0 && (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 py-16">
                <Inbox className="h-12 w-12 text-zinc-300 dark:text-zinc-700" />
                <p className="mt-4 text-sm text-zinc-500">No logs yet.</p>
              </div>
            )}
            {paginatedLogs.map((log, index) => (
              <div
                key={log.id}
                className="flex items-center justify-between rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-4 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors"
              >
                <div className="flex items-start gap-3 flex-1">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800 text-xs font-bold text-zinc-600 dark:text-zinc-400 shrink-0">
                    {logStart + index + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm">{log.activity}</p>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      {log.user?.email || "Unknown"} •{" "}
                      {new Date(log.createdAt).toLocaleString()}
                    </p>
                  </div>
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
          <Pagination
            currentPage={logCurrentPage}
            totalPages={logTotalPages}
            onPageChange={setLogPage}
          />
        </div>
      )}

      {/* Conversations */}
      {!loading && tab === "conversations" && (
        <div>
          <div className="space-y-3">
            {conversations.length === 0 && (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 py-16">
                <MessageSquare className="h-12 w-12 text-zinc-300 dark:text-zinc-700" />
                <p className="mt-4 text-sm text-zinc-500">No conversations yet.</p>
              </div>
            )}
            {paginatedConversations.map((convo, index) => (
              <div
                key={convo.id}
                className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-4"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800 text-xs font-bold text-zinc-600 dark:text-zinc-400 shrink-0">
                      {convoStart + index + 1}
                    </span>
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
          <Pagination
            currentPage={convoCurrentPage}
            totalPages={convoTotalPages}
            onPageChange={setConvoPage}
          />
        </div>
      )}
    </div>
  );
}
