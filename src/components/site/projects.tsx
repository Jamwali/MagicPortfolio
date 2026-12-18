"use client";

import { DATA } from "@/data/resume";
import { Label, Reveal, SectionHead } from "./chrome";
import Link from "next/link";

// featured project → its long-form page in src/data/case-studies.ts
const CASE_STUDY: Record<string, string> = { nexderm: "nexderm", rag: "local-rag-chatbot" };

export function Projects() {
  return (
    <section id="projects" data-formation="2" data-dim="0.55" data-offset="3.5" className="relative scroll-mt-20 py-24">
      <SectionHead n="02" title={<>Things I built <span className="font-serif font-normal italic text-bone/60">after hours</span></>} meta="2 featured · 4 archived" />

      <div className="space-y-6">
        {DATA.projects.map((p, i) => (
          <Reveal key={p.slug}>
            <article className="group grid gap-8 border border-border bg-ink/80 p-6 transition-colors hover:border-hot/50 sm:p-10 md:grid-cols-12">
              <div className="md:col-span-5">
                <Label>
                  <span className="text-hot">{String(i + 1).padStart(2, "0")}</span> · {p.when}
                </Label>
                <h3 className="mt-4 font-display text-5xl font-semibold tracking-[-0.045em] sm:text-6xl">{p.name}</h3>
                <p className="mt-2 font-serif text-2xl italic text-bone/70">{p.tagline}</p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {p.stack.map((s) => (
                    <span key={s} className="border border-border px-2 py-1 font-mono text-[11px] text-bone/80">
                      {s}
                    </span>
                  ))}
                </div>
                <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-[0.16em]">
                  {CASE_STUDY[p.slug] && (
                    <Link href={`/projects/${CASE_STUDY[p.slug]}`} className="text-bone hover:text-hot">
                      Case study →
                    </Link>
                  )}
                  {p.href ? (
                    <a href={p.href} target="_blank" rel="noopener noreferrer" className="text-hot hover:underline">
                      Source on GitHub ↗
                    </a>
                  ) : (
                    <a href="#ask" className="text-hot hover:underline">
                      Try the retrieval step below ↓
                    </a>
                  )}
                </div>
              </div>

              <ul className="space-y-4 md:col-span-4">
                {p.points.map((pt) => (
                  <li key={pt} className="flex gap-4 text-[15px] leading-relaxed text-bone/75">
                    <span className="mt-[0.7em] h-px w-3 shrink-0 bg-hot" />
                    {pt}
                  </li>
                ))}
              </ul>

              <dl className="grid grid-cols-3 gap-4 border-t border-border pt-6 md:col-span-3 md:grid-cols-1 md:border-l md:border-t-0 md:pl-8 md:pt-0">
                {p.metrics.map((m) => (
                  <div key={m.v}>
                    <dt className="font-display text-3xl font-semibold tabular-nums tracking-[-0.03em] text-bone sm:text-4xl">{m.k}</dt>
                    <dd className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">{m.v}</dd>
                  </div>
                ))}
              </dl>
            </article>
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-16">
        <Label>Archive</Label>
        <table className="mt-4 w-full border-t border-border font-mono text-[12px]">
          <tbody>
            {DATA.archive.map((a) => (
              <tr key={a.name} className="border-b border-border transition-colors hover:bg-white/[0.03]">
                <td className="py-3 pr-4 text-bone">{a.name}</td>
                <td className="hidden py-3 pr-4 text-muted-foreground sm:table-cell">{a.what}</td>
                <td className="py-3 pr-4 text-muted-foreground">{a.year}</td>
                <td className="py-3 text-right">
                  {a.live && (
                    <a href={a.live} target="_blank" rel="noopener noreferrer" className="mr-4 text-hot hover:underline">
                      live↗
                    </a>
                  )}
                  <a href={a.href} target="_blank" rel="noopener noreferrer" className="text-bone/70 hover:text-hot">
                    src↗
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Reveal>
    </section>
  );
}
