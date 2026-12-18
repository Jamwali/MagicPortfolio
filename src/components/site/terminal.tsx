"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { scene, type Formation } from "@/components/three/scene-state";
import { DATA } from "@/data/resume";

type Line = { kind: "in" | "out"; text: string };

const HELP = `commands
  whoami        short version
  work          git log, roughly
  projects      what I've built
  skills        the toolbox
  contact       email + links
  resume        open the PDF
  morph <0-3>   force the particle cloud (name|terrain|clusters|sphere)
  clear / exit`;

const answers: Record<string, string> = {
  help: HELP,
  whoami: DATA.description,
  work: [...DATA.work.map((w) => `${w.start} → ${w.end}  ${w.role} @ ${w.company}`), `${DATA.support.when}  ${DATA.support.role} @ ${DATA.support.company}`].join("\n"),
  projects: [...DATA.projects.map((p) => `* ${p.name.padEnd(18)} ${p.tagline}`), ...DATA.archive.map((a) => `  ${a.name.padEnd(18)} ${a.what}`)].join("\n"),
  skills: Object.entries(DATA.skills).map(([g, l]) => `${g.padEnd(11)} ${l.join(", ")}`).join("\n"),
  contact: `email     ${DATA.email}\ngithub    ${DATA.links.github}\nlinkedin  ${DATA.links.linkedin}`,
  ls: "about.md  work/  projects/  resume.pdf  shaders/",
  "ls shaders": "particles.vert  particles.frag  dither.frag",
  sudo: "ishaan is not in the sudoers file. This incident will be reported.",
};

export function Terminal({ open, setOpen }: { open: boolean; setOpen: (o: boolean) => void }) {
  const [lines, setLines] = useState<Line[]>([{ kind: "out", text: "ishaan.sh. type 'help'." }]);
  const [value, setValue] = useState("");
  const [hist, setHist] = useState<string[]>([]);
  const [hi, setHi] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      const typingElsewhere = el?.tagName === "INPUT" && el !== input.current;
      if ((e.key === "`" || e.key === "~") && !typingElsewhere) {
        e.preventDefault();
        setOpen(!open);
      } else if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  useEffect(() => {
    if (open) setTimeout(() => input.current?.focus(), 60);
  }, [open]);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight });
  }, [lines]);

  const run = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    const out = (text: string) => setLines((l) => [...l, { kind: "in", text: raw }, { kind: "out", text }]);
    if (cmd) setHist((h) => [...h, raw]);
    setHi(-1);
    if (!cmd) return setLines((l) => [...l, { kind: "in", text: "" }]);
    if (cmd === "clear") return setLines([]);
    if (cmd === "exit") return setOpen(false);
    if (cmd === "resume") {
      window.open(DATA.links.resume, "_blank");
      return out("opening resume.pdf…");
    }
    const m = cmd.match(/^morph\s+([0-3])$/);
    if (m) {
      scene.formation = Number(m[1]) as Formation;
      scene.dim = 1;
      return out(`formation → ${["name", "terrain", "clusters", "sphere"][Number(m[1])]} (until you scroll)`);
    }
    if (cmd.startsWith("sudo")) return out(answers.sudo);
    out(answers[cmd] ?? `zsh: command not found: ${cmd}`);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ y: "110%" }}
          animate={{ y: 0 }}
          exit={{ y: "110%" }}
          transition={{ type: "spring", stiffness: 280, damping: 32 }}
          className="fixed inset-x-0 bottom-0 z-50 mx-auto max-w-3xl px-3 pb-3"
        >
          <div className="border border-hot/50 bg-[#0d0d0f]/95 shadow-[0_0_60px_-20px_hsl(var(--hot))] backdrop-blur">
            <div className="flex items-center justify-between border-b border-border px-4 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              <span>ishaan@hamilton: ~</span>
              <button onClick={() => setOpen(false)} className="hover:text-bone">
                esc ✕
              </button>
            </div>
            <div ref={scroller} onClick={() => input.current?.focus()} className="h-72 overflow-y-auto px-4 py-3 font-mono text-[13px] leading-relaxed">
              {lines.map((l, i) => (
                <div key={i} className="whitespace-pre-wrap">
                  {l.kind === "in" ? (
                    <>
                      <span className="text-hot">❯ </span>
                      {l.text}
                    </>
                  ) : (
                    <span className="text-bone/60">{l.text}</span>
                  )}
                </div>
              ))}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  run(value);
                  setValue("");
                }}
                className="flex items-center"
              >
                <span className="text-hot">❯&nbsp;</span>
                <input
                  ref={input}
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowUp" && hist.length) {
                      e.preventDefault();
                      const n = hi < 0 ? hist.length - 1 : Math.max(0, hi - 1);
                      setHi(n);
                      setValue(hist[n]);
                    }
                    if (e.key === "ArrowDown" && hi >= 0) {
                      e.preventDefault();
                      const n = hi + 1;
                      setHi(n >= hist.length ? -1 : n);
                      setValue(n >= hist.length ? "" : hist[n]);
                    }
                  }}
                  spellCheck={false}
                  autoComplete="off"
                  aria-label="Terminal command"
                  className="flex-1 bg-transparent caret-hot outline-none"
                />
              </form>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
