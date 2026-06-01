import { useMemo } from 'react';
import { SteelMaterial, ShellMaterial } from './materials';
import { hashString } from '../../utils/constants';

export function RooftopMechanicals({
  width,
  y,
  seed,
  glow,
  isNight,
}: {
  width: number;
  y: number;
  seed: number;
  glow: string;
  isNight: boolean;
}) {
  const units = useMemo(() => {
    const count = 2 + (seed % 4);
    return Array.from({ length: count }, (_, i) => ({
      x: ((hashString(`hvac${seed}${i}`) % 100) / 100 - 0.5) * width * 0.55,
      z: ((hashString(`hvacz${seed}${i}`) % 100) / 100 - 0.5) * width * 0.55,
      w: 0.12 + (hashString(`hw${seed}${i}`) % 30) / 200,
      h: 0.08 + (hashString(`hh${seed}${i}`) % 40) / 250,
      d: 0.15 + (hashString(`hd${seed}${i}`) % 30) / 200,
    }));
  }, [width, seed]);

  return (
    <group position={[0, y, 0]}>
      {units.map((u, i) => (
        <mesh key={i} position={[u.x, u.h / 2, u.z]} castShadow>
          <boxGeometry args={[u.w, u.h, u.d]} />
          <SteelMaterial color="#6b7280" />
        </mesh>
      ))}
      <mesh position={[width * 0.35, 0.35, 0]}>
        <boxGeometry args={[0.03, 0.65, 0.03]} />
        <meshStandardMaterial
          color="#94a3b8"
          emissive={glow}
          emissiveIntensity={isNight ? 0.8 : 0.15}
          metalness={0.9}
          roughness={0.1}
        />
      </mesh>
    </group>
  );
}

export function AntennaSpire({
  height,
  glow,
  isNight,
  landmark,
}: {
  height: number;
  glow: string;
  isNight: boolean;
  landmark: boolean;
}) {
  const h = landmark ? 1.2 : 0.55;
  return (
    <group position={[0, height, 0]}>
      <mesh>
        <boxGeometry args={[0.04, h, 0.04]} />
        <SteelMaterial />
      </mesh>
      {landmark && (
        <mesh position={[0, h + 0.12, 0]}>
          <boxGeometry args={[0.08, 0.08, 0.08]} />
          <meshStandardMaterial
            color={glow}
            emissive={glow}
            emissiveIntensity={isNight ? 2.5 : 0.6}
            metalness={0.85}
            roughness={0.1}
          />
        </mesh>
      )}
    </group>
  );
}

export type RooftopFeature = 'antenna' | 'solar' | 'helipad' | 'hvac';

export function PremiumRooftopDetails({
  width,
  height,
  y,
  seed,
  glow,
  trim,
  isNight,
  landmark,
}: {
  width: number;
  height: number;
  y: number;
  seed: number;
  glow: string;
  trim: string;
  isNight: boolean;
  landmark?: boolean;
  depth?: number;
  shell?: string;
  glass?: string;
  damaged?: boolean;
  activityIntensity?: number;
  shape?: string;
}) {
  const feature = (seed % 4) as number;
  const night = isNight ? 0.35 : 0.08;

  return (
    <group position={[0, y, 0]}>
      <RooftopMechanicals width={width} y={0} seed={seed} glow={glow} isNight={isNight} />

      {(feature === 0 || landmark) && (
        <AntennaSpire height={0.05} glow={glow} isNight={isNight} landmark={!!landmark} />
      )}

      {feature === 1 && (
        <group position={[width * 0.25, 0.08, width * 0.15]}>
          {Array.from({ length: 6 }, (_, i) => (
            <mesh key={i} position={[(i % 3) * 0.22 - 0.22, 0, Math.floor(i / 3) * 0.2]} rotation={[-0.2, 0, 0]} castShadow>
              <boxGeometry args={[0.18, 0.03, 0.35]} />
              <meshStandardMaterial color="#1e3a5f" metalness={0.7} roughness={0.2} emissive="#0ea5e9" emissiveIntensity={night} />
            </mesh>
          ))}
        </group>
      )}

      {feature === 2 && height > 3 && (
        <group position={[0, 0.06, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[width * 0.44, width * 0.44]} />
            <meshStandardMaterial color="#475569" metalness={0.5} roughness={0.4} transparent={false} opacity={1} />
          </mesh>
          <mesh position={[0, 0.08, 0]}>
            <boxGeometry args={[0.08, 0.06, 0.2]} />
            <meshStandardMaterial color={trim} emissive={glow} emissiveIntensity={night} />
          </mesh>
        </group>
      )}

      {feature === 3 && (
        <group position={[-width * 0.2, 0.05, -width * 0.1]}>
          <mesh castShadow>
            <boxGeometry args={[width * 0.35, 0.14, width * 0.25]} />
            <SteelMaterial />
          </mesh>
          <mesh position={[0, 0.12, 0]}>
            <cylinderGeometry args={[0.03, 0.04, 0.2, 6]} />
            <meshStandardMaterial color="#94a3b8" emissive={glow} emissiveIntensity={night * 0.5} />
          </mesh>
        </group>
      )}
    </group>
  );
}

export function RoofCap({
  width,
  y,
  trim,
  glow,
  isNight,
}: {
  width: number;
  y: number;
  trim: string;
  glow: string;
  isNight: boolean;
}) {
  return (
    <mesh position={[0, y, 0]} castShadow>
      <boxGeometry args={[width * 0.88, 0.12, width * 0.88]} />
      <ShellMaterial
        color={trim}
        emissive={glow}
        emissiveIntensity={isNight ? 0.35 : 0.08}
      />
    </mesh>
  );
}
