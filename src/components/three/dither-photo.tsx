"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Suspense, useMemo, useRef } from "react";
import * as THREE from "three";

const vertexShader = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0); // full-screen quad, camera ignored
}`;

// Ordered (Bayer 8x8) dithering into ink / orange / paper, with a soft lens that
// reveals the real photo under the pointer.
const fragmentShader = /* glsl */ `
uniform sampler2D uTex;
uniform vec2 uRes;       // drawing-buffer size in px
uniform vec2 uMouse;     // uv
uniform float uReveal;   // 0..1
uniform float uCell;     // dither cell size in px
uniform float uTime;
varying vec2 vUv;

float bayer2(vec2 a) { a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
float bayer4(vec2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }
float bayer8(vec2 a) { return bayer4(0.5 * a) * 0.25 + bayer2(a); }

void main() {
  vec2 px = vUv * uRes;
  vec2 cell = floor(px / uCell);
  vec2 cuv = (cell + 0.5) * uCell / uRes;

  vec3 src = texture2D(uTex, cuv).rgb;
  float l = dot(src, vec3(0.299, 0.587, 0.114));
  l = clamp(pow(l, 0.75) * 1.35 - 0.04, 0.0, 1.0); // lift the dark venue lighting

  float th = bayer8(cell);
  vec3 ink = vec3(0.039, 0.039, 0.043);
  vec3 hot = vec3(1.0, 0.353, 0.122);
  vec3 paper = vec3(0.925, 0.91, 0.875);
  vec3 dith = l > th ? (l > th + 0.24 ? paper : hot) : ink;

  float d = distance(px, uMouse * uRes);
  float radius = min(uRes.x, uRes.y) * 0.28;
  float lens = smoothstep(radius, radius * 0.72, d) * uReveal;
  vec3 real = texture2D(uTex, vUv).rgb;

  // thin orange ring on the lens edge
  float ring = smoothstep(2.5, 0.0, abs(d - radius * 0.86)) * uReveal * 0.9;
  vec3 col = mix(dith, real, lens);
  col = mix(col, hot, ring);
  gl_FragColor = vec4(col, 1.0);
}`;

function Quad({ src, pointer }: { src: string; pointer: React.MutableRefObject<{ x: number; y: number; on: boolean }> }) {
  const tex = useLoader(THREE.TextureLoader, src);
  const { gl, size } = useThree();

  const uniforms = useMemo(() => {
    tex.colorSpace = THREE.NoColorSpace; // shader does its own maths on raw values
    tex.minFilter = THREE.LinearFilter;
    return {
      uTex: { value: tex },
      uRes: { value: new THREE.Vector2(1, 1) },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uReveal: { value: 0 },
      uCell: { value: 3 },
      uTime: { value: 0 },
    };
  }, [tex]);

  useFrame((_, dt) => {
    const dpr = gl.getPixelRatio();
    uniforms.uRes.value.set(size.width * dpr, size.height * dpr);
    uniforms.uCell.value = Math.max(2, Math.round(2.5 * dpr));
    const p = pointer.current;
    const m = uniforms.uMouse.value, e = 1 - Math.exp(-dt * 12);
    m.set(m.x + (p.x - m.x) * e, m.y + (p.y - m.y) * e);
    uniforms.uReveal.value += ((p.on ? 1 : 0) - uniforms.uReveal.value) * (1 - Math.exp(-dt * 6));
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader} uniforms={uniforms} />
    </mesh>
  );
}

export default function DitherPhoto({ src, alt }: { src: string; alt: string }) {
  const pointer = useRef({ x: 0.5, y: 0.5, on: false });

  const track = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    pointer.current.x = (e.clientX - r.left) / r.width;
    pointer.current.y = 1 - (e.clientY - r.top) / r.height;
  };

  return (
    <div
      role="img"
      aria-label={alt}
      className="relative aspect-[1400/1021] w-full cursor-crosshair overflow-hidden bg-[#0a0a0b]"
      onPointerMove={track}
      onPointerEnter={(e) => {
        track(e);
        pointer.current.on = true;
      }}
      onPointerLeave={(e) => e.pointerType === "mouse" && (pointer.current.on = false)}
      onPointerDown={(e) => {
        track(e);
        if (e.pointerType !== "mouse") pointer.current.on = !pointer.current.on;
      }}
    >
      <Canvas dpr={[1, 2]} gl={{ antialias: false }} frameloop="always" fallback={<img src={src} alt={alt} className="size-full object-cover" />}>
        <Suspense fallback={null}>
          <Quad src={src} pointer={pointer} />
        </Suspense>
      </Canvas>
    </div>
  );
}
