import { useMemo } from 'react';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { District } from '../types';
import { COLORS } from '../utils/constants';
import type { WorldLayout } from '../utils/worldGeneration';
import { SIDEWALK_WIDTH } from '../utils/worldGeneration';
import {
  BOULEVARD_LANE_WIDTH,
  BOULEVARD_MEDIAN_WIDTH,
  BOULEVARD_WIDTH,
  SIDEWALK_WIDTH as GRID_SIDEWALK,
} from '../utils/manhattanGrid';
import { getDistrictTheme, getDistrictDisplayName } from '../utils/districtThemes';
import { CityGreenery, CityTree } from './CityGreenery';
import { CROSSWALK_WIDTH } from '../utils/worldGeneration';

function StreetLamp({ position, isNight }: { position: [number, number, number]; isNight: boolean }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.2, 0]}>
        <cylinderGeometry args={[0.04, 0.05, 2.4, 6]} />
        <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[0, 2.5, 0]}>
        <sphereGeometry args={[0.12, 8, 8]} />
        <meshStandardMaterial
          color="#fef9c3"
          emissive="#fef08a"
          emissiveIntensity={isNight ? 0.35 : 0.05}
        />
      </mesh>
    </group>
  );
}

function TrafficLight({ position, isNight }: { position: [number, number, number]; isNight: boolean }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.1, 0]}>
        <cylinderGeometry args={[0.05, 0.06, 2.2, 6]} />
        <meshStandardMaterial color="#374151" metalness={0.5} />
      </mesh>
      <mesh position={[0.18, 1.8, 0]}>
        <boxGeometry args={[0.14, 0.42, 0.1]} />
        <meshStandardMaterial color="#1f2937" />
      </mesh>
      {(['#ef4444', '#fbbf24', '#22c55e'] as const).map((c, i) => (
        <mesh key={c} position={[0.18, 1.95 - i * 0.14, 0.06]}>
          <sphereGeometry args={[0.04, 8, 8]} />
          <meshStandardMaterial color={c} emissive={c} emissiveIntensity={isNight ? 0.5 : 0.08} />
        </mesh>
      ))}
    </group>
  );
}

function ParkGrove({
  center,
  radius,
  isNight,
  treeSlots,
}: {
  center: [number, number, number];
  radius: number;
  isNight: boolean;
  treeSlots?: [number, number, number][];
}) {
  const trees = treeSlots ?? [];

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[center[0], 0.01, center[2]]}>
        <planeGeometry args={[radius * 2, radius * 2]} />
        <meshStandardMaterial color={isNight ? '#14532d' : COLORS.park} roughness={0.9} />
      </mesh>
      {trees.map((pos, i) => (
        <CityTree key={i} position={pos} isNight={isNight} />
      ))}
    </group>
  );
}

export function SkyBackground() {
  return null;
}

export function UrbanGround({ isNight: _isNight, bounds: _bounds }: { isNight: boolean; bounds: WorldLayout['bounds'] }) {
  return null;
}

export function RiverAndBridges({ isNight, bounds }: { isNight: boolean; bounds: WorldLayout['bounds'] }) {
  const midX = (bounds.minX + bounds.maxX) / 2;
  const riverZ = bounds.maxZ + 1.1;
  const riverX = bounds.minX - 1.1;
  const span = bounds.maxX - bounds.minX + 3;

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[midX, -0.008, riverZ]} receiveShadow>
        <planeGeometry args={[span, 2.8]} />
        <meshStandardMaterial
          color={isNight ? '#0c4a6e' : COLORS.water}
          roughness={0.12}
          metalness={0.4}
          emissive={isNight ? '#0ea5e9' : '#000000'}
          emissiveIntensity={isNight ? 0.18 : 0}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[riverX, -0.008, (bounds.minZ + bounds.maxZ) / 2]} receiveShadow>
        <planeGeometry args={[2.4, span * 0.85]} />
        <meshStandardMaterial
          color={isNight ? '#0c4a6e' : '#0ea5e9'}
          roughness={0.14}
          metalness={0.35}
          emissive={isNight ? '#0369a1' : '#000000'}
          emissiveIntensity={isNight ? 0.12 : 0}
        />
      </mesh>
      {[
        { pos: [midX, 0.14, riverZ] as [number, number, number], len: span * 0.7 },
        { pos: [riverX, 0.14, (bounds.minZ + bounds.maxZ) / 2] as [number, number, number], len: span * 0.5, rot: Math.PI / 2 },
      ].map((b, i) => (
        <group key={i} position={b.pos} rotation={[0, b.rot ?? 0, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[b.len, 0.16, 1.8]} />
            <meshStandardMaterial color={isNight ? '#475569' : '#94a3b8'} roughness={0.4} metalness={0.55} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function BoulevardStreet({
  segment,
  isNight,
}: {
  segment: import('../utils/worldGeneration').StreetSegment;
  isNight: boolean;
}) {
  const s = segment;
  const lane = BOULEVARD_LANE_WIDTH;
  const halfRoad = BOULEVARD_WIDTH / 2;
  const laneOffset = BOULEVARD_MEDIAN_WIDTH / 2 + lane * 0.5;

  return (
    <group position={s.pos} rotation={[0, s.rot, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]} receiveShadow>
        <planeGeometry args={[BOULEVARD_WIDTH + GRID_SIDEWALK * 2 + 0.5, s.len]} />
        <meshStandardMaterial color={isNight ? '#3f3f46' : '#9ca3af'} roughness={0.9} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh
          key={`sw${side}`}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[side * (halfRoad + GRID_SIDEWALK / 2 + 0.05), 0.014, 0]}
        >
          <planeGeometry args={[GRID_SIDEWALK, s.len * 0.98]} />
          <meshStandardMaterial color={isNight ? '#52525b' : COLORS.sidewalk} roughness={0.85} />
        </mesh>
      ))}
      {[-1, 1].map((dir) =>
        [0, 1].map((laneIdx) => {
          const laneSide = dir * (laneOffset + laneIdx * lane);
          return (
            <mesh
              key={`${dir}${laneIdx}`}
              rotation={[-Math.PI / 2, 0, 0]}
              position={[laneSide, 0.012, 0]}
            >
              <planeGeometry args={[lane * 0.92, s.len * 0.96]} />
              <meshStandardMaterial color={isNight ? '#27272a' : COLORS.road} roughness={0.88} />
            </mesh>
          );
        })
      )}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.016, 0]}>
        <planeGeometry args={[BOULEVARD_MEDIAN_WIDTH, s.len * 0.94]} />
        <meshStandardMaterial color={isNight ? '#14532d' : '#86efac'} roughness={0.85} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh
          key={`mark${side}`}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[side * laneOffset, 0.017, 0]}
        >
          <planeGeometry args={[0.05, s.len * 0.9]} />
          <meshStandardMaterial
            color={COLORS.roadMarking}
            emissive={isNight ? COLORS.roadMarking : '#000000'}
            emissiveIntensity={isNight ? 0.08 : 0}
          />
        </mesh>
      ))}
      {s.hasCrosswalk && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.018, 0]}>
          <planeGeometry args={[BOULEVARD_WIDTH * 0.55, 1.1]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.7} />
        </mesh>
      )}
    </group>
  );
}

function IntersectionMarking({ pos, isNight }: { pos: [number, number, number]; isNight: boolean }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[pos[0], 0.018, pos[2]]}>
      <planeGeometry args={[0.35, 0.35]} />
      <meshStandardMaterial
        color={COLORS.roadMarking}
        emissive={isNight ? COLORS.roadMarking : '#000000'}
        emissiveIntensity={isNight ? 0.35 : 0}
      />
    </mesh>
  );
}

export function BlockStreetNetwork({
  isNight,
  worldLayout,
}: {
  isNight: boolean;
  worldLayout: WorldLayout | null;
}) {
  const streets = worldLayout?.streets ?? [];

  const intersections = useMemo(() => {
    if (!worldLayout) return [];
    const pts: [number, number, number][] = [];
    worldLayout.blocks.forEach((b) => {
      pts.push([b.center[0], 0, b.center[1]]);
    });
    return pts;
  }, [worldLayout]);

  return (
    <>
      {streets.map((s: import('../utils/worldGeneration').StreetSegment, i: number) =>
        s.kind === 'boulevard' ? (
          <BoulevardStreet key={i} segment={s} isNight={isNight} />
        ) : (
        <group key={i} position={s.pos} rotation={[0, s.rot, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]} receiveShadow>
            <planeGeometry args={[s.width + SIDEWALK_WIDTH * 2 + 0.2, s.len]} />
            <meshStandardMaterial color={isNight ? '#3f3f46' : '#9ca3af'} roughness={0.9} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} receiveShadow>
            <planeGeometry args={[s.width, s.len]} />
            <meshStandardMaterial
              color={isNight ? '#27272a' : COLORS.road}
              roughness={0.88}
              metalness={0.05}
            />
          </mesh>
          {[-1, 1].map((side) => (
            <mesh
              key={side}
              rotation={[-Math.PI / 2, 0, 0]}
              position={[side * (s.width / 2 + SIDEWALK_WIDTH / 2 + 0.02), 0.014, 0]}
            >
              <planeGeometry args={[SIDEWALK_WIDTH, s.len * 0.98]} />
              <meshStandardMaterial color={isNight ? '#52525b' : COLORS.sidewalk} roughness={0.85} />
            </mesh>
          ))}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.016, 0]}>
            <planeGeometry args={[0.06, s.len * 0.9]} />
            <meshStandardMaterial
              color={isNight ? '#fde047' : COLORS.roadMarking}
              emissive={isNight ? '#ca8a04' : '#000000'}
              emissiveIntensity={isNight ? 0.06 : 0}
            />
          </mesh>
          {s.hasCrosswalk && (
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.017, 0]}>
              <planeGeometry args={[s.width * 0.7, 1.2]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.7} />
            </mesh>
          )}
        </group>
        )
      )}
      {intersections.map((pos: [number, number, number], i: number) => (
        <group key={i}>
          <IntersectionMarking pos={pos} isNight={isNight} />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[pos[0], 0.019, pos[2]]}>
            <planeGeometry args={[1.4, 0.12]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.7} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[pos[0], 0.019, pos[2]]}>
            <planeGeometry args={[1.4, 0.12]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.7} />
          </mesh>
        </group>
      ))}
    </>
  );
}

export function DistrictBlocks() {
  return null;
}

export function DistrictLabels3D({
  districts,
  isNight,
  worldLayout,
}: {
  districts: District[];
  isNight?: boolean;
  worldLayout?: import('../utils/worldGeneration').WorldLayout | null;
}) {
  return (
    <>
      {districts.map((d) => {
        const themeKey = getDistrictTheme(d.path, d.name);
        const block = worldLayout?.blocks.find(
          (b) => b.districtId === d.id || b.theme === themeKey
        );
        const theme = getDistrictTheme(d.path, d.name);
        const label = getDistrictDisplayName(theme, d.name, d.path);
        const cx = block?.center[0] ?? d.position[0];
        const cz = block?.center[1] ?? d.position[1];
        const labelY = block?.labelHeight ?? 7;
        return (
          <Html
            key={d.id}
            position={[cx, labelY, cz]}
            center
            distanceFactor={10}
            style={{ pointerEvents: 'none' }}
          >
            <div
              style={{
                fontSize: '12px',
                fontWeight: 700,
                fontFamily: 'Orbitron, Rajdhani, sans-serif',
                color: '#fff',
                background: 'rgba(8, 12, 24, 0.88)',
                backdropFilter: 'blur(12px)',
                padding: '5px 12px',
                borderRadius: '8px',
                border: `1px solid ${isNight ? 'rgba(56, 189, 248, 0.55)' : 'rgba(255,255,255,0.25)'}`,
                whiteSpace: 'nowrap',
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
              }}
            >
              {label} · {d.files.length}
            </div>
          </Html>
        );
      })}
    </>
  );
}

const DEFAULT_BOUNDS = { minX: -6, maxX: 6, minZ: -6, maxZ: 6 };

export function UrbanEnvironment({
  isNight,
  districts,
  worldLayout,
}: {
  isNight: boolean;
  districts: District[];
  worldLayout: WorldLayout | null;
}) {
  const bounds = worldLayout?.bounds ?? DEFAULT_BOUNDS;
  const propSites = worldLayout?.propSites ?? [];
  const parks = worldLayout?.parks ?? [];

  return (
    <>
      <BlockStreetNetwork isNight={isNight} worldLayout={worldLayout} />
      {(worldLayout?.plazas ?? []).map((plaza, i) => {
        const kind = plaza.kind ?? 'plaza';
        const color =
          kind === 'parking'
            ? isNight ? '#3f3f46' : '#6b7280'
            : kind === 'courtyard'
              ? isNight ? '#14532d' : COLORS.grass
              : isNight ? '#334155' : '#cbd5e1';
        return (
          <group key={`plaza${i}`}>
            <mesh
              rotation={[-Math.PI / 2, 0, 0]}
              position={[plaza.position[0], 0.015, plaza.position[2]]}
            >
              <planeGeometry args={[plaza.size, plaza.size]} />
              <meshStandardMaterial color={color} roughness={kind === 'parking' ? 0.95 : 0.8} />
            </mesh>
            {kind === 'parking' &&
              [-1, 1].map((s) => (
                <mesh
                  key={s}
                  rotation={[-Math.PI / 2, 0, 0]}
                  position={[plaza.position[0] + s * plaza.size * 0.25, 0.018, plaza.position[2]]}
                >
                  <planeGeometry args={[0.08, plaza.size * 0.7]} />
                  <meshStandardMaterial color={isNight ? '#fbbf24' : '#fef08a'} emissive="#fbbf24" emissiveIntensity={0.15} />
                </mesh>
              ))}
          </group>
        );
      })}
      {propSites
        .filter((p) => p.type === 'lamp')
        .slice(0, 48)
        .map((p, i) => (
          <StreetLamp key={`lamp${i}`} position={p.position} isNight={isNight} />
        ))}
      {propSites
        .filter((p) => p.type === 'traffic')
        .map((p, i) => (
          <TrafficLight key={`tl${i}`} position={p.position} isNight={isNight} />
        ))}
      {(worldLayout?.blocks ?? []).slice(0, 4).map((b, i) => (
        <TrafficLight
          key={`blocktl${i}`}
          position={[b.center[0] + 3.5, 0, b.center[1]]}
          isNight={isNight}
        />
      ))}
      {propSites
        .filter((p) => p.type === 'tree')
        .map((p, i) => (
          <CityTree key={`stree${i}`} position={p.position} isNight={isNight} />
        ))}
      <CityGreenery grassPatches={worldLayout?.grassPatches ?? []} isNight={isNight} />
      {parks.map((park, i) => (
        <ParkGrove
          key={i}
          center={park.position}
          radius={park.radius}
          isNight={isNight}
          treeSlots={park.treeSlots}
        />
      ))}
    </>
  );
}

export function ParticleField({ count = 40 }: { count?: number }) {
  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 18;
      pos[i * 3 + 1] = Math.random() * 20 + 6;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 18;
    }
    return pos;
  }, [count]);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.04} color="#38bdf8" transparent opacity={0.35} sizeAttenuation depthWrite={false} />
    </points>
  );
}

export function NeonGrid() {
  return null;
}

export function GrassTerrain() {
  return <UrbanGround isNight={false} bounds={DEFAULT_BOUNDS} />;
}

export function NaturalTrees({ count }: { count?: number }) {
  return null;
}

export function PavedRoads() {
  return null;
}

export function DistantMountains() {
  return null;
}

export function DistrictPlatforms() {
  return null;
}

export function Trees() {
  return null;
}

export function WaterPlane() {
  return null;
}

export function UrbanStreetGrid() {
  return null;
}

export function RiverAndBridgesLegacy() {
  return null;
}
