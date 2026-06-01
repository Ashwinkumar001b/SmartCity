import { GlassMaterial, SteelMaterial, ConcreteMaterial, ShellMaterial, EmissiveScreenMaterial } from '../metropolis/materials';
import { BuildingEntrance } from '../metropolis/BuildingEntrance';

export function CornerAccents({
  width,
  depth,
  height,
  trim,
  glow,
  isNight,
}: {
  width: number;
  depth: number;
  height: number;
  trim: string;
  glow: string;
  isNight: boolean;
}) {
  const night = isNight ? 0.45 : 0.1;
  const corners: [number, number][] = [
    [width / 2, depth / 2],
    [-width / 2, depth / 2],
    [width / 2, -depth / 2],
    [-width / 2, -depth / 2],
  ];
  return (
    <group>
      {corners.map(([x, z], i) => (
        <mesh key={i} position={[x, height * 0.5, z]} castShadow>
          <boxGeometry args={[0.08, height * 0.98, 0.08]} />
          <meshStandardMaterial color={trim} emissive={glow} emissiveIntensity={night} metalness={0.85} roughness={0.15} />
        </mesh>
      ))}
    </group>
  );
}

export function CanopyOverhang({
  width,
  depth,
  y,
  trim,
}: {
  width: number;
  depth: number;
  y: number;
  trim: string;
}) {
  return (
    <mesh position={[0, y, depth / 2 + 0.35]} castShadow>
      <boxGeometry args={[width * 1.2, 0.08, 0.7]} />
      <ShellMaterial color={trim} metalness={0.6} roughness={0.25} />
    </mesh>
  );
}

export function RecessedEntrance({
  width,
  depth,
  glow,
  isNight,
}: {
  width: number;
  depth: number;
  glow: string;
  isNight: boolean;
}) {
  const night = isNight ? 0.55 : 0.12;
  return (
    <group position={[0, 0, depth / 2]}>
      <mesh position={[0, 0.9, 0.02]}>
        <boxGeometry args={[width * 0.35, 1.8, 0.25]} />
        <ConcreteMaterial color="#374151" />
      </mesh>
      <BuildingEntrance width={width} depth={depth} glow={glow} isNight={isNight} />
      <mesh position={[0, 1.1, 0.18]}>
        <planeGeometry args={[width * 0.28, 1.4]} />
        <EmissiveScreenMaterial color={glow} intensity={night} />
      </mesh>
    </group>
  );
}

export function RooftopTerrace({
  width,
  y,
  shell,
}: {
  width: number;
  y: number;
  shell: string;
}) {
  return (
    <group position={[0, y, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
        <planeGeometry args={[width * 0.75, width * 0.55]} />
        <ConcreteMaterial color="#78716c" />
      </mesh>
      <mesh position={[width * 0.2, 0.15, width * 0.15]}>
        <boxGeometry args={[0.5, 0.3, 0.35]} />
        <ShellMaterial color={shell} />
      </mesh>
    </group>
  );
}
