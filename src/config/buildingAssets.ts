import type { BuildingShape } from '../utils/buildingVariants';
import type { DistrictTheme } from '../utils/districtThemes';
import type { SkylineTier } from '../utils/worldGeneration';

/** Architectural style tags for catalog + premium asset drops */
export type ArchitecturalStyle =
  | 'glass-skyscraper'
  | 'corporate-tower'
  | 'commercial-office'
  | 'luxury-retail'
  | 'tech-campus'
  | 'low-rise';

export interface BuildingModelDef {
  id: string;
  /** Path under /public — supports .glb, .gltf, .obj */
  path: string;
  style: ArchitecturalStyle;
  /** Native model height in world units before metric scaling */
  baseHeight: number;
  /** Native footprint width */
  baseWidth: number;
  credit: string;
}

const K = '/models/buildings/kenney';

/** Bundled CC0 Kenney City Kit (Commercial) — replace/add GLB from Polygon/KitBash/Sketchfab in same folder */
export const BUILDING_MODEL_CATALOG: Record<string, BuildingModelDef> = {
  'skyscraper-a': { id: 'skyscraper-a', path: `${K}/building-skyscraper-a.obj`, style: 'glass-skyscraper', baseHeight: 4.2, baseWidth: 1.1, credit: 'Kenney.nl (CC0)' },
  'skyscraper-b': { id: 'skyscraper-b', path: `${K}/building-skyscraper-b.obj`, style: 'glass-skyscraper', baseHeight: 4.5, baseWidth: 1.2, credit: 'Kenney.nl (CC0)' },
  'skyscraper-c': { id: 'skyscraper-c', path: `${K}/building-skyscraper-c.obj`, style: 'glass-skyscraper', baseHeight: 4.8, baseWidth: 1.15, credit: 'Kenney.nl (CC0)' },
  'skyscraper-d': { id: 'skyscraper-d', path: `${K}/building-skyscraper-d.obj`, style: 'corporate-tower', baseHeight: 5.0, baseWidth: 1.25, credit: 'Kenney.nl (CC0)' },
  'skyscraper-e': { id: 'skyscraper-e', path: `${K}/building-skyscraper-e.obj`, style: 'corporate-tower', baseHeight: 3.8, baseWidth: 1.0, credit: 'Kenney.nl (CC0)' },
  'office-a': { id: 'office-a', path: `${K}/building-a.obj`, style: 'commercial-office', baseHeight: 2.4, baseWidth: 1.0, credit: 'Kenney.nl (CC0)' },
  'office-b': { id: 'office-b', path: `${K}/building-b.obj`, style: 'commercial-office', baseHeight: 2.6, baseWidth: 1.05, credit: 'Kenney.nl (CC0)' },
  'office-c': { id: 'office-c', path: `${K}/building-c.obj`, style: 'luxury-retail', baseHeight: 2.5, baseWidth: 1.1, credit: 'Kenney.nl (CC0)' },
  'office-d': { id: 'office-d', path: `${K}/building-d.obj`, style: 'commercial-office', baseHeight: 2.7, baseWidth: 1.0, credit: 'Kenney.nl (CC0)' },
  'office-e': { id: 'office-e', path: `${K}/building-e.obj`, style: 'corporate-tower', baseHeight: 2.8, baseWidth: 1.05, credit: 'Kenney.nl (CC0)' },
  'office-f': { id: 'office-f', path: `${K}/building-f.obj`, style: 'commercial-office', baseHeight: 2.9, baseWidth: 1.1, credit: 'Kenney.nl (CC0)' },
  'office-g': { id: 'office-g', path: `${K}/building-g.obj`, style: 'corporate-tower', baseHeight: 3.0, baseWidth: 1.15, credit: 'Kenney.nl (CC0)' },
  'office-h': { id: 'office-h', path: `${K}/building-h.obj`, style: 'commercial-office', baseHeight: 2.6, baseWidth: 1.0, credit: 'Kenney.nl (CC0)' },
  'office-i': { id: 'office-i', path: `${K}/building-i.obj`, style: 'luxury-retail', baseHeight: 3.2, baseWidth: 1.2, credit: 'Kenney.nl (CC0)' },
  'office-j': { id: 'office-j', path: `${K}/building-j.obj`, style: 'corporate-tower', baseHeight: 3.4, baseWidth: 1.15, credit: 'Kenney.nl (CC0)' },
  'office-k': { id: 'office-k', path: `${K}/building-k.obj`, style: 'commercial-office', baseHeight: 3.1, baseWidth: 1.1, credit: 'Kenney.nl (CC0)' },
  'office-l': { id: 'office-l', path: `${K}/building-l.obj`, style: 'commercial-office', baseHeight: 3.3, baseWidth: 1.05, credit: 'Kenney.nl (CC0)' },
  'office-m': { id: 'office-m', path: `${K}/building-m.obj`, style: 'corporate-tower', baseHeight: 3.5, baseWidth: 1.2, credit: 'Kenney.nl (CC0)' },
  'office-n': { id: 'office-n', path: `${K}/building-n.obj`, style: 'luxury-retail', baseHeight: 3.6, baseWidth: 1.25, credit: 'Kenney.nl (CC0)' },
  'low-a': { id: 'low-a', path: `${K}/low-detail-building-a.obj`, style: 'low-rise', baseHeight: 1.2, baseWidth: 0.7, credit: 'Kenney.nl (CC0)' },
  'low-b': { id: 'low-b', path: `${K}/low-detail-building-b.obj`, style: 'low-rise', baseHeight: 1.3, baseWidth: 0.75, credit: 'Kenney.nl (CC0)' },
  'low-c': { id: 'low-c', path: `${K}/low-detail-building-c.obj`, style: 'low-rise', baseHeight: 1.1, baseWidth: 0.65, credit: 'Kenney.nl (CC0)' },
  'low-d': { id: 'low-d', path: `${K}/low-detail-building-d.obj`, style: 'low-rise', baseHeight: 1.25, baseWidth: 0.72, credit: 'Kenney.nl (CC0)' },
  'campus-wide-a': { id: 'campus-wide-a', path: `${K}/low-detail-building-wide-a.obj`, style: 'tech-campus', baseHeight: 1.5, baseWidth: 1.4, credit: 'Kenney.nl (CC0)' },
  'campus-wide-b': { id: 'campus-wide-b', path: `${K}/low-detail-building-wide-b.obj`, style: 'tech-campus', baseHeight: 1.6, baseWidth: 1.5, credit: 'Kenney.nl (CC0)' },
};

const SKYSCRAPERS = ['skyscraper-a', 'skyscraper-b', 'skyscraper-c', 'skyscraper-d', 'skyscraper-e'];
const OFFICES = ['office-a', 'office-b', 'office-c', 'office-d', 'office-e', 'office-f', 'office-g', 'office-h', 'office-i', 'office-j', 'office-k', 'office-l', 'office-m', 'office-n'];
const LOW = ['low-a', 'low-b', 'low-c', 'low-d'];
const CAMPUS = ['campus-wide-a', 'campus-wide-b'];

const THEME_POOL: Record<DistrictTheme, string[]> = {
  services: [...SKYSCRAPERS, ...OFFICES.slice(0, 8)],
  components: [...CAMPUS, ...OFFICES.slice(4, 12)],
  pages: ['office-c', 'office-i', 'low-a', 'low-b', ...OFFICES.slice(8, 12)],
  src: ['office-c', 'office-i', 'office-n', ...LOW],
  database: ['skyscraper-c', 'skyscraper-d', 'office-g'],
  api: ['skyscraper-e', 'skyscraper-b', 'office-j', 'skyscraper-d'],
  utils: [...OFFICES.slice(0, 6), ...LOW],
  tests: [...LOW, 'office-a', 'office-b'],
  infrastructure: [...LOW, 'office-d', 'office-h'],
  generic: [...SKYSCRAPERS, ...OFFICES, ...LOW],
};

const SHAPE_OVERRIDE: Partial<Record<BuildingShape, string[]>> = {
  'glass-office-tower': SKYSCRAPERS,
  'executive-skyscraper': SKYSCRAPERS,
  'corporate-headquarters': ['skyscraper-d', 'skyscraper-e', 'office-m'],
  'api-gateway-tower': ['skyscraper-e', 'skyscraper-b', 'office-j'],
  'data-center': ['skyscraper-c', 'skyscraper-d'],
  'technology-campus': ['campus-wide-a', 'campus-wide-b', 'office-c'],
  'innovation-hub': ['office-c', 'office-i', 'campus-wide-a'],
  'research-laboratory': LOW,
  'creative-studio': LOW,
  'security-fortress': LOW,
  'control-center': OFFICES,
  'observatory-tower': SKYSCRAPERS,
};

export function resolveModelId(
  shape: BuildingShape,
  tier: SkylineTier,
  theme: DistrictTheme,
  seed: number
): string {
  const override = SHAPE_OVERRIDE[shape];
  if (override?.length) return override[seed % override.length];

  if (tier === 'anchor') return SKYSCRAPERS[seed % SKYSCRAPERS.length];
  if (tier === 'tower') return SKYSCRAPERS[(seed >> 2) % SKYSCRAPERS.length];
  if (tier === 'small') return LOW[seed % LOW.length];

  const pool = THEME_POOL[theme];
  return pool[(seed + pool.length) % pool.length];
}

export function getModelDef(modelId: string): BuildingModelDef {
  return BUILDING_MODEL_CATALOG[modelId] ?? BUILDING_MODEL_CATALOG['office-a'];
}

export function getAllModelPaths(): string[] {
  return Object.values(BUILDING_MODEL_CATALOG).map((m) => m.path);
}

export function getMtlPath(objPath: string): string {
  return objPath.replace(/\.obj$/i, '.mtl');
}

/** Drop premium GLB here — same id in catalog with .glb path */
export const PREMIUM_ASSET_SLOTS = [
  { slot: 'glass-tower-01', file: 'glass-tower-01.glb', style: 'glass-skyscraper' as ArchitecturalStyle },
  { slot: 'corporate-hq-01', file: 'corporate-hq-01.glb', style: 'corporate-tower' as ArchitecturalStyle },
  { slot: 'luxury-retail-01', file: 'luxury-retail-01.glb', style: 'luxury-retail' as ArchitecturalStyle },
];
