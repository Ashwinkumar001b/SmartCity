import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { WorldLayout } from '../utils/worldGeneration';
import { hashString } from '../utils/constants';

type VehicleKind = 'sedan' | 'van' | 'service';

function LowPolyVehicle({ kind, color }: { kind: VehicleKind; color: string }) {
  if (kind === 'van') {
    return (
      <group>
        <mesh position={[0, 0.22, 0]} castShadow>
          <boxGeometry args={[0.55, 0.28, 1.05]} />
          <meshStandardMaterial color={color} metalness={0.55} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.38, 0.15]} castShadow>
          <boxGeometry args={[0.5, 0.22, 0.45]} />
          <meshStandardMaterial color="#1e293b" metalness={0.3} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.18, -0.42]}>
          <boxGeometry args={[0.52, 0.14, 0.12]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
      </group>
    );
  }

  if (kind === 'service') {
    return (
      <group>
        <mesh position={[0, 0.2, 0]} castShadow>
          <boxGeometry args={[0.5, 0.24, 0.95]} />
          <meshStandardMaterial color={color} metalness={0.5} roughness={0.38} />
        </mesh>
        <mesh position={[0, 0.36, 0.12]}>
          <boxGeometry args={[0.46, 0.2, 0.42]} />
          <meshStandardMaterial color="#f8fafc" />
        </mesh>
        <mesh position={[0, 0.42, -0.1]}>
          <boxGeometry args={[0.48, 0.08, 0.35]} />
          <meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={0.3} />
        </mesh>
      </group>
    );
  }

  return (
    <group>
      <mesh position={[0, 0.16, 0]} castShadow>
        <boxGeometry args={[0.72, 0.14, 1.5]} />
        <meshStandardMaterial color={color} metalness={0.6} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0.28, 0.08]} castShadow>
        <boxGeometry args={[0.62, 0.18, 0.7]} />
        <meshStandardMaterial color="#1e293b" metalness={0.35} roughness={0.4} />
      </mesh>
      {[-0.28, 0.28].map((x) => (
        <mesh key={x} position={[x, 0.1, 0.35]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 0.08, 10]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
      ))}
      {[-0.28, 0.28].map((x) => (
        <mesh key={`r${x}`} position={[x, 0.1, -0.35]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 0.08, 10]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
      ))}
    </group>
  );
}

function StreetCar({
  start,
  end,
  speed,
  index,
  kind,
  color,
}: {
  start: THREE.Vector3;
  end: THREE.Vector3;
  speed: number;
  index: number;
  kind: VehicleKind;
  color: string;
}) {
  const ref = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = ((clock.getElapsedTime() * speed + index * 0.13) % 1);
    ref.current.position.lerpVectors(start, end, t);
    const dir = end.clone().sub(start);
    if (dir.lengthSq() > 0.01) ref.current.rotation.y = Math.atan2(dir.x, dir.z);
  });

  return (
    <group ref={ref}>
      <LowPolyVehicle kind={kind} color={color} />
    </group>
  );
}

function Developer({ position, seed }: { position: [number, number, number]; seed: number }) {
  const ref = useRef<THREE.Group>(null);
  const base = useMemo(() => new THREE.Vector3(...position), [position]);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime() * 0.4 + seed;
    ref.current.position.x = base.x + Math.sin(t) * 1.8;
    ref.current.position.z = base.z + Math.cos(t * 0.85) * 1.8;
    ref.current.rotation.y = Math.atan2(Math.cos(t), Math.sin(t));
  });

  return (
    <group ref={ref} position={position}>
      <mesh position={[0, 0.5, 0]}>
        <capsuleGeometry args={[0.1, 0.32, 4, 8]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      <mesh position={[0, 0.92, 0]}>
        <sphereGeometry args={[0.12, 8, 8]} />
        <meshStandardMaterial color="#fcd34d" />
      </mesh>
    </group>
  );
}

function PatrolDrone({ position, seed }: { position: [number, number, number]; seed: number }) {
  const ref = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime() * 0.35 + seed;
    ref.current.position.x = position[0] + Math.sin(t) * 2;
    ref.current.position.z = position[2] + Math.cos(t * 0.9) * 2;
    ref.current.position.y = 4 + Math.sin(t * 1.2) * 0.5;
    ref.current.rotation.y = t;
  });

  return (
    <group ref={ref}>
      <mesh>
        <boxGeometry args={[0.35, 0.1, 0.35]} />
        <meshStandardMaterial color="#475569" />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.28, 0, 0]} rotation={[0, 0, s * 0.5]}>
          <boxGeometry args={[0.4, 0.03, 0.06]} />
          <meshStandardMaterial color="#64748b" />
        </mesh>
      ))}
    </group>
  );
}

const VEHICLE_COLORS = ['#dc2626', '#2563eb', '#1e293b', '#64748b', '#059669', '#7c3aed'];
const VEHICLE_KINDS: VehicleKind[] = ['sedan', 'van', 'service', 'sedan'];

export function CityLife({
  worldLayout,
  districts,
}: {
  worldLayout: WorldLayout | null;
  districts: { id: string; path: string; name: string; files: unknown[] }[];
}) {
  const carLanes = useMemo(() => {
    if (!worldLayout) return [];
    const lanes: { start: THREE.Vector3; end: THREE.Vector3; speed: number; kind: VehicleKind; color: string }[] = [];
    worldLayout.streets
      .filter((s) => s.len > 5)
      .slice(0, 4)
      .forEach((s, i) => {
        const half = s.len * 0.42;
        const dx = s.rot === 0 ? half : 0;
        const dz = s.rot !== 0 ? half : 0;
        lanes.push({
          start: new THREE.Vector3(s.pos[0] - dx, 0.14, s.pos[2] - dz),
          end: new THREE.Vector3(s.pos[0] + dx, 0.14, s.pos[2] + dz),
          speed: 0.15 + (hashString(`car${i}`) % 12) / 100,
          kind: VEHICLE_KINDS[i % VEHICLE_KINDS.length],
          color: VEHICLE_COLORS[i % VEHICLE_COLORS.length],
        });
      });
    return lanes;
  }, [worldLayout]);

  const devs = useMemo(() => {
    if (!worldLayout) return [];
    return worldLayout.blocks.slice(0, 3).map((b, i) => ({
      pos: [b.center[0] + 2, 0, b.center[1] - 2] as [number, number, number],
      seed: i * 2.1,
    }));
  }, [worldLayout]);

  const drones = useMemo(() => {
    if (!worldLayout) return [];
    return worldLayout.blocks.slice(0, 4).map((b, i) => ({
      pos: [b.center[0], 5, b.center[1]] as [number, number, number],
      seed: i * 1.7,
    }));
  }, [worldLayout]);

  if (!worldLayout) return null;

  return (
    <group>
      {carLanes.map((lane, i) => (
        <StreetCar
          key={`car${i}`}
          start={lane.start}
          end={lane.end}
          speed={lane.speed}
          index={i}
          kind={lane.kind}
          color={lane.color}
        />
      ))}
      {devs.map((d, i) => (
        <Developer key={`dev${i}`} position={d.pos} seed={d.seed} />
      ))}
      {drones.map((d, i) => (
        <PatrolDrone key={`drone${i}`} position={d.pos} seed={d.seed} />
      ))}
    </group>
  );
}
