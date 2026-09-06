"use client";

import { ReactNode } from "react";
import { useScrollReveal } from "@/components/use-scroll-reveal";

type ScrollRevealProps = {
  children: ReactNode;
  className?: string;
  animation?: string;
  delay?: string;
  threshold?: number;
};

export function ScrollReveal({
  children,
  className = "",
  animation = "animate-fade-in-up",
  delay = "",
  threshold = 0.15,
}: ScrollRevealProps) {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>(threshold);

  return (
    <div
      ref={ref}
      className={`${isVisible ? `${animation} ${delay}` : "opacity-0 translate-y-8"} transition-opacity ${className}`}
    >
      {children}
    </div>
  );
}
