import Link from "next/link";
import { Landmark, Home, ArrowLeft, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 dark:bg-black px-4">
      {/* Logo */}
      <Link href="/" className="mb-12 flex items-center gap-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 transition-transform hover:scale-110">
          <Landmark className="h-5 w-5 text-white" />
        </div>
        <span className="text-lg font-bold tracking-tight">Banking FAQ Chatbot</span>
      </Link>

      <div className="text-center">
        {/* 404 big number */}
        <h1 className="text-8xl font-extrabold tracking-tight text-blue-600 sm:text-9xl">
          404
        </h1>

        <h2 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
          Page Not Found
        </h2>

        <p className="mt-3 max-w-md text-muted-foreground">
          The page you are looking for doesn&apos;t exist or has been moved.
          Please check the URL or return to the homepage.
        </p>

        {/* Buttons */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row justify-center">
          <Link href="/">
            <Button size="lg" className="h-12 gap-2 bg-blue-600 px-8 text-base hover:bg-blue-700 transition-all hover:scale-105">
              <Home className="h-5 w-5" />
              Back to Home
            </Button>
          </Link>
          <Link href="/chat">
            <Button variant="outline" size="lg" className="h-12 gap-2 border-blue-200 px-8 text-base transition-all hover:scale-105 hover:bg-blue-50 hover:text-blue-700 dark:border-blue-800 dark:hover:bg-blue-950">
              <MessageCircle className="h-5 w-5" />
              Go to Chat
            </Button>
          </Link>
        </div>

        {/* Back link */}
        <Link
          href="/login"
          className="mt-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-blue-600 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Login
        </Link>
      </div>
    </div>
  );
}
