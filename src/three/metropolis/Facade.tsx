import { WindowBands, MullionFrame } from '../buildings/buildingEnvelope';

export interface GlassFacadeProps {
  width: number;
  height: number;
  depth?: number;
  y: number;
  glass?: string;
  trim?: string;
  glow: string;
  seed: number;
  isNight: boolean;
  litRatio?: number;
  damaged?: boolean;
  style?: 'curtain' | 'striped' | 'banded' | 'hex';
  balconiesEvery?: number;
}

/**
 * Window bands + mullions only (inset panes).
 * Does not add transparent full-building shells.
 */
export function GlassFacade({
  width,
  height,
  depth = width * 0.75,
  y,
  glow,
  seed,
  isNight,
  damaged = false,
  style = 'curtain',
  glass = '#bae6fd',
  trim = '#94a3b8',
}: GlassFacadeProps) {
  const cols = style === 'hex' ? 5 : 4 + (seed % 3);
  const rows = Math.max(3, Math.min(14, Math.floor(height / 0.95)));

  return (
    <group position={[0, y, 0]}>
      <MullionFrame w={width} h={height} d={depth} y={0} />
      <WindowBands
        w={width}
        h={height}
        d={depth}
        y={0}
        glass={glass}
        trim={trim}
        glow={glow}
        seed={seed}
        isNight={isNight}
        damaged={damaged}
        rows={rows}
        cols={cols}
      />
    </group>
  );
}
