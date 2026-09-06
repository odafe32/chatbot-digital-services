import Link from "next/link";
import {
  MessageCircle,
  Shield,
  Zap,
  Clock,
  CreditCard,
  Landmark,
  HelpCircle,
  ArrowRight,
  Lock,
  Headphones,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollReveal } from "@/components/scroll-reveal";
import { BackToTop } from "@/components/back-to-top";

export default function Home() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md animate-fade-in-down">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 transition-transform hover:scale-110">
              <Landmark className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-bold tracking-tight">
              Banking FAQ Chatbot
            </span>
          </div>
          <div className="flex items-center gap-3">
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
          </div>
        </div>
      </nav>

      {/* Hero Section — full screen */}
      <section className="relative flex min-h-[calc(100vh-4rem)] w-full flex-col items-center justify-center overflow-hidden">
        {/* Animated background blobs */}
        <div className="absolute inset-0 bg-gradient-to-b from-blue-50 via-background to-background dark:from-blue-950/20" />
        <div className="absolute left-1/4 top-1/4 h-72 w-72 rounded-full bg-blue-400/20 blur-3xl animate-blob" />
        <div className="absolute right-1/4 bottom-1/4 h-96 w-96 rounded-full bg-blue-600/15 blur-3xl animate-blob delay-500" style={{ animationDelay: "4s" }} />
        <div className="absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-500/10 blur-3xl animate-blob" style={{ animationDelay: "8s" }} />

        <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center px-6 text-center">
          <div className="animate-fade-in-up delay-100">
            <Badge variant="secondary" className="mb-6 h-8 gap-1.5 border border-blue-200 bg-blue-50 px-4 text-sm text-blue-700 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-300">
              <span className="flex h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
              Automated Banking Support System
            </Badge>
          </div>

          <h1 className="max-w-3xl text-5xl font-extrabold tracking-tight text-foreground animate-fade-in-up delay-200 sm:text-6xl lg:text-7xl">
            Chatbot for Banking{" "}
            <span className="relative inline-block">
              <span className="bg-gradient-to-r from-blue-600 via-blue-500 to-blue-400 bg-clip-text text-transparent animate-gradient">
                FAQs &amp; Digital Services
              </span>
              <svg
                className="absolute -bottom-2 left-0 w-full"
                viewBox="0 0 300 12"
                fill="none"
              >
                <path
                  d="M2 9C50 4 150 2 298 6"
                  stroke="rgb(37 99 235)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  className="animate-fade-in delay-700"
                />
              </svg>
            </span>
          </h1>

          <p className="mt-8 max-w-xl text-lg text-muted-foreground animate-fade-in-up delay-300 sm:text-xl">
            An automated conversational system that provides instant responses
            to frequently asked banking questions and guides users through
            digital banking services — available 24/7.
          </p>

          <div className="mt-10 flex flex-col gap-3 animate-fade-in-up delay-400 sm:flex-row">
            <Link href="/chat">
              <Button size="lg" className="h-12 gap-2 bg-blue-600 px-8 text-base hover:bg-blue-700 transition-all hover:scale-105 hover:shadow-xl hover:shadow-blue-600/40 animate-pulse-glow">
                <MessageCircle className="h-5 w-5" />
                Start Chatting
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
            <Link href="/register">
              <Button variant="outline" size="lg" className="h-12 border-blue-200 px-8 text-base transition-all hover:scale-105 hover:bg-blue-50 hover:text-blue-700 dark:border-blue-800 dark:hover:bg-blue-950">
                Create Account
              </Button>
            </Link>
          </div>

          {/* Stats */}
          <div className="mt-20 grid grid-cols-3 gap-8 animate-fade-in-up delay-600 sm:gap-16">
            <div className="flex flex-col items-center group">
              <span className="text-4xl font-bold text-blue-600 transition-transform group-hover:scale-110 sm:text-5xl">24/7</span>
              <span className="mt-1 text-sm text-muted-foreground">Availability</span>
            </div>
            <div className="flex flex-col items-center group">
              <span className="text-4xl font-bold text-blue-600 transition-transform group-hover:scale-110 sm:text-5xl">FAQs</span>
              <span className="mt-1 text-sm text-muted-foreground">Knowledge Base</span>
            </div>
            <div className="flex flex-col items-center group">
              <span className="text-4xl font-bold text-blue-600 transition-transform group-hover:scale-110 sm:text-5xl">Auto</span>
              <span className="mt-1 text-sm text-muted-foreground">Response System</span>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce-subtle">
          <div className="flex flex-col items-center gap-1 text-muted-foreground">
            <span className="text-xs">Scroll to explore</span>
            <ArrowRight className="h-4 w-4 rotate-90" />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="w-full border-t border-border/40 bg-muted/30 py-24">
        <div className="mx-auto w-full max-w-7xl px-6">
          <ScrollReveal className="mb-14 text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Key features of the system
            </h2>
            <p className="mt-3 text-lg text-muted-foreground">
              Designed to improve response efficiency and accessibility to banking information
            </p>
          </ScrollReveal>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: Clock, title: "24/7 Availability", desc: "Provides continuous service availability, allowing customers to access banking information whenever required.", delay: "delay-100" },
              { icon: Zap, title: "Instant Responses", desc: "Delivers automated responses to frequently asked banking questions in real time, reducing response delays.", delay: "delay-200" },
              { icon: Shield, title: "Secure Access", desc: "User authentication with encrypted password storage ensures secure access to the chatbot system.", delay: "delay-300" },
              { icon: CreditCard, title: "Banking Services Coverage", desc: "Covers account management, transaction procedures, loan enquiries, card services, and digital banking guidance.", delay: "delay-100" },
              { icon: HelpCircle, title: "Knowledge Base", desc: "A structured knowledge base of banking FAQs that administrators can update and manage through the admin panel.", delay: "delay-200" },
              { icon: Headphones, title: "Reduced Workload", desc: "Automates routine customer inquiries, minimizing the workload on customer support personnel and improving efficiency.", delay: "delay-300" },
            ].map((feature, i) => (
              <ScrollReveal key={i} delay={feature.delay}>
                <Card className="group h-full border-border/60 transition-all duration-300 hover:-translate-y-2 hover:border-blue-300 hover:shadow-xl hover:shadow-blue-600/10 dark:hover:border-blue-700">
                  <CardHeader>
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 transition-all duration-300 group-hover:scale-110 group-hover:bg-blue-600 dark:bg-blue-950 dark:group-hover:bg-blue-600">
                      <feature.icon className="h-6 w-6 text-blue-600 transition-colors duration-300 group-hover:text-white dark:text-blue-400 dark:group-hover:text-white" />
                    </div>
                    <CardTitle className="mt-4 text-lg">{feature.title}</CardTitle>
                    <CardDescription>{feature.desc}</CardDescription>
                  </CardHeader>
                </Card>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="w-full py-24">
        <div className="mx-auto w-full max-w-5xl px-6">
          <ScrollReveal className="mb-14 text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              How it works
            </h2>
            <p className="mt-3 text-lg text-muted-foreground">
              Three simple steps to interact with the chatbot
            </p>
          </ScrollReveal>

          <div className="grid grid-cols-1 gap-12 sm:grid-cols-3">
            {[
              { num: "1", title: "Create an account", desc: "Register with your email and password to access the chatbot." },
              { num: "2", title: "Submit your query", desc: "Enter a banking-related question through the conversational interface." },
              { num: "3", title: "Receive a response", desc: "The system processes your input and returns an instant automated response." },
            ].map((step, i) => (
              <ScrollReveal key={i} delay={`delay-${(i + 1) * 100}`}>
                <div className="flex flex-col items-center text-center group">
                  <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-white text-2xl font-bold shadow-lg shadow-blue-600/30 transition-all duration-300 group-hover:scale-110 group-hover:rotate-6">
                    {step.num}
                    <div className="absolute inset-0 rounded-2xl bg-blue-600 blur-xl opacity-30 group-hover:opacity-50 transition-opacity" />
                  </div>
                  <h3 className="mt-5 text-lg font-semibold">{step.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{step.desc}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Services Showcase */}
      <section className="w-full border-t border-border/40 bg-muted/30 py-24">
        <div className="mx-auto w-full max-w-7xl px-6">
          <ScrollReveal className="mb-14 text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Banking topics covered
            </h2>
            <p className="mt-3 text-lg text-muted-foreground">
              Common banking inquiries addressed by the knowledge base
            </p>
          </ScrollReveal>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {[
              { icon: Wallet, label: "Account Management" },
              { icon: CreditCard, label: "Card Services" },
              { icon: TrendingUp, label: "Loans & Credit" },
              { icon: Landmark, label: "Transaction Procedures" },
              { icon: Shield, label: "Internet Banking" },
              { icon: Zap, label: "Digital Services" },
              { icon: HelpCircle, label: "General FAQs" },
              { icon: Headphones, label: "Customer Support" },
            ].map((service, i) => (
              <ScrollReveal key={i} delay={`delay-${(i % 4) * 100}`}>
                <div className="group flex flex-col items-center gap-3 rounded-xl border border-border/60 bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-lg dark:hover:border-blue-700">
                  <service.icon className="h-8 w-8 text-blue-600 transition-all duration-300 group-hover:scale-125 dark:text-blue-400" />
                  <span className="text-sm font-medium text-center">{service.label}</span>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative w-full overflow-hidden border-t border-border/40 bg-gradient-to-b from-blue-50 to-background py-24 dark:from-blue-950/20">
        <div className="absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-500/10 blur-3xl animate-pulse" />
        <div className="relative z-10 mx-auto max-w-3xl px-6 text-center">
          <ScrollReveal>
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 shadow-xl shadow-blue-600/30 animate-float">
              <Lock className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Ready to try the chatbot?
            </h2>
            <p className="mt-3 text-lg text-muted-foreground">
              Create an account and start interacting with the banking FAQ chatbot
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row justify-center">
              <Link href="/register">
                <Button size="lg" className="h-12 gap-2 bg-blue-600 px-8 text-base hover:bg-blue-700 transition-all hover:scale-105 hover:shadow-xl hover:shadow-blue-600/40">
                  Create Free Account
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/chat">
                <Button variant="outline" size="lg" className="h-12 border-blue-200 px-8 text-base transition-all hover:scale-105 hover:bg-blue-50 hover:text-blue-700 dark:border-blue-800 dark:hover:bg-blue-950">
                  Try the Chatbot
                </Button>
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full border-t border-border/40 bg-muted/30 animate-fade-in">
        <div className="mx-auto w-full max-w-7xl px-6 py-12">
          {/* Top section */}
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
            {/* Brand */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 transition-transform hover:scale-110">
                  <Landmark className="h-5 w-5 text-white" />
                </div>
                <span className="text-lg font-bold tracking-tight">
                  Banking FAQ Chatbot
                </span>
              </div>
              <p className="text-sm text-muted-foreground max-w-xs">
                An automated conversational system for banking FAQs and digital
                service interactions.
              </p>
            </div>

            {/* Quick Links */}
            <div className="flex flex-col gap-3">
              <h4 className="text-sm font-semibold text-foreground">Quick Links</h4>
              <div className="flex flex-col gap-2">
                <Link href="/chat" className="text-sm text-muted-foreground hover:text-blue-600 transition-colors">
                  Chat Interface
                </Link>
                <Link href="/login" className="text-sm text-muted-foreground hover:text-blue-600 transition-colors">
                  Login
                </Link>
                <Link href="/register" className="text-sm text-muted-foreground hover:text-blue-600 transition-colors">
                  Create Account
                </Link>
                <Link href="/admin" className="text-sm text-muted-foreground hover:text-blue-600 transition-colors">
                  Admin Panel
                </Link>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="my-8 h-px w-full bg-border/60" />

          {/* Bottom section */}
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <p className="text-sm text-muted-foreground text-center sm:text-left">
              &copy; 2026 Banking FAQ Chatbot. All rights reserved.
            </p>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Developed by</span>
              <span className="text-sm font-semibold text-blue-600">
                Godfrey Joseph
              </span>
            </div>
          </div>
        </div>
      </footer>

      {/* Back to Top button */}
      <BackToTop />
    </div>
  );
}
