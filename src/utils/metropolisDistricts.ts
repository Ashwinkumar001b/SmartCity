import type { CodeFile, District } from '../types';
import { hashString } from './constants';
import { DISTRICT_ANCHORS, hubFromCanonical } from './metropolisLayout';

export type CanonicalDistrict =
  | 'components'
  | 'services'
  | 'api'
  | 'src'
  | 'pages'
  | 'utils'
  | 'tests';

export const CANONICAL_ORDER: CanonicalDistrict[] = [
  'src',
  'components',
  'services',
  'pages',
  'api',
  'utils',
  'tests',
];

export const DISTRICT_NEON: Record<CanonicalDistrict, string> = {
  src: '#f472b6',
  pages: '#ec4899',
  services: '#60a5fa',
  components: '#4ade80',
  api: '#a78bfa',
  utils: '#fbbf24',
  tests: '#2dd4bf',
};

export const DISTRICT_LABELS: Record<CanonicalDistrict, string> = {
  src: 'Core District',
  pages: 'Pages District',
  services: 'Services District',
  components: 'Components District',
  api: 'API District',
  utils: 'Utils District',
  tests: 'Tests District',
};

export function classifyCanonicalDistrict(path: string, name: string): CanonicalDistrict {
  const key = `${path}/${name}`.toLowerCase();
  if (/\btests?\b|spec|__tests__/.test(key)) return 'tests';
  if (/\bcomponents?\b|widgets/.test(key)) return 'components';
  if (/\bservices?\b|domain|business|ruleengine|analyzer/.test(key)) return 'services';
  if (/\bpages?\b|views?|screens?|landing/.test(key)) return 'pages';
  if (/\bapi\b|routes?|endpoint|controller|handler|auth/.test(key)) return 'api';
  if (/\butils?\b|hooks?|store|types|config|three|constants|layout|metropolis/.test(key)) return 'utils';
  if (/database|models?/.test(key)) return 'api';
  if (/App\.|main\.|src\/[^/]+\.(tsx?|jsx?)$/.test(path.replace(/\\/g, '/'))) return 'src';
  return 'src';
}

export function buildCanonicalDistricts(files: CodeFile[]): District[] {
  const buckets = new Map<CanonicalDistrict, CodeFile[]>();
  (['src', 'components', 'services', 'pages', 'api', 'utils', 'tests'] as CanonicalDistrict[]).forEach((k) =>
    buckets.set(k, [])
  );

  files.forEach((file) => {
    const canon = classifyCanonicalDistrict(file.path, file.name);
    file.districtId = `district_${canon}`;
    buckets.get(canon)!.push(file);
  });

  const hubOrder: CanonicalDistrict[] = ['src', 'components', 'services', 'pages', 'api', 'utils', 'tests'];

  return hubOrder.map((canon) => {
    const hub = hubFromCanonical(canon);
    const anchor = DISTRICT_ANCHORS[hub];
    const districtFiles = buckets.get(canon) ?? [];
    return {
      id: `district_${hashString(canon)}`,
      name: canon === 'src' ? 'core' : canon,
      path: `src/${canon}`,
      files: districtFiles,
      totalLoc: districtFiles.reduce((s, f) => s + f.linesOfCode, 0),
      avgComplexity: districtFiles.length
        ? districtFiles.reduce((s, f) => s + f.complexity, 0) / districtFiles.length
        : 0,
      healthScore: districtFiles.length
        ? Math.round(districtFiles.reduce((s, f) => s + f.healthScore, 0) / districtFiles.length)
        : 100,
      position: anchor,
    };
  });
}

export function consolidateIntoCanonicalDistricts(files: CodeFile[], _raw: District[]): District[] {
  return buildCanonicalDistricts(files);
}
