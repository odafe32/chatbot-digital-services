"use client";

// Navbar with session-aware login/logout state
import Link from "next/link";
import { useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { Landmark, LogOut, LayoutDashboard, MessageCircle, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function Navbar() {
  const { data: session, status } = useSession();
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    toast.success("Logged out successfully. See you next time!");
    await signOut({ callbackUrl: "/" });
  };

  const isAdmin = (session?.user as { role?: string })?.role === "admin";
  const userName = session?.user?.name || session?.user?.email || "User";

  return (
    <>
      <nav className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md animate-fade-in-down">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-6">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 transition-transform hover:scale-110">
              <Landmark className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-bold tracking-tight">
              Banking FAQ Chatbot
            </span>
          </Link>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {status === "loading" ? (
              <div className="h-8 w-20 animate-pulse rounded-md bg-zinc-200 dark:bg-zinc-800" />
            ) : session ? (
              <>
                {/* Logged in - show dashboard link */}
                <Link href={isAdmin ? "/admin" : "/chat"}>
                  <Button variant="ghost" size="sm" className="transition-all hover:scale-105 gap-2">
                    {isAdmin ? (
                      <>
                        <LayoutDashboard className="h-4 w-4" />
                        Dashboard
                      </>
                    ) : (
                      <>
                        <MessageCircle className="h-4 w-4" />
                        Chat
                      </>
                    )}
                  </Button>
                </Link>

                {/* User avatar + name */}
                <div className="hidden sm:flex items-center gap-2 rounded-full bg-blue-50 dark:bg-blue-950 px-3 py-1.5 border border-blue-200 dark:border-blue-800">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-white text-xs font-bold">
                    {userName.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-xs font-medium text-blue-700 dark:text-blue-300 max-w-[120px] truncate">
                    {userName}
                  </span>
                  {isAdmin && (
                    <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                      Admin
                    </span>
                  )}
                </div>

                {/* Logout button */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowLogoutModal(true)}
                  className="transition-all hover:scale-105 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950 gap-2"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">Logout</span>
                </Button>
              </>
            ) : (
              <>
                {/* Not logged in */}
                <Link href="/login">
                  <Button variant="ghost" size="sm" className="transition-all hover:scale-105">
                    Login
                  </Button>
                </Link>
                <Link href="/register">
                  <Button size="sm" className="bg-blue-600 hover:bg-blue-700 transition-all hover:scale-105 hover:shadow-lg hover:shadow-blue-600/30">
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in"
          onClick={() => setShowLogoutModal(false)}
        >
          <div
            className="mx-4 w-full max-w-sm rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 shadow-2xl animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Icon */}
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-100 dark:bg-red-950">
              <AlertTriangle className="h-7 w-7 text-red-600 dark:text-red-400" />
            </div>

            {/* Title */}
            <h3 className="text-center text-lg font-bold">
              Are you sure you want to logout?
            </h3>
            <p className="mt-1 text-center text-sm text-zinc-500">
              You will need to sign in again to access the chatbot and your
              conversations.
            </p>

            {/* User info */}
            <div className="mt-4 flex items-center justify-center gap-2 rounded-lg bg-zinc-50 dark:bg-zinc-900 p-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-white text-xs font-bold">
                {userName.charAt(0).toUpperCase()}
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-medium">{userName}</span>
                <span className="text-xs text-zinc-500">
                  {isAdmin ? "Administrator" : "User"}
                </span>
              </div>
            </div>

            {/* Buttons */}
            <div className="mt-6 flex gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setShowLogoutModal(false)}
                disabled={loggingOut}
              >
                Cancel
              </Button>
              <Button
                className="flex-1 bg-red-600 hover:bg-red-700 gap-2"
                onClick={handleLogout}
                disabled={loggingOut}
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
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
