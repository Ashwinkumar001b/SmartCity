import type { CodeFile } from '../types';
import { hashString } from './constants';
import {
  assignFilesToGrid,
  buildDistrictGrid,
  estimateDistrictHalfExtent,
  type DistrictGrid,
} from './manhattanGrid';

/** Balanced metropolis — ~70% density: readable districts, not overcrowded */
export const CITY_PADDING = 8;
export const DISTRICT_RADIUS = 12;
export const DATABASE_CLEAR_RADIUS = 4;
/** Target gap between district footprints (meters) */
export const INTER_DISTRICT_GAP_MIN = 8;
export const INTER_DISTRICT_GAP_TARGET = 11;
export const INTER_DISTRICT_GAP_MAX = 15;

export type HubDistrict =
  | 'core'
  | 'components'
  | 'services'
  | 'pages'
  | 'api'
  | 'utils'
  | 'tests';

export const DATABASE_CORE_XZ: [number, number] = [0, 0];

export const DISTRICT_ANCHORS: Record<HubDistrict, [number, number]> = {
  core: [0, 10],
  services: [0, 26],
  components: [-20, 5],
  pages: [20, 5],
  api: [-18, -18],
  utils: [18, -18],
  tests: [0, -26],
};

export function hubFromCanonical(canon: string): HubDistrict {
  if (canon === 'src') return 'core';
  if (
    canon === 'components' ||
    canon === 'services' ||
    canon === 'pages' ||
    canon === 'api' ||
    canon === 'utils' ||
    canon === 'tests'
  ) {
    return canon as HubDistrict;
  }
  return 'core';
}

export function buildDistrictManhattan(
  files: CodeFile[],
  anchor: [number, number],
  hub: HubDistrict
): { positions: Map<string, [number, number]>; grid: DistrictGrid } {
  const connectionScore = (f: CodeFile) => f.dependencies.length + f.dependents.length;
  const sorted = [...files].sort((a, b) => {
    const dc = connectionScore(b) - connectionScore(a);
    if (dc !== 0) return dc;
    return b.linesOfCode - a.linesOfCode;
  });
  const grid = buildDistrictGrid(anchor, sorted.length, {
    clearCenter: hub === 'core' ? DATABASE_CORE_XZ : undefined,
    clearRadius: hub === 'core' ? DATABASE_CLEAR_RADIUS : 0,
  });
  const positions = assignFilesToGrid(sorted.map((f) => f.id), grid, anchor);
  return { positions, grid };
}

export function isInsideCityFootprint(
  x: number,
  z: number,
  bounds: ReturnType<typeof computeCityBounds>
): boolean {
  return x >= bounds.minX && x <= bounds.maxX && z >= bounds.minZ && z <= bounds.maxZ;
}

export const LANDMARK_POSITIONS = {
  databaseCore: [0, 0] as [number, number],
  apiGateway: [-8, -7] as [number, number],
};

/** Ring layout with +25% spacing vs prior compact ring */
export function computeDistrictAnchors(
  districtIds: { id: string; path: string; fileCount?: number }[]
): Map<string, [number, number]> {
  const sorted = [...districtIds].sort((a, b) => a.path.localeCompare(b.path));
  const map = new Map<string, [number, number]>();
  const n = sorted.length;
  if (n === 0) return map;
  if (n === 1) {
    map.set(sorted[0].id, [0, 0]);
    return map;
  }

  const bySize = [...sorted].sort((a, b) => (b.fileCount ?? 0) - (a.fileCount ?? 0));
  const hub = bySize[0];
  map.set(hub.id, [0, 0]);

  const others = bySize.slice(1);
  const radius = Math.max(17.5, Math.sqrt(n) * 11.25);
  others.forEach((d, i) => {
    const angle = (i / Math.max(1, others.length)) * Math.PI * 2 - Math.PI / 2;
    const jitter = ((hashString(d.id) % 100) / 100 - 0.5) * 1.2;
    map.set(d.id, [
      Math.cos(angle) * (radius + jitter),
      Math.sin(angle) * (radius + jitter * 0.8),
    ]);
  });

  const halfExtents = new Map<string, number>();
  sorted.forEach((d) => {
    halfExtents.set(d.id, estimateDistrictHalfExtent(d.fileCount ?? 8));
  });
  relaxDistrictAnchors(map, halfExtents, INTER_DISTRICT_GAP_TARGET);

  return map;
}

/** Push district anchors apart so footprints stay 8–15 m separated */
export function relaxDistrictAnchors(
  anchors: Map<string, [number, number]>,
  halfExtents: Map<string, number>,
  gap = INTER_DISTRICT_GAP_TARGET
): void {
  const ids = [...anchors.keys()];
  const clampedGap = Math.max(INTER_DISTRICT_GAP_MIN, Math.min(INTER_DISTRICT_GAP_MAX, gap));

  for (let pass = 0; pass < 10; pass++) {
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        const ai = anchors.get(ids[i])!;
        const aj = anchors.get(ids[j])!;
        const hi = halfExtents.get(ids[i]) ?? DISTRICT_RADIUS;
        const hj = halfExtents.get(ids[j]) ?? DISTRICT_RADIUS;
        const minDist = hi + hj + clampedGap;
        const dx = aj[0] - ai[0];
        const dz = aj[1] - ai[1];
        const d = Math.hypot(dx, dz) || 0.001;
        if (d < minDist) {
          const push = (minDist - d) * 0.52;
          const ux = dx / d;
          const uz = dz / d;
          anchors.set(ids[i], [ai[0] - ux * push, ai[1] - uz * push]);
          anchors.set(ids[j], [aj[0] + ux * push, aj[1] + uz * push]);
        }
      }
    }
  }
}

export function computeCityBoundsFromAnchors(
  anchors: Iterable<[number, number]>
): { minX: number; maxX: number; minZ: number; maxZ: number } {
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  let count = 0;
  for (const [x, z] of anchors) {
    count++;
    minX = Math.min(minX, x - DISTRICT_RADIUS);
    maxX = Math.max(maxX, x + DISTRICT_RADIUS);
    minZ = Math.min(minZ, z - DISTRICT_RADIUS);
    maxZ = Math.max(maxZ, z + DISTRICT_RADIUS);
  }
  if (count === 0) {
    return computeCityBounds();
  }
  return {
    minX: minX - CITY_PADDING,
    maxX: maxX + CITY_PADDING,
    minZ: minZ - CITY_PADDING,
    maxZ: maxZ + CITY_PADDING,
  };
}

export function computeCityBounds(): {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
} {
  return computeCityBoundsFromAnchors(Object.values(DISTRICT_ANCHORS));
}
