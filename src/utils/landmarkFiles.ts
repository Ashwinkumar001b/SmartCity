import type { CodeFile } from '../types';
import type { MetropolisCategory } from './metropolisVisuals';
import type { SkylineTier } from './worldGeneration';

/** Entry-point filenames (generic, not repo-specific). */
const ENTRY_POINT = /^(main|index|app)\.(tsx?|jsx?|vue|svelte)$/i;

/** Landmark = entry points or highly connected large modules. */
export function isLandmarkFile(file: CodeFile): boolean {
  if (ENTRY_POINT.test(file.name)) return true;
  const links = file.dependencies.length + file.dependents.length;
  if (file.linesOfCode > 200 && links >= 8) return true;
  if (file.linesOfCode > 400 && links >= 4) return true;
  return false;
}

export function isLandmarkLabelTarget(file: CodeFile, tier: SkylineTier): boolean {
  return isLandmarkFile(file) || tier === 'anchor';
}

export function getLandmarkArchetype(file: CodeFile): MetropolisCategory | null {
  const path = file.path.replace(/\\/g, '/').toLowerCase();
  if (/database|db\.|schema|prisma|migration/.test(path)) return 'data-center';
  if (/\bapi\b|gateway|router\.(ts|tsx)|routes?\//.test(path)) return 'api-gateway-tower';
  if (ENTRY_POINT.test(file.name)) return 'executive-skyscraper';
  return null;
}
