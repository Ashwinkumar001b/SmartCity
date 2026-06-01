import type { CodeFile, District, Dependency } from '../types';
import { hashString } from './constants';
import {
  generateWorldLayout,
  heightFromFloors,
  type SkylineTier,
  type WorldLayout,
} from './worldGeneration';

export { heightFromFloors };

export const BUILDING_SPACING = 11;
export type { SkylineTier, WorldLayout };

let cachedWorld: WorldLayout | null = null;
let cachedKey = '';

export function getWorldLayout(districts: District[]): WorldLayout {
  const key = districts.map((d) => `${d.id}:${d.files.map((f) => f.id).join(',')}`).join('|');
  if (cachedWorld && cachedKey === key) return cachedWorld;
  cachedWorld = generateWorldLayout(districts);
  cachedKey = key;
  return cachedWorld;
}

export function getBuildingSkylineTier(fileId: string, world?: WorldLayout): SkylineTier {
  return (world ?? cachedWorld)?.buildings.get(fileId)?.tier ?? 'medium';
}

export function layoutDistricts(districts: District[]): District[] {
  return getWorldLayout(districts).districts;
}

export function layoutBuildingsInDistrict(
  files: CodeFile[],
  _districtPos: [number, number],
  _districtIndex: number
): Map<string, [number, number, number]> {
  const positions = new Map<string, [number, number, number]>();
  if (!cachedWorld) return positions;
  files.forEach((file) => {
    const p = cachedWorld!.buildings.get(file.id);
    if (p) positions.set(file.id, p.position);
  });
  return positions;
}

export function getCityBounds(districts: District[]): { minX: number; maxX: number; minZ: number; maxZ: number } {
  return getWorldLayout(districts).bounds;
}

export function findCircularDependencies(deps: Dependency[]): string[][] {
  const graph = new Map<string, string[]>();
  deps.forEach((d) => {
    if (!graph.has(d.from)) graph.set(d.from, []);
    graph.get(d.from)!.push(d.to);
  });

  const cycles: string[][] = [];
  const visited = new Set<string>();
  const stack = new Set<string>();

  function dfs(node: string, path: string[]): void {
    if (stack.has(node)) {
      const cycleStart = path.indexOf(node);
      if (cycleStart >= 0) cycles.push(path.slice(cycleStart));
      return;
    }
    if (visited.has(node)) return;
    visited.add(node);
    stack.add(node);
    (graph.get(node) ?? []).forEach((next) => dfs(next, [...path, next]));
    stack.delete(node);
  }

  graph.forEach((_, node) => dfs(node, [node]));
  return cycles;
}

export function getDependencyChain(
  fileId: string,
  deps: Dependency[],
  maxDepth = 5
): string[] {
  const chain = [fileId];
  let current = fileId;
  const visited = new Set([fileId]);

  for (let d = 0; d < maxDepth; d++) {
    const next = deps.find((dep) => dep.from === current && !visited.has(dep.to));
    if (!next) break;
    chain.push(next.to);
    visited.add(next.to);
    current = next.to;
  }

  return chain;
}

export function computeHealthScore(file: Partial<CodeFile>): number {
  let score = 100;
  if (file.complexity) score -= Math.min(file.complexity * 0.5, 30);
  if (file.linesOfCode && file.linesOfCode > 500) score -= Math.min((file.linesOfCode - 500) / 50, 20);
  if (file.dependencies?.length) score -= Math.min(file.dependencies.length * 2, 20);
  if (file.testCoverage !== undefined) score -= Math.max(0, (70 - file.testCoverage) * 0.3);
  if (file.codeSmells?.length) score -= file.codeSmells.length * 5;
  return Math.max(0, Math.min(100, Math.round(score)));
}

export function getHealthStatus(score: number, isAi: boolean): CodeFile['healthStatus'] {
  if (isAi) return 'ai-generated';
  if (score >= 70) return 'healthy';
  if (score >= 40) return 'warning';
  return 'critical';
}

export function getRiskLevel(complexity: number, smells: number, coverage: number): CodeFile['riskLevel'] {
  const risk = complexity * 0.4 + smells * 10 - coverage * 0.3;
  if (risk >= 60) return 'critical';
  if (risk >= 40) return 'high';
  if (risk >= 20) return 'medium';
  return 'low';
}

export function inferBuildingType(path: string, name: string): CodeFile['buildingType'] {
  const lower = (path + name).toLowerCase();
  if (/database|db|mongo|postgres|mysql|prisma|sequelize/.test(lower)) return 'database';
  if (/api|route|controller|endpoint|handler/.test(lower)) return 'api';
  if (/util|helper|lib|common|shared/.test(lower)) return 'utility';
  if (/config|settings|env|\.json$|\.yaml$|\.toml$/.test(lower)) return 'config';
  return 'file';
}
