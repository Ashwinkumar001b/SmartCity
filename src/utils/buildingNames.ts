import type { CodeFile } from '../types';
import { hashString } from './constants';
import { isAlwaysLabeledFile } from './labelLod';

const SUFFIXES = ['Tower', 'Center', 'Hub', 'Building', 'HQ', 'Complex', 'Pavilion', 'Spire'] as const;

/** Human-readable label above each building, e.g. "Button.tsx Tower" */
export function formatBuildingDisplayName(file: CodeFile): string {
  if (isAlwaysLabeledFile(file)) return file.name;

  const base = file.name.replace(/\.(tsx?|jsx?|vue|svelte|css|scss|json|md)$/i, '');
  const seed = hashString(file.id + 'suffix');
  const suffix = SUFFIXES[seed % SUFFIXES.length];

  if (/service|provider|manager|handler|controller/i.test(base)) {
    return `${file.name} HQ`;
  }
  if (/api|gateway|route|endpoint/i.test(base)) {
    return `${file.name} Hub`;
  }
  if (/db|database|store|repository|model/i.test(base)) {
    return `${file.name} Core`;
  }
  if (/test|spec|mock/i.test(base)) {
    return `${file.name} Lab`;
  }
  if (/util|helper|lib/i.test(base)) {
    return `${file.name} Workshop`;
  }

  const display = base.length > 0 ? file.name : file.path.split('/').pop() ?? 'Module';
  if (display.includes('.')) return `${display} ${suffix}`;
  return `${display} ${suffix}`;
}
