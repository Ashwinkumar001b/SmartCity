import { useMemo } from 'react';
import { hashString } from '../../utils/constants';
import { WALL_WINDOW_INSET } from '../../utils/buildingGeometry';
import type { BuildingDetail } from '../../utils/cityPerformance';
import {
  ConcreteMaterial,
  SteelMaterial,
  WallMaterial,
  WindowGlassMaterial,
} from '../metropolis/materials';

export interface EnvelopeProps {
  width: number;
  height: number;
  depth: number;
  /** World Y of envelope vertical center */
  centerY: number;
  shell: string;
  glass: string;
  trim: string;
  glow: string;
  seed: number;
  isNight: boolean;
  damaged?: boolean;
  /** 0–1 emissive on shell */
  shellGlow?: number;
  foundationRatio?: number;
  windowRows?: number;
  windowCols?: number;
  detail?: BuildingDetail;
  castShadow?: boolean;
}

function shadowProps(cast: boolean) {
  return cast ? ({ castShadow: true, receiveShadow: true } as const) : ({ castShadow: false, receiveShadow: true } as const);
}

/** Low-poly facade: one inset plane per face instead of per-window meshes */
export function FacadeTextureSlabs({
  w,
  h,
  d,
  y,
  glass,
  glow,
  isNight,
}: {
  w: number;
  h: number;
  d: number;
  y: number;
  glass: string;
  glow: string;
  isNight: boolean;
}) {
  const inset = WALL_WINDOW_INSET;
  const night = isNight ? 0.35 : 0.1;
  const faces: { pos: [number, number, number]; rot: [number, number, number] }[] = [
    { pos: [0, 0, d / 2 + inset], rot: [0, 0, 0] },
    { pos: [0, 0, -(d / 2 + inset)], rot: [0, Math.PI, 0] },
    { pos: [w / 2 + inset, 0, 0], rot: [0, Math.PI / 2, 0] },
    { pos: [-(w / 2 + inset), 0, 0], rot: [0, -Math.PI / 2, 0] },
  ];
  return (
    <group position={[0, y, 0]}>
      {faces.map((f, i) => (
        <mesh key={i} position={f.pos} rotation={f.rot}>
          <planeGeometry args={[w * 0.92, h * 0.94]} />
          <WindowGlassMaterial color={glass} emissive={glow} emissiveIntensity={night} opacity={1} />
        </mesh>
      ))}
    </group>
  );
}

/** Closed mass: foundation + monolithic shell + roof — no hollow interior */
export function BuildingEnvelope({
  width: w,
  height: h,
  depth: d,
  centerY,
  shell,
  glass,
  trim,
  glow,
  seed,
  isNight,
  damaged = false,
  shellGlow = 0.08,
  foundationRatio = 0.08,
  windowRows,
  windowCols,
  detail = 'full',
  castShadow = true,
}: EnvelopeProps) {
  const foundationH = Math.max(0.12, h * foundationRatio);
  const towerH = h - foundationH;
  const baseY = centerY - h / 2;
  const night = isNight ? 0.28 : 0.06;
  const sh = shadowProps(castShadow);
  const bandY = baseY + foundationH + towerH / 2;

  const mediumRows = windowRows != null ? Math.min(windowRows, 4) : 4;
  const mediumCols = windowCols != null ? Math.min(windowCols, 3) : 3;

  return (
    <group>
      <mesh position={[0, baseY + foundationH / 2, 0]} {...sh}>
        <boxGeometry args={[w * 1.06, foundationH, d * 1.06]} />
        <ConcreteMaterial color="#9ca3af" />
      </mesh>

      <mesh position={[0, baseY + foundationH + towerH / 2, 0]} {...sh}>
        <boxGeometry args={[w, towerH, d]} />
        <WallMaterial
          color={shell}
          emissive={glow}
          emissiveIntensity={isNight ? shellGlow + night * 0.15 : shellGlow}
          damaged={damaged}
        />
      </mesh>

      <mesh position={[0, baseY + foundationH + towerH + 0.04, 0]} {...sh}>
        <boxGeometry args={[w * 0.96, 0.08, d * 0.96]} />
        <WallMaterial color={trim} emissive={glow} emissiveIntensity={night * 0.4} metalness={0.55} />
      </mesh>

      {detail === 'impostor' ? (
        <FacadeTextureSlabs w={w} h={towerH} d={d} y={bandY} glass={glass} glow={glow} isNight={isNight} />
      ) : detail === 'medium' ? (
        <FacadeTextureSlabs w={w} h={towerH} d={d} y={bandY} glass={glass} glow={glow} isNight={isNight} />
      ) : (
        <>
          <WindowBands
            w={w}
            h={towerH}
            d={d}
            y={bandY}
            glass={glass}
            trim={trim}
            glow={glow}
            seed={seed}
            isNight={isNight}
            damaged={damaged}
            rows={windowRows}
            cols={windowCols}
          />
          <MullionFrame w={w} h={towerH} d={d} y={bandY} />
        </>
      )}
    </group>
  );
}

export function MullionFrame({ w, h, d, y }: { w: number; h: number; d: number; y: number }) {
  const inset = WALL_WINDOW_INSET * 0.5;
  return (
    <group position={[0, y, 0]}>
      <mesh position={[0, 0, d / 2 + inset]}>
        <boxGeometry args={[w + 0.04, h, 0.04]} />
        <SteelMaterial />
      </mesh>
      <mesh position={[0, 0, -(d / 2 + inset)]}>
        <boxGeometry args={[w + 0.04, h, 0.04]} />
        <SteelMaterial />
      </mesh>
      <mesh position={[w / 2 + inset, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[d + 0.04, h, 0.04]} />
        <SteelMaterial />
      </mesh>
      <mesh position={[-(w / 2 + inset), 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[d + 0.04, h, 0.04]} />
        <SteelMaterial />
      </mesh>
    </group>
  );
}

/** Inset window quads only — never full-building transparent shells */
export function WindowBands({
  w,
  h,
  d,
  y,
  glass,
  trim,
  glow,
  seed,
  isNight,
  damaged,
  rows: rowsIn,
  cols: colsIn,
}: {
  w: number;
  h: number;
  d: number;
  y: number;
  glass: string;
  trim: string;
  glow: string;
  seed: number;
  isNight: boolean;
  damaged: boolean;
  rows?: number;
  cols?: number;
}) {
  const rows = rowsIn ?? Math.max(2, Math.min(8, Math.floor(h / 1.15)));
  const cols = colsIn ?? Math.max(2, Math.min(5, Math.floor(w / 0.6)));
  const night = isNight ? 0.35 : 0.08;
  const winW = (w * 0.88) / cols - 0.06;
  const winH = (h * 0.9) / rows - 0.08;
  const inset = WALL_WINDOW_INSET;

  const panes = useMemo(() => {
    const list: {
      key: string;
      pos: [number, number, number];
      rot: [number, number, number];
      lit: boolean;
    }[] = [];

    const faces: { axis: 'z' | 'x'; sign: number; rot: [number, number, number] }[] = [
      { axis: 'z', sign: 1, rot: [0, 0, 0] },
      { axis: 'z', sign: -1, rot: [0, Math.PI, 0] },
      { axis: 'x', sign: 1, rot: [0, Math.PI / 2, 0] },
      { axis: 'x', sign: -1, rot: [0, -Math.PI / 2, 0] },
    ];

    faces.forEach((face, fi) => {
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const hx = ((c - (cols - 1) / 2) / cols) * w * 0.82;
          const hy = ((r - (rows - 1) / 2) / rows) * h * 0.88;
          const lit = ((seed + r * 11 + c * 17 + fi * 31) % 100) / 100 < (isNight ? 0.62 : 0.4);
          let pos: [number, number, number];
          if (face.axis === 'z') {
            pos = [hx, hy, face.sign * (d / 2 + inset)];
          } else {
            pos = [face.sign * (w / 2 + inset), hy, hx];
          }
          list.push({ key: `${fi}-${r}-${c}`, pos, rot: face.rot, lit });
        }
      }
    });
    return list;
  }, [w, h, d, rows, cols, seed, isNight]);

  return (
    <group position={[0, y, 0]}>
      {panes.map(({ key, pos, rot, lit }) => (
        <mesh key={key} position={pos} rotation={rot}>
          <planeGeometry args={[winW, winH]} />
          <WindowGlassMaterial
            color={glass}
            emissive={lit ? glow : trim}
            emissiveIntensity={lit ? night * 1.2 : night * 0.25}
            opacity={0.9}
            damaged={damaged}
          />
        </mesh>
      ))}
    </group>
  );
}

export interface ModularTowerProps extends EnvelopeProps {
  mechanicalRatio?: number;
  activityIntensity?: number;
}

/**
 * Foundation → tower shell → window bands → mechanical floor → roof cap
 */
export function ModularSkyscraper({
  width,
  height,
  depth,
  centerY,
  shell,
  glass,
  trim,
  glow,
  seed,
  isNight,
  damaged = false,
  activityIntensity = 0,
  foundationRatio = 0.1,
  mechanicalRatio = 0.08,
  detail = 'full',
  castShadow = true,
}: ModularTowerProps) {
  const foundationH = height * foundationRatio;
  const mechanicalH = height * mechanicalRatio;
  const towerH = height - foundationH - mechanicalH;
  const baseY = centerY - height / 2;
  const night = isNight ? 0.22 + activityIntensity * 0.3 : 0.06;

  return (
    <group>
      <BuildingEnvelope
        width={width}
        height={foundationH + towerH}
        depth={depth}
        centerY={baseY + (foundationH + towerH) / 2}
        shell={shell}
        glass={glass}
        trim={trim}
        glow={glow}
        seed={seed}
        isNight={isNight}
        damaged={damaged}
        shellGlow={night * 0.2}
        foundationRatio={foundationH / (foundationH + towerH)}
        windowRows={Math.max(3, Math.floor(towerH / 1.05))}
        windowCols={Math.max(2, Math.floor(width / 0.5))}
        detail={detail}
        castShadow={castShadow}
      />

      <mesh position={[0, baseY + foundationH + towerH + mechanicalH / 2, 0]} {...shadowProps(castShadow)}>
        <boxGeometry args={[width * 0.92, mechanicalH, depth * 0.92]} />
        <WallMaterial color="#334155" emissive={glow} emissiveIntensity={night * 0.35} metalness={0.5} />
      </mesh>

      {[-1, 0, 1].map((i) => (
        <mesh
          key={i}
          position={[i * width * 0.28, baseY + foundationH + towerH + mechanicalH + 0.06, 0]}
          {...(castShadow ? { castShadow: true } : {})}
        >
          <boxGeometry args={[width * 0.2, 0.12, depth * 0.3]} />
          <SteelMaterial />
        </mesh>
      ))}

      <mesh position={[0, baseY + height + 0.02, 0]} {...shadowProps(castShadow)}>
        <boxGeometry args={[width * 0.88, 0.1, depth * 0.88]} />
        <WallMaterial color={trim} emissive={glow} emissiveIntensity={night * 0.5} />
      </mesh>
    </group>
  );
}

export function entranceCanopy(width: number, depth: number, y: number, trim: string) {
  return (
    <mesh position={[0, y, depth / 2 + 0.32]} castShadow>
      <boxGeometry args={[width * 1.1, 0.07, 0.55]} />
      <WallMaterial color={trim} metalness={0.55} roughness={0.28} />
    </mesh>
  );
}

export function hashSeed(id: string, extra = 0): number {
  return hashString(id) + extra;
}
