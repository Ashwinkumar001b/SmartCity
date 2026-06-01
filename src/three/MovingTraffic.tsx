import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { WorldLayout } from '../utils/worldGeneration';

interface CarLane {
  start: [number, number, number];
  end: [number, number, number];
  speed: number;
}

function MovingCar({ lane, index, isNight }: { lane: CarLane; index: number; isNight: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const start = useMemo(() => new THREE.Vector3(...lane.start), [lane.start]);
  const end = useMemo(() => new THREE.Vector3(...lane.end), [lane.end]);
  const color = useMemo(() => {
    const colors = ['#ef4444', '#3b82f6', '#fbbf24', '#22c55e', '#e2e8f0'];
    return colors[index % colors.length];
  }, [index]);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = ((clock.getElapsedTime() * lane.speed + index * 0.17) % 1);
    ref.current.position.lerpVectors(start, end, t);
    const dir = end.clone().sub(start);
    ref.current.rotation.y = Math.atan2(dir.x, dir.z);
  });

  return (
    <group ref={ref}>
      <mesh castShadow>
        <boxGeometry args={[0.42, 0.16, 0.72]} />
        <meshStandardMaterial
          color={color}
          metalness={0.75}
          roughness={0.2}
          emissive={isNight ? color : '#000000'}
          emissiveIntensity={isNight ? 0.35 : 0}
        />
      </mesh>
    </group>
  );
}

export function MovingTraffic({
  worldLayout,
  isNight,
}: {
  worldLayout: WorldLayout | null;
  isNight: boolean;
}) {
  const lanes = worldLayout?.carLanes ?? [];
  if (lanes.length === 0) return null;

  return (
    <group>
      {lanes.map((lane, i) => (
        <MovingCar key={i} lane={lane} index={i} isNight={isNight} />
      ))}
    </group>
  );
}
