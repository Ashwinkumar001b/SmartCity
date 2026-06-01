import { useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { District } from '../types';
import type { WorldLayout } from '../utils/worldGeneration';
import { getDistrictTheme, getDistrictDisplayName } from '../utils/districtThemes';
import { getLabelLodLevel, shouldShowDistrictLabels } from '../utils/labelLod';

const DISTRICT_ACCENT: Record<string, string> = {
  components: '#34d399',
  services: '#f59e0b',
  src: '#f87171',
  api: '#3b82f6',
  database: '#22d3ee',
  pages: '#a78bfa',
  utils: '#fb923c',
  tests: '#2dd4bf',
  infrastructure: '#64748b',
  generic: '#94a3b8',
};

export function DistrictLabels({
  districts,
  worldLayout,
}: {
  districts: District[];
  worldLayout: WorldLayout | null;
}) {
  const { camera } = useThree();
  const centerRef = useRef(new THREE.Vector3());
  const [lod, setLod] = useState<'district' | 'file'>('district');
  const tick = useRef(0);
  const lastLod = useRef(lod);

  useFrame(() => {
    if (!worldLayout) return;
    tick.current += 1;
    if (tick.current % 8 !== 0) return;
    centerRef.current.set(worldLayout.downtownCenter[0], 0, worldLayout.downtownCenter[1]);
    const dist = camera.position.distanceTo(centerRef.current);
    const next = getLabelLodLevel(dist);
    if (next !== lastLod.current) {
      lastLod.current = next;
      setLod(next);
    }
  });

  if (!worldLayout || !shouldShowDistrictLabels(lod)) return null;

  return (
    <>
      {districts.map((d) => {
        const theme = getDistrictTheme(d.path, d.name);
        const block = worldLayout.blocks.find(
          (b) => b.districtId === d.id || b.theme === theme
        );
        const label = getDistrictDisplayName(theme, d.name, d.path);
        const accent = DISTRICT_ACCENT[theme] ?? '#64748b';
        const cx = block?.center[0] ?? d.position[0];
        const cz = (block?.center[1] ?? d.position[1]) - (block?.depth ?? 14) / 2 - 2;

        return (
          <Html
            key={d.id}
            position={[cx, 5, cz]}
            center
            distanceFactor={9}
            style={{ pointerEvents: 'none' }}
          >
            <div
              style={{
                fontFamily: 'system-ui, sans-serif',
                fontSize: 13,
                fontWeight: 700,
                color: '#f1f5f9',
                background: 'rgba(15, 23, 42, 0.92)',
                padding: '6px 12px',
                borderRadius: 6,
                border: `1px solid ${accent}`,
                whiteSpace: 'nowrap',
                letterSpacing: '0.04em',
              }}
            >
              {label}
              <span style={{ fontSize: 14, opacity: 0.85, marginLeft: 8 }}>({d.files.length})</span>
            </div>
          </Html>
        );
      })}
    </>
  );
}
