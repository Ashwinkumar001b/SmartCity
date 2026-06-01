import { useMemo } from 'react';
import * as THREE from 'three';
import type { WorldLayout } from '../utils/worldGeneration';
import { hashString } from '../utils/constants';

function Bench({ position, rot }: { position: [number, number, number]; rot: number }) {
  return (
    <group position={position} rotation={[0, rot, 0]}>
      <mesh position={[0, 0.22, 0]} castShadow>
        <boxGeometry args={[0.5, 0.06, 0.22]} />
        <meshStandardMaterial color="#78350f" roughness={0.8} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.18, 0.12, 0]}>
          <boxGeometry args={[0.05, 0.24, 0.2]} />
          <meshStandardMaterial color="#57534e" metalness={0.4} />
        </mesh>
      ))}
    </group>
  );
}

function StreetTree({ position, isNight }: { position: [number, number, number]; isNight: boolean }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.3, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.08, 0.6, 6]} />
        <meshStandardMaterial color="#78350f" />
      </mesh>
      <mesh position={[0, 0.75, 0]} castShadow>
        <coneGeometry args={[0.32, 0.7, 8]} />
        <meshStandardMaterial color={isNight ? '#15803d' : '#22c55e'} />
      </mesh>
    </group>
  );
}

function StreetLampSmall({ position, isNight }: { position: [number, number, number]; isNight: boolean }) {
  return (
    <group position={position}>
      <mesh position={[0, 1, 0]}>
        <cylinderGeometry args={[0.03, 0.04, 2, 6]} />
        <meshStandardMaterial color="#475569" metalness={0.5} />
      </mesh>
      <mesh position={[0, 2.05, 0]}>
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshStandardMaterial color="#fef9c3" emissive="#fef08a" emissiveIntensity={isNight ? 0.4 : 0.06} />
      </mesh>
    </group>
  );
}

export function StreetFurniture({
  worldLayout,
  isNight,
}: {
  worldLayout: WorldLayout | null;
  isNight: boolean;
}) {
  const items = useMemo(() => {
    if (!worldLayout) {
      return {
        benches: [] as { pos: [number, number, number]; rot: number }[],
        trees: [] as [number, number, number][],
        lamps: [] as [number, number, number][],
      };
    }
    const benches: { pos: [number, number, number]; rot: number }[] = [];
    const trees: [number, number, number][] = [];
    const lamps: [number, number, number][] = [];

    worldLayout.parks.forEach((park, pi) => {
      const slots = park.treeSlots ?? [];
      slots.forEach((pos, ti) => {
        if ((hashString(`tree${pi}${ti}`) % 3) !== 0) trees.push(pos);
      });
      for (let i = 0; i < 3; i++) {
        const a = (hashString(`bench${pi}${i}`) % 360) * (Math.PI / 180);
        benches.push({
          pos: [
            park.position[0] + Math.cos(a) * park.radius * 0.65,
            0,
            park.position[2] + Math.sin(a) * park.radius * 0.65,
          ],
          rot: a,
        });
      }
      lamps.push([park.position[0] + park.radius * 0.8, 0, park.position[2]]);
    });

    worldLayout.plazas.forEach((plaza, pi) => {
      if (plaza.kind === 'courtyard') {
        benches.push({
          pos: [plaza.position[0] + plaza.size * 0.35, 0, plaza.position[2]],
          rot: 0,
        });
        trees.push([plaza.position[0] - plaza.size * 0.3, 0, plaza.position[2] + plaza.size * 0.25]);
      }
    });

    worldLayout.streets.slice(0, 24).forEach((s, i) => {
      if (hashString(`stree${i}`) % 2 !== 0) return;
      const along = (hashString(`st${i}`) % 100) / 100 - 0.5;
      const offset = s.width * 0.55 + 0.35;
      const x = s.pos[0] + (s.rot === 0 ? along * s.len * 0.4 : offset);
      const z = s.pos[2] + (s.rot !== 0 ? along * s.len * 0.4 : offset);
      trees.push([x, 0, z]);
      if (i % 4 === 0) lamps.push([x + 0.6, 0, z + 0.6]);
    });

    return { benches, trees, lamps };
  }, [worldLayout]);

  if (!worldLayout) return null;

  return (
    <group>
      {items.benches.map((b, i) => (
        <Bench key={`bench${i}`} position={b.pos} rot={b.rot} />
      ))}
      {items.trees.map((pos, i) => (
        <StreetTree key={`stree${i}`} position={pos} isNight={isNight} />
      ))}
      {items.lamps.map((pos, i) => (
        <StreetLampSmall key={`lamp${i}`} position={pos} isNight={isNight} />
      ))}
    </group>
  );
}
