import { useMemo } from 'react';
import { COLORS } from '../utils/constants';
import type { WorldLayout } from '../utils/worldGeneration';

/** Urban civic ground — parks and plazas provide green; base is paved stone */
export function CityTerrain({
  isNight,
  worldLayout,
}: {
  isNight: boolean;
  worldLayout: WorldLayout | null;
}) {
  const { cx, cz, radius } = useMemo(() => {
    if (!worldLayout) return { cx: 0, cz: 0, radius: 32 };
    const { bounds } = worldLayout;
    const cx = (bounds.minX + bounds.maxX) / 2;
    const cz = (bounds.minZ + bounds.maxZ) / 2;
    const span = Math.max(bounds.maxX - bounds.minX, bounds.maxZ - bounds.minZ);
    return { cx, cz, radius: span / 2 + 4 };
  }, [worldLayout]);

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[cx, -0.03, cz]} receiveShadow>
      <circleGeometry args={[radius, 48]} />
      <meshStandardMaterial
        color={isNight ? '#2a2f35' : '#9ca3af'}
        roughness={0.88}
        metalness={0.04}
      />
    </mesh>
  );
}
