import type { CodeFile } from '../types';
import type { SkylineTier } from './worldGeneration';
import { isLandmarkLabelTarget } from './landmarkFiles';

export const LABEL_LOD = {
  districtOnly: 52,
  /** Beyond this, no per-building labels except hover/select. */
  landmarkMax: 38,
} as const;

export type LabelLodLevel = 'district' | 'file';

export function getLabelLodLevel(cameraDistance: number): LabelLodLevel {
  return cameraDistance > LABEL_LOD.districtOnly ? 'district' : 'file';
}

export function shouldShowDistrictLabels(lod: LabelLodLevel): boolean {
  return lod === 'district';
}

/** District + landmark labels only; file name on hover or select. */
export function shouldShowBuildingLabel(
  lod: LabelLodLevel,
  file: CodeFile,
  tier: SkylineTier,
  selected: boolean,
  hovered: boolean,
  cameraDistance: number
): boolean {
  if (selected || hovered) return true;
  if (lod === 'district') return false;
  if (cameraDistance > LABEL_LOD.landmarkMax) return false;
  return isLandmarkLabelTarget(file, tier);
}

/** @deprecated Use isLandmarkLabelTarget via shouldShowBuildingLabel */
export function isAlwaysLabeledFile(file: CodeFile): boolean {
  return isLandmarkLabelTarget(file, 'medium');
}
