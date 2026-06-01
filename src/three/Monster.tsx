import { memo, useEffect, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { BugMonster, DragonRole } from '../types';
import { getDragonDisplay, hashString } from '../utils/constants';
import { pickVisibleDragons } from '../utils/cityPerformance';
import { DragonParticlePool } from './DragonParticlePool';

interface MonsterMeshProps {
  monster: BugMonster;
  selected: boolean;
  onClick: () => void;
}

const ROLE_PALETTES: Record<
  DragonRole,
  { body: string; belly: string; scale: string; horn: string; wing: string; membrane: string; eye: string; particle: string }
> = {
  swarm: {
    body: '#7c2d12',
    belly: '#ea580c',
    scale: '#9a3412',
    horn: '#431407',
    wing: '#c2410c',
    membrane: '#fb923c',
    eye: '#fef08a',
    particle: '#f97316',
  },
  district: {
    body: '#450a0a',
    belly: '#991b1b',
    scale: '#3f0a0a',
    horn: '#1c0505',
    wing: '#7f1d1d',
    membrane: '#dc2626',
    eye: '#fca5a5',
    particle: '#ef4444',
  },
  rooftop: {
    body: '#334155',
    belly: '#64748b',
    scale: '#1e293b',
    horn: '#0f172a',
    wing: '#475569',
    membrane: '#94a3b8',
    eye: '#cbd5e1',
    particle: '#94a3b8',
  },
  roadblock: {
    body: '#4c0519',
    belly: '#9f1239',
    scale: '#3b0514',
    horn: '#1a0309',
    wing: '#be123c',
    membrane: '#f43f5e',
    eye: '#fda4af',
    particle: '#f43f5e',
  },
};

const DRAGON_SIZE_MULT = 2.25;

function DragonShadow({ scale }: { scale: number }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
      <circleGeometry args={[1.6 * scale, 16]} />
      <meshBasicMaterial color="#000000" transparent opacity={0.5} depthWrite={false} />
    </mesh>
  );
}

function DragonGlowAura({ scale, color, active }: { scale: number; color: string; active: boolean }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!ref.current || !active) return;
    const t = clock.getElapsedTime();
    ref.current.scale.setScalar(scale * (1 + Math.sin(t * 2.5) * 0.1));
    (ref.current.material as THREE.MeshBasicMaterial).opacity = 0.12 + Math.sin(t * 3) * 0.06;
  });
  if (!active) return null;
  return (
    <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
      <ringGeometry args={[1.2 * scale, 2 * scale, 24]} />
      <meshBasicMaterial color={color} transparent opacity={0.18} depthWrite={false} />
    </mesh>
  );
}

function DragonHealthBar({ scale, severity }: { scale: number; severity: string }) {
  const pct =
    severity === 'critical' ? 0.25 : severity === 'high' ? 0.45 : severity === 'medium' ? 0.65 : 0.85;
  const color = severity === 'critical' ? '#ef4444' : severity === 'high' ? '#f97316' : '#eab308';
  return (
    <Html position={[0, 2.2 * scale, 0]} center distanceFactor={14} style={{ pointerEvents: 'none' }}>
      <div style={{ width: 56 * scale, marginBottom: 2 }}>
        <div style={{ height: 4, background: '#1e293b', borderRadius: 2, overflow: 'hidden' }}>
          <div style={{ width: `${pct * 100}%`, height: '100%', background: color }} />
        </div>
      </div>
    </Html>
  );
}

function DragonIssueLabel({ name, color, scale }: { name: string; color: string; scale: number }) {
  return (
    <Html position={[0, 2.8 * scale, 0]} center distanceFactor={12} style={{ pointerEvents: 'none' }}>
      <div
        style={{
          fontSize: 10,
          fontWeight: 700,
          color: '#fff',
          background: 'rgba(20, 8, 8, 0.88)',
          padding: '3px 8px',
          borderRadius: 3,
          borderLeft: `3px solid ${color}`,
          whiteSpace: 'nowrap',
          maxWidth: 140,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {name}
      </div>
    </Html>
  );
}

function DragonHead({
  sleeping,
  palette,
  large,
  boss,
}: {
  sleeping?: boolean;
  palette: (typeof ROLE_PALETTES)['swarm'];
  large?: boolean;
  boss?: boolean;
}) {
  const hs = boss ? 1.65 : large ? 1.35 : 1;
  return (
    <group position={[0, 0, 0.55]} rotation={sleeping ? [0.5, 0, 0] : [-0.15, 0, 0]} scale={hs}>
      <mesh position={[0, 0.12, 0.18]}>
        <boxGeometry args={[0.24, 0.2, 0.28]} />
        <meshStandardMaterial color={palette.body} roughness={0.45} metalness={0.1} emissive={palette.particle} emissiveIntensity={boss ? 0.35 : 0.1} />
      </mesh>
      <mesh position={[0, 0.05, 0.38]} rotation={[0.35, 0, 0]}>
        <boxGeometry args={[0.14, 0.1, 0.28]} />
        <meshStandardMaterial color={palette.horn} roughness={0.5} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.1, 0.28, 0.05]} rotation={[0.2, 0, s * 0.4]}>
          <boxGeometry args={[0.05, 0.22, 0.05]} />
          <meshStandardMaterial color={palette.horn} roughness={0.4} />
        </mesh>
      ))}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.14, 0.14, 0.22]}>
          <boxGeometry args={[0.05, 0.05, 0.05]} />
          <meshStandardMaterial color={palette.eye} emissive={palette.eye} emissiveIntensity={boss ? 2 : 1} />
        </mesh>
      ))}
    </group>
  );
}

function DragonWing({
  side,
  sleeping,
  wingRef,
  palette,
  boss,
}: {
  side: number;
  sleeping?: boolean;
  wingRef: React.RefObject<THREE.Group>;
  palette: (typeof ROLE_PALETTES)['swarm'];
  boss?: boolean;
}) {
  const span = boss ? 1.35 : 1;
  return (
    <group ref={wingRef} position={[side * 0.42, 0.55, -0.08]} rotation={[0.1, side * 0.35, side * 0.55]}>
      <mesh>
        <boxGeometry args={[0.55 * span, 0.04, 0.85 * span]} />
        <meshStandardMaterial color={palette.wing} roughness={0.5} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0, 0.15]}>
        <boxGeometry args={[0.45 * span, 0.03, 0.7 * span]} />
        <meshStandardMaterial color={palette.membrane} transparent opacity={0.85} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function DragonLeg({
  side,
  front,
  sleeping,
  palette,
}: {
  side: number;
  front: boolean;
  sleeping?: boolean;
  palette: (typeof ROLE_PALETTES)['swarm'];
}) {
  const x = side * 0.22;
  const z = front ? 0.28 : -0.32;
  return (
    <mesh position={[x, sleeping ? 0.12 : 0.22, z]} rotation={sleeping ? [0.7, 0, side * 0.25] : [0, 0, 0]}>
      <boxGeometry args={[0.1, 0.35, 0.1]} />
      <meshStandardMaterial color={palette.scale} />
    </mesh>
  );
}

function DragonTail({
  sleeping,
  palette,
  tailRef,
  boss,
}: {
  sleeping?: boolean;
  palette: (typeof ROLE_PALETTES)['swarm'];
  tailRef: React.RefObject<THREE.Group>;
  boss?: boolean;
}) {
  const len = boss ? 1.1 : 0.85;
  return (
    <group ref={tailRef} position={[0, 0.35, -0.45]} rotation={sleeping ? [0.4, 0, 0] : [0.25, 0, 0]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[0, 0, -i * 0.22]}>
          <boxGeometry args={[0.14 - i * 0.02, 0.12, 0.2]} />
          <meshStandardMaterial color={palette.body} />
        </mesh>
      ))}
      <mesh position={[0, 0.05, -len]}>
        <boxGeometry args={[0.08, 0.08, 0.2]} />
        <meshStandardMaterial color={palette.horn} />
      </mesh>
    </group>
  );
}

function FantasyDragonBody({
  scale,
  sleeping,
  guarding,
  role,
  isBoss,
}: {
  scale: number;
  sleeping?: boolean;
  guarding?: boolean;
  role: DragonRole;
  isBoss?: boolean;
}) {
  const palette = ROLE_PALETTES[role];
  const wingL = useRef<THREE.Group>(null);
  const wingR = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const tailRef = useRef<THREE.Group>(null);
  const s = scale;

  useFrame(({ clock }) => {
    if (sleeping) return;
    const t = clock.getElapsedTime();
    const flap = Math.sin(t * (guarding ? 1.2 : isBoss ? 1.5 : 2.4)) * (guarding ? 0.12 : isBoss ? 0.25 : 0.4);
    if (wingL.current) wingL.current.rotation.z = 0.35 + flap;
    if (wingR.current) wingR.current.rotation.z = -0.35 - flap;
    if (bodyRef.current && !guarding) {
      bodyRef.current.position.y = Math.sin(t * 1.8) * 0.04;
    }
  });

  const bodyRot: [number, number, number] = sleeping
    ? [0.55, 0.25, 0.08]
    : guarding
      ? [0.15, 0, 0]
      : [0, 0, 0];

  return (
    <group scale={s} rotation={bodyRot}>
      <group ref={bodyRef}>
        <mesh position={[0, 0.55, 0]}>
          <boxGeometry args={[0.38, 1.15, 0.42]} />
          <meshStandardMaterial
            color={palette.body}
            roughness={0.48}
            metalness={0.08}
            emissive={palette.particle}
            emissiveIntensity={isBoss ? 0.4 : role === 'swarm' ? 0.2 : 0.08}
          />
        </mesh>
        <mesh position={[0, 0.42, 0.08]}>
          <boxGeometry args={[0.28, 0.95, 0.32]} />
          <meshStandardMaterial color={palette.belly} roughness={0.55} />
        </mesh>
        {[0.25, 0.5, 0.75].map((y, i) => (
          <mesh key={i} position={[0, y, 0.18]} rotation={[0.1, 0, 0]}>
            <boxGeometry args={[0.42, 0.06, 0.1]} />
            <meshStandardMaterial color={palette.scale} roughness={0.6} />
          </mesh>
        ))}
        <group position={[0, 0.95, 0.25]}>
          <DragonHead sleeping={sleeping} palette={palette} large={role === 'district'} boss={isBoss} />
        </group>
      </group>

      {!sleeping && (
        <>
          <DragonWing side={-1} sleeping={false} wingRef={wingL} palette={palette} boss={isBoss} />
          <DragonWing side={1} sleeping={false} wingRef={wingR} palette={palette} boss={isBoss} />
        </>
      )}
      {sleeping && (
        <mesh position={[0.5, 0.5, -0.1]} rotation={[0.2, 0, -0.6]}>
          <boxGeometry args={[0.9, 0.04, 0.5]} />
          <meshStandardMaterial color={palette.membrane} side={THREE.DoubleSide} />
        </mesh>
      )}

      {(sleeping || guarding) && (
        <>
          <DragonLeg side={-1} front sleeping={sleeping} palette={palette} />
          <DragonLeg side={1} front sleeping={sleeping} palette={palette} />
          <DragonLeg side={-1} front={false} sleeping={sleeping} palette={palette} />
          <DragonLeg side={1} front={false} sleeping={sleeping} palette={palette} />
        </>
      )}

      <DragonTail sleeping={sleeping} palette={palette} tailRef={tailRef} boss={isBoss} />
    </group>
  );
}

function DragonGlowLight({ role, scale, isBoss, palette }: { role: DragonRole; scale: number; isBoss: boolean; palette: (typeof ROLE_PALETTES)['swarm'] }) {
  if (role === 'rooftop') return null;
  const intensity = isBoss ? 2.2 : role === 'swarm' ? 1.4 : 1;
  return (
    <pointLight
      color={palette.particle}
      intensity={intensity}
      distance={isBoss ? 12 : 8}
      position={[0, 1.5 * scale, 0]}
    />
  );
}

function DragonByRole({
  role,
  selected,
  basePos,
  seed,
  severity,
}: {
  role: DragonRole;
  selected: boolean;
  basePos: [number, number, number];
  seed: number;
  severity: string;
}) {
  const orbit = useRef<THREE.Group>(null);
  const isBoss = role === 'district' || severity === 'critical';
  const isBugDragon = role === 'swarm';

  useFrame(({ clock }) => {
    if (!orbit.current) return;
    const t = clock.getElapsedTime();

    if (role === 'swarm') {
      const r = 1.4 + (seed % 3) * 0.2;
      orbit.current.position.set(
        basePos[0] + Math.cos(t * 0.9 + seed) * r,
        basePos[1] + Math.sin(t * 1.2) * 0.25,
        basePos[2] + Math.sin(t * 0.9 + seed) * r
      );
      orbit.current.rotation.y = t * 0.4 + seed;
    } else if (role === 'district' || isBoss) {
      const r = 2.2;
      orbit.current.position.set(
        basePos[0] + Math.cos(t * 0.35 + seed) * r,
        basePos[1] + Math.sin(t * 0.8) * 0.2,
        basePos[2] + Math.sin(t * 0.35 + seed) * r
      );
      orbit.current.rotation.y = t * 0.25 + seed;
    } else if (role === 'roadblock') {
      const r = 1.8;
      orbit.current.position.set(
        basePos[0] + Math.cos(t * 0.5 + seed) * r,
        basePos[1] + Math.sin(t * 1.5) * 0.35,
        basePos[2] + Math.sin(t * 0.5 + seed) * r
      );
      orbit.current.rotation.y = Math.sin(t * 0.15) * 0.15 + seed;
    } else if (role === 'rooftop') {
      orbit.current.position.set(basePos[0], basePos[1], basePos[2]);
      orbit.current.rotation.y = seed * 0.5;
    }
  });

  let scale =
    (isBoss ? 2.2 : role === 'roadblock' ? 1.15 : role === 'rooftop' ? 0.75 : isBugDragon ? 1.05 : 0.65) *
    DRAGON_SIZE_MULT *
    (selected ? 1.08 : 1);

  if (severity === 'critical' && !isBoss) scale *= 1.15;

  const sleeping = role === 'rooftop';
  const guarding = role === 'roadblock';

  const palette = ROLE_PALETTES[role];

  return (
    <group ref={orbit} position={basePos} renderOrder={10}>
      <DragonShadow scale={scale} />
      <DragonGlowAura scale={scale} color={palette.particle} active={!sleeping} />
      <FantasyDragonBody scale={scale} sleeping={sleeping} guarding={guarding} role={role} isBoss={isBoss} />
      <DragonGlowLight role={role} scale={scale} isBoss={isBoss} palette={palette} />
      {role === 'roadblock' && (
        <mesh position={[0, 0.3, 1.2]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.8 * scale, 0.1]} />
          <meshBasicMaterial color="#f43f5e" transparent opacity={0.45} />
        </mesh>
      )}
    </group>
  );
}

function MonsterMeshInner({ monster, selected, onClick }: MonsterMeshProps) {
  const info = getDragonDisplay(monster);
  const seed = hashString(monster.id) / 1000;
  const role: DragonRole = monster.dragonRole ?? 'swarm';
  const isBoss = role === 'district' || monster.severity === 'critical';
  const pickRadius = isBoss ? 3.2 : role === 'swarm' ? 2 : 1.6;

  const bodyScale =
    (isBoss ? 2.2 : role === 'roadblock' ? 1.15 : role === 'rooftop' ? 0.75 : role === 'swarm' ? 1.05 : 0.65) *
    DRAGON_SIZE_MULT;

  return (
    <group position={monster.position} renderOrder={10}>
      <mesh
        position={[0, 1.2 * (isBoss ? 1.5 : 1), 0]}
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
      >
        <boxGeometry args={[pickRadius * 1.2, pickRadius * 1.2, pickRadius * 1.2]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      <DragonByRole
        role={role}
        selected={selected}
        basePos={[0, 0, 0]}
        seed={seed}
        severity={monster.severity}
      />

      <DragonHealthBar scale={bodyScale} severity={monster.severity} />
      <DragonIssueLabel name={monster.name} color={info.color} scale={bodyScale} />
    </group>
  );
}

const MonsterMesh = memo(MonsterMeshInner);

export function MonsterField({
  monsters,
  selectedId,
  onSelect,
}: {
  monsters: BugMonster[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const { camera } = useThree();
  const [visible, setVisible] = useState(monsters);
  const [swarmParticleId, setSwarmParticleId] = useState<string | null>(null);
  const [bossParticleId, setBossParticleId] = useState<string | null>(null);
  const tick = useRef(0);
  const camVec = useRef(new THREE.Vector3());
  const lastKey = useRef('');

  useEffect(() => {
    camera.getWorldPosition(camVec.current);
    const picked = pickVisibleDragons(monsters, camVec.current, selectedId);
    setVisible(picked.visible);
    setSwarmParticleId(picked.swarmParticleId);
    setBossParticleId(picked.bossParticleId);
  }, [monsters, selectedId, camera]);

  useFrame(() => {
    tick.current += 1;
    if (tick.current % 18 !== 0) return;
    camera.getWorldPosition(camVec.current);
    const picked = pickVisibleDragons(monsters, camVec.current, selectedId);
    const key = picked.visible.map((m) => m.id).join(',');
    if (key === lastKey.current) return;
    lastKey.current = key;
    setVisible(picked.visible);
    setSwarmParticleId(picked.swarmParticleId);
    setBossParticleId(picked.bossParticleId);
  });

  return (
    <>
      {visible.map((m) => (
        <MonsterMesh
          key={m.id}
          monster={m}
          selected={selectedId === m.id}
          onClick={() => onSelect(m.id)}
        />
      ))}
      <DragonParticlePool monsters={monsters} swarmId={swarmParticleId} bossId={bossParticleId} />
    </>
  );
}

export default MonsterMesh;
