import { GlassMaterial, SteelMaterial } from './materials';

export function BuildingEntrance({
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
  const doorW = Math.min(1.2, width * 0.22);
  const doorH = Math.min(2.4, width * 0.45);

  return (
    <group position={[0, doorH / 2 + 0.05, depth / 2 + 0.06]}>
      <mesh>
        <boxGeometry args={[doorW + 0.2, doorH + 0.15, 0.12]} />
        <SteelMaterial />
      </mesh>
      <mesh position={[0, 0, 0.04]}>
        <boxGeometry args={[doorW, doorH, 0.06]} />
        <GlassMaterial
          color="#1e3a5f"
          emissive={glow}
          emissiveIntensity={isNight ? 0.5 : 0.12}
        />
      </mesh>
      <mesh position={[0, -doorH / 2 + 0.02, 0.08]}>
        <boxGeometry args={[doorW * 0.85, 0.04, 0.02]} />
        <SteelMaterial color="#94a3b8" />
      </mesh>
    </group>
  );
}
