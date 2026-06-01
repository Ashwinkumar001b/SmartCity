import type { HealthStatus, RiskLevel, BuildingType } from '../types';

export const COLORS = {
  void: '#0a0e1a',
  sky: '#6eb5ff',
  skyNight: '#0d1528',
  grass: '#2d4a3e',
  grassDark: '#1e3329',
  asphalt: '#2a2d35',
  asphaltLight: '#3d424d',
  sidewalk: '#6b7280',
  road: '#1f2937',
  roadMarking: '#fbbf24',
  water: '#0ea5e9',
  park: '#1a4d3a',
  buildingShell: '#c8d4e0',
  buildingTrim: '#64748b',
  glass: '#88c9f0',
  healthy: '#4ADE80',
  warning: '#FBBF24',
  critical: '#EF4444',
  aiGenerated: '#A855F7',
  infrastructure: '#38BDF8',
  neonBlue: '#38BDF8',
  neonPurple: '#8B5CF6',
  neonGreen: '#10B981',
  neonPink: '#ec4899',
  neonCyan: '#22d3ee',
} as const;

export function getHealthColor(status: HealthStatus): string {
  const map: Record<HealthStatus, string> = {
    healthy: COLORS.healthy,
    warning: COLORS.warning,
    critical: COLORS.critical,
    'ai-generated': COLORS.aiGenerated,
  };
  return map[status];
}

export function getWindowGlowColor(status: HealthStatus, buildingType: BuildingType): string {
  if (buildingType === 'database' || buildingType === 'api') return COLORS.infrastructure;
  return getHealthColor(status);
}

export function getRiskColor(risk: RiskLevel): string {
  const map: Record<RiskLevel, string> = {
    low: COLORS.neonGreen,
    medium: COLORS.warning,
    high: '#F97316',
    critical: COLORS.critical,
  };
  return map[risk];
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function lerpColor(a: string, b: string, t: number): string {
  const parse = (hex: string) => {
    const h = hex.replace('#', '');
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  };
  const [r1, g1, b1] = parse(a);
  const [r2, g2, b2] = parse(b);
  const r = Math.round(lerp(r1, r2, t));
  const g = Math.round(lerp(g1, g2, t));
  const bl = Math.round(lerp(b1, b2, t));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${bl.toString(16).padStart(2, '0')}`;
}

export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toString();
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  });
}

export function generateId(prefix = 'id'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 11)}`;
}

export function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

const BUILDING_TYPE_HEIGHT: Record<BuildingType, number> = {
  file: 1,
  database: 1.15,
  api: 1.25,
  utility: 0.95,
  config: 0.85,
};

/** Height scales with file size (LOC as proxy for module scale). */
export function getBuildingHeight(loc: number, buildingType: BuildingType = 'file'): number {
  const base = 1.6 + Math.log10(Math.max(loc, 10)) * 0.9;
  return clamp(base * BUILDING_TYPE_HEIGHT[buildingType], 1.6, 5);
}

/** Development activity drives window glow and emissive intensity at night. */
export function getActivityIntensity(file: {
  lastCommitDate: string;
  dependencies: string[];
  dependents: string[];
  functions: number;
}): number {
  const daysSince = (Date.now() - new Date(file.lastCommitDate).getTime()) / 86400000;
  let base = 0.12;
  if (daysSince < 7) base = 1;
  else if (daysSince < 30) base = 0.78;
  else if (daysSince < 90) base = 0.48;
  else if (daysSince < 180) base = 0.28;
  const depBoost = Math.min(file.dependencies.length * 0.04 + file.dependents.length * 0.025, 0.28);
  const fnBoost = Math.min(file.functions * 0.008, 0.15);
  return Math.min(1, base + depBoost + fnBoost);
}

export function getExtensionColor(ext: string): string {
  const map: Record<string, string> = {
    ts: '#3178c6', tsx: '#61dafb', js: '#f7df1e', jsx: '#61dafb',
    py: '#3776ab', go: '#00add8', rs: '#dea584', java: '#ed8b00',
    css: '#264de4', json: '#cbcb41', md: '#519aba', sql: '#e38c00',
  };
  return map[ext.replace('.', '')] ?? COLORS.infrastructure;
}

export const LOADING_STEPS = [
  { key: 'scanning', label: 'Scanning Files', icon: '🔍' },
  { key: 'dependencies', label: 'Analyzing Dependencies', icon: '🔗' },
  { key: 'complexity', label: 'Calculating Complexity', icon: '📊' },
  { key: 'smells', label: 'Detecting Code Smells', icon: '👃' },
  { key: 'building', label: 'Building World', icon: '🏗️' },
  { key: 'insights', label: 'Generating Smart Insights', icon: '🧠' },
] as const;

export const ADVISOR_SUGGESTIONS = [
  'What is wrong with this project?',
  'Show biggest risks',
  'Show healthiest module',
  'Show largest file',
  'Which building needs refactoring?',
];

export const MONSTER_INFO = {
  dragon: { name: 'Code Dragon', emoji: '🐉', color: '#EF4444' },
  zombie: { name: 'Code Dragon', emoji: '🐉', color: '#EF4444' },
  ghost: { name: 'Code Dragon', emoji: '🐉', color: '#EF4444' },
  boss: { name: 'Code Dragon', emoji: '🐉', color: '#EF4444' },
  slime: { name: 'Code Dragon', emoji: '🐉', color: '#EF4444' },
} as const;

export const DRAGON_ROLE_INFO = {
  swarm: { name: 'Bug Dragon', emoji: '🐉', color: '#F97316' },
  district: { name: 'Critical Dragon', emoji: '🐲', color: '#DC2626' },
  rooftop: { name: 'Debt Dragon', emoji: '💤', color: '#64748B' },
  roadblock: { name: 'Cycle Dragon', emoji: '🔥', color: '#EF4444' },
} as const;

export function getDragonDisplay(monster: { type: string; dragonRole?: keyof typeof DRAGON_ROLE_INFO }) {
  if (monster.dragonRole) return DRAGON_ROLE_INFO[monster.dragonRole];
  return MONSTER_INFO.dragon;
}
