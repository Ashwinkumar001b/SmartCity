import { useMemo } from 'react';
import { computeCityBounds } from '../utils/metropolisLayout';

/** Horizon-only backdrop — mountains never wrap or block neighborhoods */
export function KingdomEnvironment({ isNight }: { isNight: boolean }) {
  const bounds = useMemo(() => computeCityBounds(), []);

  const mountains = useMemo(() => {
    const list: { x: number; z: number; h: number; w: number }[] = [];
    const northZ = bounds.maxZ + 48;
    const southZ = bounds.minZ - 48;
    for (let i = 0; i < 10; i++) {
      const t = i / 9;
      list.push({
        x: bounds.minX - 8 + t * (bounds.maxX - bounds.minX + 16),
        z: northZ + (i % 3) * 4,
        h: 22 + (i % 4) * 6,
        w: 12 + (i % 2) * 5,
      });
      list.push({
        x: bounds.minX - 4 + t * (bounds.maxX - bounds.minX + 8),
        z: southZ - (i % 2) * 3,
        h: 18 + (i % 3) * 5,
        w: 10 + (i % 3) * 4,
      });
    }
    return list;
  }, [bounds]);

  const cx = (bounds.minX + bounds.maxX) / 2;
  const cz = (bounds.minZ + bounds.maxZ) / 2;

  return (
    <group>
      {mountains.map((m, i) => (
        <mesh key={`m${i}`} position={[m.x, m.h / 2 - 3, m.z]} receiveShadow>
          <coneGeometry args={[m.w, m.h, 8]} />
          <meshStandardMaterial
            color={isNight ? '#0f172a' : '#cbd5e1'}
            roughness={0.98}
            transparent
            opacity={isNight ? 0.35 : 0.28}
            fog
          />
        </mesh>
      ))}
    </group>
  );
}
