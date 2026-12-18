"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { DATA } from "@/data/resume";
import { cn } from "@/lib/utils";
import { Label, Reveal, SectionHead } from "./chrome";

// Stable fake commit hashes, so each entry reads like a line of `git log --graph`.
function hash(s: string) {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0).toString(16).padStart(8, "0").slice(0, 7);
}

function Node({ hot, small }: { hot?: boolean; small?: boolean }) {
  return (
    <span
      className={cn(
        "absolute left-0 top-2 z-10 -translate-x-1/2 rounded-full border-2 bg-ink",
        small ? "size-2.5 border-muted-foreground" : "size-3.5",
        hot ? "border-hot shadow-[0_0_14px_hsl(var(--hot))]" : !small && "border-bone"
      )}
    />
  );
}

function Commit({ w, i }: { w: (typeof DATA.work)[number]; i: number }) {
  const head = i === 0;
  return (
    <Reveal className="relative grid gap-6 pb-16 pl-10 md:grid-cols-12 md:pl-14">
      <Node hot={head} />
      <div className="md:col-span-4">
        <Label className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-hot">{hash(w.company + w.role)}</span>
          {head && <span className="border border-hot/60 px-1.5 text-hot">HEAD → main</span>}
        </Label>
        <h3 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">{w.role}</h3>
        <p className="mt-1 text-bone/70">
          {w.company} · {w.location}
        </p>
        <Label className="mt-3 block">
          {w.start} — {w.end}
        </Label>
      </div>
      <div className="md:col-span-7 md:col-start-6">
        <ul className="space-y-4">
          {w.points.map((p) => (
            <li key={p} className="flex gap-4 text-[15px] leading-relaxed text-bone/75">
              <span className="mt-[0.7em] h-px w-3 shrink-0 bg-hot" />
              {p}
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap gap-2">
          {w.stack.map((s) => (
            <span key={s} className="border border-border px-2 py-1 font-mono text-[11px] text-bone/80">
              {s}
            </span>
          ))}
        </div>
      </div>
    </Reveal>
  );
}

/** The support role lives on a side branch: present, but quiet. */
function SideBranch() {
  const s = DATA.support;
  const [open, setOpen] = useState(false);
  return (
    <Reveal className="relative pb-16 pl-10 md:pl-14">
      <svg className="absolute -top-6 left-0 h-14 w-12 overflow-visible text-muted-foreground/50" viewBox="0 0 48 56" fill="none">
        <path d="M0 0 C 0 22, 26 18, 26 40 L 26 56" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
      </svg>
      <div className="relative ml-[26px] border-l border-dashed border-muted-foreground/30 pl-8">
        <Node small />
        <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="group block w-full text-left">
          <Label className="flex flex-wrap gap-x-3">
            <span>{hash(s.role)}</span>
            <span>side-branch</span>
            <span>{s.when}</span>
          </Label>
          <p className="mt-2 max-w-3xl text-sm text-bone/55">
            <span className="text-bone/80">{s.role}</span>, {s.company}. {s.summary}{" "}
            <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground group-hover:text-hot">
              {open ? "[−] less" : "[+] more"}
            </span>
          </p>
        </button>
        <AnimatePresence initial={false}>
          {open && (
            <motion.ul
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="max-w-3xl space-y-2 overflow-hidden pt-3"
            >
              {s.points.map((p) => (
                <li key={p} className="text-sm leading-relaxed text-bone/55">
                  — {p}
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>
    </Reveal>
  );
}

export function Work() {
  const e = DATA.education;
  const [now, ...rest] = DATA.work;
  return (
    <section id="work" data-formation="1" data-dim="0.35" className="relative scroll-mt-20 py-24">
      <SectionHead n="01" title="Where I've shipped code" meta="git log --graph" />
      <div className="relative">
        <span className="absolute bottom-10 left-0 top-2 w-px bg-gradient-to-b from-hot via-bone/30 to-transparent" />
        <Commit w={now} i={0} />
        <SideBranch />
        {rest.map((w, i) => (
          <Commit key={w.company} w={w} i={i + 1} />
        ))}
        <Reveal className="relative pl-10 md:pl-14">
          <Node />
          <Label className="block">
            <span className="text-hot">{hash(e.school)}</span> · init
          </Label>
          <p className="mt-3 font-display text-2xl font-semibold tracking-[-0.02em]">
            {e.degree} <span className="text-bone/50">— {e.school}</span>
          </p>
          <Label className="mt-2 block">
            {e.start} — {e.end} · {e.location}
          </Label>
        </Reveal>
      </div>
    </section>
  );
}
