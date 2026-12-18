"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FORMATION_LABEL, PARTICLES, scene, syncFormationFromScroll } from "./scene-state";
import { clusterTarget, mulberry32, nameTarget, sphereTarget, terrainTarget } from "./targets";


// Ashima Arts 3D simplex noise (MIT), trimmed.
const NOISE = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);
  vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
  float n_=.142857142857;vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.*x_);
  vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.+1.;vec4 s1=floor(b1)*2.+1.;vec4 sh=-step(h,vec4(0.));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m=m*m;
  return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;

const vertexShader = /* glsl */ `
uniform float uTime;
uniform vec4 uW;            // blend weights for the 4 formations
uniform float uNameScale;
uniform float uTurb;        // extra chaos while morphing
uniform vec2 uMouse;        // pointer, in NDC (-1..1)
uniform float uAspect;
uniform float uMouseStrength;
uniform float uSize;
uniform float uPixelRatio;
uniform float uDim;
uniform float uOffsetX;
uniform float uLift;        // raises the name above the hero copy

attribute vec3 aP0;
attribute vec3 aP1;
attribute vec3 aP2;
attribute vec3 aP3;
attribute float aRand;

varying float vAlpha;
varying float vHot;

${NOISE}

void main() {
  vec3 p = aP0 * uNameScale * uW.x + aP1 * uW.y + aP2 * uW.z + aP3 * uW.w;

  // each particle lags a little differently, so morphs look like flocking not tweening
  float t = uTime * 0.12;
  vec3 q = p * 0.32 + aRand * 4.0;
  vec3 drift = vec3(
    snoise(q + vec3(t, 0.0, 0.0)),
    snoise(q + vec3(0.0, t, 19.1)),
    snoise(q + vec3(31.7, 0.0, t))
  );
  p += drift * (0.035 + uTurb * (0.6 + aRand * 1.6));

  // terrain breathes
  p.y += uW.y * sin(p.x * 0.7 + uTime * 0.6) * cos(p.z * 0.5 + uTime * 0.4) * 0.22;

  p.x += uOffsetX;
  p.y += uLift * uW.x;

  vec4 mv = modelViewMatrix * vec4(p, 1.0);

  // Pointer push, measured on screen: one hole under the cursor whatever the cloud's rotation.
  // (Measuring in local space drilled a tube through rotated shapes: two holes on a sphere.)
  vec4 clip = projectionMatrix * mv;
  vec2 d = (clip.xy / clip.w - uMouse) * vec2(uAspect, 1.0);
  float f = smoothstep(0.36, 0.0, length(d)) * uMouseStrength;
  mv.xy += normalize(d + 1e-5) * f * 0.85 * (-mv.z / 12.0); // scale by depth: same size on screen
  mv.z += f * 0.9;

  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * uPixelRatio * (0.55 + aRand * 0.9) * (1.0 + f * 1.2) / -mv.z;

  vHot = clamp(step(0.955, aRand) + f * 1.4, 0.0, 1.0);
  vAlpha = uDim * (0.25 + 0.75 * aRand);
}`;

const fragmentShader = /* glsl */ `
uniform vec3 uCold;
uniform vec3 uHot;
varying float vAlpha;
varying float vHot;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float r = dot(c, c) * 4.0;
  if (r > 1.0) discard;
  float a = (1.0 - r);
  a *= a;
  gl_FragColor = vec4(mix(uCold, uHot, vHot), a * vAlpha);
}`;

function Field({ reducedMotion }: { reducedMotion: boolean }) {
  const points = useRef<THREE.Points>(null);
  const { size, camera } = useThree();
  const wide = size.width / size.height > 1.15;

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const rand = new Float32Array(PARTICLES);
    const r = mulberry32(99);
    for (let i = 0; i < PARTICLES; i++) rand[i] = r();
    const sphere = sphereTarget(PARTICLES);
    g.setAttribute("position", new THREE.BufferAttribute(sphere, 3));
    g.setAttribute("aP0", new THREE.BufferAttribute(sphere, 3)); // replaced once the font is ready
    g.setAttribute("aP1", new THREE.BufferAttribute(terrainTarget(PARTICLES), 3));
    g.setAttribute("aP2", new THREE.BufferAttribute(clusterTarget(PARTICLES), 3));
    g.setAttribute("aP3", new THREE.BufferAttribute(sphere, 3));
    g.setAttribute("aRand", new THREE.BufferAttribute(rand, 1));
    return g;
  }, []);

  // The name is rasterised from the real webfont, so wait for it; re-sample when the layout flips.
  useEffect(() => {
    let dead = false;
    const family = getComputedStyle(document.body).getPropertyValue("--font-display").trim() || "sans-serif";
    document.fonts.load(`800 100px ${family}`).finally(() => {
      if (dead) return;
      const lines = wide ? ["ISHAAN JAMWAL"] : ["ISHAAN", "JAMWAL"];
      geometry.setAttribute("aP0", new THREE.BufferAttribute(nameTarget(PARTICLES, lines, family), 3));
    });
    return () => {
      dead = true;
    };
  }, [wide, geometry]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uW: { value: new THREE.Vector4(1, 0, 0, 0) },
      uNameScale: { value: 1 },
      uTurb: { value: 2.4 }, // start scattered, settle into the name
      uMouse: { value: new THREE.Vector2(9, 9) },
      uAspect: { value: 1 },
      uMouseStrength: { value: 0 },
      uSize: { value: 30 },
      uPixelRatio: { value: 1 },
      uDim: { value: 1 },
      uOffsetX: { value: 0 },
      uLift: { value: 0 },
      // raw sRGB triples: ShaderMaterial output is not colour-managed
      uCold: { value: new THREE.Vector3(0.925, 0.91, 0.875) },
      uHot: { value: new THREE.Vector3(1.0, 0.353, 0.122) },
    }),
    []
  );

  useEffect(() => {
    if (reducedMotion) uniforms.uTurb.value = 0; // no fly-in
  }, [reducedMotion, uniforms]);

  const tmp = useMemo(
    () => ({
      ndc: new THREE.Vector2(),
      w: new THREE.Vector4(),
      prev: new THREE.Vector4(),
      spin: 0,
      frames: 0,
      acc: 0,
    }),
    []
  );

  useFrame((state, rawDt) => {
    if (rawDt <= 0) return; // first frame can report 0: dividing by it would NaN every particle
    const dt = Math.min(rawDt, 1 / 20);
    const u = uniforms;
    const k = (rate: number) => 1 - Math.exp(-dt * rate);

    u.uTime.value += dt * (reducedMotion ? 0.25 : 1);
    u.uPixelRatio.value = state.gl.getPixelRatio();

    // ease blend weights towards the active formation; turbulence spikes while they move
    const target = tmp.w.set(0, 0, 0, 0).setComponent(scene.formation, 1);
    const w = u.uW.value;
    const before = tmp.prev.copy(w);
    w.lerp(target, k(2.2));
    const moved = Math.abs(w.x - before.x) + Math.abs(w.y - before.y) + Math.abs(w.z - before.z) + Math.abs(w.w - before.w);
    u.uTurb.value = Math.max(u.uTurb.value * Math.exp(-dt * 1.6), (moved / dt) * 0.18);

    // fit the name to ~88% of the visible width at z=0
    const cam = camera as THREE.PerspectiveCamera;
    const visW = 2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * cam.position.z * cam.aspect;
    u.uNameScale.value = Math.min(visW * (wide ? 0.86 : 0.92), 14) / 10;
    const visH = visW / cam.aspect;
    u.uLift.value = visH * (wide ? 0.1 : 0.17);

    u.uDim.value += (scene.dim - u.uDim.value) * k(3);
    u.uOffsetX.value += (scene.offsetX - u.uOffsetX.value) * k(2.5);

    const obj = points.current!;
    tmp.spin += dt * 0.07 * (1 - w.x) * (reducedMotion ? 0.2 : 1);
    obj.rotation.y = tmp.spin * (1 - w.x) + scene.pointer.x * 0.1;
    obj.rotation.x = w.y * 0.42 - scene.pointer.y * 0.06;

    u.uAspect.value = cam.aspect;
    u.uMouse.value.lerp(tmp.ndc.set(scene.pointer.x, scene.pointer.y), k(14));
    // direct manipulation stays on under reduced motion; only ambient motion is calmed
    const wantMouse = scene.pointer.active ? 1 : 0;
    u.uMouseStrength.value += (wantMouse - u.uMouseStrength.value) * k(6);

    // HUD readouts, written straight to the DOM (no React re-render)
    tmp.frames++;
    tmp.acc += rawDt;
    if (tmp.acc > 0.5) {
      const fps = document.getElementById("hud-fps");
      if (fps) fps.textContent = String(Math.round(tmp.frames / tmp.acc));
      const form = document.getElementById("hud-formation");
      if (form) form.textContent = FORMATION_LABEL[scene.formation];
      tmp.frames = 0;
      tmp.acc = 0;
    }
  });

  return (
    <points ref={points} geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

export default function ParticleField() {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const move = (e: PointerEvent) => {
      scene.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      scene.pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
      scene.pointer.active = e.pointerType === "mouse" || e.pressure > 0;
    };
    const leave = () => (scene.pointer.active = false);
    const up = (e: PointerEvent) => e.pointerType !== "mouse" && leave();
    const scroll = () => syncFormationFromScroll();
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", move, { passive: true });
    window.addEventListener("pointerup", up);
    document.documentElement.addEventListener("pointerleave", leave);
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    scroll();
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", move);
      window.removeEventListener("pointerup", up);
      document.documentElement.removeEventListener("pointerleave", leave);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
      <Canvas
        camera={{ fov: 40, position: [0, 0, 12], near: 0.1, far: 60 }}
        dpr={[1, 1.75]}
        gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
        fallback={null}
      >
        <Field reducedMotion={reducedMotion} />
      </Canvas>
    </div>
  );
}
