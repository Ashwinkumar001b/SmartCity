import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { EmissiveScreenMaterial, WallMaterial } from './metropolis/materials';
import { BuildingEnvelope } from './buildings/buildingEnvelope';
import type { LandmarkPlacement } from '../utils/worldGeneration';

/** Central Database Nexus — solid data-center landmark */
function DatabaseNexus({ pos, scale, isNight }: { pos: [number, number, number]; scale: number; isNight: boolean }) {
  const streamsRef = useRef<THREE.Group>(null);
  const glowRef = useRef<THREE.Mesh>(null);
  const h = 18 * scale;
  const w = 7 * scale;
  const d = 5.5 * scale;
  const glow = isNight ? 0.85 : 0.3;

  const streamOffsets = useMemo(
    () =>
      Array.from({ length: 8 }, (_, i) => ({
        angle: (i / 8) * Math.PI * 2,
        y: 2 + (i % 4) * (h * 0.18),
        len: h * (0.35 + (i % 3) * 0.08),
      })),
    [h]
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (streamsRef.current) streamsRef.current.rotation.y = t * 0.15;
    if (glowRef.current) {
      const m = glowRef.current.material as THREE.MeshStandardMaterial;
      m.emissiveIntensity = glow + Math.sin(t * 2) * 0.25;
    }
  });

  return (
    <group position={pos}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
        <planeGeometry args={[w * 2.8, d * 2.8]} />
        <meshStandardMaterial
          color="#0c4a6e"
          roughness={0.35}
          metalness={0.5}
          emissive="#0891b2"
          emissiveIntensity={glow * 0.2}
          transparent={false}
          opacity={1}
        />
      </mesh>

      <BuildingEnvelope
        width={w}
        height={h * 0.84}
        depth={d}
        centerY={(h * 0.84) / 2}
        shell="#0e7490"
        glass="#a5f3fc"
        trim="#22d3ee"
        glow="#22d3ee"
        seed={42}
        isNight={isNight}
        foundationRatio={0.06}
        windowRows={14}
        windowCols={6}
      />

      {[0, 1, 2].map((tier) => (
        <mesh key={tier} position={[0, h * (0.15 + tier * 0.28), 0]} castShadow receiveShadow>
          <boxGeometry args={[w * (1.08 - tier * 0.06), h * 0.08, d * (1.05 - tier * 0.05)]} />
          <meshStandardMaterial color="#155e75" metalness={0.7} roughness={0.25} transparent={false} opacity={1} />
        </mesh>
      ))}

      <mesh ref={glowRef} position={[0, h * 0.52, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[w * 0.38, 0.12, 16, 32]} />
        <meshStandardMaterial
          color="#0e7490"
          emissive="#22d3ee"
          emissiveIntensity={glow * 1.2}
          metalness={0.85}
          roughness={0.15}
          transparent={false}
          opacity={1}
        />
      </mesh>
      <mesh position={[0, h * 0.52, 0]}>
        <sphereGeometry args={[w * 0.14, 16, 16]} />
        <meshStandardMaterial
          color="#ecfeff"
          emissive="#67e8f9"
          emissiveIntensity={glow * 1.5}
          metalness={0.4}
          roughness={0.1}
        />
      </mesh>

      <group ref={streamsRef} position={[0, h * 0.5, 0]}>
        {streamOffsets.map((s, i) => (
          <mesh
            key={i}
            position={[Math.cos(s.angle) * w * 0.55, s.y - h * 0.5, Math.sin(s.angle) * d * 0.55]}
            rotation={[0, s.angle, 0]}
          >
            <boxGeometry args={[0.04, s.len, 0.04]} />
            <EmissiveScreenMaterial color="#22d3ee" intensity={glow * (1.2 + (i % 2) * 0.3)} />
          </mesh>
        ))}
        {[1, 2, 3].map((ring) => (
          <mesh key={ring} rotation={[Math.PI / 2, 0, 0]} position={[0, (ring - 2) * h * 0.12, 0]}>
            <planeGeometry args={[w * (0.9 + ring * 0.15), w * (0.9 + ring * 0.15)]} />
            <meshStandardMaterial
              color="#22d3ee"
              emissive="#22d3ee"
              emissiveIntensity={isNight ? 0.35 : 0.12}
              transparent={false}
              opacity={1}
            />
          </mesh>
        ))}
      </group>

      {[-1, 1].map((side) => (
        <group key={side} position={[side * w * 0.58, 0, 0]}>
          <BuildingEnvelope
            width={w * 0.22}
            height={h * 0.7}
            depth={d * 0.75}
            centerY={(h * 0.7) / 2}
            shell="#155e75"
            glass="#a5f3fc"
            trim="#06b6d4"
            glow="#22d3ee"
            seed={side * 7}
            isNight={isNight}
          />
        </group>
      ))}

      <mesh position={[0, h + 0.15, 0]} castShadow receiveShadow>
        <boxGeometry args={[w * 0.7, 0.2, d * 0.5]} />
        <WallMaterial color="#155e75" emissive="#22d3ee" emissiveIntensity={glow * 0.5} metalness={0.75} />
      </mesh>

      {Array.from({ length: 6 }, (_, i) => (
        <mesh key={i} position={[(i - 2.5) * w * 0.22, h + 0.35, 0]} castShadow>
          <boxGeometry args={[0.12, 0.35, 0.12]} />
          <meshStandardMaterial
            color="#94a3b8"
            emissive="#22d3ee"
            emissiveIntensity={glow}
            metalness={0.85}
            transparent={false}
            opacity={1}
          />
        </mesh>
      ))}

      <pointLight position={[0, h * 0.6, 0]} color="#22d3ee" intensity={isNight ? 4 : 1.2} distance={w * 8} />
      <pointLight position={[0, h * 0.2, 0]} color="#06b6d4" intensity={isNight ? 2 : 0.6} distance={w * 5} />

      <Html position={[0, h + 1.2, 0]} center distanceFactor={20} style={{ pointerEvents: 'none' }}>
        <div
          style={{
            fontFamily: 'system-ui, sans-serif',
            fontSize: 15,
            fontWeight: 800,
            color: '#f0fdfa',
            padding: '10px 18px',
            background: 'rgba(15, 23, 42, 0.94)',
            border: '2px solid #22d3ee',
            borderRadius: 8,
            letterSpacing: '0.12em',
            boxShadow: '0 0 32px rgba(34, 211, 238, 0.5)',
          }}
        >
          DATABASE NEXUS
        </div>
      </Html>
    </group>
  );
}

export function LandmarksField({
  landmarks,
  isNight,
}: {
  landmarks: LandmarkPlacement[];
  isNight: boolean;
}) {
  return (
    <group>
      {landmarks.map((lm) => {
        if (lm.id !== 'database') return null;
        return <DatabaseNexus key={lm.id} pos={lm.position} scale={lm.scale * 1.5} isNight={isNight} />;
      })}
    </group>
  );
}
