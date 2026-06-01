import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import type { WorldLayout } from '../utils/worldGeneration';

function DataParticles({ count, bounds }: { count: number; bounds: number }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * bounds * 2;
      arr[i * 3 + 1] = 2 + Math.random() * 12;
      arr[i * 3 + 2] = (Math.random() - 0.5) * bounds * 2;
    }
    return arr;
  }, [count, bounds]);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.rotation.y = clock.getElapsedTime() * 0.02;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.08} color="#a855f7" transparent opacity={0.45} sizeAttenuation />
    </points>
  );
}

function DistrictHologram({
  position,
  color,
  label,
}: {
  position: [number, number, number];
  color: string;
  label: string;
}) {
  const ring = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!ring.current) return;
    ring.current.rotation.z = clock.getElapsedTime() * 0.4;
    ring.current.position.y = position[1] + Math.sin(clock.getElapsedTime()) * 0.15;
  });

  return (
    <group position={position}>
      <mesh ref={ring} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.2, 1.35, 32]} />
        <meshBasicMaterial color={color} transparent opacity={0.35} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.6, 0.65, 24]} />
        <meshBasicMaterial color={color} transparent opacity={0.2} />
      </mesh>
      <pointLight color={color} intensity={0.4} distance={6} />
    </group>
  );
}

function ApiEnergyLine({
  start,
  end,
  color,
}: {
  start: THREE.Vector3;
  end: THREE.Vector3;
  color: string;
}) {
  const points = useMemo(
    () => [start, end] as [THREE.Vector3, THREE.Vector3],
    [start, end]
  );

  return (
    <Line
      points={points}
      color={color}
      lineWidth={1}
      transparent
      opacity={0.5}
      dashed
      dashScale={2}
      dashSize={0.4}
      gapSize={0.2}
    />
  );
}

export function CityAmbience({
  worldLayout,
  isNight,
}: {
  worldLayout: WorldLayout | null;
  isNight: boolean;
}) {
  const bounds = worldLayout
    ? Math.max(
        worldLayout.bounds.maxX - worldLayout.bounds.minX,
        worldLayout.bounds.maxZ - worldLayout.bounds.minZ
      ) * 0.5
    : 40;

  const apiLines = useMemo(() => {
    if (!worldLayout) return [];
    const apiBlocks = worldLayout.blocks.filter((b) => b.theme === 'api').slice(0, 6);
    const lines: { start: THREE.Vector3; end: THREE.Vector3 }[] = [];
    for (let i = 0; i < apiBlocks.length - 1; i++) {
      const a = apiBlocks[i];
      const b = apiBlocks[i + 1];
      if (!a || !b) continue;
      lines.push({
        start: new THREE.Vector3(a.center[0], 3.5, a.center[1]),
        end: new THREE.Vector3(b.center[0], 3.5, b.center[1]),
      });
    }
    return lines;
  }, [worldLayout]);

  const holograms = useMemo(() => {
    if (!worldLayout) return [];
    return worldLayout.blocks.slice(0, 8).map((b, i) => ({
      pos: [b.center[0], 6 + (i % 3), b.center[1]] as [number, number, number],
      color:
        b.theme === 'api'
          ? '#3b82f6'
          : b.hub === 'core'
            ? '#06b6d4'
            : b.theme === 'pages'
              ? '#a855f7'
              : '#22c55e',
    }));
  }, [worldLayout]);

  if (!worldLayout) return null;

  return (
    <group>
      <DataParticles count={isNight ? 120 : 60} bounds={bounds} />
      {apiLines.map((l, i) => (
        <ApiEnergyLine key={`api${i}`} start={l.start} end={l.end} color="#2563eb" />
      ))}
      {holograms.map((h, i) => (
        <DistrictHologram key={`hol${i}`} position={h.pos} color={h.color} label="" />
      ))}
    </group>
  );
}
