import type { ArchetypeProps } from '../metropolis/archetypes';
import {
  ConcreteMaterial,
  SteelMaterial,
  WallMaterial,
  WindowGlassMaterial,
  EmissiveScreenMaterial,
} from '../metropolis/materials';
import { PremiumRooftopDetails } from '../metropolis/RooftopDetail';
import { RecessedEntrance, CornerAccents } from './buildingParts';
import { BuildingEnvelope, ModularSkyscraper, entranceCanopy, WindowBands } from './buildingEnvelope';

export function nightGlow(isNight: boolean, activity: number) {
  return isNight ? 0.22 + activity * 0.35 : 0.06;
}

/** Standard modular office tower — single solid shell + inset windows */
export function RealisticOfficeTower({
  wScale = 0.82,
  dScale = 0.78,
  podiumRatio = 0.1,
  facadeStyle = 'curtain' as const,
  ...p
}: ArchetypeProps & {
  wScale?: number;
  dScale?: number;
  podiumRatio?: number;
  balconies?: number;
  facadeStyle?: 'curtain' | 'striped' | 'banded';
}) {
  const { height, width, depth, shell, glass, trim, glow, seed, isNight, damaged, activityIntensity } = p;
  const w = width * wScale;
  const d = depth * dScale;
  const centerY = height / 2;

  return (
    <group>
      <ModularSkyscraper
        width={w}
        height={height}
        depth={d}
        centerY={centerY}
        shell={shell}
        glass={glass}
        trim={trim}
        glow={glow}
        seed={seed + (facadeStyle === 'banded' ? 3 : 0)}
        isNight={isNight}
        damaged={damaged}
        activityIntensity={activityIntensity}
        foundationRatio={podiumRatio}
      />
      <CornerAccents width={w} depth={d} height={height * (1 - podiumRatio)} trim={trim} glow={glow} isNight={isNight} />
      <RecessedEntrance width={w} depth={d} glow={glow} isNight={isNight} />
      {entranceCanopy(w, d, height * podiumRatio + 0.1, trim)}
      <PremiumRooftopDetails
        width={w}
        height={height}
        y={height}
        seed={seed}
        glow={glow}
        trim={trim}
        isNight={isNight}
        landmark={p.landmark}
      />
    </group>
  );
}

/** Horizontal campus wing — closed box envelope */
export function CampusWing({
  x,
  z,
  w,
  h,
  d,
  shell,
  glass,
  glow,
  trim,
  seed,
  isNight,
  damaged,
}: {
  x: number;
  z: number;
  w: number;
  h: number;
  d: number;
  shell: string;
  glass: string;
  glow: string;
  trim: string;
  seed: number;
  isNight: boolean;
  damaged: boolean;
}) {
  return (
    <group position={[x, 0, z]}>
      <BuildingEnvelope
        width={w}
        height={h}
        depth={d}
        centerY={h / 2}
        shell={shell}
        glass={glass}
        trim={trim}
        glow={glow}
        seed={seed}
        isNight={isNight}
        damaged={damaged}
        foundationRatio={0.06}
      />
    </group>
  );
}

/** Rectangular data-center — solid volumes only */
export function DataCenterBlock(props: ArchetypeProps) {
  const { height, width, depth, shell, glass, glow, trim, seed, isNight, damaged, activityIntensity } = props;
  const night = nightGlow(isNight, activityIntensity);
  const w = width * 1.05;
  const d = depth * 0.9;
  const mainH = height * 0.72;

  return (
    <group>
      <BuildingEnvelope
        width={w}
        height={mainH}
        depth={d}
        centerY={mainH / 2}
        shell={shell}
        glass={glass}
        trim={trim}
        glow={glow}
        seed={seed}
        isNight={isNight}
        damaged={damaged}
        shellGlow={night * 0.25}
        windowRows={Math.floor(mainH / 1.2)}
        windowCols={4}
      />
      {[-1, 0, 1].map((i) => (
        <mesh key={i} position={[i * w * 0.32, mainH + 0.1, 0]} castShadow receiveShadow>
          <boxGeometry args={[w * 0.22, 0.14, d * 0.35]} />
          <SteelMaterial />
        </mesh>
      ))}
      <mesh position={[0, mainH + (height - mainH) / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w * 0.55, height - mainH, d * 0.65]} />
        <WallMaterial color="#1e293b" emissive={glow} emissiveIntensity={night * 0.45} />
      </mesh>
      <mesh position={[0, height * 0.15, d / 2 + 0.06]} castShadow>
        <boxGeometry args={[w * 0.48, 0.75, 0.04]} />
        <EmissiveScreenMaterial color={glass} intensity={night * 1.2} />
      </mesh>
      <PremiumRooftopDetails
        width={w}
        height={height}
        y={height}
        seed={seed}
        glow={glow}
        trim={trim}
        isNight={isNight}
        landmark={props.landmark}
      />
    </group>
  );
}

/** Twin pillars + skybridge */
export function GatewayTwinTowers(props: ArchetypeProps) {
  const { height, width, shell, glass, trim, glow, seed, isNight, damaged, activityIntensity } = props;
  const night = nightGlow(isNight, activityIntensity);
  const gap = width * 0.3;
  const tw = width * 0.34;
  const td = tw * 0.78;
  const th = height * 0.9;
  const bridgeY = height * 0.6;

  return (
    <group>
      <mesh position={[0, height * 0.05, 0]} receiveShadow castShadow>
        <boxGeometry args={[width * 1.45, height * 0.1, width]} />
        <ConcreteMaterial />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * gap, 0, 0]}>
          <BuildingEnvelope
            width={tw}
            height={th}
            depth={td}
            centerY={th / 2 + height * 0.05}
            shell={shell}
            glass={glass}
            trim={trim}
            glow={glow}
            seed={seed + side * 13}
            isNight={isNight}
            damaged={damaged}
            foundationRatio={0.07}
          />
          <mesh position={[0, th + height * 0.05 + 0.3, 0]} castShadow>
            <boxGeometry args={[tw * 0.12, 0.5, tw * 0.12]} />
            <SteelMaterial color={trim} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, bridgeY, 0]} castShadow receiveShadow>
        <boxGeometry args={[gap * 2 + tw * 0.15, 0.14, td * 0.55]} />
        <SteelMaterial />
      </mesh>
      <mesh position={[0, bridgeY + 0.16, 0]}>
        <boxGeometry args={[gap * 1.8, 0.28, td * 0.42]} />
        <WindowGlassMaterial color={glass} emissive={trim} emissiveIntensity={night} opacity={0.88} />
      </mesh>
      <PremiumRooftopDetails width={width} height={height} y={height} seed={seed} glow={glow} trim={trim} isNight={isNight} />
    </group>
  );
}

export function LandmarkBeacon(props: ArchetypeProps) {
  const night = props.isNight ? 1.2 : 0.4;
  return (
    <group position={[0, props.height + 0.2, 0]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[props.width * 0.12, 0.55, props.width * 0.12]} />
        <WallMaterial color={props.trim} emissive={props.glow} emissiveIntensity={night} metalness={0.85} />
      </mesh>
      <mesh position={[0, 0.45, 0]} castShadow>
        <boxGeometry args={[props.width * 0.22, 0.06, props.width * 0.22]} />
        <EmissiveScreenMaterial color={props.glow} intensity={night * 1.5} />
      </mesh>
    </group>
  );
}
