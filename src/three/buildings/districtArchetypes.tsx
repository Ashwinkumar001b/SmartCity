import type { ReactElement } from 'react';
import type { ArchetypeProps } from '../metropolis/archetypes';
import type { BuildingSilhouette } from '../../utils/buildingVariety';
import type { DistrictTheme } from '../../utils/districtThemes';
import {
  ConcreteMaterial,
  SteelMaterial,
  WallMaterial,
  WindowGlassMaterial,
  EmissiveScreenMaterial,
} from '../metropolis/materials';
import { BuildingEnvelope, ModularSkyscraper } from './buildingEnvelope';
import { GatewayTwinTowers, CampusWing, nightGlow } from './realisticTower';
import { RooftopAmenities } from './rooftopAmenities';
import { RecessedEntrance } from './buildingParts';
import {
  GlassOfficeTowerMesh,
  CorporateHeadquartersMesh,
  DataCenterMesh,
  ExecutiveSkyscraperMesh,
} from './modernArchetypes';

import type { BuildingDetail } from '../../utils/cityPerformance';

export type DistrictArchetypeProps = ArchetypeProps & {
  silhouette: BuildingSilhouette;
  districtTheme: DistrictTheme;
  isKeyLandmark?: boolean;
  detail?: BuildingDetail;
  castShadow?: boolean;
};

function RoofExtras(p: DistrictArchetypeProps) {
  if (!p.landmark && !p.isKeyLandmark) return null;
  return (
    <RooftopAmenities
      width={p.width}
      height={p.height}
      depth={p.depth}
      y={p.height}
      seed={p.seed}
      glow={p.glow}
      trim={p.trim}
      shell={p.shell}
      isNight={p.isNight}
      landmark={p.landmark}
    />
  );
}

/** Components — rounded corners via tapered octagon approximation */
function RoundedTowerMesh(p: DistrictArchetypeProps) {
  const { height, width, depth, shell, glass, trim, glow, seed, isNight, damaged } = p;
  const w = width * 0.88;
  const d = depth * 0.88;
  const night = nightGlow(isNight, p.activityIntensity);
  const corners = 4;
  const sh = p.castShadow !== false;
  const detail = p.detail ?? 'full';
  return (
    <group>
      <BuildingEnvelope
        width={w}
        height={height}
        depth={d}
        centerY={height / 2}
        shell={shell}
        glass={glass}
        trim={trim}
        glow={glow}
        seed={seed}
        isNight={isNight}
        damaged={damaged}
        foundationRatio={0.09}
        windowRows={Math.floor(height / 0.95)}
        detail={detail}
        castShadow={sh}
      />
      {detail === 'full' &&
        Array.from({ length: corners }, (_, i) => {
        const a = (i / corners) * Math.PI * 0.5;
        const r = w * 0.48;
        return (
          <mesh key={i} position={[Math.cos(a) * r, height * 0.45, Math.sin(a) * r * (d / w)]} castShadow={sh}>
            <boxGeometry args={[0.1, height * 0.85, 0.1]} />
            <WallMaterial color={trim} emissive={glow} emissiveIntensity={night * 0.5} metalness={0.7} />
          </mesh>
        );
      })}
      {detail === 'full' && (
      <mesh position={[0, height * 0.55, 0]}>
        <boxGeometry args={[w * 1.02, 0.06, d * 1.02]} />
        <EmissiveScreenMaterial color={glow} intensity={night * 0.8} />
      </mesh>
      )}
      {detail === 'full' && <RecessedEntrance width={w} depth={d} glow={glow} isNight={isNight} />}
      <RoofExtras {...p} />
    </group>
  );
}

function WaveCampusMesh(p: DistrictArchetypeProps) {
  const { height, width, depth, shell, glass, glow, trim, seed, isNight, damaged } = p;
  return (
    <group>
      <CampusWing x={-width * 0.36} z={0} w={width * 0.32} h={height * 0.52} d={depth * 0.65} shell={shell} glass={glass} glow={glow} trim={trim} seed={seed} isNight={isNight} damaged={damaged} />
      <CampusWing x={width * 0.36} z={0} w={width * 0.3} h={height * 0.48} d={depth * 0.6} shell={trim} glass={glass} glow={glow} trim={trim} seed={seed + 2} isNight={isNight} damaged={damaged} />
      <CampusWing x={0} z={depth * 0.28} w={width * 0.5} h={height * 0.4} d={depth * 0.3} shell={shell} glass={glass} glow={glow} trim={trim} seed={seed + 4} isNight={isNight} damaged={damaged} />
      <mesh position={[0, height * 0.28, 0]} castShadow>
        <boxGeometry args={[width * 0.22, height * 0.55, depth * 0.22]} />
        <WindowGlassMaterial color={glass} emissive={trim} emissiveIntensity={isNight ? 0.35 : 0.08} opacity={0.9} />
      </mesh>
      <RoofExtras {...p} />
    </group>
  );
}

function GoldLuxuryMesh(p: DistrictArchetypeProps) {
  const night = nightGlow(p.isNight, p.activityIntensity);
  return (
    <group>
      <ModularSkyscraper
        width={p.width}
        height={p.height}
        depth={p.depth}
        centerY={p.height / 2}
        shell={p.shell}
        glass={p.glass}
        trim={p.trim}
        glow={p.glow}
        seed={p.seed}
        isNight={p.isNight}
        damaged={p.damaged}
        activityIntensity={p.activityIntensity}
        foundationRatio={0.12}
        mechanicalRatio={0.07}
      />
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0, p.height * (0.35 + i * 0.18), p.depth * 0.48 + 0.06]}>
          <boxGeometry args={[p.width * 0.92, 0.04, 0.03]} />
          <meshStandardMaterial color={p.trim} emissive={p.glow} emissiveIntensity={night * 1.2} metalness={0.85} roughness={0.15} />
        </mesh>
      ))}
      <RoofExtras {...p} />
    </group>
  );
}

function ApiGatewayMesh(p: DistrictArchetypeProps) {
  return (
    <group>
      <GatewayTwinTowers {...p} />
      <RoofExtras {...p} />
    </group>
  );
}

function DatabaseServerMesh(p: DistrictArchetypeProps) {
  const { height, width, depth, shell, glass, glow, trim, seed, isNight, damaged, activityIntensity } = p;
  const night = nightGlow(isNight, activityIntensity);
  const w = width * 1.05;
  const stacks = 3 + (seed % 2);
  return (
    <group>
      {Array.from({ length: stacks }, (_, i) => (
        <group key={i} position={[(i - 1) * w * 0.32, 0, 0]}>
          <BuildingEnvelope
            width={w * 0.28}
            height={height * (0.85 - i * 0.05)}
            depth={depth * 0.85}
            centerY={height * (0.85 - i * 0.05) / 2}
            shell={shell}
            glass={glass}
            trim={trim}
            glow={glow}
            seed={seed + i * 11}
            isNight={isNight}
            damaged={damaged}
            shellGlow={night * 0.4}
          />
        </group>
      ))}
      {isNight && (
        <mesh position={[0, height * 0.5, 0]}>
          <boxGeometry args={[w * 0.35, height * 0.4, depth * 0.35]} />
          <meshStandardMaterial color={glow} emissive={glow} emissiveIntensity={0.55} transparent={false} opacity={1} />
        </mesh>
      )}
      {Array.from({ length: 4 }, (_, i) => (
        <mesh
          key={i}
          position={[Math.cos((i / 4) * Math.PI * 2) * w * 0.4, height * 0.55, Math.sin((i / 4) * Math.PI * 2) * depth * 0.35]}
        >
          <boxGeometry args={[0.03, 0.5, 0.03]} />
          <EmissiveScreenMaterial color="#22d3ee" intensity={night * 1.5} />
        </mesh>
      ))}
      <RoofExtras {...p} />
    </group>
  );
}

function HolographicSpireMesh(p: DistrictArchetypeProps) {
  const night = nightGlow(p.isNight, p.activityIntensity);
  return (
    <group>
      <DataCenterMesh {...p} />
      <mesh position={[0, p.height * 0.65, 0]}>
        <boxGeometry args={[p.width * 0.25, p.height * 0.35, p.width * 0.25]} />
        <meshStandardMaterial color="#67e8f9" emissive="#22d3ee" emissiveIntensity={night * 0.9} transparent={false} opacity={1} />
      </mesh>
      {[0, 1, 2].map((ring) => (
        <mesh key={ring} position={[0, p.height * (0.5 + ring * 0.12), 0]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[p.width * (0.7 + ring * 0.12), p.width * (0.7 + ring * 0.12)]} />
          <meshStandardMaterial color="#22d3ee" emissive="#06b6d4" emissiveIntensity={night * 0.4} transparent={false} opacity={1} />
        </mesh>
      ))}
      <RoofExtras {...p} />
    </group>
  );
}

function WhiteLaboratoryMesh(p: DistrictArchetypeProps) {
  const shell = p.districtTheme === 'tests' ? '#f1f5f9' : p.shell;
  return (
    <group>
      <BuildingEnvelope
        width={p.width * 1.08}
        height={p.height}
        depth={p.depth * 0.9}
        centerY={p.height / 2}
        shell={shell}
        glass={p.glass}
        trim={p.trim}
        glow={p.glow}
        seed={p.seed}
        isNight={p.isNight}
        damaged={p.damaged}
        foundationRatio={0.07}
      />
      <mesh position={[0, p.height * 0.52, p.depth * 0.48]}>
        <boxGeometry args={[p.width * 0.95, p.height * 0.45, 0.08]} />
        <WallMaterial color="#e2e8f0" emissive={p.trim} emissiveIntensity={p.isNight ? 0.15 : 0.05} />
      </mesh>
      <RecessedEntrance width={p.width} depth={p.depth} glow={p.glow} isNight={p.isNight} />
      <RoofExtras {...p} />
    </group>
  );
}

function IndustrialEngineeringMesh(p: DistrictArchetypeProps) {
  const { height, width, depth, shell, glow, trim, seed, isNight, damaged } = p;
  return (
    <group>
      <mesh position={[0, height * 0.28, 0]} castShadow receiveShadow>
        <boxGeometry args={[width * 1.15, height * 0.56, depth * 0.95]} />
        <WallMaterial color={shell} metalness={0.35} roughness={0.55} damaged={damaged} />
      </mesh>
      <mesh position={[width * 0.38, height * 0.5, 0]} castShadow>
        <boxGeometry args={[width * 0.28, height * 0.35, depth * 0.4]} />
        <SteelMaterial />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * width * 0.42, height * 0.15, depth * 0.35]} castShadow>
          <boxGeometry args={[0.1, height * 0.28, 0.1]} />
          <SteelMaterial color="#475569" />
        </mesh>
      ))}
      <BuildingEnvelope
        width={width * 0.45}
        height={height * 0.55}
        depth={depth * 0.5}
        centerY={height * 0.55}
        shell="#334155"
        glass={p.glass}
        trim={trim}
        glow={glow}
        seed={seed + 3}
        isNight={isNight}
        damaged={damaged}
      />
      <RoofExtras {...p} />
    </group>
  );
}

function CreativePagesMesh(p: DistrictArchetypeProps) {
  const night = nightGlow(p.isNight, p.activityIntensity);
  const ox = p.width * 0.14;
  return (
    <group>
      <group position={[-ox, 0, 0]}>
        <BuildingEnvelope width={p.width * 0.5} height={p.height * 0.75} depth={p.depth * 0.5} centerY={p.height * 0.375} shell={p.shell} glass={p.glass} trim={p.trim} glow={p.glow} seed={p.seed} isNight={p.isNight} damaged={p.damaged} shellGlow={night} />
      </group>
      <group position={[ox * 0.85, 0, ox * 0.2]}>
        <BuildingEnvelope width={p.width * 0.42} height={p.height * 0.6} depth={p.depth * 0.48} centerY={p.height * 0.3} shell={p.trim} glass={p.glass} trim={p.trim} glow={p.glow} seed={p.seed + 5} isNight={p.isNight} damaged={p.damaged} />
      </group>
      <mesh position={[0, p.height * 0.88, 0]}>
        <boxGeometry args={[p.width * 0.35, 0.1, 0.06]} />
        <EmissiveScreenMaterial color={p.glow} intensity={night * 2.2} />
      </mesh>
      <RoofExtras {...p} />
    </group>
  );
}

function TerraceRingMesh(p: DistrictArchetypeProps) {
  const { height, width, depth, shell, glass, glow, trim, seed, isNight, damaged } = p;
  return (
    <group>
      <BuildingEnvelope width={width * 0.75} height={height * 0.92} depth={depth * 0.75} centerY={height * 0.46} shell={shell} glass={glass} trim={trim} glow={glow} seed={seed} isNight={isNight} damaged={damaged} />
      {[0.72, 0.88].map((t, i) => (
        <mesh key={i} position={[0, height * t, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <boxGeometry args={[width * (0.95 - i * 0.08), 0.06, depth * (0.95 - i * 0.08)]} />
          <ConcreteMaterial color="#6b7280" />
        </mesh>
      ))}
      <RoofExtras {...p} />
    </group>
  );
}

const SILHOUETTE_RENDERERS: Partial<Record<BuildingSilhouette, (p: DistrictArchetypeProps) => ReactElement>> = {
  'rounded-tower': RoundedTowerMesh,
  'wave-campus': WaveCampusMesh,
  'terrace-ring': TerraceRingMesh,
  'organic-wing': WaveCampusMesh,
  'glass-hub': RoundedTowerMesh,
  'creative-stack': WaveCampusMesh,
  'gold-spire': GoldLuxuryMesh,
  'luxury-plate': GoldLuxuryMesh,
  'twin-crown': CorporateHeadquartersMesh,
  'ribbon-tower': GoldLuxuryMesh,
  'plaza-glass': GoldLuxuryMesh,
  'executive-arch': ExecutiveSkyscraperMesh,
  'gateway-arch': ApiGatewayMesh,
  'bridge-link': ApiGatewayMesh,
  'portal-frame': ApiGatewayMesh,
  'api-wing': ApiGatewayMesh,
  'nexus-gate': ApiGatewayMesh,
  'stack-bridge': ApiGatewayMesh,
  'server-rack': DatabaseServerMesh,
  'holo-spire': HolographicSpireMesh,
  'cooling-stack': DatabaseServerMesh,
  'pulse-tower': HolographicSpireMesh,
  'data-wing': DatabaseServerMesh,
  'cyan-grid': DatabaseServerMesh,
  'white-lab': WhiteLaboratoryMesh,
  'clean-hall': WhiteLaboratoryMesh,
  'spec-wing': WhiteLaboratoryMesh,
  'validation-block': WhiteLaboratoryMesh,
  'test-campus': WhiteLaboratoryMesh,
  'sterile-tower': WhiteLaboratoryMesh,
  'industrial-plant': IndustrialEngineeringMesh,
  'pipe-yard': IndustrialEngineeringMesh,
  'forge-hall': IndustrialEngineeringMesh,
  'crane-grid': IndustrialEngineeringMesh,
  'utility-rack': IndustrialEngineeringMesh,
  'orange-stack': IndustrialEngineeringMesh,
  'neon-studio': CreativePagesMesh,
  'purple-hub': CreativePagesMesh,
  'canvas-wing': CreativePagesMesh,
  'gallery-block': CreativePagesMesh,
  'loft-stack': CreativePagesMesh,
  'prism-tower': CreativePagesMesh,
};

export function DistrictSilhouetteMesh(p: DistrictArchetypeProps) {
  const render = SILHOUETTE_RENDERERS[p.silhouette];
  if (render) return <>{render(p)}</>;
  return <GlassOfficeTowerMesh {...p} />;
}
