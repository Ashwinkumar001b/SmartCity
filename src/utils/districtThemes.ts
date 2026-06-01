import type { CanonicalDistrict } from './metropolisDistricts';
import { classifyCanonicalDistrict, DISTRICT_LABELS, DISTRICT_NEON } from './metropolisDistricts';

export type DistrictTheme =
  | 'services'
  | 'components'
  | 'src'
  | 'pages'
  | 'api'
  | 'utils'
  | 'tests'
  | 'database'
  | 'infrastructure'
  | 'generic';

export const DISTRICT_DISPLAY_NAMES: Record<DistrictTheme, string> = {
  services: DISTRICT_LABELS.services,
  components: DISTRICT_LABELS.components,
  src: DISTRICT_LABELS.src,
  pages: DISTRICT_LABELS.pages,
  api: DISTRICT_LABELS.api,
  utils: DISTRICT_LABELS.utils,
  tests: DISTRICT_LABELS.tests,
  database: 'Database Core',
  infrastructure: 'Infrastructure District',
  generic: 'Development District',
};

export function getDistrictTheme(districtPath: string, districtName: string): DistrictTheme {
  const key = `${districtPath}/${districtName}`.toLowerCase();
  if (/database|models?|db\b|schema|migration|prisma|sql/.test(key)) return 'database';
  if (/infrastructure|infra|devops|docker|k8s|pipeline|deploy/.test(key)) return 'infrastructure';
  const canon = classifyCanonicalDistrict(districtPath, districtName);
  if (canon === 'api' && /database|models?|db\b/.test(key)) return 'database';
  return canon;
}

/** Display name from repository folder path — never a fixed project name. */
export function getDistrictDisplayName(_theme: DistrictTheme, fallbackName: string, folderPath?: string): string {
  if (folderPath && folderPath !== 'root') {
    const segment = folderPath.split('/').pop() ?? folderPath;
    const pretty = segment.replace(/[-_]/g, ' ');
    return pretty.charAt(0).toUpperCase() + pretty.slice(1);
  }
  const pretty = fallbackName.replace(/[-_]/g, ' ');
  return pretty.charAt(0).toUpperCase() + pretty.slice(1);
}

export function getDistrictNeonAccent(theme: DistrictTheme): string {
  if (theme in DISTRICT_NEON) return DISTRICT_NEON[theme as CanonicalDistrict];
  const map: Record<string, string> = {
    database: '#22d3ee',
    infrastructure: '#94a3b8',
    generic: '#64748b',
  };
  return map[theme] ?? '#38bdf8';
}
