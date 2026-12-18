"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { About } from "@/components/site/about";
import { Ask } from "@/components/site/ask";
import { TopBar } from "@/components/site/chrome";
import { Contact, Skills } from "@/components/site/contact";
import { Hero } from "@/components/site/hero";
import { Projects } from "@/components/site/projects";
import { Terminal } from "@/components/site/terminal";
import { Work } from "@/components/site/work";

// WebGL is client-only and heavy; keep it out of the server render and the first JS chunk.
const ParticleField = dynamic(() => import("@/components/three/particle-field"), { ssr: false });

export default function Page() {
  const [term, setTerm] = useState(false);

  return (
    <>
      <ParticleField />
      <div aria-hidden className="crt pointer-events-none fixed inset-0 z-[1]" />
      <TopBar />
      <main className="relative z-10 mx-auto w-full max-w-[1500px] px-5 sm:px-8">
        <Hero />
        <About />
        <Work />
        <Projects />
        <Ask />
        <Skills />
        <Contact onTerminal={() => setTerm(true)} />
      </main>
      <Terminal open={term} setOpen={setTerm} />
    </>
  );
}
