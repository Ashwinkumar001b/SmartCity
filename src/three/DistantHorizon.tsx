import { useMemo } from 'react';

/** Low-poly skyline and terrain — far beyond city, never encircling it */
export function DistantHorizon({ isNight }: { isNight: boolean }) {
  const skyline = useMemo(() => {
    const rows: { x: number; z: number; w: number; h: number; d: number }[] = [];
    const zBack = -72;
    const zFront = 72;
    for (let i = 0; i < 18; i++) {
      const t = i / 17;
      const x = -52 + t * 104;
      rows.push({
        x,
        z: zBack,
        w: 2.5 + (i % 4) * 1.2,
        h: 4 + (i % 5) * 2.5,
        d: 2 + (i % 3),
      });
      rows.push({
        x: x + 6,
        z: zFront,
        w: 2 + (i % 3) * 1.1,
        h: 3.5 + (i % 4) * 2,
        d: 1.8,
      });
    }
    return rows;
  }, []);

  const hills = useMemo(() => {
    return Array.from({ length: 10 }, (_, i) => ({
      x: -40 + i * 9,
      z: i % 2 === 0 ? -58 : 58,
      w: 14 + (i % 3) * 4,
      h: 3 + (i % 2),
    }));
  }, []);

  const sil = isNight ? '#1e293b' : '#94a3b8';
  const hill = isNight ? '#1a2e1a' : '#6b7c6b';

  return (
    <group>
      {skyline.map((b, i) => (
        <mesh key={`sk${i}`} position={[b.x, b.h / 2, b.z]} receiveShadow>
          <boxGeometry args={[b.w, b.h, b.d]} />
          <meshStandardMaterial color={sil} roughness={0.95} transparent opacity={0.5} />
        </mesh>
      ))}
      {hills.map((h, i) => (
        <mesh key={`hi${i}`} position={[h.x, h.h / 2 - 0.5, h.z]} rotation={[0, 0, 0]}>
          <sphereGeometry args={[h.w, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={hill} roughness={1} transparent opacity={0.35} />
        </mesh>
      ))}
    </group>
  );
}
