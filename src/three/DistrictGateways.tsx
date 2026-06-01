import { useMemo } from 'react';
import type { WorldLayout } from '../utils/worldGeneration';
import { getDistrictNeonAccent, getDistrictTheme } from '../utils/districtThemes';
import { hashString } from '../utils/constants';

function GatewayArch({
  position,
  accent,
  theme,
  isNight,
}: {
  position: [number, number, number];
  accent: string;
  theme: string;
  isNight: boolean;
}) {
  const glow = isNight ? 0.65 : 0.2;
  const h = theme === 'infrastructure' ? 2.2 : 2.8;
  const w = 2.4;

  return (
    <group position={position}>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * w * 0.42, h / 2, 0]} castShadow>
          <boxGeometry args={[0.12, h, 0.12]} />
          <meshStandardMaterial color="#334155" metalness={0.7} emissive={accent} emissiveIntensity={glow * 0.3} />
        </mesh>
      ))}
      <mesh position={[0, h, 0]}>
        <boxGeometry args={[w, 0.1, 0.14]} />
        <meshStandardMaterial color="#1e293b" emissive={accent} emissiveIntensity={glow} />
      </mesh>
      {theme === 'components' && (
        <mesh position={[0, h * 0.55, 0.08]}>
          <boxGeometry args={[w * 0.7, 0.04, 0.04]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={glow * 1.2} />
        </mesh>
      )}
      {theme === 'pages' && (
        <mesh position={[0, h * 0.7, 0]} rotation={[0, 0, 0.2]}>
          <torusGeometry args={[w * 0.35, 0.04, 8, 16, Math.PI]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={glow} />
        </mesh>
      )}
    </group>
  );
}

export function DistrictGateways({
  worldLayout,
  districts,
  isNight,
}: {
  worldLayout: WorldLayout | null;
  districts: { id: string; path: string; name: string }[];
  isNight: boolean;
}) {
  const gates = useMemo(() => {
    if (!worldLayout) return [];
    return worldLayout.blocks.map((b) => {
      const d = districts.find((x) => x.id === b.districtId);
      const theme = getDistrictTheme(d?.path ?? b.hub, d?.name ?? b.hub);
      const accent = getDistrictNeonAccent(theme);
      const angle = (hashString(b.districtId) % 360) * (Math.PI / 180);
      const dist = Math.max(b.width, b.depth) * 0.48;
      return {
        position: [b.center[0] + Math.cos(angle) * dist, 0, b.center[1] + Math.sin(angle) * dist] as [
          number,
          number,
          number,
        ],
        accent,
        theme,
      };
    });
  }, [worldLayout, districts]);

  if (!gates.length) return null;

  return (
    <group>
      {gates.map((g, i) => (
        <GatewayArch key={i} position={g.position} accent={g.accent} theme={g.theme} isNight={isNight} />
      ))}
    </group>
  );
}
