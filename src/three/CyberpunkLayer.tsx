import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { WorldLayout } from '../utils/worldGeneration';
import { hashString } from '../utils/constants';
import { getDistrictNeonAccent } from '../utils/districtThemes';
import { classifyCanonicalDistrict } from '../utils/metropolisDistricts';

function HologramRing({ position, color, scale = 1 }: { position: [number, number, number]; color: string; scale?: number }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.z = clock.getElapsedTime() * 0.6;
      ref.current.position.y = position[1] + Math.sin(clock.getElapsedTime() * 2) * 0.08;
    }
  });
  return (
    <mesh ref={ref} position={position} scale={scale}>
      <torusGeometry args={[0.35, 0.03, 12, 32]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} transparent opacity={0.4} />
    </mesh>
  );
}

function Drone({ position, color }: { position: [number, number, number]; color: string }) {
  const ref = useRef<THREE.Group>(null);
  const path = useMemo(() => {
    const r = 2.5 + (hashString(position.join('')) % 20) / 10;
    return { r, speed: 0.25 + (hashString(position.join('d')) % 15) / 100 };
  }, [position]);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime() * path.speed;
    ref.current.position.set(
      position[0] + Math.cos(t) * path.r,
      position[1] + 3 + Math.sin(t * 2) * 0.4,
      position[2] + Math.sin(t) * path.r
    );
    ref.current.rotation.y = -t;
  });

  return (
    <group ref={ref}>
      <mesh>
        <boxGeometry args={[0.12, 0.06, 0.18]} />
        <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0, 0.12]}>
        <sphereGeometry args={[0.04, 8, 8]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} />
      </mesh>
    </group>
  );
}

function DigitalBillboard({
  position, text, color, isNight,
}: { position: [number, number, number]; text: string; color: string; isNight: boolean }) {
  if (!isNight) return null;
  return (
    <group position={position}>
      <mesh>
        <planeGeometry args={[1.4, 0.55]} />
        <meshStandardMaterial color="#0f172a" emissive={color} emissiveIntensity={0.4} metalness={0.5} />
      </mesh>
      <mesh position={[0, 0, 0.02]}>
        <planeGeometry args={[1.2, 0.12]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2.5} transparent opacity={0.9} />
      </mesh>
    </group>
  );
}

export function CyberpunkLayer({
  isNight,
  worldLayout,
  districts,
}: {
  isNight: boolean;
  worldLayout: WorldLayout | null;
  districts: { path: string; name: string; position: [number, number] }[];
}) {
  const drones = useMemo(() => {
    if (!worldLayout) return [];
    const { minX, maxX, minZ, maxZ } = worldLayout.bounds;
    const midX = (minX + maxX) / 2;
    const midZ = (minZ + maxZ) / 2;
    return Array.from({ length: isNight ? 3 : 1 }, (_, i) => ({
      pos: [midX + (i - 2) * 0.8, 4, midZ + (i % 3) - 1] as [number, number, number],
      color: i % 2 === 0 ? '#38bdf8' : '#a855f7',
    }));
  }, [worldLayout, isNight]);

  return (
    <group>
      {drones.map((d, i) => (
        <Drone key={i} position={d.pos} color={d.color} />
      ))}
      {districts.map((d) => {
        const theme = classifyCanonicalDistrict(d.path, d.name);
        const accent = getDistrictNeonAccent(theme);
        return (
          <group key={d.path}>
            <HologramRing position={[d.position[0], 5.5, d.position[1]]} color={accent} scale={1.2} />
            <DigitalBillboard
              position={[d.position[0], 4, d.position[1] + 0.6]}
              text={d.name}
              color={accent}
              isNight={isNight}
            />
          </group>
        );
      })}
    </group>
  );
}
