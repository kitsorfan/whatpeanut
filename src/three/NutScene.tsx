import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { usePrefersReducedMotion } from '../hooks';
import type { NutId } from '../lib/nuts';
import { NutModel } from './models';
import { bokehTexture } from './shapes';

/*
 * Full-screen background: nuts drifting upwards through dark green fog, a few
 * glowing specks, and one big "feature" nut (the selected type) top-right that
 * scrolls away with the header. Everything bursts into a spin when a winner appears.
 */

interface SceneProps {
  nut: NutId;
  /** Increment to celebrate (e.g. a new winner) */
  celebrate: number;
}

const CAMERA_Z = 10;
const FOG = '#07170d';
const FEATURE_Z = 3;
const FIELD_TYPES: NutId[] = ['peanut', 'pistachio', 'almond', 'walnut', 'hazelnut'];

/** Page scroll, read every frame without re-rendering React. */
const scroll = { y: 0 };

/** Small seeded PRNG so the layout is the same on every visit. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Runs `fn` whenever `value` changes, but not on first render. */
function useOnChange(value: unknown, fn: () => void) {
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    fn();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
}

export default function NutScene({ nut, celebrate }: SceneProps) {
  const reduced = usePrefersReducedMotion();
  // Pointer events come from the page itself, so the canvas never blocks the UI.
  const [eventSource] = useState(() => document.getElementById('root') ?? undefined);

  useEffect(() => {
    const onScroll = () => {
      scroll.y = window.scrollY;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <Canvas
      flat
      dpr={[1, 1.5]}
      frameloop={reduced ? 'demand' : 'always'}
      camera={{ position: [0, 0, CAMERA_Z], fov: 45 }}
      eventSource={eventSource}
      eventPrefix="client"
      gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
    >
      <fog attach="fog" args={[FOG, 5.5, 24]} />
      <hemisphereLight args={['#d9ffe0', '#0a2a14', 0.9]} />
      <directionalLight position={[4, 6, 6]} intensity={2.3} color="#fff1d6" />
      {/* green rim light from behind gives every nut a pistachio glow */}
      <directionalLight position={[-6, -2, -5]} intensity={2.6} color="#5dff8a" />
      <ambientLight intensity={0.15} />
      <CameraDrift animate={!reduced} />
      <Bokeh animate={!reduced} />
      <Field nut={nut} celebrate={celebrate} animate={!reduced} />
      <Feature nut={nut} celebrate={celebrate} animate={!reduced} />
    </Canvas>
  );
}

/** Gentle parallax following the pointer (desktop) — the camera always looks at the centre. */
function CameraDrift({ animate }: { animate: boolean }) {
  useFrame((state) => {
    if (!animate) return;
    const cam = state.camera;
    cam.position.x = THREE.MathUtils.lerp(cam.position.x, state.pointer.x * 0.5, 0.03);
    cam.position.y = THREE.MathUtils.lerp(cam.position.y, state.pointer.y * 0.3, 0.03);
    cam.lookAt(0, 0, 0);
  });
  return null;
}

// ---------------------------------------------------------------- glowing specks

const BOKEH_BAND = 10; // the pattern repeats every 10 units, so it can scroll forever

function Bokeh({ animate }: { animate: boolean }) {
  const ref = useRef<THREE.Points>(null!);
  const { geo, tex } = useMemo(() => {
    const rand = mulberry32(7);
    const perBand = 34;
    const copies = [-20, -10, 0, 10];
    const pos = new Float32Array(perBand * copies.length * 3);
    const band = Array.from({ length: perBand }, () => [
      (rand() * 2 - 1) * 15,
      rand() * BOKEH_BAND,
      -12 + rand() * 15,
    ]);
    copies.forEach((offset, c) =>
      band.forEach(([x, y, z], i) => pos.set([x, y + offset, z], (c * perBand + i) * 3)),
    );
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return { geo: g, tex: bokehTexture() };
  }, []);

  useFrame((state, dt) => {
    const upp = state.viewport.height / state.size.height;
    ref.current.position.y = (scroll.y * upp * 0.12) % BOKEH_BAND;
    if (animate) ref.current.rotation.y += Math.min(dt, 0.05) * 0.012;
  });

  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial
        map={tex}
        color="#a6f08a"
        size={0.16}
        sizeAttenuation
        transparent
        opacity={0.55}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        fog={false}
      />
    </points>
  );
}

// ---------------------------------------------------------------- drifting nuts

interface Seed {
  x: number; // -1…1 of the visible half-width at that depth
  y: number; // -1…1 of the visible half-height at that depth
  z: number;
  scale: number;
  speed: number;
  spin: [number, number];
  rot: [number, number, number];
}

const SEEDS: Seed[] = (() => {
  const rand = mulberry32(42);
  return Array.from({ length: 26 }, () => ({
    x: rand() * 2 - 1,
    y: rand() * 2 - 1,
    z: -10 + rand() * 8.5,
    scale: 0.36 + rand() * 0.32,
    speed: 0.1 + rand() * 0.16,
    spin: [0.15 + rand() * 0.35, 0.2 + rand() * 0.4] as [number, number],
    rot: [rand() * 6, rand() * 6, rand() * 6] as [number, number, number],
  }));
})();

function Field({ nut, celebrate, animate }: SceneProps & { animate: boolean }) {
  const narrow = useThree((s) => s.size.width < 700);
  const count = narrow ? 14 : 24;
  const burst = useRef({ n: 0 });
  useOnChange(celebrate, () => {
    burst.current.n++;
  });

  // Half the nuts are the type you're buying, the rest is a mix of the others.
  const main: NutId = nut === 'custom' ? 'peanut' : nut;
  const others = FIELD_TYPES.filter((t) => t !== main);

  return (
    <>
      {SEEDS.slice(0, count).map((seed, i) => {
        const type = i % 2 === 0 ? main : others[(i >> 1) % others.length];
        return (
          <FieldNut key={`${i}-${type}`} seed={seed} type={type} index={i} burst={burst} animate={animate} />
        );
      })}
    </>
  );
}

function FieldNut({
  seed,
  type,
  index,
  burst,
  animate,
}: {
  seed: Seed;
  type: NutId;
  index: number;
  burst: { current: { n: number } };
  animate: boolean;
}) {
  const ref = useRef<THREE.Group>(null!);
  const st = useRef({
    y: 0,
    placed: false,
    pop: animate ? 0 : 1,
    popV: 0,
    wait: index * 0.035, // staggered pop-in
    seen: burst.current.n,
    boost: 0,
    hopAt: -1,
  });

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20);
    const s = st.current;
    const g = ref.current;
    const { viewport, size } = state;
    const depth = (CAMERA_Z - seed.z) / CAMERA_Z;
    const halfW = (viewport.width / 2) * depth + 1;
    const halfH = (viewport.height / 2) * depth + 1.2;
    const upp = viewport.height / size.height;

    if (!s.placed) {
      s.y = seed.y * halfH;
      s.placed = true;
    }

    if (animate) {
      s.y += seed.speed * dt;
      if (s.wait > 0) s.wait -= dt;
      else {
        s.popV += (1 - s.pop) * 120 * dt;
        s.popV *= Math.exp(-9 * dt);
        s.pop += s.popV * dt;
      }
      if (burst.current.n !== s.seen) {
        s.seen = burst.current.n;
        s.boost = 7;
        s.hopAt = state.clock.elapsedTime + index * 0.025;
      }
      g.rotation.x += dt * (seed.spin[0] + s.boost);
      g.rotation.y += dt * (seed.spin[1] + s.boost * 0.6);
      s.boost *= Math.exp(-2.2 * dt);
    } else {
      s.pop = 1;
    }

    // Deeper nuts scroll slower: cheap parallax. Wrap around top/bottom forever.
    const parallax = (scroll.y * upp * 0.3) / depth;
    let wy = s.y + parallax;
    const range = 2 * halfH;
    while (wy > halfH) (s.y -= range), (wy -= range);
    while (wy < -halfH) (s.y += range), (wy += range);

    let hop = 0;
    if (s.hopAt >= 0) {
      const k = (state.clock.elapsedTime - s.hopAt) / 0.8;
      if (k >= 1) s.hopAt = -1;
      else if (k > 0) hop = 0.9 * Math.sin(Math.PI * k);
    }

    g.position.set(seed.x * halfW, wy + hop, seed.z);
    g.scale.setScalar(seed.scale * Math.max(0, s.pop));
  });

  return (
    <group ref={ref} rotation={seed.rot}>
      <NutModel type={type} />
    </group>
  );
}

// ---------------------------------------------------------------- the big one

function Feature({ nut, celebrate, animate }: SceneProps & { animate: boolean }) {
  const root = useRef<THREE.Group>(null!);
  const spinner = useRef<THREE.Group>(null!);
  const st = useRef({ pop: animate ? 0.3 : 1, popV: 0, turn: 0.6, jumpQueued: false, jumpAt: -1 });

  useOnChange(celebrate, () => {
    st.current.jumpQueued = true;
  });
  useOnChange(nut, () => {
    if (animate) st.current.pop = 0.3;
  });

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20);
    const t = state.clock.elapsedTime;
    const s = st.current;
    const { viewport, size } = state;
    // world units per screen pixel at the feature nut's depth
    const upp = ((viewport.height / size.height) * (CAMERA_Z - FEATURE_Z)) / CAMERA_Z;
    const narrow = size.width < 600;

    // Place it in screen pixels: top-right of the header, scrolling away with the page.
    const xPx = Math.min(size.width * 0.83, size.width / 2 + 310);
    const yPx = narrow ? 130 : 150;
    const heightPx = narrow ? 150 : 230;
    const baseScale = (heightPx * upp) / 2.2;

    let y = (size.height / 2 - yPx) * upp + scroll.y * upp;
    let spin = 0;
    if (animate) {
      if (s.jumpQueued) {
        s.jumpAt = t;
        s.jumpQueued = false;
      }
      s.popV += (1 - s.pop) * 140 * dt;
      s.popV *= Math.exp(-10 * dt);
      s.pop += s.popV * dt;
      s.turn += dt * 0.4;
      y += 0.1 * Math.sin(t * 1.3);
      if (s.jumpAt >= 0) {
        const k = (t - s.jumpAt) / 0.95;
        if (k >= 1) s.jumpAt = -1;
        else {
          y += 0.8 * Math.sin(Math.PI * k);
          spin = 2 * Math.PI * (1 - (1 - k) ** 3);
        }
      }
    } else {
      s.pop = 1;
    }

    root.current.position.set((xPx - size.width / 2) * upp, y, FEATURE_Z);
    root.current.rotation.z = -0.35 + (animate ? 0.1 * Math.sin(t * 0.6) : 0);
    root.current.scale.setScalar(baseScale * s.pop);
    spinner.current.rotation.y = s.turn + spin;
  });

  return (
    <group ref={root}>
      <group ref={spinner}>
        <NutModel key={nut} type={nut} />
      </group>
    </group>
  );
}
