import type { CodeFile, District } from '../types';
import { hashString } from './constants';
import type { DistrictTheme } from './districtThemes';
import { getDistrictTheme } from './districtThemes';
import {
  DISTRICT_RADIUS,
  buildDistrictManhattan,
  LANDMARK_POSITIONS,
  computeDistrictAnchors,
  computeCityBoundsFromAnchors,
  DATABASE_CORE_XZ,
  type HubDistrict,
} from './metropolisLayout';
import { BOULEVARD_WIDTH, estimateDistrictHalfExtent } from './manhattanGrid';
import { INTER_DISTRICT_GAP_TARGET } from './metropolisLayout';

export const STREET_WIDTH_EXPORT = BOULEVARD_WIDTH;
export const SIDEWALK_WIDTH = 0.55;
export const CROSSWALK_WIDTH = 1.2;

export type SkylineTier = 'small' | 'medium' | 'tower' | 'anchor';

export const FLOOR_HEIGHT = 0.95;

/** Realistic floor counts by file scale */
export const SKYLINE_FLOORS: Record<SkylineTier, number> = {
  small: 2,
  medium: 4,
  tower: 8,
  anchor: 12,
};

export const SKYLINE_HEIGHT_SCALE: Record<SkylineTier, number> = {
  small: 1,
  medium: 1,
  tower: 1,
  anchor: 1,
};

export const MAX_CODE_BUILDING_HEIGHT = FLOOR_HEIGHT * 20;
export const MIN_CODE_BUILDING_HEIGHT = FLOOR_HEIGHT * 2;

export interface BuildingPlacement {
  fileId: string;
  position: [number, number, number];
  tier: SkylineTier;
  floors: number;
  modelHue: number;
  isCodeBuilding: true;
}

export interface StreetSegment {
  pos: [number, number, number];
  rot: number;
  len: number;
  width: number;
  kind: 'alley' | 'connector' | 'arterial' | 'boulevard';
  hasCrosswalk?: boolean;
}

export interface PropSite {
  type: 'lamp' | 'tree' | 'bench' | 'traffic' | 'billboard' | 'car' | 'crosswalk';
  position: [number, number, number];
  rotation: number;
}

export interface ParkSite {
  position: [number, number, number];
  radius: number;
  districtId: string;
  treeSlots: [number, number, number][];
}

export interface PlazaSite {
  position: [number, number, number];
  size: number;
  districtId: string;
  kind?: 'plaza' | 'courtyard' | 'parking';
}

/** Grass lawn in open space between districts */
export interface GrassPatch {
  position: [number, number, number];
  width: number;
  depth: number;
  treeSlots: [number, number, number][];
}

export interface LandmarkPlacement {
  id: 'database' | 'apiGateway' | 'aiAdvisor' | 'gitMonument';
  position: [number, number, number];
  scale: number;
}

export interface DistrictBlockInfo {
  districtId: string;
  center: [number, number];
  width: number;
  depth: number;
  theme: DistrictTheme;
  hub: HubDistrict;
  labelHeight: number;
}

export interface WorldLayout {
  districts: District[];
  buildings: Map<string, BuildingPlacement>;
  ambientBuildings: never[];
  streets: StreetSegment[];
  propSites: PropSite[];
  parks: ParkSite[];
  plazas: PlazaSite[];
  grassPatches: GrassPatch[];
  landmarks: LandmarkPlacement[];
  blocks: DistrictBlockInfo[];
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  carLanes: { start: [number, number, number]; end: [number, number, number]; speed: number }[];
  downtownCenter: [number, number];
}

function hubForDistrictTheme(theme: DistrictTheme): HubDistrict {
  if (theme === 'src' || theme === 'database' || theme === 'infrastructure') return 'core';
  if (theme === 'components') return 'components';
  if (theme === 'services') return 'services';
  if (theme === 'pages') return 'pages';
  if (theme === 'api') return 'api';
  if (theme === 'utils') return 'utils';
  if (theme === 'tests') return 'tests';
  return 'core';
}

function sortDistrictsByAngle(
  anchors: Map<string, [number, number]>,
  districtIds: string[]
): { id: string; pos: [number, number] }[] {
  return districtIds
    .map((id) => ({ id, pos: anchors.get(id) }))
    .filter((x): x is { id: string; pos: [number, number] } => !!x.pos)
    .sort((a, b) => Math.atan2(a.pos[1], a.pos[0]) - Math.atan2(b.pos[1], b.pos[0]));
}

/** Boulevards along the district ring — no oversized hub highways */
function buildDistrictBoulevards(
  anchors: Map<string, [number, number]>,
  districtIds: string[],
  halfExtents: Map<string, number>
): StreetSegment[] {
  const ordered = sortDistrictsByAngle(anchors, districtIds);
  if (ordered.length < 2) return [];
  const streets: StreetSegment[] = [];
  for (let i = 0; i < ordered.length; i++) {
    const a = ordered[i];
    const b = ordered[(i + 1) % ordered.length];
    const insetA = halfExtents.get(a.id) ?? DISTRICT_RADIUS * 0.85;
    const insetB = halfExtents.get(b.id) ?? DISTRICT_RADIUS * 0.85;
    streets.push(boulevardBetween(a.pos, b.pos, insetA, insetB));
  }
  return streets;
}

function boulevardPropsAlong(
  street: StreetSegment,
  propSites: PropSite[],
  parks: ParkSite[],
  plazas: PlazaSite[]
): void {
  const steps = Math.max(2, Math.floor(street.len / 5));
  for (let k = 0; k <= steps; k++) {
    const t = k / steps;
    const along =
      Math.abs(street.rot - Math.PI / 2) < 0.1
        ? [street.pos[0], 0, street.pos[2] - street.len / 2 + t * street.len]
        : [street.pos[0] - street.len / 2 + t * street.len, 0, street.pos[2]];
    const side = k % 2 === 0 ? 1 : -1;
    const offset = street.width * 0.55 + 0.35;

    if (k % 2 === 0) {
      propSites.push({
        type: 'lamp',
        position: [
          along[0] + (Math.abs(street.rot) < 0.1 ? side * offset : 0),
          0,
          along[2] + (Math.abs(street.rot) < 0.1 ? 0 : side * offset),
        ] as [number, number, number],
        rotation: street.rot,
      });
    }
      if (k % 2 === 1) {
        propSites.push({
          type: 'tree',
        position: [
          along[0] + (Math.abs(street.rot) < 0.1 ? -side * (offset + 0.4) : 0),
          0,
          along[2] + (Math.abs(street.rot) < 0.1 ? 0 : -side * (offset + 0.4)),
        ] as [number, number, number],
        rotation: street.rot,
      });
    }
  }

  if (steps >= 2) {
    const midT = 0.5;
    const mid =
      Math.abs(street.rot - Math.PI / 2) < 0.1
        ? [street.pos[0], 0, street.pos[2] - street.len / 2 + midT * street.len]
        : [street.pos[0] - street.len / 2 + midT * street.len, 0, street.pos[2]];
    plazas.push({
      position: mid as [number, number, number],
      size: 2.2,
      districtId: `boulevard_plaza_${propSites.length}`,
      kind: 'courtyard',
    });
    parks.push({
      position: [mid[0] + 1.4, 0, mid[2] - 1.1],
      radius: 1.1,
      districtId: `boulevard_green_${parks.length}`,
      treeSlots: parkTreeSlots(mid[0] + 1.4, mid[2] - 1.1, 0.85),
    });
  }
}

function assignTiers(files: CodeFile[]): Map<string, SkylineTier> {
  const sorted = [...files].sort((a, b) => b.linesOfCode - a.linesOfCode);
  const tiers = new Map<string, SkylineTier>();
  const n = sorted.length || 1;
  sorted.forEach((f, i) => {
    const p = i / n;
    if (p < 0.06) tiers.set(f.id, 'anchor');
    else if (p < 0.2) tiers.set(f.id, 'tower');
    else if (p < 0.55) tiers.set(f.id, 'medium');
    else tiers.set(f.id, 'small');
  });
  return tiers;
}

export function floorsForFile(tier: SkylineTier, loc: number): number {
  let floors = SKYLINE_FLOORS[tier];
  if (tier === 'anchor' && loc > 700) floors = 20;
  else if (tier === 'anchor' && loc > 400) floors = 16;
  else if (tier === 'tower' && loc > 350) floors = 12;
  else if (tier === 'medium' && loc > 150) floors = 6;
  return floors;
}

export function heightFromFloors(floors: number): number {
  return floors * FLOOR_HEIGHT;
}

function boulevardBetween(
  pa: [number, number],
  pb: [number, number],
  insetA: number,
  insetB: number
): StreetSegment {
  const dx = pb[0] - pa[0];
  const dz = pb[1] - pa[1];
  const dist = Math.hypot(dx, dz);
  const ux = dx / dist;
  const uz = dz / dist;
  const len = Math.max(6, dist - insetA - insetB);
  const startX = pa[0] + ux * insetA;
  const startZ = pa[1] + uz * insetA;
  const midX = startX + ux * (len / 2);
  const midZ = startZ + uz * (len / 2);
  return {
    pos: [midX, 0.02, midZ],
    rot: Math.abs(dx) > Math.abs(dz) ? 0 : Math.PI / 2,
    len,
    width: BOULEVARD_WIDTH,
    kind: 'boulevard',
    hasCrosswalk: true,
  };
}

function parkTreeSlots(cx: number, cz: number, radius: number): [number, number, number][] {
  const slots: [number, number, number][] = [];
  const n = Math.max(5, Math.floor(radius * 3));
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = radius * (0.35 + (i % 4) / 6);
    slots.push([cx + Math.cos(a) * r, 0, cz + Math.sin(a) * r]);
  }
  return slots;
}

function grassTreeSlots(
  cx: number,
  cz: number,
  halfW: number,
  halfD: number,
  seed: number
): [number, number, number][] {
  const count = 2 + (seed % 4);
  const slots: [number, number, number][] = [];
  for (let i = 0; i < count; i++) {
    const h = hashString(`${cx}_${cz}_t${i}`);
    const ox = ((h % 100) / 100 - 0.5) * halfW * 1.4;
    const oz = (((h >> 8) % 100) / 100 - 0.5) * halfD * 1.4;
    slots.push([cx + ox, 0, cz + oz]);
  }
  return slots;
}

function clearanceFromDistricts(x: number, z: number, blocks: DistrictBlockInfo[]): number {
  let best = Infinity;
  for (const b of blocks) {
    const d = Math.hypot(x - b.center[0], z - b.center[1]);
    const edge = Math.max(b.width, b.depth) * 0.52;
    best = Math.min(best, d - edge);
  }
  return best;
}

function nearAnyBuilding(x: number, z: number, buildings: Map<string, BuildingPlacement>, min = 3.5): boolean {
  for (const p of buildings.values()) {
    if (Math.hypot(x - p.position[0], z - p.position[2]) < min) return true;
  }
  return false;
}

function nearStreet(x: number, z: number, streets: StreetSegment[], margin = 2.2): boolean {
  for (const s of streets) {
    const along =
      Math.abs(s.rot) < 0.1
        ? Math.abs(z - s.pos[2]) < s.len / 2 + margin && Math.abs(x - s.pos[0]) < s.width / 2 + margin
        : Math.abs(x - s.pos[0]) < s.len / 2 + margin && Math.abs(z - s.pos[2]) < s.width / 2 + margin;
    if (along) return true;
  }
  return false;
}

/** Fill gaps between districts with grass lawns and scattered trees */
function buildGrassPatches(
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number },
  blocks: DistrictBlockInfo[],
  buildings: Map<string, BuildingPlacement>,
  streets: StreetSegment[],
  downtownCenter: [number, number]
): GrassPatch[] {
  const patches: GrassPatch[] = [];
  const step = 6.5;

  for (let x = bounds.minX + step * 0.5; x <= bounds.maxX; x += step) {
    for (let z = bounds.minZ + step * 0.5; z <= bounds.maxZ; z += step) {
      const h = hashString(`grass_${Math.round(x * 10)}_${Math.round(z * 10)}`);
      if (h % 5 === 0) continue;

      const gap = clearanceFromDistricts(x, z, blocks);
      if (gap < 1.5 || gap > 18) continue;
      if (nearAnyBuilding(x, z, buildings)) continue;
      if (nearStreet(x, z, streets)) continue;

      const w = 2.4 + (h % 4) * 0.35;
      const d = 2.2 + ((h >> 4) % 4) * 0.35;
      patches.push({
        position: [x, 0, z],
        width: w,
        depth: d,
        treeSlots: grassTreeSlots(x, z, w / 2, d / 2, h % 7),
      });
      if (patches.length >= 42) return patches;
    }
  }

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const r = 7.5 + (hashString(`ring${i}`) % 3);
    const gx = downtownCenter[0] + Math.cos(a) * r;
    const gz = downtownCenter[1] + Math.sin(a) * r;
    if (nearAnyBuilding(gx, gz, buildings, 5)) continue;
    patches.push({
      position: [gx, 0, gz],
      width: 2.8,
      depth: 2.4,
      treeSlots: grassTreeSlots(gx, gz, 1.2, 1, i),
    });
  }

  return patches;
}

function buildLandmarks(): LandmarkPlacement[] {
  return [
    {
      id: 'database',
      position: [LANDMARK_POSITIONS.databaseCore[0], 0, LANDMARK_POSITIONS.databaseCore[1]],
      scale: 0.78,
    },
    {
      id: 'apiGateway',
      position: [LANDMARK_POSITIONS.apiGateway[0], 0, LANDMARK_POSITIONS.apiGateway[1]],
      scale: 1.1,
    },
  ];
}

export function generateWorldLayout(districts: District[]): WorldLayout {
  const buildings = new Map<string, BuildingPlacement>();
  const blocks: DistrictBlockInfo[] = [];
  const positioned: District[] = [];
  const streets: StreetSegment[] = [];
  const propSites: PropSite[] = [];

  const activeDistricts = districts.filter((d) => d.files.length > 0);
  const anchors = computeDistrictAnchors(
    activeDistricts.map((d) => ({ id: d.id, path: d.path, fileCount: d.files.length }))
  );
  const districtHalfExtents = new Map<string, number>();
  activeDistricts.forEach((d) => {
    districtHalfExtents.set(d.id, estimateDistrictHalfExtent(d.files.length));
  });
  const bounds = computeCityBoundsFromAnchors(anchors.values());

  activeDistricts.forEach((district) => {
    const anchor = anchors.get(district.id) ?? [0, 0];
    const theme = getDistrictTheme(district.path, district.name);
    const hub = hubForDistrictTheme(theme);
    const files = district.files;
    const fileTiers = assignTiers(files);
    const { positions, grid } = buildDistrictManhattan(files, anchor, hub);

    streets.push(...grid.streets);

    positions.forEach((pos, fileId) => {
      const file = files.find((f) => f.id === fileId);
      const tier = fileTiers.get(fileId) ?? 'medium';
      const floors = file ? floorsForFile(tier, file.linesOfCode) : SKYLINE_FLOORS[tier];
      const h = hashString(fileId + district.path);
      buildings.set(fileId, {
        fileId,
        position: [pos[0], 0, pos[1]],
        tier,
        floors,
        modelHue: (h % 360) / 360,
        isCodeBuilding: true,
      });
    });

    blocks.push({
      districtId: district.id,
      center: anchor,
      width: grid.width,
      depth: grid.depth,
      theme,
      hub,
      labelHeight: 3.5,
    });

    positioned.push({ ...district, position: anchor });

    grid.streets.forEach((s, si) => {
      if (si % 3 === 0) {
        propSites.push({
          type: 'lamp',
          position: [s.pos[0], 0, s.pos[2]],
          rotation: s.rot,
        });
      }
      if (si % 5 === 2) {
        propSites.push({
          type: 'traffic',
          position: [s.pos[0] + 1.2, 0, s.pos[2] + 1.2],
          rotation: s.rot,
        });
      }
    });
  });

  const boulevards = buildDistrictBoulevards(
    anchors,
    activeDistricts.map((d) => d.id),
    districtHalfExtents
  );
  streets.push(...boulevards);

  const parks: ParkSite[] = [
    {
      position: [DATABASE_CORE_XZ[0] + 3.5, 0, DATABASE_CORE_XZ[1] + 2.8],
      radius: 1.5,
      districtId: 'nexus_grove',
      treeSlots: parkTreeSlots(DATABASE_CORE_XZ[0] + 3.5, DATABASE_CORE_XZ[1] + 2.8, 1.1),
    },
  ];

  const hubDistrict = activeDistricts.reduce(
    (best, d) => (d.files.length > best.files.length ? d : best),
    activeDistricts[0]
  );
  const downtownCenter: [number, number] = anchors.get(hubDistrict.id) ?? [0, 0];

  const plazas: PlazaSite[] = [
    { position: [downtownCenter[0], 0, downtownCenter[1]], size: 4.5, districtId: 'central_code_plaza', kind: 'plaza' },
  ];

  blocks.forEach((b, i) => {
    const offset = (hashString(b.districtId) % 100) / 100;
    plazas.push({
      position: [b.center[0] + offset * 0.8, 0, b.center[1] - 0.6],
      size: 1.6 + (i % 2) * 0.35,
      districtId: `district_plaza_${b.districtId}`,
      kind: 'courtyard',
    });
    const corner = hashString(b.districtId) % 4;
    const px = b.center[0] + (corner < 2 ? -1.4 : 1.4);
    const pz = b.center[1] + (corner % 2 === 0 ? -1.2 : 1.2);
    parks.push({
      position: [px, 0, pz],
      radius: 1.15 + (i % 3) * 0.12,
      districtId: `district_grove_${b.districtId}`,
      treeSlots: parkTreeSlots(px, pz, 1.0),
    });
  });

  boulevards.forEach((b) => boulevardPropsAlong(b, propSites, parks, plazas));

  const ordered = sortDistrictsByAngle(anchors, activeDistricts.map((d) => d.id));
  for (let i = 0; i < ordered.length; i++) {
    const a = ordered[i];
    const b = ordered[(i + 1) % ordered.length];
    const midX = (a.pos[0] + b.pos[0]) / 2;
    const midZ = (a.pos[1] + b.pos[1]) / 2;
    const along = Math.hypot(b.pos[0] - a.pos[0], b.pos[1] - a.pos[1]);
    if (along < INTER_DISTRICT_GAP_TARGET + 4) continue;
    plazas.push({
      position: [midX, 0, midZ],
      size: 2,
      districtId: `between_${a.id}_${b.id}`,
      kind: 'courtyard',
    });
    parks.push({
      position: [midX, 0, midZ],
      radius: 1.35,
      districtId: `between_green_${i}`,
      treeSlots: parkTreeSlots(midX, midZ, 1.15),
    });
  }

  const grassPatches = buildGrassPatches(bounds, blocks, buildings, streets, downtownCenter);

  return {
    districts: positioned.length ? positioned : districts,
    buildings,
    ambientBuildings: [],
    streets,
    propSites,
    parks,
    plazas,
    grassPatches,
    landmarks: buildLandmarks(),
    blocks,
    bounds,
    carLanes: [],
    downtownCenter,
  };
}
