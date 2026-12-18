"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { DATA } from "@/data/resume";
import { cn } from "@/lib/utils";

export function Reveal({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function Label({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn("font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground", className)}>{children}</span>;
}

export function SectionHead({ n, title, meta }: { n: string; title: React.ReactNode; meta?: React.ReactNode }) {
  return (
    <Reveal className="mb-12 grid gap-4 border-t border-border pt-5 md:grid-cols-12">
      <Label className="md:col-span-3">
        <span className="text-hot">[{n}]</span>
      </Label>
      <h2 className="font-display text-4xl font-semibold leading-[0.95] tracking-[-0.035em] sm:text-6xl md:col-span-7">{title}</h2>
      {meta && <Label className="md:col-span-2 md:text-right">{meta}</Label>}
    </Reveal>
  );
}

function useHamiltonTime() {
  const [t, setT] = useState("--:--:--");
  useEffect(() => {
    const fmt = () =>
      setT(new Date().toLocaleTimeString("en-CA", { timeZone: "America/Toronto", hour12: false, timeZoneName: "short" }));
    fmt();
    const id = setInterval(fmt, 1000);
    return () => clearInterval(id);
  }, []);
  return t;
}

export function TopBar() {
  const time = useHamiltonTime();
  return (
    <header className="fixed inset-x-0 top-0 z-40 bg-gradient-to-b from-ink via-ink/70 to-transparent">
      <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-6 px-5 py-4 sm:px-8">
        <a href="#top" className="font-mono text-[11px] uppercase tracking-[0.16em]">
          Ishaan Jamwal <span className="hidden text-muted-foreground sm:inline">/ {DATA.role}</span>
        </a>
        <span className="hidden font-mono text-[11px] tabular-nums tracking-[0.16em] text-muted-foreground lg:inline">
          Hamilton {time}
        </span>
        <nav className="flex items-center gap-5 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
          <a href="#work" className="hidden hover:text-foreground sm:inline">Work</a>
          <a href="#projects" className="hidden hover:text-foreground sm:inline">Projects</a>
          <a href="#ask" className="hidden hover:text-foreground md:inline">Ask</a>
          <a href="#contact" className="hover:text-foreground">Contact</a>
          <a
            href={DATA.links.resume}
            target="_blank"
            rel="noopener noreferrer"
            className="border border-hot/60 px-2.5 py-1 text-hot transition-colors hover:bg-hot hover:text-ink"
          >
            Resume
          </a>
        </nav>
      </div>
    </header>
  );
}
