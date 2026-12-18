// Morph targets for the particle field. Every generator returns N xyz triples.
// All randomness is seeded so the shapes are identical on every load.

export function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gauss(r: () => number) {
  // Box–Muller
  const u = Math.max(r(), 1e-9);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r());
}

/** Rasterise text on a 2D canvas, then sample lit pixels. Result is ~10 units wide, centred. */
export function nameTarget(n: number, lines: string[], fontFamily: string): Float32Array {
  const fontPx = 220;
  const lineH = fontPx * 0.92;
  const c = document.createElement("canvas");
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  const font = `800 ${fontPx}px ${fontFamily}`;
  ctx.font = font;
  const w = Math.ceil(Math.max(...lines.map((l) => ctx.measureText(l).width))) + 40;
  const h = Math.ceil(lineH * lines.length) + 40;
  c.width = w;
  c.height = h;
  ctx.font = font;
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  lines.forEach((l, i) => ctx.fillText(l, w / 2, 20 + lineH * (i + 0.5)));

  const data = ctx.getImageData(0, 0, w, h).data;
  const lit: number[] = [];
  for (let y = 0; y < h; y += 2) {
    for (let x = 0; x < w; x += 2) {
      if (data[(y * w + x) * 4 + 3] > 140) lit.push(x, y);
    }
  }

  const out = new Float32Array(n * 3);
  const r = mulberry32(7);
  const scale = 10 / w;
  const count = lit.length / 2;
  for (let i = 0; i < n; i++) {
    const j = Math.floor(r() * count) * 2;
    out[i * 3] = (lit[j] + r() * 2 - w / 2) * scale;
    out[i * 3 + 1] = -(lit[j + 1] + r() * 2 - h / 2) * scale;
    out[i * 3 + 2] = gauss(r) * 0.12;
  }
  return out;
}

// Cheap 2D value noise + fbm for the terrain.
function valueNoise(seed: number) {
  const r = mulberry32(seed);
  const perm = new Float32Array(256 * 256).map(() => r());
  const at = (x: number, y: number) => perm[((y & 255) << 8) | (x & 255)];
  const smooth = (t: number) => t * t * (3 - 2 * t);
  return (x: number, y: number) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = smooth(x - xi), yf = smooth(y - yi);
    const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1);
    return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
  };
}

/** A point-cloud heightfield: a nod to the geophysical datasets at MoMacMo. */
export function terrainTarget(n: number): Float32Array {
  const noise = valueNoise(3);
  const side = Math.ceil(Math.sqrt(n));
  const size = 16;
  const out = new Float32Array(n * 3);
  const r = mulberry32(11);
  for (let i = 0; i < n; i++) {
    const gx = (i % side) / side, gz = Math.floor(i / side) / side;
    const x = (gx - 0.5) * size + (r() - 0.5) * 0.04;
    const z = (gz - 0.5) * size * 0.75;
    let hgt = 0, amp = 1, f = 0.18;
    for (let o = 0; o < 5; o++) {
      hgt += noise(x * f + 40, z * f + 40) * amp;
      amp *= 0.5;
      f *= 2.1;
    }
    out[i * 3] = x;
    out[i * 3 + 1] = (hgt - 0.9) * 2.2 - 1.2;
    out[i * 3 + 2] = z;
  }
  return out;
}

/** Seven gaussian clusters plus label noise: a stand-in for an embedding plot of NexDerm's classes. */
export function clusterTarget(n: number): Float32Array {
  const r = mulberry32(21);
  const k = 7;
  const centres = Array.from({ length: k }, (_, i) => {
    const a = (i / k) * Math.PI * 2 + 0.4;
    const rad = 2.4 + r() * 1.2;
    return [Math.cos(a) * rad, (r() - 0.5) * 2.6, Math.sin(a) * rad * 0.8];
  });
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    if (r() < 0.07) {
      // label noise / outliers
      out[i * 3] = (r() - 0.5) * 9;
      out[i * 3 + 1] = (r() - 0.5) * 6;
      out[i * 3 + 2] = (r() - 0.5) * 6;
      continue;
    }
    const c = centres[i % k];
    const s = 0.35 + (i % k) * 0.05;
    out[i * 3] = c[0] + gauss(r) * s;
    out[i * 3 + 1] = c[1] + gauss(r) * s;
    out[i * 3 + 2] = c[2] + gauss(r) * s;
  }
  return out;
}

/** Fibonacci sphere with a little shell thickness. */
export function sphereTarget(n: number, radius = 3.1): Float32Array {
  const r = mulberry32(31);
  const out = new Float32Array(n * 3);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const rr = Math.sqrt(1 - y * y);
    const t = golden * i;
    const R = radius * (1 + gauss(r) * 0.02);
    out[i * 3] = Math.cos(t) * rr * R;
    out[i * 3 + 1] = y * R;
    out[i * 3 + 2] = Math.sin(t) * rr * R;
  }
  return out;
}
