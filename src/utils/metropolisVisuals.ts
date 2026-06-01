import type { CodeFile } from '../types';
import { hashString } from './constants';
import type { DistrictTheme } from './districtThemes';
import type { SkylineTier } from './worldGeneration';
import { getProceduralParams, getModelIndexForFile, type ProceduralParams } from './proceduralBuilding';
import { isLandmarkFile, getLandmarkArchetype } from './landmarkFiles';

export const METROPOLIS_STYLE = 'futuristic-campus' as const;

/** Twelve unique campus archetypes — no shared silhouette IDs */
export type MetropolisCategory =
  | 'glass-office-tower'
  | 'corporate-headquarters'
  | 'innovation-hub'
  | 'research-laboratory'
  | 'technology-campus'
  | 'data-center'
  | 'security-fortress'
  | 'api-gateway-tower'
  | 'observatory-tower'
  | 'creative-studio'
  | 'control-center'
  | 'executive-skyscraper';

export const METROPOLIS_CATEGORIES: MetropolisCategory[] = [
  'glass-office-tower',
  'corporate-headquarters',
  'innovation-hub',
  'research-laboratory',
  'technology-campus',
  'data-center',
  'security-fortress',
  'api-gateway-tower',
  'observatory-tower',
  'creative-studio',
  'control-center',
  'executive-skyscraper',
];

export const DISTRICT_THEME_LABEL: Record<DistrictTheme, string> = {
  components: 'Components Campus',
  services: 'Corporate District',
  api: 'API Gateway Zone',
  database: 'Data Nexus',
  tests: 'Validation Quarter',
  pages: 'Innovation Quarter',
  utils: 'Engineering Campus',
  src: 'Core Metropolis',
  infrastructure: 'Infrastructure Ring',
  generic: 'Development District',
};

export interface ComplexityPalette {
  shell: string;
  glass: string;
  trim: string;
  accent: string;
}

const DISTRICT_PALETTES: Record<DistrictTheme, ComplexityPalette> = {
  components: {
    shell: '#14532d',
    glass: '#6ee7b7',
    trim: '#34d399',
    accent: '#4ade80',
  },
  services: {
    shell: '#78350f',
    glass: '#fcd34d',
    trim: '#f59e0b',
    accent: '#fbbf24',
  },
  api: {
    shell: '#1e3a8a',
    glass: '#93c5fd',
    trim: '#3b82f6',
    accent: '#60a5fa',
  },
  database: {
    shell: '#164e63',
    glass: '#67e8f9',
    trim: '#22d3ee',
    accent: '#06b6d4',
  },
  tests: {
    shell: '#e2e8f0',
    glass: '#f8fafc',
    trim: '#cbd5e1',
    accent: '#94a3b8',
  },
  pages: {
    shell: '#581c87',
    glass: '#d8b4fe',
    trim: '#a78bfa',
    accent: '#c084fc',
  },
  utils: {
    shell: '#9a3412',
    glass: '#fdba74',
    trim: '#fb923c',
    accent: '#f97316',
  },
  src: {
    shell: '#334155',
    glass: '#bae6fd',
    trim: '#64748b',
    accent: '#38bdf8',
  },
  infrastructure: {
    shell: '#1e293b',
    glass: '#67e8f9',
    trim: '#94a3b8',
    accent: '#06b6d4',
  },
  generic: {
    shell: '#374151',
    glass: '#9ca3af',
    trim: '#6b7280',
    accent: '#38bdf8',
  },
};

const DISTRICT_ARCHITECTURE_POOL: Record<DistrictTheme, MetropolisCategory[]> = {
  components: ['glass-office-tower', 'technology-campus', 'innovation-hub', 'glass-office-tower'],
  services: ['corporate-headquarters', 'executive-skyscraper', 'corporate-headquarters', 'glass-office-tower'],
  api: ['api-gateway-tower', 'data-center', 'control-center', 'api-gateway-tower'],
  database: ['data-center', 'security-fortress', 'data-center', 'control-center'],
  tests: ['security-fortress', 'control-center', 'security-fortress', 'research-laboratory'],
  pages: ['creative-studio', 'innovation-hub', 'creative-studio', 'observatory-tower'],
  utils: ['research-laboratory', 'technology-campus', 'control-center', 'research-laboratory'],
  src: ['executive-skyscraper', 'glass-office-tower', 'corporate-headquarters', 'executive-skyscraper'],
  infrastructure: ['data-center', 'control-center', 'security-fortress', 'api-gateway-tower'],
  generic: METROPOLIS_CATEGORIES,
};

/** Extension → preferred archetype (file-type mapping from spec) */
function archetypeFromExtension(ext: string): MetropolisCategory | null {
  const e = ext.toLowerCase();
  if (e === '.tsx' || e === '.jsx') return 'glass-office-tower';
  if (e === '.scss' || e === '.sass' || e === '.css') return 'creative-studio';
  if (e === '.json') return 'security-fortress';
  if (e === '.ts' || e === '.mts' || e === '.cts') return null;
  if (/\.(ya?ml|toml|env|ini|config)$/.test(e) || e === '.config') return 'control-center';
  return null;
}

function archetypeFromPath(path: string): MetropolisCategory | null {
  const p = path.toLowerCase().replace(/\\/g, '/');
  if (/\b(database|db|model|schema|migration|prisma|sql)\b/.test(p)) return 'data-center';
  if (/\b(api|route|endpoint|gateway|controller|handler|graphql)\b/.test(p)) return 'api-gateway-tower';
  if (/\b(test|spec|mock|fixture)\b/.test(p)) return 'security-fortress';
  if (/\b(hook|store|util|engine|worker)\b/.test(p)) return 'research-laboratory';
  if (/\b(page|view|screen|layout)\b/.test(p)) return 'innovation-hub';
  if (/\b(service|domain|analyzer)\b/.test(p)) return 'corporate-headquarters';
  if (/\b(component|widget)\b/.test(p)) return 'technology-campus';
  return null;
}

function archetypeFromBuildingType(buildingType: CodeFile['buildingType']): MetropolisCategory | null {
  switch (buildingType) {
    case 'database':
      return 'data-center';
    case 'api':
      return 'api-gateway-tower';
    case 'config':
      return 'control-center';
    case 'utility':
      return 'research-laboratory';
    default:
      return null;
  }
}

export function pickMetropolisCategory(file: CodeFile, districtTheme: DistrictTheme): MetropolisCategory {
  const landmark = getLandmarkArchetype(file);
  if (landmark) return landmark;

  const fromType = archetypeFromBuildingType(file.buildingType);
  if (fromType) return fromType;

  const fromPath = archetypeFromPath(file.path);
  if (fromPath) return fromPath;

  const fromExt = archetypeFromExtension(file.extension);
  if (fromExt && districtTheme !== 'generic') {
    const pool = DISTRICT_ARCHITECTURE_POOL[districtTheme];
    if (pool.includes(fromExt)) return fromExt;
  }

  const pool = DISTRICT_ARCHITECTURE_POOL[districtTheme] ?? METROPOLIS_CATEGORIES;
  const h = hashString(file.id + districtTheme);
  return pool[h % pool.length];
}

export function getComplexityPalette(complexity: number, maxComplexity: number): ComplexityPalette {
  const t = maxComplexity > 0 ? Math.min(1, complexity / maxComplexity) : 0.5;
  const shell = mixHex('#1e293b', '#475569', t * 0.4);
  const glass = mixHex('#64748b', '#e2e8f0', 0.35 + t * 0.45);
  const trim = mixHex('#334155', '#94a3b8', 0.3 + t * 0.5);
  const accent = mixHex('#0ea5e9', '#f472b6', t);
  return { shell, glass, trim, accent };
}

export function applyDistrictPalette(
  base: ComplexityPalette,
  theme: DistrictTheme
): ComplexityPalette {
  const district = DISTRICT_PALETTES[theme];
  return {
    shell: blendHex(base.shell, district.shell, 0.72),
    glass: blendHex(base.glass, district.glass, 0.78),
    trim: blendHex(base.trim, district.trim, 0.65),
    accent: district.accent,
  };
}

export function computeLocRange(files: { linesOfCode: number }[]): { min: number; max: number } {
  if (!files.length) return { min: 0, max: 100 };
  let min = Infinity;
  let max = 0;
  files.forEach((f) => {
    min = Math.min(min, f.linesOfCode);
    max = Math.max(max, f.linesOfCode);
  });
  return { min: min === Infinity ? 0 : min, max: max || 100 };
}

export function computeMaxComplexity(files: { complexity: number }[]): number {
  return Math.max(8, ...files.map((f) => f.complexity));
}

const MIN_BUILDING_HEIGHT = 2.2;
const MAX_BUILDING_HEIGHT = 22;

export function heightFromLoc(loc: number, minLoc: number, maxLoc: number): number {
  const span = Math.max(1, maxLoc - minLoc);
  const t = (loc - minLoc) / span;
  const curved = Math.pow(t, 0.55);
  return MIN_BUILDING_HEIGHT + curved * (MAX_BUILDING_HEIGHT - MIN_BUILDING_HEIGHT);
}

export function getVariantProcedural(fileId: string, districtTheme: DistrictTheme, tier: SkylineTier): ProceduralParams {
  const seed = hashString(fileId + districtTheme + tier);
  return getProceduralParams(getModelIndexForFile(fileId, districtTheme, tier) + seed);
}

function mixHex(a: string, b: string, t: number): string {
  const pa = parseHex(a);
  const pb = parseHex(b);
  const r = Math.round(pa[0] + (pb[0] - pa[0]) * t);
  const g = Math.round(pa[1] + (pb[1] - pa[1]) * t);
  const bl = Math.round(pa[2] + (pb[2] - pa[2]) * t);
  return `#${[r, g, bl].map((x) => x.toString(16).padStart(2, '0')).join('')}`;
}

function blendHex(a: string, b: string, weight: number): string {
  return mixHex(a, b, weight);
}

function parseHex(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

export function getArchetypeDisplayName(category: MetropolisCategory): string {
  const names: Record<MetropolisCategory, string> = {
    'glass-office-tower': 'Glass Office Tower',
    'corporate-headquarters': 'Corporate Headquarters',
    'innovation-hub': 'Innovation Hub',
    'research-laboratory': 'Research Laboratory',
    'technology-campus': 'Technology Campus',
    'data-center': 'Data Center',
    'security-fortress': 'Security Fortress',
    'api-gateway-tower': 'API Gateway Tower',
    'observatory-tower': 'Observatory Tower',
    'creative-studio': 'Creative Studio',
    'control-center': 'Control Center',
    'executive-skyscraper': 'Executive Skyscraper',
  };
  return names[category];
}
