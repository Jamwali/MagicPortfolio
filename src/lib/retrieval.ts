// The retrieval half of a RAG pipeline, small enough to run in the browser:
// tokenize → TF-IDF → L2-normalised vectors → cosine top-k, plus a 3-component PCA
// so the vector space can be drawn. No LLM, no network.

import { DATA } from "@/data/resume";

export type Kind = "work" | "project" | "skills" | "education" | "about";
export type Doc = { id: number; kind: Kind; source: string; text: string };
export type Hit = { doc: Doc; score: number };

const STOP = new Set(
  "a an and are as at be by for from has have he i in is it its of on or that the this to was were with what which who how do does did you your my me about using used use over into across through than then their there these those through while can he his him has ishaan built build made tell show".split(" ")
);

// Tiny alias table so casual questions land on resume vocabulary.
const ALIAS: Record<string, string[]> = {
  ml: ["machine", "learning", "model"],
  ai: ["machine", "learning", "model", "llm"],
  llm: ["llm", "llama3", "ollama"],
  rag: ["retrieval", "augmented", "generation"],
  cloud: ["aws", "ec2"],
  test: ["unit", "test", "junit", "gunit"],
  testing: ["unit", "test", "junit", "gunit"],
  insurance: ["policy", "policycenter", "guidewire"],
  job: ["developer", "systems"],
  school: ["mcmaster", "university"],
  degree: ["mcmaster", "university", "computer", "science"],
  vision: ["computer", "vision", "image"],
  database: ["postgresql", "sql", "chromadb"],
  db: ["postgresql", "sql", "chromadb"],
};

export function tokenize(s: string): string[] {
  const raw = s.toLowerCase().replace(/[^a-z0-9+#/ ]+/g, " ").split(/[\s/]+/);
  const out: string[] = [];
  for (let t of raw) {
    if (!t || STOP.has(t)) continue;
    if (ALIAS[t]) {
      out.push(...ALIAS[t]);
      continue;
    }
    // crude stemming, good enough for a resume
    if (t.length > 4 && t.endsWith("ing")) t = t.slice(0, -3);
    else if (t.length > 3 && t.endsWith("ed")) t = t.slice(0, -2);
    else if (t.length > 3 && t.endsWith("s") && !t.endsWith("ss")) t = t.slice(0, -1);
    out.push(t);
  }
  return out;
}

export function buildDocs(): Doc[] {
  const docs: Omit<Doc, "id">[] = [];
  for (const w of DATA.work) {
    const src = `${w.role} · ${w.company}`;
    docs.push({ kind: "work", source: src, text: `${w.role} at ${w.company}, ${w.start} – ${w.end}, ${w.location}. Stack: ${w.stack.join(", ")}.` });
    for (const p of w.points) docs.push({ kind: "work", source: src, text: p });
  }
  const s = DATA.support;
  for (const p of s.points) docs.push({ kind: "work", source: `${s.role} · ${s.company}`, text: p });
  for (const p of DATA.projects) {
    docs.push({ kind: "project", source: p.name, text: `${p.name}: ${p.tagline}. Built with ${p.stack.join(", ")}.` });
    for (const pt of p.points) docs.push({ kind: "project", source: p.name, text: pt });
  }
  for (const a of DATA.archive) docs.push({ kind: "project", source: a.name, text: `${a.name}: ${a.what} (${a.year}).` });
  for (const [group, list] of Object.entries(DATA.skills)) {
    docs.push({ kind: "skills", source: `Skills · ${group}`, text: `${group}: ${list.join(", ")}.` });
  }
  const e = DATA.education;
  docs.push({ kind: "education", source: e.school, text: `${e.degree} at ${e.school}, ${e.start} – ${e.end}, ${e.location}.` });
  docs.push({ kind: "about", source: "About", text: `Based in ${DATA.location}. Reach me at ${DATA.email}, GitHub and LinkedIn.` });
  return docs.map((d, id) => ({ ...d, id }));
}

export type Index = {
  docs: Doc[];
  vocab: Map<string, number>;
  idf: Float32Array;
  vecs: Float32Array[];
  embed: (text: string) => Float32Array;
};

export function buildIndex(docs: Doc[]): Index {
  const toks = docs.map((d) => tokenize(`${d.source} ${d.text}`));
  const vocab = new Map<string, number>();
  const df: number[] = [];
  toks.forEach((ts) => {
    for (const t of Array.from(new Set(ts))) {
      if (!vocab.has(t)) {
        vocab.set(t, vocab.size);
        df.push(0);
      }
      df[vocab.get(t)!]++;
    }
  });
  const idf = new Float32Array(vocab.size);
  df.forEach((n, i) => (idf[i] = Math.log((1 + docs.length) / (1 + n)) + 1));

  const embedTokens = (ts: string[]) => {
    const v = new Float32Array(vocab.size);
    for (const t of ts) {
      const i = vocab.get(t);
      if (i !== undefined) v[i] += 1;
    }
    let norm = 0;
    for (let i = 0; i < v.length; i++) {
      v[i] = v[i] ? (1 + Math.log(v[i])) * idf[i] : 0; // sublinear tf
      norm += v[i] * v[i];
    }
    norm = Math.sqrt(norm) || 1;
    for (let i = 0; i < v.length; i++) v[i] /= norm;
    return v;
  };

  return { docs, vocab, idf, vecs: toks.map(embedTokens), embed: (text) => embedTokens(tokenize(text)) };
}

const dot = (a: Float32Array, b: Float32Array) => {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
};

export function search(index: Index, query: string, k = 5): Hit[] {
  const q = index.embed(query);
  return index.docs
    .map((doc, i) => ({ doc, score: dot(q, index.vecs[i]) }))
    .filter((h) => h.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
}

/** Top-3 principal components by power iteration with deflation. n≈40, d≈400: trivial. */
export function pca3(vecs: Float32Array[]) {
  const d = vecs[0].length;
  const mean = new Float32Array(d);
  for (const v of vecs) for (let i = 0; i < d; i++) mean[i] += v[i] / vecs.length;
  const X = vecs.map((v) => v.map((x, i) => x - mean[i]));
  const comps: Float32Array[] = [];
  for (let c = 0; c < 3; c++) {
    let v = new Float32Array(d).map((_, i) => Math.sin(i * 12.9898 + c * 78.233)); // deterministic start
    for (let it = 0; it < 80; it++) {
      const w = new Float32Array(d);
      for (const x of X) {
        const s = dot(x, v);
        for (let i = 0; i < d; i++) w[i] += s * x[i];
      }
      for (const p of comps) {
        const s = dot(w, p);
        for (let i = 0; i < d; i++) w[i] -= s * p[i];
      }
      const n = Math.sqrt(dot(w, w)) || 1;
      v = w.map((x) => x / n);
    }
    comps.push(v);
  }
  const project = (v: Float32Array) => comps.map((p) => {
    let s = 0;
    for (let i = 0; i < d; i++) s += (v[i] - mean[i]) * p[i];
    return s;
  }) as [number, number, number];
  return { project };
}
