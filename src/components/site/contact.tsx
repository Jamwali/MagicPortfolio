"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { DATA } from "@/data/resume";
import { Label, Reveal, SectionHead } from "./chrome";

export function Skills() {
  return (
    <section data-formation="3" data-dim="0.35" data-offset="4" className="relative py-24">
      <SectionHead n="04" title="Toolbox" meta="from the resume, verbatim" />
      <div className="grid gap-10 md:grid-cols-12">
        {Object.entries(DATA.skills).map(([group, list], i) => (
          <Reveal key={group} delay={i * 0.06} className="md:col-span-4">
            <Label>{group}</Label>
            <ul className="mt-4 border-t border-border">
              {list.map((s) => (
                <li key={s} className="flex justify-between border-b border-border py-2.5 font-display text-lg tracking-[-0.01em] text-bone/85">
                  {s}
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function Contact({ onTerminal }: { onTerminal: () => void }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(DATA.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      window.location.href = `mailto:${DATA.email}`;
    }
  };

  const sha = process.env.NEXT_PUBLIC_BUILD_SHA ?? "dev";
  const built = process.env.NEXT_PUBLIC_BUILD_DATE ?? "";

  return (
    <section id="contact" data-formation="3" data-dim="1" className="relative flex min-h-[100svh] scroll-mt-0 flex-col justify-between pt-32">
      <div>
        <Reveal>
          <Label>
            <span className="text-hot">[05]</span> Contact
          </Label>
          <h2 className="mt-6 font-display text-[clamp(3.5rem,11vw,10rem)] font-semibold leading-[0.88] tracking-[-0.055em]">
            Let&apos;s build
            <br />
            <span className="font-serif font-normal italic tracking-[-0.03em] text-hot">something.</span>
          </h2>
        </Reveal>

        <Reveal delay={0.1} className="mt-14 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="relative">
            <button onClick={copy} className="group text-left font-display text-2xl font-medium tracking-[-0.02em] sm:text-4xl">
              <span className="border-b border-hot/60 transition-colors group-hover:text-hot">{DATA.email}</span>
            </button>
            <Label className="mt-3 block">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={String(copied)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className={copied ? "text-hot" : ""}>
                  {copied ? "copied to clipboard ✓" : "click to copy"}
                </motion.span>
              </AnimatePresence>
            </Label>
          </div>
          <ul className="flex flex-wrap gap-2 font-mono text-[11px] uppercase tracking-[0.16em]">
            {[
              ["GitHub", DATA.links.github],
              ["LinkedIn", DATA.links.linkedin],
              ["Resume PDF", DATA.links.resume],
            ].map(([label, href]) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block border border-border bg-ink/70 px-4 py-2.5 transition-colors hover:border-hot hover:text-hot"
                >
                  {label} ↗
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>

      <footer className="mt-24 grid gap-3 border-t border-border py-5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground sm:grid-cols-3">
        <span>© {new Date().getFullYear()} {DATA.name}</span>
        <span className="sm:text-center">
          build{" "}
          <a href={`${DATA.links.source}/commit/${sha}`} target="_blank" rel="noopener noreferrer" className="text-bone hover:text-hot">
            {sha}
          </a>{" "}
          · {built} · three.js + hand-written GLSL
        </span>
        <button onClick={onTerminal} className="text-left hover:text-bone sm:text-right">
          press <kbd className="border border-border px-1 text-bone">`</kbd> for a shell
        </button>
      </footer>
    </section>
  );
}
