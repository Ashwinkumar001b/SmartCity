import { useMemo } from 'react';
import type { CodeFile } from '../types';
import type { SkylineTier } from '../utils/worldGeneration';
import { isLandmarkFile } from '../utils/landmarkFiles';
import { SteelMaterial, WindowGlassMaterial } from './metropolis/materials';

interface SkyBridgesProps {
  files: CodeFile[];
  positions: Map<string, [number, number, number]>;
  heights: Map<string, number>;
  tiers: Map<string, SkylineTier>;
  isNight: boolean;
}

const MAX_BRIDGE_DIST = 14;
const MIN_BRIDGE_DIST = 4;

export function SkyBridges({ files, positions, heights, tiers, isNight }: SkyBridgesProps) {
  const bridges = useMemo(() => {
    const anchors = files.filter(
      (f) =>
        isLandmarkFile(f) ||
        tiers.get(f.id) === 'anchor' ||
        tiers.get(f.id) === 'tower'
    );
    const links: {
      from: [number, number, number];
      to: [number, number, number];
      y: number;
      key: string;
    }[] = [];

    for (let i = 0; i < anchors.length; i++) {
      for (let j = i + 1; j < anchors.length; j++) {
        const a = anchors[i];
        const b = anchors[j];
        if (a.districtId !== b.districtId) continue;
        const pa = positions.get(a.id);
        const pb = positions.get(b.id);
        const ha = heights.get(a.id);
        const hb = heights.get(b.id);
        if (!pa || !pb || !ha || !hb) continue;
        const dx = pa[0] - pb[0];
        const dz = pa[2] - pb[2];
        const dist = Math.sqrt(dx * dx + dz * dz);
        if (dist < MIN_BRIDGE_DIST || dist > MAX_BRIDGE_DIST) continue;
        const y = Math.min(ha, hb) * 0.72;
        links.push({
          from: pa,
          to: pb,
          y,
          key: `${a.id}-${b.id}`,
        });
        if (links.length >= 12) return links;
      }
    }
    return links;
  }, [files, positions, heights, tiers]);

  const night = isNight ? 0.35 : 0.08;

  return (
    <group>
      {bridges.map(({ from, to, y, key }) => {
        const mx = (from[0] + to[0]) / 2;
        const mz = (from[2] + to[2]) / 2;
        const dx = to[0] - from[0];
        const dz = to[2] - from[2];
        const len = Math.sqrt(dx * dx + dz * dz);
        const angle = Math.atan2(dx, dz);
        return (
          <group key={key} position={[mx, y, mz]} rotation={[0, angle, 0]}>
            <mesh castShadow>
              <boxGeometry args={[len, 0.1, 0.55]} />
              <SteelMaterial />
            </mesh>
            <mesh position={[0, 0.12, 0]}>
              <boxGeometry args={[len * 0.92, 0.35, 0.42]} />
              <WindowGlassMaterial color="#bae6fd" emissive="#38bdf8" emissiveIntensity={night} opacity={0.9} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
