"use client";

import { motion } from "framer-motion";
import { PARTICLES } from "@/components/three/scene-state";
import { DATA } from "@/data/resume";

const rise = (d: number) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.6 + d },
});

export function Hero() {
  return (
    <section id="top" data-formation="0" data-dim="1" className="relative flex h-[100svh] min-h-[620px] flex-col justify-end pb-8">
      <h1 className="sr-only">
        {DATA.name}, {DATA.role} at {DATA.company}
      </h1>

      <div className="grid items-end gap-10 md:grid-cols-12">
        <motion.p {...rise(0)} className="max-w-2xl font-display text-[1.65rem] font-medium leading-[1.12] tracking-[-0.02em] sm:text-4xl md:col-span-8">
          Systems developer at <span className="text-hot">Cooperators</span>, shipping Guidewire PolicyCenter features in Java and
          Gosu. On the side I train <span className="font-serif text-[1.15em] italic">vision models</span> and run{" "}
          <span className="font-serif text-[1.15em] italic">LLMs locally</span>.
        </motion.p>

        <motion.dl {...rise(0.15)} className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 font-mono text-[11px] uppercase tracking-[0.14em] md:col-span-4 md:justify-self-end">
          <dt className="text-muted-foreground">particles</dt>
          <dd className="tabular-nums">{PARTICLES.toLocaleString("en-CA")}</dd>
          <dt className="text-muted-foreground">why that many</dt>
          <dd className="normal-case tracking-normal text-muted-foreground">one per image NexDerm trained on</dd>
          <dt className="text-muted-foreground">formation</dt>
          <dd id="hud-formation" className="text-hot">name</dd>
          <dt className="text-muted-foreground">fps</dt>
          <dd id="hud-fps" className="tabular-nums">--</dd>
          <dt className="text-muted-foreground">input</dt>
          <dd className="caret">move your cursor</dd>
        </motion.dl>
      </div>

      <motion.div {...rise(0.3)} className="mt-10 flex items-center justify-between border-t border-border pt-4 font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
        <span>{DATA.location}</span>
        <span className="hidden sm:inline">Scroll: the cloud follows along</span>
        <span>↓</span>
      </motion.div>
    </section>
  );
}
