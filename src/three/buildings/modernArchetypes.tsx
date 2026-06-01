import type { ArchetypeProps } from '../metropolis/archetypes';
import { ConcreteMaterial, GlassMaterial, ShellMaterial, EmissiveScreenMaterial, WindowGlassMaterial } from '../metropolis/materials';
import { BuildingEnvelope, ModularSkyscraper } from './buildingEnvelope';
import { PremiumRooftopDetails } from '../metropolis/RooftopDetail';
import { RecessedEntrance, RooftopTerrace } from './buildingParts';
import {
  RealisticOfficeTower,
  CampusWing,
  DataCenterBlock,
  GatewayTwinTowers,
  LandmarkBeacon,
  nightGlow,
} from './realisticTower';

function Rooftop(p: ArchetypeProps) {
  return (
    <PremiumRooftopDetails
      width={p.width}
      height={p.height}
      y={p.height}
      seed={p.seed}
      glow={p.glow}
      trim={p.trim}
      isNight={p.isNight}
      landmark={p.landmark}
    />
  );
}

/** Components / TSX — modern glass office */
export function GlassOfficeTowerMesh(p: ArchetypeProps) {
  return <RealisticOfficeTower {...p} balconies={3} facadeStyle="curtain" />;
}

/** Services — gold corporate twin towers */
export function CorporateHeadquartersMesh(p: ArchetypeProps) {
  const wing: ArchetypeProps = {
    ...p,
    width: p.width * 0.4,
    depth: p.depth * 0.76,
    height: p.height * 0.94,
  };
  const night = nightGlow(p.isNight, p.activityIntensity);
  const gap = p.width * 0.34;
  const bridgeY = p.height * 0.58;
  return (
    <group>
      <mesh position={[0, p.height * 0.05, 0]} receiveShadow>
        <boxGeometry args={[p.width * 1.55, p.height * 0.1, p.width * 1.05]} />
        <ConcreteMaterial color="#a8a29e" />
      </mesh>
      <group position={[-gap, 0, 0]}>
        <RealisticOfficeTower {...wing} balconies={2} facadeStyle="banded" />
      </group>
      <group position={[gap, 0, 0]}>
        <RealisticOfficeTower {...wing} balconies={2} facadeStyle="banded" />
      </group>
      <mesh position={[0, bridgeY, 0]} castShadow>
        <boxGeometry args={[gap * 2, 0.12, p.width * 0.42]} />
        <meshStandardMaterial color={p.trim} metalness={0.75} roughness={0.25} />
      </mesh>
      <mesh position={[0, bridgeY + 0.18, 0]}>
        <boxGeometry args={[gap * 1.75, 0.28, p.width * 0.36]} />
        <WindowGlassMaterial color={p.glass} emissive={p.trim} emissiveIntensity={night} opacity={0.88} />
      </mesh>
    </group>
  );
}

/** Pages — colorful low innovation campus */
export function InnovationHubMesh(p: ArchetypeProps) {
  const { height, width, depth, shell, glass, glow, trim, seed, isNight, damaged } = p;
  const night = nightGlow(isNight, p.activityIntensity);
  const baseH = height * 0.38;
  return (
    <group>
      <BuildingEnvelope
        width={width * 1.15}
        height={baseH}
        depth={depth}
        centerY={baseH / 2}
        shell={shell}
        glass={glass}
        trim={trim}
        glow={glow}
        seed={seed}
        isNight={isNight}
        damaged={damaged}
        foundationRatio={0.08}
      />
      {[-1, 0, 1].map((i) => (
        <CampusWing
          key={i}
          x={i * width * 0.36}
          z={0}
          w={width * 0.3}
          h={height * 0.55}
          d={depth * 0.55}
          shell={trim}
          glass={glass}
          glow={glow}
          trim={trim}
          seed={seed + i}
          isNight={isNight}
          damaged={damaged}
        />
      ))}
      <mesh position={[0, height * 0.82, 0]}>
        <boxGeometry args={[width * 0.5, 0.12, depth * 0.4]} />
        <EmissiveScreenMaterial color={glow} intensity={night * 1.4} />
      </mesh>
      <RooftopTerrace width={width} y={height * 0.68} shell={shell} />
      <Rooftop {...p} />
    </group>
  );
}

/** Utils — engineering lab blocks */
export function ResearchLaboratoryMesh(p: ArchetypeProps) {
  const { height, width, depth, shell, glass, glow, trim, seed, isNight, damaged } = p;
  const wingH = height * 0.68;
  return (
    <group>
      <group position={[-width * 0.27, 0, 0]}>
        <BuildingEnvelope
          width={width * 0.46}
          height={wingH}
          depth={width * 0.48}
          centerY={wingH / 2}
          shell={shell}
          glass={glass}
          trim={trim}
          glow={glow}
          seed={seed}
          isNight={isNight}
          damaged={damaged}
        />
      </group>
      <group position={[width * 0.28, 0, 0]}>
        <BuildingEnvelope
          width={width * 0.42}
          height={height * 0.62}
          depth={width * 0.44}
          centerY={(height * 0.62) / 2}
          shell={trim}
          glass={glass}
          trim={trim}
          glow={glow}
          seed={seed + 2}
          isNight={isNight}
          damaged={damaged}
        />
      </group>
      <mesh position={[0, height * 0.78, 0]} castShadow receiveShadow>
        <boxGeometry args={[width * 0.35, height * 0.2, width * 0.35]} />
        <ShellMaterial color={glass} emissive={trim} emissiveIntensity={isNight ? 0.35 : 0.08} />
      </mesh>
      <RecessedEntrance width={width} depth={depth} glow={glow} isNight={isNight} />
      <Rooftop {...p} />
    </group>
  );
}

/** Components district — horizontal campus */
export function TechnologyCampusMesh(p: ArchetypeProps) {
  const { height, width, depth, shell, glass, glow, trim, seed, isNight, damaged } = p;
  const hubH = height * 0.45;
  return (
    <group>
      <mesh position={[0, hubH / 2, 0]} receiveShadow castShadow>
        <boxGeometry args={[width * 0.5, hubH, depth * 0.5]} />
        <ConcreteMaterial />
      </mesh>
      <CampusWing x={-width * 0.38} z={0} w={width * 0.34} h={height * 0.5} d={depth * 0.7} shell={shell} glass={glass} glow={glow} trim={trim} seed={seed} isNight={isNight} damaged={damaged} />
      <CampusWing x={width * 0.38} z={0} w={width * 0.34} h={height * 0.48} d={depth * 0.68} shell={trim} glass={glass} glow={glow} trim={trim} seed={seed + 2} isNight={isNight} damaged={damaged} />
      <CampusWing x={0} z={depth * 0.32} w={width * 0.55} h={height * 0.42} d={depth * 0.32} shell={shell} glass={glass} glow={glow} trim={trim} seed={seed + 4} isNight={isNight} damaged={damaged} />
      <group position={[0, 0, 0]}>
        <BuildingEnvelope
          width={width * 0.28}
          height={height * 0.58}
          depth={depth * 0.28}
          centerY={(height * 0.58) / 2}
          shell={shell}
          glass={glass}
          trim={trim}
          glow={glow}
          seed={seed + 8}
          isNight={isNight}
          damaged={damaged}
        />
      </group>
      <Rooftop {...p} />
    </group>
  );
}

/** Database district */
export function DataCenterMesh(p: ArchetypeProps) {
  return <DataCenterBlock {...p} />;
}

/** Tests — white lab complex */
export function SecurityFortressMesh(p: ArchetypeProps) {
  const { height, width, depth, shell, trim, glass, glow, seed, isNight, damaged } = p;
  const mainH = height * 0.76;
  return (
    <group>
      <BuildingEnvelope
        width={width * 1.08}
        height={mainH}
        depth={depth * 0.88}
        centerY={mainH / 2}
        shell={shell}
        glass={glass}
        trim={trim}
        glow={glow}
        seed={seed}
        isNight={isNight}
        damaged={damaged}
        foundationRatio={0.07}
      />
      {[-1, 1].map((s) => (
        <group key={s} position={[s * width * 0.42, 0, 0]}>
          <BuildingEnvelope
            width={width * 0.18}
            height={height * 0.44}
            depth={depth * 0.35}
            centerY={(height * 0.44) / 2}
            shell="#f1f5f9"
            glass={glass}
            trim={trim}
            glow={glow}
            seed={seed + s}
            isNight={isNight}
            damaged={damaged}
          />
        </group>
      ))}
      <RecessedEntrance width={width} depth={depth} glow={glow} isNight={isNight} />
      <Rooftop {...p} />
    </group>
  );
}

/** API district */
export function ApiGatewayTowerMesh(p: ArchetypeProps) {
  return <GatewayTwinTowers {...p} />;
}

/** Observatory as stepped glass tower (no dome) */
export function ObservatoryTowerMesh(p: ArchetypeProps) {
  return <RealisticOfficeTower {...p} wScale={0.7} dScale={0.68} balconies={2} facadeStyle="banded" />;
}

/** Pages creative studio */
export function CreativeStudioMesh(p: ArchetypeProps) {
  const { height, width, depth, shell, glass, glow, trim, seed, isNight, damaged, activityIntensity } = p;
  const night = nightGlow(isNight, activityIntensity);
  const offset = width * 0.16;
  const h1 = height * 0.72;
  const h2 = height * 0.58;
  return (
    <group>
      <group position={[-offset, 0, 0]}>
        <BuildingEnvelope
          width={width * 0.52}
          height={h1}
          depth={depth * 0.5}
          centerY={h1 / 2}
          shell={shell}
          glass={glass}
          trim={trim}
          glow={glow}
          seed={seed}
          isNight={isNight}
          damaged={damaged}
          shellGlow={night}
        />
      </group>
      <group position={[offset * 0.9, 0, offset * 0.25]}>
        <BuildingEnvelope
          width={width * 0.4}
          height={h2}
          depth={depth * 0.46}
          centerY={h2 / 2}
          shell={trim}
          glass={glass}
          trim={trim}
          glow={glow}
          seed={seed + 5}
          isNight={isNight}
          damaged={damaged}
        />
      </group>
      <mesh position={[0, height * 0.85, offset * 0.2]} rotation={[0.15, 0.25, 0]} castShadow>
        <boxGeometry args={[width * 0.22, 0.08, depth * 0.55]} />
        <ShellMaterial color={trim} emissive={glow} emissiveIntensity={night} />
      </mesh>
      <Rooftop {...p} />
    </group>
  );
}

/** Control / config */
export function ControlCenterMesh(p: ArchetypeProps) {
  return <RealisticOfficeTower {...p} wScale={0.9} dScale={0.88} balconies={2} facadeStyle="striped" />;
}

/** Executive supertall — modular single tower */
export function ExecutiveSkyscraperMesh(p: ArchetypeProps) {
  const { height, width, depth, shell, glass, trim, glow, seed, isNight, damaged, activityIntensity } = p;
  return (
    <group>
      <ModularSkyscraper
        width={width}
        height={height}
        depth={depth}
        centerY={height / 2}
        shell={shell}
        glass={glass}
        trim={trim}
        glow={glow}
        seed={seed}
        isNight={isNight}
        damaged={damaged}
        activityIntensity={activityIntensity}
        foundationRatio={0.11}
        mechanicalRatio={0.09}
      />
      <RecessedEntrance width={width} depth={depth} glow={glow} isNight={isNight} />
      <Rooftop {...p} />
    </group>
  );
}

export function LandmarkCrownMesh(props: ArchetypeProps) {
  return <LandmarkBeacon {...props} />;
}
