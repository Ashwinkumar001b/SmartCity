import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { RepositoryAnalysis } from '../types';

export function CentralCodePlaza({
  center,
  analysis,
  isNight,
}: {
  center: [number, number];
  analysis: RepositoryAnalysis | null;
  isNight: boolean;
}) {
  const ringRef = useRef<THREE.Mesh>(null);
  const glow = isNight ? 0.55 : 0.18;

  useFrame(({ clock }) => {
    if (!ringRef.current) return;
    ringRef.current.rotation.y = clock.getElapsedTime() * 0.12;
    const m = ringRef.current.material as THREE.MeshStandardMaterial;
    m.emissiveIntensity = glow + Math.sin(clock.getElapsedTime() * 2) * 0.12;
  });

  const [cx, cz] = center;
  const metrics = analysis?.metrics;

  return (
    <group position={[cx, 0, cz]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
        <circleGeometry args={[4.2, 32]} />
        <meshStandardMaterial color={isNight ? '#1e293b' : '#cbd5e1'} roughness={0.75} metalness={0.2} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
        <ringGeometry args={[2.8, 3.6, 32]} />
        <meshStandardMaterial color={isNight ? '#334155' : '#94a3b8'} />
      </mesh>
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
        <ringGeometry args={[1.2, 1.45, 32]} />
        <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={glow} metalness={0.8} />
      </mesh>
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.5, 0.65, 0.7, 8]} />
        <meshStandardMaterial color="#0e7490" emissive="#06b6d4" emissiveIntensity={glow * 1.2} metalness={0.6} />
      </mesh>
      {metrics && (
        <group position={[0, 1.2, 0]}>
          {[metrics.totalFiles, metrics.codeHealthScore, analysis.districts.length].map((v, i) => {
            const a = (i / 3) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 1.8, 0, Math.sin(a) * 1.8]}>
                <boxGeometry args={[0.08, 0.5 + (v % 20) / 40, 0.08]} />
                <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={glow} />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
}
