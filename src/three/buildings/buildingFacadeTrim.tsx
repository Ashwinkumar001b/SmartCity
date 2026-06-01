import type { CodeFile } from '../../types';
import { EmissiveScreenMaterial } from '../metropolis/materials';

export function healthAccentColor(file: CodeFile): string {
  if (file.healthStatus === 'critical' || file.riskLevel === 'critical') return '#ef4444';
  if (file.healthStatus === 'warning' || file.riskLevel === 'high' || file.riskLevel === 'medium') return '#fbbf24';
  if (file.healthStatus === 'healthy') return '#4ade80';
  if (file.healthStatus === 'ai-generated') return '#c084fc';
  return '#38bdf8';
}

/** Corner neon strips + base trim — no transparent shells */
export function BuildingFacadeTrim({
  width,
  height,
  depth,
  accent,
  isNight,
  complexity,
}: {
  width: number;
  height: number;
  depth: number;
  accent: string;
  isNight: boolean;
  complexity: number;
}) {
  const night = isNight ? 0.55 + Math.min(0.4, complexity / 80) : 0.12;
  const h = height;
  const corners: [number, number, number][] = [
    [width * 0.48, h * 0.5, depth * 0.48],
    [-width * 0.48, h * 0.5, depth * 0.48],
    [width * 0.48, h * 0.5, -depth * 0.48],
    [-width * 0.48, h * 0.5, -depth * 0.48],
  ];

  return (
    <group>
      {corners.map((p, i) => (
        <mesh key={i} position={p}>
          <boxGeometry args={[0.06, h * 0.92, 0.06]} />
          <EmissiveScreenMaterial color={accent} intensity={night} />
        </mesh>
      ))}
      {[0.25, 0.55, 0.82].map((t) => (
        <mesh key={t} position={[0, h * t, depth * 0.49]}>
          <boxGeometry args={[width * 0.96, 0.04, 0.04]} />
          <EmissiveScreenMaterial color={accent} intensity={night * 0.7} />
        </mesh>
      ))}
    </group>
  );
}
