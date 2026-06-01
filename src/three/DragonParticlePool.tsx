import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { BugMonster } from '../types';
import { isBossDragon } from '../utils/cityPerformance';

/** Single shared swarm smoke + boss fire/aura (max 1 of each). */
export function DragonParticlePool({
  monsters,
  swarmId,
  bossId,
}: {
  monsters: BugMonster[];
  swarmId: string | null;
  bossId: string | null;
}) {
  const smokeRef = useRef<THREE.Group>(null);
  const fireRef = useRef<THREE.Group>(null);
  const auraRef = useRef<THREE.Mesh>(null);

  const swarmPos = useRef(new THREE.Vector3());
  const bossPos = useRef(new THREE.Vector3());
  const swarmScale = useRef(1);
  const bossScale = useRef(1);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const swarm = swarmId ? monsters.find((m) => m.id === swarmId) : null;
    const boss = bossId ? monsters.find((m) => m.id === bossId) : null;

    if (swarm?.position) {
      swarmPos.current.set(swarm.position[0], swarm.position[1], swarm.position[2]);
      swarmScale.current = isBossDragon(swarm) ? 1.5 : 1.05;
    }

    if (boss?.position) {
      bossPos.current.set(boss.position[0], boss.position[1], boss.position[2]);
      bossScale.current = 2.2;
    }

    if (smokeRef.current && swarm) {
      smokeRef.current.position.copy(swarmPos.current);
      smokeRef.current.visible = true;
      smokeRef.current.children.forEach((child, i) => {
        const rise = (t * 0.35 + i * 0.2) % 1;
        const s = swarmScale.current;
        child.position.y = 0.4 + rise * 1.2 * s;
        child.position.x = Math.sin(t * 1.5 + i * 1.7) * 0.35 * s;
        child.position.z = Math.cos(t * 1.2 + i) * 0.3 * s;
        child.scale.setScalar(s * (0.5 + rise * 0.8));
      });
    } else if (smokeRef.current) {
      smokeRef.current.visible = false;
    }

    if (fireRef.current && boss) {
      fireRef.current.position.set(bossPos.current.x, bossPos.current.y + 1.1, bossPos.current.z + 0.55);
      fireRef.current.visible = true;
      const s = bossScale.current;
      fireRef.current.children.forEach((child, i) => {
        child.position.y = 0.25 + i * 0.18 + Math.sin(t * 4 + i) * 0.08;
        child.scale.setScalar(s * (0.95 + Math.sin(t * 3 + i * 0.5) * 0.2));
      });
    } else if (fireRef.current) {
      fireRef.current.visible = false;
    }

    if (auraRef.current && boss) {
      auraRef.current.position.set(bossPos.current.x, bossPos.current.y + 0.05, bossPos.current.z);
      auraRef.current.visible = true;
      const s = bossScale.current;
      auraRef.current.scale.setScalar(s * (1 + Math.sin(t * 2) * 0.08));
      (auraRef.current.material as THREE.MeshBasicMaterial).opacity = 0.15 + Math.sin(t * 3) * 0.06;
    } else if (auraRef.current) {
      auraRef.current.visible = false;
    }
  });

  return (
    <>
      <group ref={smokeRef} visible={false}>
        {Array.from({ length: 8 }, (_, i) => (
          <mesh key={i}>
            <boxGeometry args={[0.12, 0.08, 0.12]} />
            <meshBasicMaterial color={i % 2 === 0 ? '#525252' : '#f97316'} transparent opacity={0.35} />
          </mesh>
        ))}
      </group>
      <group ref={fireRef} visible={false}>
        {Array.from({ length: 5 }, (_, i) => (
          <mesh key={i} position={[0, i * 0.18, 0]}>
            <boxGeometry args={[0.12 - i * 0.012, 0.26, 0.12 - i * 0.012]} />
            <meshBasicMaterial color={i % 2 === 0 ? '#f97316' : '#ef4444'} transparent opacity={0.7 - i * 0.08} />
          </mesh>
        ))}
      </group>
      <mesh ref={auraRef} visible={false} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.1, 1.8, 24]} />
        <meshBasicMaterial color="#ef4444" transparent opacity={0.2} />
      </mesh>
    </>
  );
}
