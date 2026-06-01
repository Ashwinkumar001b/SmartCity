import type { ArchetypeProps } from '../metropolis/archetypes';
import {
  TechCampus,
  DataCenterCore,
  IndustrialSmart,
  StartupCreative,
} from '../metropolis/archetypes';
import {
  ConcreteMaterial,
  GlassMaterial,
  ShellMaterial,
  SteelMaterial,
  EmissiveScreenMaterial,
} from '../metropolis/materials';
import { GlassFacade } from '../metropolis/Facade';
import { RoofCap, AntennaSpire } from '../metropolis/RooftopDetail';
import { PremiumRooftopDetails } from '../metropolis/RooftopDetail';

function nightIntensity(isNight: boolean, activity: number) {
  return isNight ? 0.2 + activity * 0.35 : 0.06;
}

/** Tier-1 skyscraper — financial district spire */
export function SkyscraperMesh(p: ArchetypeProps) {
  const { height, width, shell, glass, trim, glow, seed, isNight, damaged, activityIntensity } = p;
  const night = nightIntensity(isNight, activityIntensity);
  const podium = height * 0.14;
  const towerH = height - podium;

  return (
    <group>
      <mesh position={[0, podium / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width * 1.4, podium, width * 1.1]} />
        <ConcreteMaterial color="#d4d4d8" />
      </mesh>
      <mesh position={[0, podium + towerH / 2, 0]} castShadow>
        <boxGeometry args={[width * 0.72, towerH, width * 0.68]} />
        <ShellMaterial color={shell} emissive={glow} emissiveIntensity={night} damaged={damaged} />
      </mesh>
      <mesh position={[0, podium + towerH / 2, 0]}>
        <boxGeometry args={[width * 0.66, towerH * 0.96, width * 0.62]} />
        <GlassMaterial color={glass} emissive={trim} emissiveIntensity={night * 1.3} damaged={damaged} />
      </mesh>
      <GlassFacade width={width * 0.72} height={towerH} y={podium + towerH / 2} glow={glow} seed={seed} isNight={isNight} damaged={damaged} />
      <RoofCap width={width * 0.7} y={height} trim={trim} glow={trim} isNight={isNight} />
      <AntennaSpire height={height + 0.05} glow={trim} isNight={isNight} landmark />
      <PremiumRooftopDetails {...p} y={height} />
    </group>
  );
}

export function CampusMesh(p: ArchetypeProps) {
  return (
    <group>
      <TechCampus {...p} />
      <PremiumRooftopDetails {...p} y={p.height} />
    </group>
  );
}

export function DataCenterMesh(p: ArchetypeProps) {
  return (
    <group>
      <DataCenterCore {...p} />
      <PremiumRooftopDetails {...p} y={p.height} />
    </group>
  );
}

export function ResearchLabMesh(p: ArchetypeProps) {
  const { height, width, shell, glass, trim, glow, isNight, seed, damaged } = p;
  const night = isNight ? 0.25 : 0.06;
  return (
    <group>
      <mesh position={[-width * 0.3, height * 0.4, 0]} castShadow>
        <boxGeometry args={[width * 0.5, height * 0.8, width * 0.55]} />
        <ShellMaterial color={shell} damaged={damaged} />
      </mesh>
      <mesh position={[width * 0.25, height * 0.45, 0]} castShadow>
        <boxGeometry args={[width * 0.42, height * 0.7, width * 0.48]} />
        <GlassMaterial color={glass} emissive={glow} emissiveIntensity={night} />
      </mesh>
      <mesh position={[0, height * 0.85, 0]}>
        <sphereGeometry args={[width * 0.32, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <GlassMaterial color={glass} emissive={trim} emissiveIntensity={night * 1.2} />
      </mesh>
      <PremiumRooftopDetails {...p} y={height} />
    </group>
  );
}

export function GatewayMesh(p: ArchetypeProps) {
  const { height, width, shell, glass, trim, glow, isNight, damaged } = p;
  const pillarW = width * 0.2;
  const gap = width * 0.52;
  const night = isNight ? 0.35 : 0.08;

  return (
    <group>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * gap, height / 2, 0]} castShadow>
          <boxGeometry args={[pillarW, height, pillarW]} />
          <GlassMaterial color={glass} emissive={glow} emissiveIntensity={night} damaged={damaged} />
        </mesh>
      ))}
      <mesh position={[0, height * 0.9, 0]} castShadow>
        <boxGeometry args={[gap * 2 + pillarW, height * 0.16, width * 0.45]} />
        <ShellMaterial color={shell} emissive={trim} emissiveIntensity={night} />
      </mesh>
      <mesh position={[0, height * 0.55, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[gap * 0.5, 0.05, 10, 28]} />
        <meshStandardMaterial color={trim} emissive={trim} emissiveIntensity={night * 1.5} />
      </mesh>
      <PremiumRooftopDetails {...p} y={height} />
    </group>
  );
}

export function PavilionMesh(p: ArchetypeProps) {
  const { height, width, shell, glass, trim, isNight, glow } = p;
  const night = isNight ? 0.22 : 0.05;
  return (
    <group>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        const r = width * 0.55;
        return (
          <mesh key={i} position={[Math.cos(a) * r, height * 0.35, Math.sin(a) * r]} castShadow>
            <cylinderGeometry args={[0.06, 0.08, height * 0.7, 6]} />
            <SteelMaterial color={trim} />
          </mesh>
        );
      })}
      <mesh position={[0, height * 0.55, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[width * 0.55, width * 0.6, 0.12, 16]} />
        <ShellMaterial color={shell} emissive={glow} emissiveIntensity={night} />
      </mesh>
      <mesh position={[0, height * 0.72, 0]}>
        <coneGeometry args={[width * 0.5, height * 0.35, 8]} />
        <GlassMaterial color={glass} emissive={trim} emissiveIntensity={night} opacity={0.65} />
      </mesh>
      <PremiumRooftopDetails {...p} y={height} />
    </group>
  );
}

export function ObservatoryMesh(p: ArchetypeProps) {
  const { height, width, shell, glass, trim, glow, isNight, damaged } = p;
  const night = isNight ? 0.3 : 0.07;
  return (
    <group>
      <mesh position={[0, height * 0.35, 0]} castShadow>
        <cylinderGeometry args={[width * 0.45, width * 0.5, height * 0.7, 16]} />
        <ShellMaterial color={shell} damaged={damaged} />
      </mesh>
      <mesh position={[0, height * 0.78, 0]}>
        <sphereGeometry args={[width * 0.38, 16, 12]} />
        <GlassMaterial color={glass} emissive={glow} emissiveIntensity={night} opacity={0.55} />
      </mesh>
      <mesh position={[0, height * 0.95, 0]} rotation={[0.6, 0, 0]}>
        <cylinderGeometry args={[0.04, 0.05, 0.5, 6]} />
        <meshStandardMaterial color={trim} emissive={trim} emissiveIntensity={night} metalness={0.8} />
      </mesh>
      <PremiumRooftopDetails {...p} y={height} />
    </group>
  );
}

export function OfficeTowerMesh(p: ArchetypeProps) {
  const { height, width, shell, glass, trim, glow, isNight, seed, damaged, activityIntensity } = p;
  const w = width * 0.68;
  const night = nightIntensity(isNight, activityIntensity);
  return (
    <group>
      <mesh position={[0, height / 2, 0]} castShadow>
        <boxGeometry args={[w, height, w * 0.75]} />
        <ShellMaterial color={shell} damaged={damaged} />
      </mesh>
      <GlassFacade width={w} height={height} y={height / 2} glow={glow} seed={seed} isNight={isNight} damaged={damaged} />
      <mesh position={[0, height / 2, 0]}>
        <boxGeometry args={[w * 0.94, height * 0.97, w * 0.7]} />
        <GlassMaterial color={glass} emissive={trim} emissiveIntensity={night} />
      </mesh>
      <PremiumRooftopDetails {...p} y={height} />
    </group>
  );
}

export function TechHubMesh(p: ArchetypeProps) {
  const { height, width, shell, glass, glow, trim, isNight, seed, damaged } = p;
  const night = isNight ? 0.28 : 0.07;
  return (
    <group>
      <mesh position={[0, height * 0.38, 0]} castShadow receiveShadow>
        <boxGeometry args={[width * 1.3, height * 0.75, width]} />
        <ShellMaterial color={shell} damaged={damaged} />
      </mesh>
      <mesh position={[0, height * 0.4, 0]}>
        <boxGeometry args={[width * 1.1, height * 0.6, width * 0.85]} />
        <GlassMaterial color={glass} emissive={glow} emissiveIntensity={night} />
      </mesh>
      {[-1, 0, 1].map((i) => (
        <mesh key={i} position={[i * width * 0.42, height * 0.82, 0]} rotation={[0.35, 0, 0]}>
          <cylinderGeometry args={[0.05, 0.07, 0.3, 6]} />
          <SteelMaterial />
        </mesh>
      ))}
      <mesh position={[0, height * 0.52, width * 0.48]}>
        <boxGeometry args={[width * 0.5, height * 0.15, 0.04]} />
        <EmissiveScreenMaterial color={glow} intensity={night * 1.4} />
      </mesh>
      <PremiumRooftopDetails {...p} y={height} seed={seed + 3} />
    </group>
  );
}

export function InnovationCenterMesh(p: ArchetypeProps) {
  return (
    <group>
      <StartupCreative {...p} />
      <mesh position={[0, p.height * 0.92, 0]}>
        <octahedronGeometry args={[p.width * 0.2, 1]} />
        <meshStandardMaterial
          color={p.trim}
          emissive={p.glow}
          emissiveIntensity={p.isNight ? 0.6 : 0.12}
          wireframe={p.isNight}
        />
      </mesh>
      <PremiumRooftopDetails {...p} y={p.height} />
    </group>
  );
}

export function ReactTowerMesh(p: ArchetypeProps) {
  const { height, width, shell, glass, trim, glow, seed, isNight, damaged } = p;
  const layers = 4 + (seed % 3);
  const night = isNight ? 0.22 : 0.05;
  return (
    <group>
      {Array.from({ length: layers }, (_, i) => {
        const t = i / layers;
        const h = (height / layers) * 0.92;
        const y = i * (height / layers) + h / 2;
        const w = width * (1 - t * 0.2);
        const ox = (i % 2 === 0 ? 1 : -1) * width * 0.07 * i;
        return (
          <group key={i} position={[ox, y, 0]} rotation={[0, (i * Math.PI) / 5, 0]}>
            <mesh castShadow>
              <boxGeometry args={[w, h, w * 0.85]} />
              <GlassMaterial color={glass} emissive={trim} emissiveIntensity={night} damaged={damaged} />
            </mesh>
          </group>
        );
      })}
      <PremiumRooftopDetails {...p} y={height} />
    </group>
  );
}

export function CommTowerMesh(p: ArchetypeProps) {
  const { height, width, trim, glow, isNight, landmark } = p;
  const r = width * 0.18;
  return (
    <group>
      <mesh position={[0, height / 2, 0]} castShadow>
        <cylinderGeometry args={[r, r * 1.15, height, 12]} />
        <SteelMaterial />
      </mesh>
      {[0.3, 0.55, 0.78].map((t, i) => (
        <mesh key={i} position={[0, height * t, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[r * (2 + i * 0.45), 0.03, 8, 20]} />
          <meshStandardMaterial color={trim} emissive={glow} emissiveIntensity={isNight ? 0.5 : 0.1} />
        </mesh>
      ))}
      <AntennaSpire height={height + 0.1} glow={trim} isNight={isNight} landmark={landmark} />
    </group>
  );
}

export function ServerTowerMesh(p: ArchetypeProps) {
  const { height, width, shell, glass, glow, trim, isNight, damaged } = p;
  const r = width * 0.36;
  return (
    <group>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0, height * (0.22 + i * 0.28), 0]} castShadow>
          <cylinderGeometry args={[r * (1 - i * 0.07), r, height * 0.2, 14]} />
          <ShellMaterial color={shell} emissive={glow} emissiveIntensity={isNight ? 0.2 : 0.05} damaged={damaged} />
        </mesh>
      ))}
      <mesh position={[0, height * 0.5, 0]}>
        <cylinderGeometry args={[r * 0.7, r * 0.7, height * 0.5, 14]} />
        <GlassMaterial color={glass} emissive={glow} emissiveIntensity={isNight ? 0.45 : 0.08} opacity={0.45} />
      </mesh>
      <PremiumRooftopDetails {...p} y={height} />
    </group>
  );
}

export function ShieldFacilityMesh(p: ArchetypeProps) {
  const { height, width, shell, trim, glass, isNight, damaged } = p;
  const night = isNight ? 0.22 : 0.05;
  return (
    <group>
      <mesh position={[0, height * 0.42, 0]} castShadow receiveShadow>
        <boxGeometry args={[width * 1.1, height * 0.84, width * 0.9]} />
        <ShellMaterial color={shell} metalness={0.4} damaged={damaged} />
      </mesh>
      <mesh position={[0, height * 0.58, 0]} rotation={[0, Math.PI / 4, 0]}>
        <boxGeometry args={[width, height * 0.5, 0.1]} />
        <meshStandardMaterial color={trim} emissive={trim} emissiveIntensity={night} metalness={0.75} />
      </mesh>
      <PremiumRooftopDetails {...p} y={height} />
    </group>
  );
}

export function MediaStudioMesh(p: ArchetypeProps) {
  const { height, width, shell, glass, trim, glow, isNight, seed, damaged } = p;
  const night = isNight ? 0.32 : 0.08;
  return (
    <group rotation={[0, (seed % 8) * 0.07, 0]}>
      <mesh position={[0, height * 0.35, 0]} castShadow>
        <boxGeometry args={[width * 1.15, height * 0.7, width * 0.65]} />
        <ShellMaterial color={shell} damaged={damaged} />
      </mesh>
      <mesh position={[-width * 0.32, height * 0.58, 0.12]} rotation={[0, 0.35, 0]}>
        <boxGeometry args={[width * 0.34, height * 0.42, width * 0.38]} />
        <GlassMaterial color={glass} emissive={glow} emissiveIntensity={night} />
      </mesh>
      <PremiumRooftopDetails {...p} y={height} />
    </group>
  );
}

export function EngineeringBlockMesh(p: ArchetypeProps) {
  return (
    <group>
      <IndustrialSmart {...p} />
      <PremiumRooftopDetails {...p} y={p.height} />
    </group>
  );
}

export function CurvedGlassMesh(p: ArchetypeProps) {
  const { height, width, glass, trim, isNight, seed, damaged } = p;
  const segments = 5 + (seed % 3);
  const night = isNight ? 0.28 : 0.07;
  return (
    <group>
      {Array.from({ length: segments }, (_, i) => {
        const t = i / segments;
        const h = height / segments;
        const y = i * h + h / 2;
        const curve = Math.sin(t * Math.PI) * width * 0.14;
        return (
          <mesh key={i} position={[curve, y, 0]} castShadow>
            <boxGeometry args={[width * 0.9, h * 0.94, width * 0.5]} />
            <GlassMaterial color={glass} emissive={trim} emissiveIntensity={night} damaged={damaged} />
          </mesh>
        );
      })}
      <PremiumRooftopDetails {...p} y={height} />
    </group>
  );
}
