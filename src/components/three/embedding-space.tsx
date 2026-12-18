"use client";

import { Html, Line, OrbitControls } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import type { Hit, Kind } from "@/lib/retrieval";

export const KIND_COLOR: Record<Kind, string> = {
  work: "#ece8df",
  project: "#ff5a1f",
  skills: "#8f8b82",
  education: "#c9c2b4",
  about: "#5f5c56",
};

type Props = {
  points: [number, number, number][];
  kinds: Kind[];
  hits: Hit[];
  query: [number, number, number] | null;
  hover: number | null;
  setHover: (i: number | null) => void;
};

function QueryNode({ at }: { at: [number, number, number] }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const s = 1 + Math.sin(clock.elapsedTime * 4) * 0.15;
    ref.current?.scale.setScalar(s);
  });
  return (
    <group position={at}>
      <mesh ref={ref}>
        <icosahedronGeometry args={[0.13, 1]} />
        <meshBasicMaterial color="#ffffff" wireframe />
      </mesh>
      <Html center distanceFactor={9} className="pointer-events-none select-none">
        <span className="whitespace-nowrap font-mono text-[10px] uppercase tracking-widest text-white/80">query</span>
      </Html>
    </group>
  );
}

function Axes() {
  const L = 2.6;
  const ax: [string, [number, number, number]][] = [
    ["pc1", [L, 0, 0]],
    ["pc2", [0, L, 0]],
    ["pc3", [0, 0, L]],
  ];
  return (
    <>
      {ax.map(([name, end]) => (
        <group key={name}>
          <Line points={[[0, 0, 0], end]} color="#ffffff" transparent opacity={0.14} lineWidth={1} />
          <Html position={end} center distanceFactor={10} className="pointer-events-none select-none">
            <span className="font-mono text-[9px] uppercase tracking-widest text-white/35">{name}</span>
          </Html>
        </group>
      ))}
    </>
  );
}

export default function EmbeddingSpace({ points, kinds, hits, query, hover, setHover }: Props) {
  const rank = new Map(hits.map((h, i) => [h.doc.id, i]));

  return (
    <Canvas camera={{ position: [4.2, 2.6, 5.2], fov: 42 }} dpr={[1, 2]} gl={{ antialias: true, alpha: true }}>
      <OrbitControls enableZoom={false} enablePan={false} autoRotate={hover === null} autoRotateSpeed={0.6} makeDefault />
      <Axes />
      {points.map((p, i) => {
        const r = rank.get(i);
        const isHit = r !== undefined;
        const isHover = hover === i;
        return (
          <group key={i} position={p}>
            <mesh
              onPointerOver={(e) => {
                e.stopPropagation();
                setHover(i);
              }}
              onPointerOut={() => setHover(null)}
            >
              <sphereGeometry args={[isHit ? 0.1 : 0.06, 16, 16]} />
              <meshBasicMaterial color={isHit ? "#ff5a1f" : KIND_COLOR[kinds[i]]} transparent opacity={isHit || isHover || hits.length === 0 ? 1 : 0.45} />
            </mesh>
            {isHit && (
              <Html center distanceFactor={9} position={[0, 0.24, 0]} className="pointer-events-none select-none">
                <span className="rounded-sm bg-[#ff5a1f] px-1 font-mono text-[10px] font-bold text-black">#{r! + 1}</span>
              </Html>
            )}
          </group>
        );
      })}
      {query && (
        <>
          <QueryNode at={query} />
          {hits.map((h) => (
            <Line
              key={h.doc.id}
              points={[query, points[h.doc.id]]}
              color="#ff5a1f"
              lineWidth={1 + h.score * 2.5}
              transparent
              opacity={0.35 + h.score * 0.6}
              dashed
              dashSize={0.08}
              gapSize={0.05}
            />
          ))}
        </>
      )}
    </Canvas>
  );
}
