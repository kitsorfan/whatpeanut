import { useMemo } from 'react';
import * as THREE from 'three';
import type { NutId } from '../lib/nuts';
import * as shapes from './shapes';

// Geometry is built once per shape and shared by every mesh that uses it.
const cache = new Map<string, THREE.BufferGeometry>();
function useGeo(key: string, make: () => THREE.BufferGeometry) {
  return useMemo(() => {
    let g = cache.get(key);
    if (!g) {
      g = make();
      cache.set(key, g);
    }
    return g;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `make` is only needed once per key
  }, [key]);
}

function Shell({ geo, roughness = 0.8, doubleSide = false }: { geo: THREE.BufferGeometry; roughness?: number; doubleSide?: boolean }) {
  return (
    <mesh geometry={geo} dispose={null}>
      <meshStandardMaterial vertexColors roughness={roughness} side={doubleSide ? THREE.DoubleSide : THREE.FrontSide} />
    </mesh>
  );
}

export function PeanutShell() {
  return <Shell geo={useGeo('peanutShell', shapes.peanutShell)} roughness={0.9} />;
}

export function PeanutKernel() {
  return <Shell geo={useGeo('peanutKernel', shapes.peanutKernel)} roughness={0.55} />;
}

export function Pistachio({ open = 0.24 }: { open?: number }) {
  const kernel = useGeo('pistachioKernel', shapes.pistachioKernel);
  const front = useGeo('pistachioFront', () => shapes.pistachioShellHalf(true));
  const back = useGeo('pistachioBack', () => shapes.pistachioShellHalf(false));
  // Each half hinges at the bottom of the nut, so the shell gapes open at the top.
  return (
    <group>
      <Shell geo={kernel} roughness={0.6} />
      <group position={[0, -0.95, 0]} rotation={[open, 0, 0]}>
        <group position={[0, 0.95, 0]}>
          <Shell geo={front} roughness={0.55} doubleSide />
        </group>
      </group>
      <group position={[0, -0.95, 0]} rotation={[-open, 0, 0]}>
        <group position={[0, 0.95, 0]}>
          <Shell geo={back} roughness={0.55} doubleSide />
        </group>
      </group>
    </group>
  );
}

export function AlmondShell() {
  return <Shell geo={useGeo('almondShell', shapes.almondShell)} roughness={0.95} />;
}

export function AlmondKernel() {
  return <Shell geo={useGeo('almondKernel', shapes.almondKernel)} roughness={0.7} />;
}

export function Walnut() {
  return <Shell geo={useGeo('walnut', shapes.walnutShell)} roughness={0.95} />;
}

export function Hazelnut() {
  return <Shell geo={useGeo('hazelnut', shapes.hazelnutShell)} roughness={0.35} />;
}

/** The in-shell version of each nut type, roughly 2.2 units tall. */
export function NutModel({ type }: { type: NutId }) {
  switch (type) {
    case 'pistachio':
      return <Pistachio />;
    case 'almond':
      return <AlmondShell />;
    case 'walnut':
      return <Walnut />;
    case 'hazelnut':
      return <Hazelnut />;
    case 'peanut':
    case 'custom':
    default:
      return <PeanutShell />;
  }
}
