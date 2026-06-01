import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/** Small explorer overlooking the software kingdom */
export function PlayerExplorer({ isNight }: { isNight: boolean }) {
  const ref = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.15) * 0.08;
    }
  });

  return (
    <group ref={ref} position={[22, 0, 22]} rotation={[0, -Math.PI * 0.7, 0]} scale={0.75}>
      <mesh position={[0, 0.5, 0]} castShadow>
        <capsuleGeometry args={[0.18, 0.5, 6, 10]} />
        <meshStandardMaterial color="#2563eb" />
      </mesh>
      <mesh position={[0, 1.05, 0]}>
        <sphereGeometry args={[0.2, 10, 10]} />
        <meshStandardMaterial color="#fde68a" />
      </mesh>
      <mesh position={[0, 1.22, 0]}>
        <boxGeometry args={[0.32, 0.08, 0.28]} />
        <meshStandardMaterial color="#1e3a5f" />
      </mesh>
      <mesh position={[-0.28, 0.55, 0]} rotation={[0, 0, 0.4]}>
        <capsuleGeometry args={[0.06, 0.28, 4, 6]} />
        <meshStandardMaterial color="#2563eb" />
      </mesh>
      <mesh position={[0.28, 0.55, 0]} rotation={[0, 0, -0.4]}>
        <capsuleGeometry args={[0.06, 0.28, 4, 6]} />
        <meshStandardMaterial color="#2563eb" />
      </mesh>
      {isNight && (
        <pointLight position={[0, 1.2, 0.3]} intensity={0.35} color="#fef08a" distance={4} />
      )}
    </group>
  );
}
