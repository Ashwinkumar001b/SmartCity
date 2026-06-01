import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { WorldLayout } from '../utils/worldGeneration';
import { hashString } from '../utils/constants';

function Developer({ position, seed }: { position: [number, number, number]; seed: number }) {
  const ref = useRef<THREE.Group>(null);
  const target = useMemo(() => new THREE.Vector3(position[0], position[1], position[2]), [position]);
  const offset = useMemo(() => ({
    x: (hashString(`dx${seed}`) % 100) / 50 - 1,
    z: (hashString(`dz${seed}`) % 100) / 50 - 1,
  }), [seed]);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime() * 0.35 + seed;
    ref.current.position.x = target.x + Math.sin(t) * 1.2 + offset.x;
    ref.current.position.z = target.z + Math.cos(t * 0.9) * 1.2 + offset.z;
    ref.current.rotation.y = Math.atan2(Math.cos(t), Math.sin(t));
  });

  return (
    <group ref={ref} position={position}>
      <mesh position={[0, 0.55, 0]}>
        <capsuleGeometry args={[0.12, 0.35, 4, 8]} />
        <meshStandardMaterial color="#3b82f6" />
      </mesh>
      <mesh position={[0, 0.95, 0]}>
        <sphereGeometry args={[0.14, 8, 8]} />
        <meshStandardMaterial color="#fcd34d" />
      </mesh>
    </group>
  );
}

function DeliveryBot({ position, seed }: { position: [number, number, number]; seed: number }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.position.y = 0.25 + Math.sin(clock.getElapsedTime() * 2 + seed) * 0.08;
      ref.current.rotation.y = clock.getElapsedTime() + seed;
    }
  });
  return (
    <mesh ref={ref} position={position}>
      <boxGeometry args={[0.35, 0.25, 0.35]} />
      <meshStandardMaterial color="#94a3b8" emissive="#38bdf8" emissiveIntensity={0.3} />
    </mesh>
  );
}

function SurveyDrone({ position, seed }: { position: [number, number, number]; seed: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime() * 0.5 + seed;
    ref.current.position.x = position[0] + Math.sin(t) * 2.5;
    ref.current.position.z = position[2] + Math.cos(t * 0.85) * 2.5;
    ref.current.position.y = 3.5 + Math.sin(t * 1.4) * 0.6;
    ref.current.rotation.y = t;
  });
  return (
    <group ref={ref} position={position}>
      <mesh>
        <boxGeometry args={[0.5, 0.12, 0.5]} />
        <meshStandardMaterial color="#334155" emissive="#38bdf8" emissiveIntensity={0.2} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.35, 0, 0]} rotation={[0, 0, s * 0.6]}>
          <boxGeometry args={[0.5, 0.04, 0.08]} />
          <meshStandardMaterial color="#64748b" emissive="#22d3ee" emissiveIntensity={0.35} />
        </mesh>
      ))}
    </group>
  );
}

export function PopulationLayer({ worldLayout, isNight }: { worldLayout: WorldLayout | null; isNight: boolean }) {
  const agents = useMemo(() => {
    if (!worldLayout) return [];
    const list: { type: 'dev' | 'bot'; pos: [number, number, number]; seed: number }[] = [];
    worldLayout.blocks.forEach((b, bi) => {
      list.push({
        type: 'dev',
        pos: [b.center[0] + 1.5, 0, b.center[1] - 1.5],
        seed: bi * 10,
      });
      if (bi % 2 === 0) {
        list.push({
          type: 'bot',
          pos: [b.center[0] - 2, 0.2, b.center[1] + 2],
          seed: bi + 50,
        });
      }
    });
    return list;
  }, [worldLayout]);

  const drones = useMemo(() => {
    if (!worldLayout) return [];
    return worldLayout.blocks.slice(0, 4).map((b, i) => ({
      pos: [b.center[0], 4, b.center[1]] as [number, number, number],
      seed: i * 3.7,
    }));
  }, [worldLayout]);

  return (
    <group>
      {agents.map((a, i) =>
        a.type === 'dev' ? (
          <Developer key={i} position={a.pos} seed={a.seed} />
        ) : (
          <DeliveryBot key={i} position={a.pos} seed={a.seed} />
        )
      )}
      {drones.map((d, i) => (
        <SurveyDrone key={`drone${i}`} position={d.pos} seed={d.seed} />
      ))}
      {isNight &&
        Array.from({ length: 6 }).map((_, i) => (
          <pointLight
            key={`pl${i}`}
            position={[
              Math.cos(i) * 8,
              4 + Math.sin(i * 2) * 2,
              Math.sin(i) * 8,
            ]}
            intensity={0.25}
            color="#a855f7"
            distance={15}
          />
        ))}
    </group>
  );
}
