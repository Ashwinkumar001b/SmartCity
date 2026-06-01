import { EmissiveScreenMaterial, SteelMaterial } from '../metropolis/materials';
import type { DistrictTheme } from '../../utils/districtThemes';
import { hashString } from '../../utils/constants';

export type RoofStyle = 'flat' | 'dome' | 'spire' | 'antenna' | 'solar' | 'helipad';

export function pickRoofStyle(seed: number, tier: string): RoofStyle {
  const styles: RoofStyle[] =
    tier === 'anchor'
      ? ['spire', 'antenna', 'helipad', 'dome']
      : tier === 'tower'
        ? ['antenna', 'flat', 'solar', 'spire']
        : ['flat', 'solar', 'flat', 'dome'];
  return styles[seed % styles.length];
}

export function BuildingRooftopDetail({
  width,
  height,
  depth,
  y,
  glow,
  trim,
  seed,
  isNight,
  districtTheme,
  roofStyle,
  skylineTier = 'medium',
}: {
  width: number;
  height: number;
  depth: number;
  y: number;
  glow: string;
  trim: string;
  seed: number;
  isNight: boolean;
  districtTheme: DistrictTheme;
  roofStyle?: RoofStyle;
  skylineTier?: string;
}) {
  const night = isNight ? 0.5 : 0.14;
  const style = roofStyle ?? pickRoofStyle(seed, skylineTier);
  const antennaCount = districtTheme === 'database' || districtTheme === 'infrastructure' ? 3 : 2;

  return (
    <group position={[0, y, 0]}>
      <mesh position={[0, 0.04, 0]}>
        <boxGeometry args={[width * 0.94, 0.08, depth * 0.94]} />
        <SteelMaterial color={trim} />
      </mesh>

      {style === 'flat' && (
        <mesh position={[0, 0.12, 0]}>
          <boxGeometry args={[width * 0.88, 0.06, depth * 0.88]} />
          <SteelMaterial color="#475569" />
        </mesh>
      )}

      {style === 'dome' && (
        <mesh position={[0, 0.22, 0]}>
          <sphereGeometry args={[width * 0.22, 12, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <EmissiveScreenMaterial color={glow} intensity={night * 0.7} />
        </mesh>
      )}

      {style === 'spire' && (
        <mesh position={[0, 0.35, 0]}>
          <coneGeometry args={[width * 0.12, height * 0.12, 4]} />
          <EmissiveScreenMaterial color={glow} intensity={night * 1.1} />
        </mesh>
      )}

      {style === 'solar' && (
        <mesh position={[0, 0.14, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[width * 0.75, depth * 0.75]} />
          <meshStandardMaterial color="#1e3a5f" metalness={0.85} roughness={0.2} emissive="#0ea5e9" emissiveIntensity={night * 0.4} />
        </mesh>
      )}

      {style === 'helipad' && (
        <group position={[0, 0.1, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[width * 0.28, 16]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
            <ringGeometry args={[width * 0.08, width * 0.12, 8]} />
            <meshStandardMaterial color="#f8fafc" emissive="#fef08a" emissiveIntensity={night} />
          </mesh>
        </group>
      )}

      {[-1, 1].map((s) => (
        <mesh key={`bal${s}`} position={[s * width * 0.38, -height * 0.06, depth * 0.4]}>
          <boxGeometry args={[width * 0.2, 0.05, depth * 0.16]} />
          <EmissiveScreenMaterial color={glow} intensity={night * 0.55} />
        </mesh>
      ))}

      {(style === 'antenna' || style === 'spire') &&
        Array.from({ length: antennaCount }, (_, i) => {
          const ax = ((seed + i * 17) % 5 - 2) * width * 0.11;
          const az = ((seed + i * 23) % 5 - 2) * depth * 0.11;
          return (
            <group key={i} position={[ax, 0.1, az]}>
              <mesh>
                <boxGeometry args={[0.05, 0.32 + (i % 2) * 0.12, 0.05]} />
                <SteelMaterial />
              </mesh>
              <mesh position={[0, 0.4, 0]}>
                <boxGeometry args={[0.1, 0.04, 0.1]} />
                <EmissiveScreenMaterial color={glow} intensity={night * 1.3} />
              </mesh>
            </group>
          );
        })}

      <mesh position={[0, 0.2, -depth * 0.36]}>
        <boxGeometry args={[width * 0.32, 0.24, depth * 0.2]} />
        <SteelMaterial color="#475569" />
      </mesh>

      <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[width * 0.32, width * 0.45, 16]} />
        <EmissiveScreenMaterial color={glow} intensity={night * 0.85} />
      </mesh>
    </group>
  );
}
