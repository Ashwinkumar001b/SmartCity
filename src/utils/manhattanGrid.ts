import type { StreetSegment } from './worldGeneration';

/** Max building footprint used for lot spacing (meters) */
export const MAX_BUILDING_FOOTPRINT = 2.85;
/** Clear gap between neighboring building footprints (target 2–4 m) */
export const BUILDING_GAP = 3.0;
/** Center-to-center spacing between building lots */
export const LOT_CENTER_SPACING = MAX_BUILDING_FOOTPRINT + BUILDING_GAP;

export const LOT_WIDTH = 2.2;
export const LOT_DEPTH = 2.2;
/** Internal district streets */
export const MAIN_ROAD_WIDTH = 2.6;
export const SIDE_ROAD_WIDTH = 2.0;
export const SIDEWALK_WIDTH = 0.55;

/** Realistic boulevard: 2 lanes × 2 directions + median (meters) */
export const BOULEVARD_WIDTH = 8.4;
export const BOULEVARD_LANE_WIDTH = 1.75;
export const BOULEVARD_MEDIAN_WIDTH = 0.55;

export interface GridLot {
  x: number;
  z: number;
}

export interface DistrictGrid {
  lots: GridLot[];
  streets: StreetSegment[];
  originX: number;
  originZ: number;
  width: number;
  depth: number;
}

function clearOfPoint(
  x: number,
  z: number,
  center: [number, number] | undefined,
  radius: number
): boolean {
  if (!center || radius <= 0) return true;
  return Math.hypot(x - center[0], z - center[1]) >= radius;
}

/** Estimate half-width of a district block from file count (for inter-district spacing). */
export function estimateDistrictHalfExtent(fileCount: number): number {
  const cols = Math.max(3, Math.ceil(Math.sqrt(Math.max(1, fileCount) * 1.12)));
  const rows = Math.max(3, Math.ceil(fileCount / cols));
  const cellW = LOT_CENTER_SPACING + SIDE_ROAD_WIDTH;
  const cellD = LOT_CENTER_SPACING + SIDE_ROAD_WIDTH;
  const gridW = cols * cellW + MAIN_ROAD_WIDTH;
  const gridD = rows * cellD + MAIN_ROAD_WIDTH;
  return Math.max(gridW, gridD) / 2;
}

/** Manhattan block grid — buildings grouped per district with explicit gaps */
export function buildDistrictGrid(
  anchor: [number, number],
  fileCount: number,
  options?: { clearCenter?: [number, number]; clearRadius?: number }
): DistrictGrid {
  const cols = Math.max(3, Math.ceil(Math.sqrt(fileCount * 1.12)));
  const rows = Math.max(3, Math.ceil(fileCount / cols));

  const cellW = LOT_CENTER_SPACING + SIDE_ROAD_WIDTH;
  const cellD = LOT_CENTER_SPACING + SIDE_ROAD_WIDTH;
  const gridW = cols * cellW + MAIN_ROAD_WIDTH;
  const gridD = rows * cellD + MAIN_ROAD_WIDTH;

  const originX = anchor[0] - gridW / 2;
  const originZ = anchor[1] - gridD / 2;

  const lots: GridLot[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = originX + MAIN_ROAD_WIDTH / 2 + c * cellW + LOT_CENTER_SPACING / 2;
      const z = originZ + MAIN_ROAD_WIDTH / 2 + r * cellD + LOT_CENTER_SPACING / 2;
      if (!clearOfPoint(x, z, options?.clearCenter, options?.clearRadius ?? 0)) continue;
      lots.push({ x, z });
    }
  }

  const streets: StreetSegment[] = [];

  for (let c = 0; c <= cols; c++) {
    const x = originX + MAIN_ROAD_WIDTH / 2 + c * cellW;
    const len = gridD;
    streets.push({
      pos: [x, 0.02, originZ + len / 2],
      rot: Math.PI / 2,
      len,
      width: c === 0 || c === cols ? MAIN_ROAD_WIDTH : SIDE_ROAD_WIDTH,
      kind: 'connector',
    });
  }

  for (let r = 0; r <= rows; r++) {
    const z = originZ + MAIN_ROAD_WIDTH / 2 + r * cellD;
    const len = gridW;
    streets.push({
      pos: [originX + len / 2, 0.02, z],
      rot: 0,
      len,
      width: r === 0 || r === rows ? MAIN_ROAD_WIDTH : SIDE_ROAD_WIDTH,
      kind: 'connector',
    });
  }

  return { lots, streets, originX, originZ, width: gridW, depth: gridD };
}

export function assignFilesToGrid(
  fileIds: string[],
  grid: DistrictGrid,
  anchor?: [number, number]
): Map<string, [number, number]> {
  const positions = new Map<string, [number, number]>();
  const lots = [...grid.lots];
  if (anchor) {
    lots.sort((a, b) => {
      const da = Math.hypot(a.x - anchor[0], a.z - anchor[1]);
      const db = Math.hypot(b.x - anchor[0], b.z - anchor[1]);
      return da - db;
    });
  }
  fileIds.forEach((id, i) => {
    const lot = lots[i];
    if (!lot) return;
    positions.set(id, [lot.x, lot.z]);
  });
  return positions;
}
