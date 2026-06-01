import type { CodeFile } from '../types';
import { hashString } from './constants';
import { MAX_BUILDING_FOOTPRINT } from './manhattanGrid';
import { getDistrictTheme, type DistrictTheme } from './districtThemes';
import type { SkylineTier } from './worldGeneration';
import { isLandmarkFile, getLandmarkArchetype } from './landmarkFiles';
import { getFileSilhouette, type BuildingSilhouette } from './buildingVariety';
import {
  type MetropolisCategory,
  pickMetropolisCategory,
  getComplexityPalette,
  applyDistrictPalette,
  getVariantProcedural,
  METROPOLIS_STYLE,
} from './metropolisVisuals';
import type { ProceduralParams } from './proceduralBuilding';
import { getModelIndexForFile } from './proceduralBuilding';

export type ArchitectureType = MetropolisCategory;
export type BuildingShape = MetropolisCategory;

export interface BuildingVariant {
  shape: MetropolisCategory;
  architecture: MetropolisCategory;
  shellColor: string;
  glassColor: string;
  trimColor: string;
  glowColor: string;
  accentColor: string;
  rotation: number;
  landmark: boolean;
  isKeyLandmark: boolean;
  damaged: boolean;
  activityIntensity: number;
  districtTheme: DistrictTheme;
  complexity: number;
  linesOfCode: number;
  styleName: typeof METROPOLIS_STYLE;
  procedural: ProceduralParams;
  modelIndex: number;
  silhouette: BuildingSilhouette;
}

export function getBuildingVariant(
  file: CodeFile,
  districtPath = '',
  districtName = '',
  skylineTier: SkylineTier = 'medium',
  metrics?: { maxComplexity: number }
): BuildingVariant {
  const fallbackName = file.path.split('/').slice(-2, -1)[0] ?? '';
  const districtTheme = getDistrictTheme(districtPath || file.path, districtName || fallbackName);
  const architecture = pickMetropolisCategory(file, districtTheme);
  const maxCx = metrics?.maxComplexity ?? 30;
  const basePalette = getComplexityPalette(file.complexity, maxCx);
  const palette = applyDistrictPalette(basePalette, districtTheme);
  const keyLandmark = isLandmarkFile(file);
  const damaged = file.healthStatus === 'critical' || file.healthScore < 35;
  const procedural = getVariantProcedural(file.id, districtTheme, skylineTier);
  const modelIndex = getModelIndexForFile(file.id, districtTheme, skylineTier);
  const activityIntensity = Math.min(1, file.dependencies.length / 12 + file.complexity / (maxCx * 2));

  return {
    shape: architecture,
    architecture,
    shellColor: damaged ? '#64748b' : palette.shell,
    glassColor: damaged ? '#475569' : palette.glass,
    trimColor: palette.trim,
    accentColor: palette.accent,
    glowColor: palette.accent,
    rotation: ((hashString(file.id) % 4) / 4) * Math.PI * 0.12,
    landmark: keyLandmark || skylineTier === 'anchor',
    isKeyLandmark: keyLandmark || !!getLandmarkArchetype(file),
    damaged,
    activityIntensity,
    districtTheme,
    complexity: file.complexity,
    linesOfCode: file.linesOfCode,
    styleName: METROPOLIS_STYLE,
    procedural,
    modelIndex,
    silhouette: getFileSilhouette(file.id),
  };
}

/** Footprint width scales with dependency count (import graph coupling). */
export function getBuildingWidth(file: CodeFile, tier: SkylineTier = 'medium', keyLandmark = false): number {
  const seed = hashString(file.id);
  const coupling = file.dependencies.length + file.dependents.length * 0.35;
  const fromDeps = 1.75 + Math.min(coupling * 0.24, MAX_BUILDING_FOOTPRINT - 1.75);
  const tierMul =
    tier === 'anchor' ? 1.06 : tier === 'tower' ? 1.03 : tier === 'medium' ? 1 : 0.94;
  const w = fromDeps * tierMul + (seed % 8) / 100;
  if (keyLandmark) return Math.min(MAX_BUILDING_FOOTPRINT, w + 0.45);
  return Math.min(MAX_BUILDING_FOOTPRINT, w);
}

export function getBuildingDepth(file: CodeFile, width: number): number {
  const seed = hashString(file.id + 'depth');
  return width * (0.8 + (seed % 12) / 100);
}
