import type { CodeFile, District } from '../types';
import { hashString } from './constants';
import type { DistrictTheme } from './districtThemes';
import { getDistrictTheme } from './districtThemes';

/** Unique silhouette per district — never more than 2 buildings share the same design */
export type BuildingSilhouette =
  | 'rounded-tower'
  | 'wave-campus'
  | 'terrace-ring'
  | 'organic-wing'
  | 'glass-hub'
  | 'creative-stack'
  | 'gold-spire'
  | 'luxury-plate'
  | 'twin-crown'
  | 'ribbon-tower'
  | 'plaza-glass'
  | 'executive-arch'
  | 'gateway-arch'
  | 'bridge-link'
  | 'portal-frame'
  | 'api-wing'
  | 'nexus-gate'
  | 'stack-bridge'
  | 'server-rack'
  | 'holo-spire'
  | 'cooling-stack'
  | 'pulse-tower'
  | 'data-wing'
  | 'cyan-grid'
  | 'white-lab'
  | 'clean-hall'
  | 'spec-wing'
  | 'validation-block'
  | 'test-campus'
  | 'sterile-tower'
  | 'industrial-plant'
  | 'pipe-yard'
  | 'forge-hall'
  | 'crane-grid'
  | 'utility-rack'
  | 'orange-stack'
  | 'neon-studio'
  | 'purple-hub'
  | 'canvas-wing'
  | 'gallery-block'
  | 'loft-stack'
  | 'prism-tower';

const COMPONENTS_POOL: BuildingSilhouette[] = [
  'rounded-tower',
  'wave-campus',
  'terrace-ring',
  'organic-wing',
  'glass-hub',
  'creative-stack',
];

const SERVICES_POOL: BuildingSilhouette[] = [
  'gold-spire',
  'luxury-plate',
  'twin-crown',
  'ribbon-tower',
  'plaza-glass',
  'executive-arch',
];

const API_POOL: BuildingSilhouette[] = [
  'gateway-arch',
  'bridge-link',
  'portal-frame',
  'api-wing',
  'nexus-gate',
  'stack-bridge',
];

const DATABASE_POOL: BuildingSilhouette[] = [
  'server-rack',
  'holo-spire',
  'cooling-stack',
  'pulse-tower',
  'data-wing',
  'cyan-grid',
];

const TESTS_POOL: BuildingSilhouette[] = [
  'white-lab',
  'clean-hall',
  'spec-wing',
  'validation-block',
  'test-campus',
  'sterile-tower',
];

const UTILS_POOL: BuildingSilhouette[] = [
  'industrial-plant',
  'pipe-yard',
  'forge-hall',
  'crane-grid',
  'utility-rack',
  'orange-stack',
];

const PAGES_POOL: BuildingSilhouette[] = [
  'neon-studio',
  'purple-hub',
  'canvas-wing',
  'gallery-block',
  'loft-stack',
  'prism-tower',
];

const DISTRICT_SILHOUETTE_POOLS: Record<DistrictTheme, BuildingSilhouette[]> = {
  components: COMPONENTS_POOL,
  services: SERVICES_POOL,
  api: API_POOL,
  database: DATABASE_POOL,
  tests: TESTS_POOL,
  utils: UTILS_POOL,
  pages: PAGES_POOL,
  src: [...SERVICES_POOL, ...COMPONENTS_POOL],
  infrastructure: API_POOL,
  generic: [...COMPONENTS_POOL, ...SERVICES_POOL],
};

const MAX_SILHOUETTE_USES = 2;

let silhouetteByFileId = new Map<string, BuildingSilhouette>();

export function buildBuildingVarietyMap(files: CodeFile[], districts: District[]): void {
  silhouetteByFileId = new Map();
  const byDistrict = new Map<DistrictTheme, CodeFile[]>();

  files.forEach((file) => {
    const district = districts.find((d) => d.id === file.districtId);
    const theme = getDistrictTheme(district?.path ?? file.path, district?.name ?? '');
    const list = byDistrict.get(theme) ?? [];
    list.push(file);
    byDistrict.set(theme, list);
  });

  byDistrict.forEach((districtFiles, theme) => {
    const pool = DISTRICT_SILHOUETTE_POOLS[theme] ?? COMPONENTS_POOL;
    const usage = new Map<BuildingSilhouette, number>();
    const sorted = [...districtFiles].sort(
      (a, b) => hashString(a.id) - hashString(b.id)
    );

    sorted.forEach((file) => {
      let h = hashString(file.id + theme);
      let assigned: BuildingSilhouette | null = null;

      for (let attempt = 0; attempt < pool.length * 3; attempt++) {
        const candidate = pool[h % pool.length];
        if ((usage.get(candidate) ?? 0) < MAX_SILHOUETTE_USES) {
          assigned = candidate;
          usage.set(candidate, (usage.get(candidate) ?? 0) + 1);
          break;
        }
        h += 1;
      }

      if (!assigned) {
        let minUse = Infinity;
        let fallback = pool[0];
        pool.forEach((s) => {
          const u = usage.get(s) ?? 0;
          if (u < minUse) {
            minUse = u;
            fallback = s;
          }
        });
        assigned = fallback;
        usage.set(fallback, (usage.get(fallback) ?? 0) + 1);
      }

      silhouetteByFileId.set(file.id, assigned);
    });
  });
}

export function getFileSilhouette(fileId: string): BuildingSilhouette {
  return silhouetteByFileId.get(fileId) ?? 'rounded-tower';
}

export function getDistrictSilhouettePool(theme: DistrictTheme): BuildingSilhouette[] {
  return DISTRICT_SILHOUETTE_POOLS[theme] ?? COMPONENTS_POOL;
}
