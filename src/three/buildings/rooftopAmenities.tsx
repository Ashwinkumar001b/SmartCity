import { useMemo } from 'react';
import { hashString } from '../../utils/constants';
import {
  ConcreteMaterial,
  SteelMaterial,
  WallMaterial,
  WindowGlassMaterial,
  EmissiveScreenMaterial,
} from '../metropolis/materials';

export interface RooftopAmenitiesProps {
  width: number;
  height: number;
  depth: number;
  y: number;
  seed: number;
  glow: string;
  trim: string;
  shell: string;
  isNight: boolean;
  landmark?: boolean;
}

/** Balconies, gardens, solar, antennas, helipad, neon, mechanical — seed-driven */
export function RooftopAmenities({
  width: w,
  height: h,
  depth: d,
  y,
  seed,
  glow,
  trim,
  shell,
  isNight,
  landmark,
}: RooftopAmenitiesProps) {
  const h2 = hashString(`roof${seed}`);
  const night = isNight ? 0.45 : 0.1;
  const feature = h2 % 7;

  const balconyRows = useMemo(() => {
    const n = 2 + (h2 % 3);
    return Array.from({ length: n }, (_, i) => ({
      yOff: h * (0.55 + i * 0.12),
      z: d / 2 + 0.14,
    }));
  }, [h, d, h2]);

  return (
    <group position={[0, y, 0]}>
      {balconyRows.map((b, i) => (
        <group key={i} position={[0, b.yOff - h, b.z]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[w * 0.88, 0.05, 0.32]} />
            <ConcreteMaterial color="#78716c" />
          </mesh>
          <mesh position={[0, -0.06, 0.18]}>
            <boxGeometry args={[w * 0.9, 0.03, 0.04]} />
            <SteelMaterial />
          </mesh>
        </group>
      ))}

      {(feature === 0 || landmark) && (
        <group position={[w * 0.32, 0.12, d * 0.2]}>
          {Array.from({ length: 4 }, (_, i) => (
            <mesh key={i} position={[(i % 2) * 0.2 - 0.1, 0, Math.floor(i / 2) * 0.18]} rotation={[-0.25, 0, 0]} castShadow>
              <boxGeometry args={[0.16, 0.03, 0.3]} />
              <meshStandardMaterial color="#1e3a5f" metalness={0.7} roughness={0.2} emissive="#0ea5e9" emissiveIntensity={night} />
            </mesh>
          ))}
        </group>
      )}

      {feature === 1 && (
        <group position={[-w * 0.28, 0.08, -d * 0.15]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[w * 0.45, d * 0.35]} />
            <meshStandardMaterial color="#4ade80" roughness={0.85} metalness={0.05} />
          </mesh>
          <mesh position={[0, 0.08, 0]}>
            <boxGeometry args={[0.35, 0.16, 0.35]} />
            <WallMaterial color={shell} />
          </mesh>
        </group>
      )}

      {(feature === 2 || h > 6) && (
        <group position={[0, 0.1, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.04, 0.55, 0.04]} />
            <SteelMaterial />
          </mesh>
          <mesh position={[0, 0.58, 0]}>
            <boxGeometry args={[0.12, 0.04, 0.12]} />
            <EmissiveScreenMaterial color={glow} intensity={night * 1.2} />
          </mesh>
        </group>
      )}

      {(feature === 3 || landmark) && h > 5 && (
        <group position={[0, 0.06, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[w * 0.42, d * 0.38]} />
            <meshStandardMaterial color="#475569" metalness={0.45} roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.1, 0]}>
            <boxGeometry args={[0.1, 0.05, 0.18]} />
            <WallMaterial color={trim} emissive={glow} emissiveIntensity={night} />
          </mesh>
        </group>
      )}

      {feature === 4 && (
        <mesh position={[0, 0.35, d * 0.38]} castShadow>
          <boxGeometry args={[w * 0.55, 0.14, 0.08]} />
          <WallMaterial color="#1e293b" emissive={glow} emissiveIntensity={night * 0.5} />
        </mesh>
      )}

      {feature === 5 && isNight && (
        <mesh position={[0, 0.25, d / 2 + 0.12]}>
          <boxGeometry args={[w * 0.4, 0.25, 0.04]} />
          <EmissiveScreenMaterial color={glow} intensity={night * 2} />
        </mesh>
      )}

      <mesh position={[-w * 0.38, 0.18, 0]} castShadow>
        <boxGeometry args={[w * 0.22, 0.12, d * 0.28]} />
        <SteelMaterial />
      </mesh>
    </group>
  );
}
