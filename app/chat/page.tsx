"use client";

import { useState, useRef, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { toast } from "sonner";
import {
  Send,
  MessageCircle,
  Landmark,
  Home,
  LogOut,
  AlertTriangle,
  Plus,
  History,
  Trash2,
  Menu,
  X,
  Loader2,
} from "lucide-react";

type Message = {
  role: "user" | "assistant";
  content: string;
};

type ConversationSummary = {
  id: string;
  title: string;
  createdAt: string;
  preview: string;
};

export default function ChatPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [chatId, setChatId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Sidebar state
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [deletingConvoId, setDeletingConvoId] = useState<string | null>(null);
  const [loadingConvo, setLoadingConvo] = useState(false);
  const [convoToDelete, setConvoToDelete] = useState<ConversationSummary | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Fetch conversation list (callable from event handlers)
  const fetchConversations = async () => {
    setLoadingConversations(true);
    try {
      const res = await fetch("/api/chat/conversations");
      const data = await res.json();
      setConversations(data);
    } catch {
      // ignore
    } finally {
      setLoadingConversations(false);
    }
  };

  // Load conversations on mount / when authenticated
  useEffect(() => {
    if (status !== "authenticated") return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/chat/conversations");
        const data = await res.json();
        if (!cancelled) {
          setConversations(data);
          setLoadingConversations(false);
        }
      } catch {
        if (!cancelled) setLoadingConversations(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [status]);

  const handleSend = async (overrideMessage?: string) => {
    const text = (overrideMessage ?? input).trim();
    if (!text || loading) return;

    const userMessage: Message = { role: "user", content: text };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, chatId }),
      });

      if (!res.ok) throw new Error("Failed to get response");

      const data = await res.json();
      const isNewChat = !chatId;
      setChatId(data.chatId);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply },
      ]);
      // Refresh sidebar if a new conversation was created
      if (isNewChat) fetchConversations();
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, I couldn't process your request. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleNewChat = () => {
    setMessages([]);
    setChatId(null);
    setInput("");
    setSidebarOpen(false);
  };

  const handleLoadConversation = async (convoId: string) => {
    setSidebarOpen(false);
    setLoadingConvo(true);
    setMessages([]);
    try {
      const res = await fetch(`/api/chat/conversations/${convoId}`);
      if (!res.ok) return;
      const data = await res.json();
      setChatId(data.id);
      setMessages(
        data.messages.map((m: { role: string; content: string }) => ({
          role: m.role as "user" | "assistant",
          content: m.content,
        }))
      );
    } catch {
      // ignore
    } finally {
      setLoadingConvo(false);
    }
  };

  const handleDeleteConversation = async () => {
    if (!convoToDelete) return;
    const convoId = convoToDelete.id;
    setDeletingConvoId(convoId);
    try {
      await fetch(`/api/chat/conversations/${convoId}`, { method: "DELETE" });
      setConversations((prev) => prev.filter((c) => c.id !== convoId));
      if (chatId === convoId) {
        handleNewChat();
      }
      setConvoToDelete(null);
    } catch {
      // ignore
    } finally {
      setDeletingConvoId(null);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    toast.success("Logged out successfully. See you next time!");
    await signOut({ callbackUrl: "/" });
  };

  const userName = session?.user?.name || session?.user?.email || "User";

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-black">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
          <p className="text-sm text-zinc-500">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-zinc-50 dark:bg-black">
      {/* ============ Sidebar ============ */}
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed md:sticky top-0 inset-y-0 left-0 z-40 h-screen w-72 shrink-0 border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 flex flex-col transition-transform duration-200 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        {/* Sidebar header */}
        <div className="flex items-center justify-between p-4 border-b border-zinc-200 dark:border-zinc-800">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
              <Landmark className="h-4 w-4 text-white" />
            </div>
            <span className="font-semibold text-sm">Banking Chatbot</span>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="md:hidden p-1.5 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* New Chat button */}
        <div className="p-3">
          <button
            onClick={handleNewChat}
            className="w-full flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
          >
            <Plus className="h-4 w-4" />
            New Chat
          </button>
        </div>

        {/* History section */}
        <div className="flex items-center gap-2 px-4 pb-2">
          <History className="h-3.5 w-3.5 text-zinc-400" />
          <span className="text-xs font-semibold uppercase tracking-wide text-zinc-400">
            History
          </span>
        </div>

        {/* Conversation list */}
        <div className="flex-1 overflow-y-auto px-2 pb-2 space-y-1">
          {loadingConversations && (
            <div className="space-y-2 p-2">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-12 rounded-lg bg-zinc-100 dark:bg-zinc-900 animate-pulse"
                />
              ))}
            </div>
          )}

          {!loadingConversations && conversations.length === 0 && (
            <p className="px-3 py-4 text-xs text-zinc-400 text-center">
              No conversations yet. Start a new chat!
            </p>
          )}

          {!loadingConversations &&
            conversations.map((convo) => (
              <div
                key={convo.id}
                className={`group flex items-center gap-2 rounded-lg px-3 py-2 cursor-pointer transition-colors ${
                  chatId === convo.id
                    ? "bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800"
                    : "hover:bg-zinc-100 dark:hover:bg-zinc-900 border border-transparent"
                }`}
                onClick={() => handleLoadConversation(convo.id)}
              >
                <MessageCircle
                  className={`h-3.5 w-3.5 shrink-0 ${
                    chatId === convo.id
                      ? "text-blue-600"
                      : "text-zinc-400"
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate">
                    {convo.title || "New Chat"}
                  </p>
                  <p className="text-[10px] text-zinc-400 truncate">
                    {convo.preview || "No messages yet"}
                  </p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setConvoToDelete(convo);
                  }}
                  disabled={deletingConvoId === convo.id}
                  className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-50 dark:hover:bg-red-950 transition-all"
                  title="Delete conversation"
                >
                  {deletingConvoId === convo.id ? (
                    <Loader2 className="h-3 w-3 text-red-500 animate-spin" />
                  ) : (
                    <Trash2 className="h-3 w-3 text-red-500" />
                  )}
                </button>
              </div>
            ))}
        </div>

        {/* Sidebar footer — user + logout */}
        <div className="border-t border-zinc-200 dark:border-zinc-800 p-3 space-y-2">
          <div className="flex items-center gap-2 rounded-lg bg-zinc-50 dark:bg-zinc-900 p-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-white text-xs font-bold">
              {userName.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium truncate">{userName}</p>
              <p className="text-[10px] text-zinc-400">User</p>
            </div>
          </div>
          <button
            onClick={() => setShowLogoutModal(true)}
            className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-zinc-500 hover:bg-red-50 dark:hover:bg-red-950 hover:text-red-600 transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </aside>

      {/* ============ Main chat area ============ */}
      <div className="flex flex-1 flex-col min-w-0 h-screen overflow-hidden">
        {/* Header */}
        <header className="shrink-0 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {/* Mobile menu toggle */}
              <button
                onClick={() => setSidebarOpen(true)}
                className="md:hidden p-1.5 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
                  <Landmark className="h-4 w-4 text-white" />
                </div>
                <div>
                  <h1 className="font-semibold text-sm leading-tight">
                    Banking FAQ Chatbot
                  </h1>
                  <p className="text-xs text-zinc-500 leading-tight">
                    AI Banking Assistant
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Home */}
              <Link
                href="/"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-blue-600 transition-colors"
                title="Home"
              >
                <Home className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-6">
          <div className="mx-auto max-w-3xl space-y-4">
            {/* Loading conversation state */}
            {loadingConvo && (
              <div className="flex flex-col items-center justify-center py-16 gap-3">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
                <p className="text-sm text-zinc-500">Loading conversation...</p>
              </div>
            )}

            {messages.length === 0 && !loadingConvo && (
              <div className="text-center py-12">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 dark:bg-blue-950">
                  <MessageCircle className="h-8 w-8 text-blue-600 dark:text-blue-400" />
                </div>
                <h2 className="text-lg font-semibold mb-1">
                  Welcome, {userName.split(" ")[0]}!
                </h2>
                <p className="text-zinc-500 text-sm max-w-md mx-auto">
                  Ask me anything about banking services, accounts, loans, cards,
                  transactions, and digital banking.
                </p>
                {/* Suggested questions */}
                <div className="mt-6 flex flex-wrap gap-2 justify-center">
                  {[
                    "How do I open a bank account?",
                    "How do I reset my mobile banking password?",
                    "How do I transfer money?",
                    "What types of loans are available?",
                  ].map((q) => (
                    <button
                      key={q}
                      onClick={() => handleSend(q)}
                      className="rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-3 py-1.5 text-xs text-zinc-600 dark:text-zinc-400 hover:border-blue-400 hover:text-blue-600 transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                    msg.role === "user"
                      ? "bg-blue-600 text-white"
                      : "bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800"
                  }`}
                >
                  {msg.role === "assistant" ? (
                    <div className="markdown-content text-sm leading-relaxed">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {msg.content}
                      </ReactMarkdown>
                    </div>
                  ) : (
                    <span className="whitespace-pre-wrap">{msg.content}</span>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl px-4 py-2.5 text-sm text-zinc-500">
                  <span className="inline-flex gap-1">
                    <span className="h-2 w-2 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="h-2 w-2 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="h-2 w-2 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: "300ms" }} />
                  </span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input */}
        <div className="shrink-0 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-4 py-4">
          <div className="mx-auto max-w-3xl flex gap-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              rows={1}
              placeholder="Type your banking question..."
              className="flex-1 resize-none rounded-2xl border border-zinc-300 dark:border-zinc-700 bg-transparent px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 max-h-32 overflow-y-auto"
            />
            <button
              onClick={() => handleSend()}
              disabled={loading || !input.trim()}
              className="rounded-full bg-blue-600 p-2.5 text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              <Send className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Logout Modal */}
      {showLogoutModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in"
          onClick={() => setShowLogoutModal(false)}
        >
          <div
            className="mx-4 w-full max-w-sm rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 shadow-2xl animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-100 dark:bg-red-950">
              <AlertTriangle className="h-7 w-7 text-red-600 dark:text-red-400" />
            </div>
            <h3 className="text-center text-lg font-bold">
              Are you sure you want to logout?
            </h3>
            <p className="mt-1 text-center text-sm text-zinc-500">
              You will need to sign in again to access the chatbot.
            </p>
            <div className="mt-4 flex items-center justify-center gap-2 rounded-lg bg-zinc-50 dark:bg-zinc-900 p-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-white text-xs font-bold">
                {userName.charAt(0).toUpperCase()}
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-medium">{userName}</span>
                <span className="text-xs text-zinc-500">User</span>
              </div>
            </div>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowLogoutModal(false)}
                disabled={loggingOut}
                className="flex-1 rounded-md border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleLogout}
                disabled={loggingOut}
                className="flex-1 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
              >
                {loggingOut ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Logging out...
                  </>
                ) : (
                  <>
                    <LogOut className="h-4 w-4" />
                    Yes, Logout
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Conversation Modal */}
      {convoToDelete && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in"
          onClick={() => setConvoToDelete(null)}
        >
          <div
            className="mx-4 w-full max-w-sm rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 shadow-2xl animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-100 dark:bg-red-950">
              <AlertTriangle className="h-7 w-7 text-red-600 dark:text-red-400" />
            </div>
            <h3 className="text-center text-lg font-bold">
              Delete this conversation?
            </h3>
            <p className="mt-1 text-center text-sm text-zinc-500">
              This action cannot be undone. All messages in this conversation
              will be permanently removed.
            </p>
            <div className="mt-4 rounded-lg bg-zinc-50 dark:bg-zinc-900 p-3 flex items-center gap-2">
              <MessageCircle className="h-4 w-4 text-blue-500 shrink-0" />
              <p className="text-sm font-medium truncate">
                {convoToDelete.title || "New Chat"}
              </p>
            </div>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setConvoToDelete(null)}
                disabled={!!deletingConvoId}
                className="flex-1 rounded-md border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConversation}
                disabled={!!deletingConvoId}
                className="flex-1 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
              >
                {deletingConvoId ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4" />
                    Yes, Delete
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
