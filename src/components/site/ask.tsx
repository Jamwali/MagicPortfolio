"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { buildDocs, buildIndex, pca3, search, tokenize, type Kind } from "@/lib/retrieval";
import { cn } from "@/lib/utils";
import { Label, Reveal, SectionHead } from "./chrome";

const EmbeddingSpace = dynamic(() => import("@/components/three/embedding-space"), {
  ssr: false,
  loading: () => <div className="size-full animate-pulse bg-white/[0.02]" />,
});

const SUGGESTIONS = ["What has he built with PyTorch?", "Guidewire", "LLM latency", "AWS", "unit testing", "databases"];

const KIND_DOT: Record<Kind, string> = {
  work: "bg-bone",
  project: "bg-hot",
  skills: "bg-[#8f8b82]",
  education: "bg-[#c9c2b4]",
  about: "bg-[#5f5c56]",
};

function Highlight({ text, terms }: { text: string; terms: Set<string> }) {
  return (
    <>
      {text.split(/(\s+)/).map((w, i) => {
        const t = tokenize(w);
        const hit = t.length > 0 && t.some((x) => terms.has(x));
        return hit ? (
          <mark key={i} className="bg-hot/20 text-bone">
            {w}
          </mark>
        ) : (
          <span key={i}>{w}</span>
        );
      })}
    </>
  );
}

export function Ask() {
  const { index, points, project } = useMemo(() => {
    const index = buildIndex(buildDocs());
    const { project } = pca3(index.vecs);
    const raw = index.vecs.map(project);
    const max = Math.max(...raw.flat().map(Math.abs)) || 1;
    const scale = 2.4 / max;
    const points = raw.map((p) => p.map((x) => x * scale) as [number, number, number]);
    return { index, points, project: (v: Float32Array) => project(v).map((x) => x * scale) as [number, number, number] };
  }, []);

  const [q, setQ] = useState(SUGGESTIONS[0]);
  const [hover, setHover] = useState<number | null>(null);

  const hits = useMemo(() => (q.trim() ? search(index, q, 5) : []), [index, q]);
  const terms = useMemo(() => new Set(tokenize(q)), [q]);
  const queryPos = useMemo(() => (hits.length ? project(index.embed(q)) : null), [hits, index, project, q]);
  const hovered = hover !== null ? index.docs[hover] : null;

  return (
    <section id="ask" data-formation="2" data-dim="0.12" className="relative scroll-mt-20 py-24">
      <SectionHead n="03" title="Ask my resume" meta="retrieval only · no LLM · no server" />

      <Reveal className="mb-10 grid gap-6 md:grid-cols-12">
        <p className="text-[15px] leading-relaxed text-bone/70 md:col-span-6 md:col-start-4">
          My RAG chatbot pulls the 5 most similar chunks before the language model sees the question. This is that retrieval step,
          running on my resume in your browser: every bullet becomes a TF-IDF vector, your question is scored by cosine similarity,
          and the space is squashed to 3D with PCA so you can see it.{" "}
          <span className="text-bone">{index.docs.length} chunks, {index.vocab.size} dimensions → 3.</span>
        </p>
      </Reveal>

      <Reveal className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <form onSubmit={(e) => e.preventDefault()} className="flex items-center gap-3 border border-hot/50 bg-ink px-4 py-3 focus-within:border-hot">
            <span className="font-mono text-hot">›</span>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="ask about a skill, a project, a job…"
              aria-label="Search my resume"
              spellCheck={false}
              className="w-full bg-transparent font-mono text-sm outline-none placeholder:text-muted-foreground"
            />
          </form>
          <div className="mt-3 flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => setQ(s)}
                className={cn(
                  "border px-2 py-1 font-mono text-[11px] transition-colors",
                  q === s ? "border-hot text-hot" : "border-border text-muted-foreground hover:text-bone"
                )}
              >
                {s}
              </button>
            ))}
          </div>

          <ol className="mt-6 space-y-2">
            {hits.length === 0 && (
              <li className="border border-dashed border-border p-4 font-mono text-xs text-muted-foreground">
                0 results. Nothing in the resume shares a term with that query.
              </li>
            )}
            {hits.map((h, i) => (
              <li
                key={h.doc.id}
                onMouseEnter={() => setHover(h.doc.id)}
                onMouseLeave={() => setHover(null)}
                className={cn("border border-border bg-ink/90 p-4 transition-colors", hover === h.doc.id && "border-hot/60")}
              >
                <div className="flex items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.12em]">
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <span className="text-hot">#{i + 1}</span>
                    <span className={cn("size-1.5 rounded-full", KIND_DOT[h.doc.kind])} />
                    {h.doc.source}
                  </span>
                  <span className="tabular-nums text-bone">{h.score.toFixed(3)}</span>
                </div>
                <div className="mt-2 h-px w-full bg-border">
                  <div className="h-px bg-hot" style={{ width: `${Math.min(100, h.score * 100)}%` }} />
                </div>
                <p className="mt-3 text-sm leading-relaxed text-bone/70">
                  <Highlight text={h.doc.text} terms={terms} />
                </p>
              </li>
            ))}
          </ol>
        </div>

        <div className="relative h-[420px] border border-border bg-ink/60 lg:sticky lg:top-24 lg:col-span-7 lg:h-[620px]">
          <EmbeddingSpace points={points} kinds={index.docs.map((d) => d.kind)} hits={hits} query={queryPos} hover={hover} setHover={setHover} />
          <div className="pointer-events-none absolute left-4 top-4 flex flex-wrap gap-x-4 gap-y-1">
            {(Object.keys(KIND_DOT) as Kind[]).map((k) => (
              <Label key={k} className="flex items-center gap-1.5">
                <span className={cn("size-1.5 rounded-full", KIND_DOT[k])} />
                {k}
              </Label>
            ))}
          </div>
          <div className="pointer-events-none absolute inset-x-4 bottom-4">
            {hovered ? (
              <p className="max-w-lg border border-border bg-ink/95 p-3 text-xs leading-relaxed text-bone/80">
                <span className="mb-1 block font-mono text-[10px] uppercase tracking-[0.14em] text-hot">{hovered.source}</span>
                {hovered.text}
              </p>
            ) : (
              <Label>drag to orbit · hover a point to read it</Label>
            )}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
