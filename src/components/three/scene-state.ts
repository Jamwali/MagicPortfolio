// Mutable state shared between the DOM (scroll, pointer) and the WebGL render loop.
// Deliberately not React state: it changes every frame and nothing needs to re-render.

// One particle per image in the NexDerm training set.
export const PARTICLES = 36_700;

export type Formation = 0 | 1 | 2 | 3; // name, terrain, clusters, sphere

export const FORMATION_LABEL = ["name", "terrain", "clusters", "sphere"] as const;

export const scene = {
  formation: 0 as Formation,
  dim: 1, // 0..1 brightness, lowered behind body copy
  offsetX: 0, // world units, to push the cloud away from text columns
  pointer: { x: 0, y: 0, active: false },
};

/** Picks the [data-formation] section that covers the middle of the viewport. */
export function syncFormationFromScroll() {
  const mid = window.innerHeight * 0.5;
  const narrow = window.innerWidth < 900;
  const els = document.querySelectorAll<HTMLElement>("[data-formation]");
  for (const el of Array.from(els)) {
    const r = el.getBoundingClientRect();
    if (r.top <= mid && r.bottom >= mid) {
      scene.formation = Number(el.dataset.formation) as Formation;
      scene.dim = Number(el.dataset.dim ?? 1) * (narrow && el.dataset.dim ? 0.6 : 1);
      scene.offsetX = narrow ? 0 : Number(el.dataset.offset ?? 0);
      return;
    }
  }
}
