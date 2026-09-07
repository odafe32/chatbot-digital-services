"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  BookOpen,
  ScrollText,
  MessageSquare,
  Users,
  TrendingUp,
  Activity,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

interface ChartDay {
  date: string;
  label: string;
  messages: number;
  users: number;
}

interface Stats {
  totalUsers: number;
  totalFaqs: number;
  totalConversations: number;
  activeToday: number;
  chartData: ChartDay[];
}

export default function AdminPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch("/api/admin/stats");
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        }
      } catch {
        // silently fail
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  const statCards = [
    { label: "Total FAQs", value: stats?.totalFaqs, icon: BookOpen, color: "blue" },
    { label: "Conversations", value: stats?.totalConversations, icon: MessageSquare, color: "green" },
    { label: "Total Users", value: stats?.totalUsers, icon: Users, color: "purple" },
    { label: "Active Today", value: stats?.activeToday, icon: Activity, color: "orange" },
  ];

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
        {statCards.map((stat, i) => {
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
                  <p className="mt-1 text-2xl font-bold">
                    {loading ? (
                      <span className="inline-block h-7 w-16 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                    ) : (
                      stat.value
                    )}
                  </p>
                </div>
                <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${colors[stat.color]}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Activity Chart */}
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-semibold">Activity Overview</h2>
            <p className="text-sm text-zinc-500">Messages and user activity over the last 7 days</p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-950">
            <TrendingUp className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          </div>
        </div>

        {loading ? (
          <div className="h-[300px] flex items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
              <p className="text-sm text-zinc-500">Loading chart...</p>
            </div>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={stats?.chartData ?? []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorMessages" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#16a34a" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#16a34a" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" strokeOpacity={0.5} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 12, fill: "#71717a" }}
                axisLine={{ stroke: "#e4e4e7" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: "#71717a" }}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "white",
                  border: "1px solid #e4e4e7",
                  borderRadius: "8px",
                  fontSize: "13px",
                }}
                labelStyle={{ fontWeight: 600, marginBottom: 4 }}
              />
              <Legend
                wrapperStyle={{ fontSize: 13, paddingTop: 10 }}
                iconType="circle"
              />
              <Area
                type="monotone"
                dataKey="messages"
                name="Total Messages"
                stroke="#2563eb"
                strokeWidth={2}
                fill="url(#colorMessages)"
                dot={{ r: 3, fill: "#2563eb" }}
                activeDot={{ r: 5 }}
              />
              <Area
                type="monotone"
                dataKey="users"
                name="User Messages"
                stroke="#16a34a"
                strokeWidth={2}
                fill="url(#colorUsers)"
                dot={{ r: 3, fill: "#16a34a" }}
                activeDot={{ r: 5 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Management Cards */}
      <div>
        <h2 className="mb-4 text-lg font-semibold">Management</h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
            href="/admin/users"
            className="group rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 hover:border-purple-500 hover:shadow-lg transition-all"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100 dark:bg-purple-950 transition-transform group-hover:scale-110">
              <Users className="h-6 w-6 text-purple-600 dark:text-purple-400" />
            </div>
            <h3 className="mt-4 font-semibold text-lg">Users</h3>
            <p className="mt-1 text-sm text-zinc-500">
              View all registered users, their conversation counts, and remove
              spam or unwanted accounts from the system.
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-purple-600">
              Manage Users
              <TrendingUp className="h-3.5 w-3.5" />
            </span>
          </Link>

          <Link
            href="/admin/logs"
            className="group rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 hover:border-green-500 hover:shadow-lg transition-all"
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
