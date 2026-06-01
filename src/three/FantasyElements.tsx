import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { WorldLayout } from '../utils/worldGeneration';

function EnergyCrystal({ position, color }: { position: [number, number, number]; color: string }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.rotation.y = clock.getElapsedTime() * 0.5;
    ref.current.position.y = position[1] + Math.sin(clock.getElapsedTime() * 1.5) * 0.08;
  });
  return (
    <mesh ref={ref} position={position} castShadow>
      <octahedronGeometry args={[0.35, 0]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.8} metalness={0.6} roughness={0.15} />
    </mesh>
  );
}

function PortalRing({ position, color }: { position: [number, number, number]; color: string }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.rotation.y = clock.getElapsedTime() * 0.35;
  });
  return (
    <group ref={ref} position={position}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.1, 0.06, 12, 36]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} transparent opacity={0.7} />
      </mesh>
      <pointLight color={color} intensity={0.4} distance={5} />
    </group>
  );
}

function HologramSign({ position, label, color }: { position: [number, number, number]; label: string; color: string }) {
  return (
    <group position={position}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.5, 0.58, 24]} />
        <meshBasicMaterial color={color} transparent opacity={0.35} />
      </mesh>
      <Html center distanceFactor={10} style={{ pointerEvents: 'none' }}>
        <div style={{ fontSize: 10, fontWeight: 700, color, textShadow: `0 0 8px ${color}` }}>{label}</div>
      </Html>
    </group>
  );
}

const THEME_COLORS: Record<string, string> = {
  components: '#22c55e',
  api: '#3b82f6',
  pages: '#a855f7',
  utils: '#f97316',
  services: '#fbbf24',
  tests: '#94a3b8',
};

export function FantasyElements({
  worldLayout,
  isNight,
}: {
  worldLayout: WorldLayout | null;
  isNight: boolean;
}) {
  const props = useMemo(() => {
    if (!worldLayout) return { crystals: [] as { pos: [number, number, number]; color: string }[], portals: [] as typeof crystals, signs: [] as { pos: [number, number, number]; label: string; color: string }[] };
    const crystals: { pos: [number, number, number]; color: string }[] = [];
    const portals: { pos: [number, number, number]; color: string }[] = [];
    const signs: { pos: [number, number, number]; label: string; color: string }[] = [];

    worldLayout.blocks.slice(0, 10).forEach((b, i) => {
      const color = THEME_COLORS[b.theme] ?? '#c084fc';
      if (i % 3 === 0) crystals.push({ pos: [b.center[0] + 3, 0.35, b.center[1] - 2], color });
      if (i % 4 === 1 && isNight) portals.push({ pos: [b.center[0] - 2, 0.1, b.center[1] + 2], color });
      if (i % 2 === 0) signs.push({ pos: [b.center[0], 7, b.center[1]], label: b.theme.toUpperCase(), color });
    });

    return { crystals, portals, signs };
  }, [worldLayout, isNight]);

  if (!worldLayout) return null;

  return (
    <group>
      {props.crystals.map((c, i) => (
        <EnergyCrystal key={`cr${i}`} position={c.pos} color={c.color} />
      ))}
      {props.portals.map((p, i) => (
        <PortalRing key={`pt${i}`} position={p.pos} color={p.color} />
      ))}
      {props.signs.map((s, i) => (
        <HologramSign key={`sg${i}`} position={s.pos} label={s.label} color={s.color} />
      ))}
    </group>
  );
}
