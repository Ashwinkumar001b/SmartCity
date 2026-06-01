import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface RoadProps {
  start: [number, number, number];
  end: [number, number, number];
  glowing?: boolean;
  isCircular?: boolean;
  /** Tube radius — scales with dependency strength */
  width?: number;
}

export default function Road({ start, end, glowing = true, isCircular = false, width = 0.12 }: RoadProps) {
  const matRef = useRef<THREE.MeshStandardMaterial | null>(null);

  const { curve, mid, length } = useMemo(() => {
    const startVec = new THREE.Vector3(start[0], start[1] + 0.35, start[2]);
    const endVec = new THREE.Vector3(end[0], end[1] + 0.35, end[2]);
    const midPoint = startVec.clone().add(endVec).multiplyScalar(0.5);
    return {
      curve: new THREE.LineCurve3(startVec, endVec),
      mid: midPoint,
      length: startVec.distanceTo(endVec),
    };
  }, [start, end]);

  useFrame(({ clock }) => {
    if (!matRef.current || !glowing) return;
    matRef.current.emissiveIntensity = 0.35 + Math.sin(clock.getElapsedTime() * 2) * 0.1;
  });

  const accent = isCircular ? '#ef4444' : '#3b82f6';
  const roadW = Math.max(0.08, Math.min(0.32, width));

  if (length < 1.5) return null;

  return (
    <group position={mid}>
      <mesh>
        <tubeGeometry args={[curve, 8, roadW, 6, false]} />
        <meshStandardMaterial
          ref={matRef}
          color={isCircular ? '#7f1d1d' : '#1e3a8a'}
          emissive={accent}
          emissiveIntensity={glowing ? 0.4 : 0.12}
          metalness={0.15}
          roughness={0.45}
        />
      </mesh>
    </group>
  );
}

export function RoadNetwork({
  roads,
  glowing,
}: {
  roads: {
    start: [number, number, number];
    end: [number, number, number];
    isCircular: boolean;
    width?: number;
  }[];
  glowing?: boolean;
}) {
  return (
    <group>
      {roads.map((r, i) => (
        <Road key={i} start={r.start} end={r.end} glowing={glowing} isCircular={r.isCircular} width={r.width} />
      ))}
    </group>
  );
}
