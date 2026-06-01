import type { BugMonster, CodeFile } from '../types';
import type { SkylineTier } from './worldGeneration';
import { isLandmarkLabelTarget as isLandmarkLabel } from './landmarkFiles';
import * as THREE from 'three';

/** Soft cap for performance — prefer representing every repo file when possible */
export const MAX_RENDER_BUILDINGS = 500;

export function selectRenderableFiles(files: CodeFile[]): CodeFile[] {
  if (files.length <= MAX_RENDER_BUILDINGS) return files;
  return [...files]
    .sort(
      (a, b) =>
        b.linesOfCode - a.linesOfCode ||
        b.dependencies.length + b.dependents.length - (a.dependencies.length + a.dependents.length)
    )
    .slice(0, MAX_RENDER_BUILDINGS);
}

/** Camera distance thresholds for building geometry LOD. */
export const BUILDING_LOD = {
  impostor: 78,
  medium: 42,
  near: 22,
} as const;

export type BuildingDetail = 'impostor' | 'medium' | 'full';

export function getBuildingDetail(distance: number): BuildingDetail {
  if (distance > BUILDING_LOD.impostor) return 'impostor';
  if (distance > BUILDING_LOD.medium) return 'medium';
  return 'full';
}

export function shouldCastBuildingShadow(
  tier: SkylineTier,
  landmark: boolean,
  isKeyLandmark?: boolean
): boolean {
  return landmark || isKeyLandmark === true || tier === 'tower' || tier === 'anchor';
}

/** Dragons beyond this distance are not rendered. */
export const DRAGON_HIDE_DISTANCE = 95;

export const DRAGON_LIMITS = {
  swarm: 5,
  boss: 1,
} as const;

export function isBossDragon(monster: BugMonster): boolean {
  const role = monster.dragonRole ?? 'swarm';
  return role === 'district' || monster.severity === 'critical';
}

export function isSwarmDragon(monster: BugMonster): boolean {
  const role = monster.dragonRole ?? 'swarm';
  return role === 'swarm' || role === 'roadblock';
}

export function pickVisibleDragons(
  monsters: BugMonster[],
  camera: THREE.Vector3,
  selectedId?: string | null
): { visible: BugMonster[]; swarmParticleId: string | null; bossParticleId: string | null } {
  const withDist = monsters.map((m) => {
    const p = m.position;
    const dist = camera.distanceTo(new THREE.Vector3(p[0], p[1], p[2]));
    return { monster: m, dist };
  });

  const bosses = withDist
    .filter(({ monster }) => isBossDragon(monster))
    .filter(({ monster, dist }) => dist <= DRAGON_HIDE_DISTANCE || monster.id === selectedId)
    .sort((a, b) => a.dist - b.dist)
    .slice(0, DRAGON_LIMITS.boss);

  const swarms = withDist
    .filter(({ monster }) => !isBossDragon(monster))
    .filter(({ monster, dist }) => dist <= DRAGON_HIDE_DISTANCE || monster.id === selectedId)
    .sort((a, b) => a.dist - b.dist)
    .slice(0, DRAGON_LIMITS.swarm);

  const visibleMap = new Map<string, BugMonster>();
  [...bosses, ...swarms].forEach(({ monster }) => visibleMap.set(monster.id, monster));
  if (selectedId) {
    const sel = monsters.find((m) => m.id === selectedId);
    if (sel) visibleMap.set(sel.id, sel);
  }

  const visible = [...visibleMap.values()];
  const swarmParticleId = swarms[0]?.monster.id ?? null;
  const bossParticleId = bosses[0]?.monster.id ?? null;

  return { visible, swarmParticleId, bossParticleId };
}

export function isLandmarkLabelTarget(file: CodeFile, tier: SkylineTier): boolean {
  return isLandmarkLabel(file, tier);
}
