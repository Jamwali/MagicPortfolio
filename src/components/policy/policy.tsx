"use client";

import { motion, useInView } from "framer-motion";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { DATA } from "@/data/resume";

/*
 * Concept: the resume issued as an insurance policy. I build PolicyCenter at
 * Cooperators, so the page follows the same lifecycle a policy does:
 * submission → quote → issuance → renewal → endorsement.
 */

const STAGES = [
  { id: "submission", label: "Submission" },
  { id: "quote", label: "Quote" },
  { id: "issuance", label: "Issuance" },
  { id: "renewal", label: "Renewal" },
  { id: "endorsement", label: "Endorsement" },
] as const;

const [cw, mm] = DATA.work;
const [nex, rag] = DATA.projects;

const LINES = [
  { line: "A", cover: "Systems development: Guidewire PolicyCenter (Gosu, Java)", limit: "5 lifecycle stages" },
  { line: "B", cover: "Integrations: REST / SOAP services, messaging, batch", limit: "3 patterns" },
  { line: "C", cover: "Machine learning: computer vision, PyTorch", limit: "36.7k images · 80% val. acc." },
  { line: "D", cover: "Local LLM inference & retrieval", limit: "< 2 s per answer" },
  { line: "E", cover: "Cloud infrastructure: AWS EC2", limit: "−50% setup time" },
];

const NEEDS = [
  { id: "gw", label: "Guidewire PolicyCenter / Gosu", line: "A", evidence: [cw.points[0]] },
  { id: "int", label: "Integrations: REST, SOAP, messaging, batch", line: "B", evidence: [cw.points[1]] },
  { id: "test", label: "Testing & release (GUnit, JUnit, SIT/UAT)", line: "A", evidence: [cw.points[2]] },
  { id: "ml", label: "Computer vision / model training", line: "C", evidence: [nex.points[0], nex.points[1]] },
  { id: "full", label: "Full-stack product delivery", line: "C", evidence: [nex.points[2]] },
  { id: "llm", label: "Local LLMs & retrieval (RAG)", line: "D", evidence: [rag.points[1], rag.points[2]] },
  { id: "cloud", label: "Cloud & infrastructure (AWS)", line: "E", evidence: [mm.points[1], mm.points[0]] },
] as const;

/* ── procedural bits ───────────────────────────────────────────── */

// Guilloche: the spirograph security pattern printed on cheques and policy forms.
// A hypotrochoid closes after r/gcd(R, r) turns.
function hypotrochoid(R: number, r: number, d: number, cx: number, cy: number, rot: number) {
  const g = (a: number, b: number): number => (b ? g(b, a % b) : a);
  const turns = r / g(R, r);
  const steps = 360 * turns;
  let p = "";
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2 * turns;
    const x = (R - r) * Math.cos(t) + d * Math.cos(((R - r) / r) * t);
    const y = (R - r) * Math.sin(t) - d * Math.sin(((R - r) / r) * t);
    const xr = x * Math.cos(rot) - y * Math.sin(rot);
    const yr = x * Math.sin(rot) + y * Math.cos(rot);
    p += `${i ? "L" : "M"}${(cx + xr).toFixed(1)} ${(cy + yr).toFixed(1)}`;
  }
  return p;
}

function Guilloche({ className }: { className?: string }) {
  const paths = useMemo(
    // R=105, r=36: gcd 3, so each curve winds 12 times into a dense rosette
    () => Array.from({ length: 4 }, (_, i) => hypotrochoid(105, 36, 40 + i * 9, 130, 130, (i * Math.PI) / 40)),
    [],
  );
  return (
    <svg viewBox="0 0 260 260" aria-hidden className={className}>
      {paths.map((d, i) => (
        <path key={i} d={d} fill="none" stroke="currentColor" strokeWidth={0.22} opacity={0.6 - i * 0.1} />
      ))}
    </svg>
  );
}

// Decorative barcode: each character's bits become a thin or thick bar.
function Barcode({ value }: { value: string }) {
  const bars = useMemo(() => {
    const out: { x: number; w: number }[] = [];
    let x = 0;
    for (const ch of value) {
      const code = ch.charCodeAt(0);
      for (let b = 6; b >= 0; b--) {
        const w = (code >> b) & 1 ? 2.4 : 1;
        if (b % 2 === 0) out.push({ x, w });
        x += w + 1.2;
      }
    }
    return { out, width: x };
  }, [value]);
  return (
    <svg viewBox={`0 0 ${bars.width} 30`} className="h-8 w-full" preserveAspectRatio="none" aria-hidden>
      {bars.out.map((b, i) => (
        <rect key={i} x={b.x} y={0} width={b.w} height={30} fill="currentColor" />
      ))}
    </svg>
  );
}

function quoteNumber(ids: string[]) {
  let h = 2166136261;
  for (const c of ids.sort().join("|")) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return `Q-26-${String((h >>> 0) % 10000).padStart(4, "0")}`;
}

/* ── layout atoms ──────────────────────────────────────────────── */

function Section({ id, n, title, kicker, children }: { id: string; n: string; title: string; kicker: string; children: React.ReactNode }) {
  return (
    <section id={id} data-stage className="scroll-mt-28 border-t-2 border-[#1d1b17] pt-6 pb-20 sm:pb-28">
      <div className="mb-10 grid gap-3 sm:grid-cols-[120px_1fr]">
        <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#1d1b17]/60">Part {n}</div>
        <div>
          <h2 className="font-serif text-[clamp(2.4rem,6vw,4.2rem)] leading-[0.95] tracking-[-0.01em]">{title}</h2>
          <p className="mt-3 max-w-[56ch] text-[15px] leading-relaxed text-[#1d1b17]/70">{kicker}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

function Field({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="border-b border-[#1d1b17]/20 py-3">
      <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#1d1b17]/55">{k}</div>
      <div className="mt-1 text-[15px]">{v}</div>
    </div>
  );
}

/* ── the lifecycle bar ─────────────────────────────────────────── */

function Lifecycle() {
  const [active, setActive] = useState(0);
  const railRef = useRef<HTMLDivElement>(null);

  // on narrow screens the rail scrolls sideways: keep the current stage in view
  useEffect(() => {
    const rail = railRef.current;
    const chip = rail?.querySelectorAll("a")[active];
    if (rail && chip) rail.scrollTo({ left: chip.offsetLeft - 20, behavior: "smooth" });
  }, [active]);
  useEffect(() => {
    const els = STAGES.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    const onScroll = () => {
      const mid = window.innerHeight * 0.35;
      let idx = 0;
      els.forEach((el, i) => {
        if (el.getBoundingClientRect().top < mid) idx = i;
      });
      setActive(idx);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav aria-label="Policy lifecycle" className="sticky top-0 z-20 border-b border-[#1d1b17]/25 bg-[#efe9dc]/92 backdrop-blur print:hidden">
      <div ref={railRef} className="relative mx-auto flex max-w-[1080px] items-center gap-4 overflow-x-auto px-5 py-3 [scrollbar-width:none] sm:px-8">
        <span className="hidden shrink-0 font-mono text-[10px] uppercase tracking-[0.18em] text-[#1d1b17]/55 md:block">Status</span>
        <ol className="flex flex-1 items-center gap-1">
          {STAGES.map((s, i) => (
            <li key={s.id} className="flex flex-1 items-center gap-1">
              <a
                href={`#${s.id}`}
                aria-current={i === active ? "step" : undefined}
                className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors ${
                  i === active
                    ? "border-[#1d1b17] bg-[#1d1b17] text-[#efe9dc]"
                    : i < active
                      ? "border-[#1d1b17]/60 text-[#1d1b17]"
                      : "border-[#1d1b17]/20 text-[#1d1b17]/50"
                }`}
              >
                {i < active ? "✓ " : ""}
                {s.label}
              </a>
              {i < STAGES.length - 1 && (
                <span className={`hidden h-px min-w-4 flex-1 sm:block ${i < active ? "bg-[#1d1b17]" : "bg-[#1d1b17]/20"}`} />
              )}
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}

/* ── parts ─────────────────────────────────────────────────────── */

function Declarations() {
  return (
    <section id="submission" data-stage className="relative scroll-mt-28 pb-20 pt-10 sm:pb-28 sm:pt-16">
      <Guilloche className="pointer-events-none absolute -right-24 -top-6 w-[520px] max-w-[90vw] text-[#b8321f]/70 sm:-right-10" />
      <div className="relative">
        <div className="flex flex-wrap items-baseline justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.18em] text-[#1d1b17]/60">
          <span>Jamwal Mutual · Form IJ-26</span>
          <span>Policy No. IJ-2026-0001</span>
        </div>
        <h1 className="mt-10 max-w-[12ch] font-serif text-[clamp(3.4rem,11vw,8.5rem)] leading-[0.88] tracking-[-0.02em]">
          Declarations <span className="italic text-[#b8321f]">page</span>
        </h1>
        <p className="mt-8 max-w-[52ch] text-[17px] leading-relaxed">
          {DATA.name} builds the software insurers run on: Guidewire PolicyCenter features in Java and Gosu at {DATA.company}.
          This document is his resume, issued to you as a policy. It follows the lifecycle he codes every day.
        </p>

        <div className="mt-14 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-4">
          <Field k="Named insured" v="You, whoever is reading this" />
          <Field k="Coverage provided by" v={`${DATA.name}, ${DATA.role}`} />
          <Field k="Policy period" v="Sep 2021 → until further notice" />
          <Field k="Territory" v={`${DATA.location} · remote`} />
        </div>

        <div className="mt-14 overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-left">
            <caption className="mb-3 text-left font-mono text-[10px] uppercase tracking-[0.18em] text-[#1d1b17]/55">
              Schedule of coverages
            </caption>
            <thead>
              <tr className="border-y-2 border-[#1d1b17] font-mono text-[10px] uppercase tracking-[0.16em]">
                <th className="w-14 py-2">Line</th>
                <th className="py-2">Coverage</th>
                <th className="py-2 text-right">Limit</th>
              </tr>
            </thead>
            <tbody>
              {LINES.map((l) => (
                <tr key={l.line} className="border-b border-[#1d1b17]/20">
                  <td className="py-3 font-mono text-[13px]">{l.line}</td>
                  <td className="py-3 pr-6 text-[15px]">{l.cover}</td>
                  <td className="py-3 text-right font-mono text-[13px] tabular-nums">{l.limit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function Quote() {
  const [picked, setPicked] = useState<string[]>(["gw", "llm"]);
  const chosen = NEEDS.filter((n) => picked.includes(n.id));
  const lines = Array.from(new Set(chosen.map((c) => c.line))).sort();
  const subject = encodeURIComponent(`Binding quote ${quoteNumber([...picked])}: ${chosen.map((c) => c.label).join(", ")}`);

  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  return (
    <Section id="quote" n="II" title="Get a quote" kicker="Tick what your team needs covered. The quote cites the exact resume line that backs each coverage, so nothing here is a claim without evidence.">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <fieldset>
          <legend className="mb-3 font-mono text-[10px] uppercase tracking-[0.18em] text-[#1d1b17]/55">Exposures to cover</legend>
          <div className="border-t border-[#1d1b17]/20">
            {NEEDS.map((n) => {
              const on = picked.includes(n.id);
              return (
                <label key={n.id} className="flex cursor-pointer items-center gap-4 border-b border-[#1d1b17]/20 py-3.5 text-[15px] hover:bg-[#1d1b17]/[0.035]">
                  <input type="checkbox" checked={on} onChange={() => toggle(n.id)} className="peer sr-only" />
                  <span
                    aria-hidden
                    className={`grid size-5 shrink-0 place-items-center border-[1.5px] border-[#1d1b17] font-mono text-[13px] leading-none peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#b8321f] ${on ? "bg-[#1d1b17] text-[#efe9dc]" : ""}`}
                  >
                    {on ? "×" : ""}
                  </span>
                  <span className="flex-1">{n.label}</span>
                  <span className="font-mono text-[11px] text-[#1d1b17]/50">Line {n.line}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div aria-live="polite" className="relative border-2 border-[#1d1b17] bg-[#f7f3ea] p-6 sm:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.16em]">
            <span>Quotation</span>
            <span className="tabular-nums">{quoteNumber([...picked])}</span>
          </div>
          {chosen.length === 0 ? (
            <p className="mt-10 font-serif text-2xl italic text-[#1d1b17]/60">Nothing selected. Uninsured, and loving it?</p>
          ) : (
            <>
              <ol className="mt-6 space-y-5">
                {chosen.map((c, i) => (
                  <li key={c.id} className="grid grid-cols-[2.2rem_1fr] gap-2">
                    <span className="font-mono text-[12px] text-[#b8321f]">{String(i + 1).padStart(2, "0")}</span>
                    <div>
                      <div className="text-[15px] font-medium">{c.label}</div>
                      {c.evidence.map((e) => (
                        <p key={e} className="mt-1.5 border-l-2 border-[#1d1b17]/20 pl-3 text-[13.5px] leading-relaxed text-[#1d1b17]/70">
                          {e}
                        </p>
                      ))}
                    </div>
                  </li>
                ))}
              </ol>
              <dl className="mt-8 grid grid-cols-3 gap-4 border-t-2 border-[#1d1b17] pt-4 font-mono text-[11px] uppercase tracking-[0.12em]">
                <div>
                  <dt className="text-[#1d1b17]/55">Lines</dt>
                  <dd className="mt-1 text-[15px] normal-case tracking-normal">{lines.join(", ")}</dd>
                </div>
                <div>
                  <dt className="text-[#1d1b17]/55">Deductible</dt>
                  <dd className="mt-1 text-[15px] normal-case tracking-normal">$0</dd>
                </div>
                <div>
                  <dt className="text-[#1d1b17]/55">Premium</dt>
                  <dd className="mt-1 text-[15px] normal-case tracking-normal">One conversation</dd>
                </div>
              </dl>
              <a
                href={`mailto:${DATA.email}?subject=${subject}`}
                className="mt-8 inline-flex items-center gap-3 bg-[#1d1b17] px-5 py-3 font-mono text-[12px] uppercase tracking-[0.16em] text-[#efe9dc] hover:bg-[#b8321f]"
              >
                Bind this quote →
              </a>
            </>
          )}
        </div>
      </div>
    </Section>
  );
}

function Issuance() {
  const items = [
    ...DATA.work.map((w) => ({ head: w.company, sub: w.role, when: `${w.start} – ${w.end}`, where: w.location, points: w.points as readonly string[], stack: w.stack as readonly string[] })),
    {
      head: DATA.education.school,
      sub: DATA.education.degree,
      when: `${DATA.education.start} – ${DATA.education.end}`,
      where: DATA.education.location,
      points: ["Where the policy was underwritten."],
      stack: [] as readonly string[],
    },
  ];
  return (
    <Section id="issuance" n="III" title="Schedule of experience" kicker="Each item is a place the coverage was earned. Clauses are numbered so you can refer to them in an interview.">
      <div className="space-y-14">
        {items.map((it, i) => (
          <article key={it.head + it.sub} className="grid gap-6 sm:grid-cols-[120px_1fr]">
            <div className="font-mono text-[12px] text-[#1d1b17]/60">Item {i + 1}</div>
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                <h3 className="text-[clamp(1.5rem,3vw,2.1rem)] font-semibold tracking-[-0.02em]">{it.head}</h3>
                <span className="font-mono text-[12px] tabular-nums text-[#1d1b17]/60">{it.when}</span>
              </div>
              <div className="mt-1 font-serif text-xl italic text-[#1d1b17]/75">
                {it.sub} · {it.where}
              </div>
              <ol className="mt-6 space-y-3">
                {it.points.map((p, j) => (
                  <li key={j} className="grid grid-cols-[3rem_1fr] text-[15px] leading-relaxed">
                    <span className="font-mono text-[12px] leading-[1.7] text-[#b8321f]">
                      {i + 1}.{j + 1}
                    </span>
                    <span>{p}</span>
                  </li>
                ))}
              </ol>
              {it.stack.length > 0 && (
                <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#1d1b17]/55">Instruments: {it.stack.join(" · ")}</p>
              )}
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}

function Renewal() {
  return (
    <Section id="renewal" n="IV" title="Renewals, written after hours" kicker="Coverage he extended on his own time: the projects that keep the policy current.">
      <div className="grid gap-6 lg:grid-cols-2">
        {DATA.projects.map((p) => (
          <article key={p.slug} className="flex flex-col border-2 border-[#1d1b17] bg-[#f7f3ea]">
            <div className="flex items-baseline justify-between border-b-2 border-[#1d1b17] px-5 py-2 font-mono text-[11px] uppercase tracking-[0.16em]">
              <span>Extension · {p.slug === "nexderm" ? "Line C" : "Line D"}</span>
              <span className="tabular-nums">{p.when}</span>
            </div>
            <div className="flex-1 p-5 sm:p-6">
              <h3 className="text-[clamp(1.8rem,3.4vw,2.5rem)] font-semibold tracking-[-0.03em]">{p.name}</h3>
              <p className="font-serif text-xl italic text-[#1d1b17]/70">{p.tagline}</p>
              <ul className="mt-5 space-y-2 text-[14.5px] leading-relaxed">
                {p.points.map((x) => (
                  <li key={x} className="grid grid-cols-[1rem_1fr]">
                    <span className="text-[#b8321f]">§</span>
                    <span>{x}</span>
                  </li>
                ))}
              </ul>
            </div>
            <dl className="grid grid-cols-3 border-t-2 border-[#1d1b17]">
              {p.metrics.map((m, i) => (
                <div key={m.v} className={`px-5 py-4 ${i ? "border-l border-[#1d1b17]/30" : ""}`}>
                  <dt className="sr-only">{m.v}</dt>
                  <dd className="font-serif text-[2.1rem] leading-none">{m.k}</dd>
                  <dd className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#1d1b17]/60">{m.v}</dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-wrap gap-x-5 gap-y-1 border-t border-[#1d1b17]/30 px-5 py-3 font-mono text-[11px] uppercase tracking-[0.14em]">
              <Link href={`/projects/${p.slug === "rag" ? "local-rag-chatbot" : p.slug}`} className="underline-offset-4 hover:underline">
                Full case study →
              </Link>
              {p.href && (
                <a href={p.href} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">
                  Source ↗
                </a>
              )}
            </div>
          </article>
        ))}
      </div>

      <div className="mt-14 grid gap-10 lg:grid-cols-2">
        <div>
          <h3 className="mb-3 font-mono text-[10px] uppercase tracking-[0.18em] text-[#1d1b17]/55">Lapsed and archived policies</h3>
          <ul className="border-t border-[#1d1b17]/20">
            {DATA.archive.map((a) => (
              <li key={a.name} className="grid grid-cols-[1fr_auto] gap-4 border-b border-[#1d1b17]/20 py-3 text-[15px]">
                <a href={a.href} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">
                  {a.name} <span className="text-[#1d1b17]/55">· {a.what}</span>
                </a>
                <span className="font-mono text-[12px] text-[#1d1b17]/55">{a.year}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-3 font-mono text-[10px] uppercase tracking-[0.18em] text-[#1d1b17]/55">Covered instruments</h3>
          <div className="space-y-4 border-t border-[#1d1b17]/20 pt-4">
            {Object.entries(DATA.skills).map(([k, v]) => (
              <p key={k} className="text-[15px] leading-relaxed">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#b8321f]">{k}. </span>
                {v.join(", ")}.
              </p>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}

function Endorsement() {
  const sigRef = useRef<HTMLDivElement>(null);
  const signed = useInView(sigRef, { once: true, margin: "-20% 0px" });
  const [copied, setCopied] = useState(false);

  return (
    <Section id="endorsement" n="V" title="Endorsement & signature" kicker="Add yourself to the policy. Tear off the slip below, or just send an email.">
      {/* the tear-off slip */}
      <div className="relative border-2 border-dashed border-[#1d1b17]/60 p-6 sm:p-10">
        <span aria-hidden className="absolute -top-3 left-6 bg-[#efe9dc] px-2 text-lg leading-none">
          {"\u2702\uFE0E"}
        </span>
        <div className="grid gap-10 lg:grid-cols-[1fr_auto]">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#1d1b17]/55">Return to</div>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(DATA.email).then(() => {
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1600);
                });
              }}
              className="mt-2 block text-left font-serif text-[clamp(1.35rem,3.4vw,2.6rem)] [overflow-wrap:anywhere] leading-tight underline decoration-[#b8321f] decoration-2 underline-offset-[6px] hover:text-[#b8321f]"
            >
              {DATA.email}
            </button>
            <div className="mt-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#1d1b17]/55">{copied ? "Copied to clipboard" : "Click to copy"}</div>

            <div className="mt-10 flex flex-wrap gap-3 font-mono text-[12px] uppercase tracking-[0.14em]">
              {[
                ["GitHub", DATA.links.github],
                ["LinkedIn", DATA.links.linkedin],
                ["Resume PDF", DATA.links.resume],
              ].map(([k, href]) => (
                <a key={k} href={href} target="_blank" rel="noopener noreferrer" className="border-[1.5px] border-[#1d1b17] px-4 py-2 hover:bg-[#1d1b17] hover:text-[#efe9dc]">
                  {k} ↗
                </a>
              ))}
            </div>
          </div>

          <div ref={sigRef} className="relative w-full max-w-[380px] self-end">
            <svg viewBox="0 0 380 110" className="w-full" aria-label={`Signed, ${DATA.name}`} role="img">
              <text
                x="8"
                y="78"
                className={`policy-sig font-serif italic ${signed ? "is-signed" : ""}`}
                fontSize="64"
                fill="transparent"
                stroke="#1d1b17"
                strokeWidth="0.9"
              >
                Ishaan Jamwal
              </text>
            </svg>
            <div className="border-t border-[#1d1b17] pt-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#1d1b17]/60">
              Authorized representative
            </div>
            <motion.div
              aria-hidden
              initial={{ scale: 2.6, opacity: 0, rotate: -28 }}
              animate={signed ? { scale: 1, opacity: 0.88, rotate: -11 } : {}}
              transition={{ delay: 1.6, type: "spring", stiffness: 520, damping: 18 }}
              className="pointer-events-none absolute -right-2 -top-14 border-[3px] border-[#b8321f] px-4 py-1.5 font-mono text-[26px] font-bold uppercase tracking-[0.2em] text-[#b8321f] mix-blend-multiply sm:-right-6"
              style={{ boxShadow: "inset 0 0 0 2px #efe9dc, inset 0 0 0 4px #b8321f" }}
            >
              Bound
            </motion.div>
          </div>
        </div>

        <div className="mt-10 grid items-end gap-6 sm:grid-cols-[1fr_220px]">
          <p className="font-mono text-[10px] uppercase leading-relaxed tracking-[0.16em] text-[#1d1b17]/55">
            Policy No. IJ-2026-0001 · {DATA.location} · issued from source at github.com/Jamwali/MagicPortfolio
          </p>
          <div className="text-[#1d1b17]">
            <Barcode value="IJ-2026-0001" />
          </div>
        </div>
      </div>
    </Section>
  );
}

function FinePrint() {
  const s = DATA.support;
  return (
    <footer className="border-t-2 border-[#1d1b17] pb-16 pt-6">
      <div className="grid gap-6 text-[10.5px] leading-relaxed text-[#1d1b17]/60 sm:grid-cols-3">
        <p>
          <span className="font-semibold text-[#1d1b17]/80">Endorsement 7(b): Prior acts.</span> {s.role}, {s.company}, {s.when}. {s.summary}
        </p>
        <p>
          <span className="font-semibold text-[#1d1b17]/80">Exclusions.</span> This is not an insurance policy and provides no coverage of any kind. No
          actuaries were consulted. The quote is real in the sense that the email is.
        </p>
        <p>
          <span className="font-semibold text-[#1d1b17]/80">Other forms.</span> Prefer particles?{" "}
          <Link href="/" className="underline underline-offset-2 hover:text-[#b8321f]">
            The 3D edition
          </Link>{" "}
          is the default site. Press Ctrl/⌘ + P for a print-ready copy of this one.
        </p>
      </div>
    </footer>
  );
}

export function Policy() {
  return (
    <div className="policy min-h-screen bg-[#efe9dc] text-[#1d1b17] selection:bg-[#b8321f] selection:text-[#efe9dc]">
      <style>{`
        .policy-sig { stroke-dasharray: 900; stroke-dashoffset: 900; }
        .policy-sig.is-signed { animation: sign 1.5s cubic-bezier(.6,.1,.3,1) forwards, ink .5s 1.3s forwards; }
        @keyframes sign { to { stroke-dashoffset: 0; } }
        @keyframes ink { to { fill: #1d1b17; } }
        @media (prefers-reduced-motion: reduce) {
          .policy-sig { stroke-dashoffset: 0; fill: #1d1b17; animation: none !important; }
        }
        @media print {
          body { background: #fff !important; }
          .policy { background: #fff !important; }
          .policy section { break-inside: avoid-page; padding-bottom: 2rem !important; }
        }
      `}</style>
      <Lifecycle />
      <main className="mx-auto max-w-[1080px] overflow-x-clip px-5 sm:px-8">
        <Declarations />
        <Quote />
        <Issuance />
        <Renewal />
        <Endorsement />
        <FinePrint />
      </main>
    </div>
  );
}
