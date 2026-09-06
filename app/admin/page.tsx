"use client";

import Link from "next/link";
import {
  BookOpen,
  ScrollText,
  MessageSquare,
  Users,
  TrendingUp,
  Activity,
} from "lucide-react";

export default function AdminPage() {
  return (
    <div className="max-w-6xl space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-zinc-500">
          Manage your banking chatbot knowledge base and monitor activity
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total FAQs", value: "—", icon: BookOpen, color: "blue" },
          { label: "Conversations", value: "—", icon: MessageSquare, color: "green" },
          { label: "Users", value: "—", icon: Users, color: "purple" },
          { label: "Active Today", value: "—", icon: Activity, color: "orange" },
        ].map((stat, i) => {
          const Icon = stat.icon;
          const colors: Record<string, string> = {
            blue: "bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400",
            green: "bg-green-100 dark:bg-green-950 text-green-600 dark:text-green-400",
            purple: "bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400",
            orange: "bg-orange-100 dark:bg-orange-950 text-orange-600 dark:text-orange-400",
          };
          return (
            <div
              key={i}
              className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-5"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-zinc-500">{stat.label}</p>
                  <p className="mt-1 text-2xl font-bold">{stat.value}</p>
                </div>
                <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${colors[stat.color]}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Management Cards */}
      <div>
        <h2 className="mb-4 text-lg font-semibold">Management</h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <Link
            href="/admin/faqs"
            className="group rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 hover:border-blue-500 hover:shadow-lg transition-all"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-950 transition-transform group-hover:scale-110">
              <BookOpen className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="mt-4 font-semibold text-lg">Knowledge Base</h3>
            <p className="mt-1 text-sm text-zinc-500">
              Manage banking FAQs — add, edit, and delete questions and answers
              that the chatbot uses to respond to customers.
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-blue-600">
              Manage FAQs
              <TrendingUp className="h-3.5 w-3.5" />
            </span>
          </Link>

          <Link
            href="/admin/logs"
            className="group rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 hover:border-blue-500 hover:shadow-lg transition-all"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 dark:bg-green-950 transition-transform group-hover:scale-110">
              <ScrollText className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
            <h3 className="mt-4 font-semibold text-lg">Logs &amp; Conversations</h3>
            <p className="mt-1 text-sm text-zinc-500">
              View system logs and monitor user conversation history to track
              chatbot activity and user interactions.
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-green-600">
              View Logs
              <TrendingUp className="h-3.5 w-3.5" />
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
