import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

/*
 * Procedural nut geometry. Everything is built from a lathe profile or a sphere,
 * then sculpted (vertex displacement) and painted (vertex colours). No assets needed.
 */

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Welds seam vertices so normals are smooth, and makes sure faces point outwards. */
function weld(geo: THREE.BufferGeometry): THREE.BufferGeometry {
  geo.deleteAttribute('uv');
  geo.deleteAttribute('normal');
  const merged = mergeVertices(geo, 1e-4);
  merged.computeVertexNormals();
  ensureOutward(merged);
  return merged;
}

function ensureOutward(geo: THREE.BufferGeometry) {
  const p = geo.attributes.position;
  const n = geo.attributes.normal;
  let sum = 0;
  for (let i = 0; i < p.count; i++) {
    sum += p.getX(i) * n.getX(i) + p.getY(i) * n.getY(i) + p.getZ(i) * n.getZ(i);
  }
  if (sum >= 0 || !geo.index) return;
  const idx = geo.index;
  for (let i = 0; i < idx.count; i += 3) {
    const b = idx.getX(i + 1);
    idx.setX(i + 1, idx.getX(i + 2));
    idx.setX(i + 2, b);
  }
  idx.needsUpdate = true;
  geo.computeVertexNormals();
}

/** Solid of revolution around Y from a radius profile r(t), t = 0 bottom … 1 top. */
function lathe(radius: (t: number) => number, height: number, steps = 72, radial = 72) {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= steps; i++) {
    // Denser sampling near the tips keeps them round.
    const t = (1 - Math.cos((Math.PI * i) / steps)) / 2;
    const r = i === 0 || i === steps ? 0 : Math.max(0.0001, radius(t));
    pts.push(new THREE.Vector2(r, (t - 0.5) * height));
  }
  return weld(new THREE.LatheGeometry(pts, radial));
}

function ellipsoid(sx: number, sy: number, sz: number, w = 64, h = 48) {
  const g = weld(new THREE.SphereGeometry(1, w, h));
  g.scale(sx, sy, sz);
  g.computeVertexNormals();
  return g;
}

type Field = (x: number, y: number, z: number) => number;

/** Pushes every vertex along its normal by d(x,y,z). Returns the per-vertex d values. */
function displace(geo: THREE.BufferGeometry, d: Field): Float32Array {
  const p = geo.attributes.position;
  const n = geo.attributes.normal;
  const out = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const v = d(x, y, z);
    out[i] = v;
    p.setXYZ(i, x + n.getX(i) * v, y + n.getY(i) * v, z + n.getZ(i) * v);
  }
  p.needsUpdate = true;
  geo.computeVertexNormals();
  return out;
}

/** Vertex colours from a function that writes into `c`. */
function paint(
  geo: THREE.BufferGeometry,
  fn: (x: number, y: number, z: number, i: number, c: THREE.Color) => void,
) {
  const p = geo.attributes.position;
  const colors = new Float32Array(p.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    fn(p.getX(i), p.getY(i), p.getZ(i), i, c);
    colors.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
}

const col = (hex: string) => new THREE.Color(hex);

// ---------------------------------------------------------------- peanut (in shell)

export function peanutShell() {
  // Two elongated (elliptical) pods joined by a soft waist, like a real peanut, not two balls.
  const c1 = -0.55, r1 = 0.58, ry1 = 0.68; // bottom pod
  const c2 = 0.58, r2 = 0.52, ry2 = 0.62; // top pod
  const yMin = c1 - ry1, yMax = c2 + ry2;
  const h = yMax - yMin;
  const pod = (y: number, c: number, r: number, ry: number) => r * Math.sqrt(Math.max(0, 1 - ((y - c) / ry) ** 2));

  const geo = lathe((t) => {
    const y = yMin + t * h;
    const waist = 0.11 * Math.exp(-(((y - 0.02) / 0.22) ** 2));
    return Math.max(pod(y, c1, r1, ry1), pod(y, c2, r2, ry2)) + waist;
  }, h);
  geo.translate(0, -(yMin + yMax) / 2, 0);

  // Shallow net of dimples (long ridges × cross ridges), faded out at the tips.
  const d = displace(geo, (x, y, z) => {
    const theta = Math.atan2(z, x);
    const fade = smoothstep(0.05, 0.25, Math.hypot(x, z));
    const net = Math.cos(11 * theta) + Math.cos(15 * y + 0.8 * Math.sin(3 * theta));
    const grain = Math.sin(23 * theta + 7 * y);
    return fade * (0.011 * net + 0.005 * grain);
  });

  // A slight banana bend makes it look picked, not printed.
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + 0.09 * p.getY(i) ** 2);
  geo.computeVertexNormals();

  const dark = col('#a8773f'), light = col('#e6c48f');
  paint(geo, (_x, _y, _z, i, c) => c.copy(dark).lerp(light, smoothstep(-0.022, 0.022, d[i])));
  return geo;
}

export function peanutKernel() {
  const geo = ellipsoid(0.36, 0.5, 0.32);
  const a = col('#c9874e'), b = col('#e7b77c');
  paint(geo, (x, y, _z, _i, c) => c.copy(a).lerp(b, 0.5 + 0.5 * Math.sin(3 * x + 2 * y)));
  return geo;
}

// ---------------------------------------------------------------- pistachio

/** One half of the split shell (front half when `front`). Open surface, render double-sided. */
export function pistachioShellHalf(front: boolean) {
  const geo = new THREE.SphereGeometry(1, 56, 40, front ? 0 : Math.PI, Math.PI);
  geo.deleteAttribute('uv');
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const taper = 1 - 0.18 * Math.max(0, y) ** 2; // slightly pointed top
    p.setXYZ(i, x * 0.66 * taper, y * 1.0, z * 0.56 * taper);
  }
  geo.computeVertexNormals();
  const base = col('#efe0bf'), blush = col('#d9b98c');
  paint(geo, (x, y, _z, _i, c) => c.copy(base).lerp(blush, smoothstep(0.2, 1, y) * 0.8 + 0.1 * Math.sin(8 * x)));
  return geo;
}

export function pistachioKernel() {
  const geo = ellipsoid(0.5, 0.86, 0.44);
  const green = col('#8cc152'), deep = col('#5e9a35'), skin = col('#7b4a5a');
  paint(geo, (x, y, z, _i, c) => {
    const patches = Math.sin(4 * x + 3 * y) * Math.sin(5 * z + 2 * y) + 0.35 * Math.sin(9 * y);
    c.copy(green).lerp(deep, smoothstep(-0.6, 0.6, y) * 0.5);
    c.lerp(skin, smoothstep(0.25, 0.6, patches) * 0.85);
  });
  return geo;
}

// ---------------------------------------------------------------- almond (in shell)

export function almondShell() {
  const geo = lathe((t) => 1.9 * Math.pow(t, 0.5) * Math.pow(1 - t, 0.85), 2.1);
  geo.scale(0.82, 1, 0.52);
  geo.computeVertexNormals();
  const d = displace(geo, (x, y, z) => {
    const n = Math.sin(17 * x + 3) * Math.sin(15 * y) * Math.sin(19 * z + 1);
    return -0.035 * smoothstep(0.35, 0.8, n);
  });
  const shell = col('#d2a676'), pit = col('#8f5f36');
  paint(geo, (_x, _y, _z, i, c) => c.copy(shell).lerp(pit, smoothstep(-0.005, -0.03, d[i])));
  return geo;
}

export function almondKernel() {
  const geo = lathe((t) => 1.9 * Math.pow(t, 0.5) * Math.pow(1 - t, 0.85), 1.5, 48, 48);
  geo.scale(0.75, 1, 0.45);
  geo.computeVertexNormals();
  const a = col('#9a5a30'), b = col('#b9773f');
  paint(geo, (x, y, _z, _i, c) => c.copy(a).lerp(b, 0.5 + 0.5 * Math.sin(20 * y + 6 * x)));
  return geo;
}

// ---------------------------------------------------------------- walnut

export function walnutShell() {
  const geo = ellipsoid(0.98, 1.06, 0.95);
  const d = displace(geo, (x, y, z) => {
    const wrinkles =
      Math.sin(6 * x + 4 * Math.sin(3 * y)) * Math.sin(7 * y + 3 * Math.sin(2 * z)) * Math.sin(6 * z + 2 * x);
    const suture = Math.exp(-((x / 0.07) ** 2));
    return 0.075 * wrinkles + 0.07 * suture;
  });
  const valley = col('#6f4d2e'), ridge = col('#c49768');
  paint(geo, (_x, _y, _z, i, c) => c.copy(valley).lerp(ridge, smoothstep(-0.05, 0.05, d[i])));
  return geo;
}

// ---------------------------------------------------------------- hazelnut

export function hazelnutShell() {
  const geo = lathe((t) => 1.05 * Math.pow(Math.sin(Math.PI * t), 0.7) * (1 - 0.42 * t), 1.85);
  const shell = col('#8d552d'), stripe = col('#6e3f1f'), scar = col('#dcc097');
  paint(geo, (x, y, z, _i, c) => {
    const theta = Math.atan2(z, x);
    c.copy(shell).lerp(stripe, smoothstep(0.6, 1, Math.sin(26 * theta + 3 * y)) * 0.5);
    c.lerp(scar, smoothstep(-0.48, -0.62, y));
  });
  return geo;
}

// ---------------------------------------------------------------- scenery

/** Soft glowing dot for the background specks (used with additive blending). */
export function bokehTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255, 255, 255, 1)');
  g.addColorStop(0.25, 'rgba(255, 255, 255, 0.55)');
  g.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
