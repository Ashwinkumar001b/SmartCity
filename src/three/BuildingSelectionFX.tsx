import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/** Pulsing outline for selected / hovered buildings. */
export function BuildingSelectionFX({
  width,
  height,
  color,
  active,
  pulse,
}: {
  width: number;
  height: number;
  color: string;
  active: boolean;
  pulse?: boolean;
}) {
  const ringRef = useRef<THREE.Mesh>(null);
  const outlineRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!active) return;
    const t = clock.getElapsedTime();
    const s = pulse ? 1 + Math.sin(t * 3) * 0.06 : 1;
    if (ringRef.current) {
      ringRef.current.scale.set(s, s, s);
      (ringRef.current.material as THREE.MeshBasicMaterial).opacity = 0.35 + Math.sin(t * 4) * 0.15;
    }
    if (outlineRef.current) {
      outlineRef.current.rotation.y = t * 0.4;
    }
  });

  if (!active) return null;

  const r = width * 0.62;

  return (
    <group>
      <mesh ref={ringRef} position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[r * 0.88, r * 1.08, 32]} />
        <meshBasicMaterial color={color} transparent opacity={0.45} depthWrite={false} />
      </mesh>
      <mesh ref={outlineRef} position={[0, height * 0.5, 0]}>
        <boxGeometry args={[width * 1.06, height * 1.02, width * 1.06]} />
        <meshBasicMaterial color={color} wireframe transparent opacity={0.55} depthWrite={false} />
      </mesh>
    </group>
  );
}
