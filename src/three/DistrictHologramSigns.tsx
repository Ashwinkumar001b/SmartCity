import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { District } from '../types';
import type { WorldLayout } from '../utils/worldGeneration';
import { getDistrictTheme, getDistrictDisplayName, getDistrictNeonAccent } from '../utils/districtThemes';
import { DISTRICT_RADIUS } from '../utils/metropolisLayout';

const DISTRICT_BLURB: Record<string, string> = {
  src: 'Application core',
  components: 'UI campus',
  services: 'Business offices',
  pages: 'Views & media',
  api: 'API gateway',
  utils: 'Research utilities',
  tests: 'QA & security',
};

function HologramBoard({
  position,
  label,
  blurb,
  accent,
  fileCount,
  isNight,
}: {
  position: [number, number, number];
  label: string;
  blurb: string;
  accent: string;
  fileCount: number;
  isNight: boolean;
}) {
  const ref = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.position.y = position[1] + Math.sin(clock.getElapsedTime() * 0.4) * 0.04;
  });

  return (
    <group ref={ref} position={position}>
      <mesh position={[0, 1.4, 0]}>
        <boxGeometry args={[3.2, 1.6, 0.06]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={isNight ? 0.12 : 0.04}
          transparent
          opacity={0.12}
          side={THREE.DoubleSide}
        />
      </mesh>

      <Html position={[0, 1.5, 0.15]} center distanceFactor={16} style={{ pointerEvents: 'none' }}>
        <div
          style={{
            minWidth: 160,
            textAlign: 'center',
            fontFamily: 'Orbitron, Rajdhani, sans-serif',
            color: '#f1f5f9',
          }}
        >
          <div
            style={{
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              padding: '8px 14px',
              borderRadius: 6,
              border: `1px solid ${accent}88`,
              background: 'rgba(12, 18, 28, 0.88)',
            }}
          >
            {label}
          </div>
          <div style={{ fontSize: 10, marginTop: 4, color: '#94a3b8' }}>{blurb} · {fileCount} files</div>
        </div>
      </Html>
    </group>
  );
}

export function DistrictHologramSigns({
  districts,
  isNight,
  worldLayout,
}: {
  districts: District[];
  isNight: boolean;
  worldLayout: WorldLayout | null;
}) {
  if (!worldLayout) return null;

  return (
    <group>
      {districts.map((d) => {
        const theme = getDistrictTheme(d.path, d.name);
        const block = worldLayout.blocks.find(
          (b) => b.districtId === d.id || b.theme === theme
        );
        const accent = getDistrictNeonAccent(theme);
        const label = getDistrictDisplayName(theme, d.name, d.path);
        const cx = block?.center[0] ?? d.position[0];
        const cz = block?.center[1] ?? d.position[1];
        const blurb = DISTRICT_BLURB[theme] ?? 'Code district';

        return (
          <HologramBoard
            key={d.id}
            position={[cx, 2.8, cz - DISTRICT_RADIUS * 0.55]}
            label={label}
            blurb={blurb}
            accent={accent}
            fileCount={d.files.length}
            isNight={isNight}
          />
        );
      })}
    </group>
  );
}
