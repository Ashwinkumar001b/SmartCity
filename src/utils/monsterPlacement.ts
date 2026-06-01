import type { BugMonster } from '../types';
import type { WorldLayout } from './worldGeneration';
import { hashString } from './constants';

const STREET_OFFSET = 3.4;
const BOSS_OFFSET = 4.8;

function angleFor(id: string, salt = ''): number {
  return ((hashString(id + salt) % 360) * Math.PI) / 180;
}

function severityOffset(severity: string): number {
  if (severity === 'critical') return 1.2;
  if (severity === 'high') return 0.9;
  if (severity === 'medium') return 0.6;
  return 0.45;
}

/**
 * Monsters beside affected buildings — never inside geometry.
 */
export function placeMonstersOnWorld(
  monsters: BugMonster[],
  worldLayout: WorldLayout,
  buildingHeights: Map<string, number>
): BugMonster[] {
  const { buildings } = worldLayout;

  return monsters.map((m) => {
    const role = m.dragonRole ?? 'swarm';
    const placement = buildings.get(m.fileId);
    const h = buildingHeights.get(m.fileId) ?? 4;
    if (!placement) return m;

    const px = placement.position[0];
    const pz = placement.position[2];
    const isBoss = role === 'district' || m.severity === 'critical';
    const a = angleFor(m.id, role);
    const sev = severityOffset(m.severity);
    const dist = (isBoss ? BOSS_OFFSET : STREET_OFFSET) + sev;
    const besideY = Math.max(1.8, h * 0.28 + sev * 0.5);

    if (role === 'roadblock') {
      return {
        ...m,
        position: [
          px + Math.cos(a) * (dist + 0.6),
          besideY + 1.5,
          pz + Math.sin(a) * (dist + 0.6),
        ] as [number, number, number],
      };
    }

    if (role === 'rooftop') {
      return {
        ...m,
        position: [px + Math.cos(a) * 2.2, h + 2.2, pz + Math.sin(a) * 2.2] as [number, number, number],
      };
    }

    if (isBoss) {
      return {
        ...m,
        position: [px + Math.cos(a) * dist, besideY + 1.2, pz + Math.sin(a) * dist] as [number, number, number],
      };
    }

    return {
      ...m,
      position: [px + Math.cos(a) * dist, besideY, pz + Math.sin(a) * dist] as [number, number, number],
    };
  });
}
