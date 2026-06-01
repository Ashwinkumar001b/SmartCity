import * as THREE from 'three';
import type { WorldLayout } from './worldGeneration';

/** Medium zoom — typically 3–5 districts visible */
export const OVERVIEW_FOV = 40;

export interface CityCameraFrame {
  center: THREE.Vector3;
  span: number;
  position: THREE.Vector3;
  maxDistance: number;
}

export function getCityCameraFrame(worldLayout: WorldLayout | null): CityCameraFrame {
  if (!worldLayout) {
    const center = new THREE.Vector3(0, 0, 0);
    return {
      center,
      span: 42,
      position: new THREE.Vector3(26, 22, 26),
      maxDistance: 72,
    };
  }

  const { bounds, downtownCenter } = worldLayout;
  const cx = downtownCenter[0];
  const cz = downtownCenter[1];
  const span = Math.max(bounds.maxX - bounds.minX, bounds.maxZ - bounds.minZ, 18);
  const center = new THREE.Vector3(cx, 0, cz);
  const dist = span * 0.5;

  return {
    center,
    span,
    position: new THREE.Vector3(cx + dist * 0.72, dist * 0.78, cz + dist * 0.72),
    maxDistance: Math.max(55, span * 1.22),
  };
}
