"use client";

import dynamic from "next/dynamic";
import { DATA } from "@/data/resume";
import { Label, Reveal } from "./chrome";

const DitherPhoto = dynamic(() => import("@/components/three/dither-photo"), {
  ssr: false,
  loading: () => <div className="aspect-[1400/1021] w-full animate-pulse bg-white/[0.03]" />,
});

export function About() {
  return (
    <section data-formation="3" data-dim="0.28" data-offset="-4" className="relative grid gap-12 py-32 md:grid-cols-12 md:py-44">
      <Reveal className="md:col-span-5">
        <Label>
          <span className="text-hot">[00]</span> About
        </Label>
        <p className="mt-8 font-display text-2xl font-medium leading-[1.2] tracking-[-0.02em] sm:text-[2rem]">
          I studied Computer Science at McMaster and now work as a systems developer at Cooperators in Burlington.
        </p>
        <div className="mt-8 space-y-5 text-[15px] leading-relaxed text-bone/70">
          <p>
            Most of my day is Java, Gosu, and the integrations that move policy data between PolicyCenter and the systems around it:
            REST and SOAP services, messaging, and batch jobs. The rest is unit tests and chasing defects through SIT and UAT.
          </p>
          <p>
            Outside of work I build with machine learning: a skin disease classifier trained on 36.7k images, and a RAG chatbot that
            runs entirely offline. Both are further down this page.
          </p>
        </div>
        <dl className="mt-10 grid grid-cols-2 gap-y-4 border-t border-border pt-6 font-mono text-[11px] uppercase tracking-[0.14em]">
          <dt className="text-muted-foreground">Degree</dt>
          <dd>{DATA.education.degree}</dd>
          <dt className="text-muted-foreground">School</dt>
          <dd>
            {DATA.education.school}, {DATA.education.end.slice(-4)}
          </dd>
          <dt className="text-muted-foreground">Based in</dt>
          <dd>{DATA.location}</dd>
        </dl>
      </Reveal>

      <Reveal delay={0.1} className="md:col-span-6 md:col-start-7">
        <div className="border border-border p-2">
          <DitherPhoto src="/ishaan.jpg" alt="Ishaan smiling and holding up two peace signs" />
        </div>
        <div className="mt-3 flex justify-between gap-4">
          <Label>fig. 1: me, mid peace sign</Label>
          <Label className="text-right">
            <span className="hidden sm:inline">hover</span>
            <span className="sm:hidden">tap</span> to see through the dither
          </Label>
        </div>
      </Reveal>
    </section>
  );
}
