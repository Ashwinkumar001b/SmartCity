import { hashString } from './constants';

export type BuildingModelCategory =
  | 'skyscraper'
  | 'office'
  | 'research'
  | 'campus'
  | 'infrastructure';

export type RoofStyle =
  | 'flat'
  | 'dome'
  | 'spire'
  | 'stepped'
  | 'antenna'
  | 'sawtooth'
  | 'pyramid'
  | 'disk'
  | 'twin'
  | 'angled';

export type FacadeStyle =
  | 'glass-grid'
  | 'striped'
  | 'banded'
  | 'curtain'
  | 'solid'
  | 'neon-trim'
  | 'hex-panel'
  | 'louver';

export interface ProceduralParams {
  modelIndex: number;
  category: BuildingModelCategory;
  roofStyle: RoofStyle;
  facadeStyle: FacadeStyle;
  windowCols: number;
  windowRows: number;
  taper: number;
  wingOffset: number;
  neonIntensity: number;
}

const SKYSCRAPER_ROOFS: RoofStyle[] = [
  'spire', 'antenna', 'stepped', 'pyramid', 'disk', 'twin', 'angled', 'sawtooth', 'flat', 'dome',
];
const OFFICE_ROOFS: RoofStyle[] = [
  'flat', 'angled', 'stepped', 'disk', 'sawtooth', 'flat', 'angled', 'pyramid', 'flat', 'dome',
];
const RESEARCH_ROOFS: RoofStyle[] = ['dome', 'disk', 'flat', 'spire', 'angled'];
const CAMPUS_ROOFS: RoofStyle[] = ['flat', 'angled', 'disk', 'flat', 'dome'];
const INFRA_ROOFS: RoofStyle[] = ['antenna', 'disk', 'flat', 'sawtooth', 'spire'];

const FACADES: FacadeStyle[] = [
  'glass-grid', 'striped', 'banded', 'curtain', 'solid', 'neon-trim', 'hex-panel', 'louver',
];

function categoryFromIndex(idx: number): BuildingModelCategory {
  if (idx < 10) return 'skyscraper';
  if (idx < 20) return 'office';
  if (idx < 25) return 'research';
  if (idx < 30) return 'campus';
  return 'infrastructure';
}

export function getProceduralParams(seed: number): ProceduralParams {
  const modelIndex = seed % 35;
  const category = categoryFromIndex(modelIndex);
  const local = modelIndex % 10;

  let roofStyle: RoofStyle;
  switch (category) {
    case 'skyscraper':
      roofStyle = SKYSCRAPER_ROOFS[local];
      break;
    case 'office':
      roofStyle = OFFICE_ROOFS[local];
      break;
    case 'research':
      roofStyle = RESEARCH_ROOFS[modelIndex - 20];
      break;
    case 'campus':
      roofStyle = CAMPUS_ROOFS[modelIndex - 25];
      break;
    default:
      roofStyle = INFRA_ROOFS[modelIndex - 30];
  }

  const h2 = hashString(`proc${seed}`);
  return {
    modelIndex,
    category,
    roofStyle,
    facadeStyle: FACADES[h2 % FACADES.length],
    windowCols: 3 + (h2 % 5),
    windowRows: 4 + ((h2 >> 3) % 8),
    taper: 0.05 + ((h2 >> 5) % 20) / 100,
    wingOffset: ((h2 >> 7) % 30) / 100,
    neonIntensity: 0.4 + ((h2 >> 9) % 60) / 100,
  };
}

/** Map district + tier to model index band so districts don't share silhouettes */
export function getModelIndexForFile(
  fileId: string,
  districtTheme: string,
  tier: string
): number {
  const base = hashString(fileId + districtTheme + tier);
  const themeOffset: Record<string, number> = {
    components: 25,
    services: 0,
    src: 5,
    api: 30,
    database: 20,
    pages: 25,
    utils: 20,
    tests: 15,
    infrastructure: 30,
    generic: 10,
  };
  const offset = themeOffset[districtTheme] ?? 0;
  return (base + offset) % 35;
}
