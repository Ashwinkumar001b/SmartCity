import type { ProceduralParams, RoofStyle } from '../../utils/proceduralBuilding';
import { ShellMaterial, SteelMaterial } from '../metropolis/materials';

interface ProceduralLayerProps {
  height: number;
  width: number;
  depth: number;
  shell: string;
  glass: string;
  trim: string;
  glow: string;
  isNight: boolean;
  seed: number;
  params: ProceduralParams;
}

/** Optional roof accent only — placed above envelope to avoid z-fighting */
function ProceduralRoofAccent({
  style,
  height,
  width,
  trim,
  glow,
  isNight,
}: {
  style: RoofStyle;
  height: number;
  width: number;
  trim: string;
  glow: string;
  isNight: boolean;
}) {
  const y = height + 0.14;
  const night = isNight ? 0.35 : 0.08;

  switch (style) {
    case 'antenna':
      return (
        <group position={[0, y, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.04, 0.7, 0.04]} />
            <SteelMaterial />
          </mesh>
          <mesh position={[0, 0.72, 0]}>
            <boxGeometry args={[0.18, 0.03, 0.18]} />
            <ShellMaterial color={trim} emissive={glow} emissiveIntensity={night} />
          </mesh>
        </group>
      );
    case 'spire':
      return (
        <mesh position={[0, y + 0.35, 0]} castShadow>
          <boxGeometry args={[width * 0.08, 0.55, width * 0.08]} />
          <ShellMaterial color={trim} emissive={glow} emissiveIntensity={night} />
        </mesh>
      );
    default:
      return null;
  }
}

/**
 * Minimal add-on layer — no duplicate facades or transparent shells.
 * Archetypes already include closed envelopes and rooftops.
 */
export function ProceduralBuildingLayer(props: ProceduralLayerProps) {
  const { height, width, trim, glow, isNight, params } = props;
  if (params.facadeStyle !== 'solid' && params.roofStyle !== 'antenna' && params.roofStyle !== 'spire') {
    return null;
  }
  return (
    <ProceduralRoofAccent
      style={params.roofStyle}
      height={height}
      width={width}
      trim={trim}
      glow={glow}
      isNight={isNight}
    />
  );
}
