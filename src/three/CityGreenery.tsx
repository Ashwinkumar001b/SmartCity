import type { GrassPatch } from '../utils/worldGeneration';
import { COLORS } from '../utils/constants';

export function CityTree({
  position,
  isNight,
  scale = 1,
}: {
  position: [number, number, number];
  isNight: boolean;
  scale?: number;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.25 * scale, 0]}>
        <cylinderGeometry args={[0.05 * scale, 0.07 * scale, 0.5 * scale, 6]} />
        <meshStandardMaterial color="#78350f" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.62 * scale, 0]}>
        <coneGeometry args={[0.26 * scale, 0.52 * scale, 7]} />
        <meshStandardMaterial color={isNight ? '#166534' : '#22c55e'} roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.45 * scale, 0]}>
        <coneGeometry args={[0.2 * scale, 0.38 * scale, 7]} />
        <meshStandardMaterial color={isNight ? '#14532d' : '#4ade80'} roughness={0.8} />
      </mesh>
    </group>
  );
}

function GrassLawn({
  patch,
  isNight,
}: {
  patch: GrassPatch;
  isNight: boolean;
}) {
  const [x, , z] = patch.position;
  const grass = isNight ? COLORS.grassDark : COLORS.grass;
  const grassLight = isNight ? '#1e3a2f' : '#3d6b4f';

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.012, z]}>
        <planeGeometry args={[patch.width, patch.depth]} />
        <meshStandardMaterial color={grass} roughness={0.92} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[x + patch.width * 0.22, 0.013, z + patch.depth * 0.18]}>
        <planeGeometry args={[patch.width * 0.35, patch.depth * 0.3]} />
        <meshStandardMaterial color={grassLight} roughness={0.9} />
      </mesh>
      {patch.treeSlots.map((pos, i) => (
        <CityTree key={i} position={pos} isNight={isNight} scale={0.85 + (i % 3) * 0.08} />
      ))}
    </group>
  );
}

export function CityGreenery({
  grassPatches,
  isNight,
}: {
  grassPatches: GrassPatch[];
  isNight: boolean;
}) {
  if (!grassPatches.length) return null;

  return (
    <group>
      {grassPatches.map((patch, i) => (
        <GrassLawn key={`grass${i}`} patch={patch} isNight={isNight} />
      ))}
    </group>
  );
}
