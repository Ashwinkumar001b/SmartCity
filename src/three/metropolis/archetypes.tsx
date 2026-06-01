import { useMemo } from 'react';
import { GlassMaterial, ShellMaterial, ConcreteMaterial, SteelMaterial, EmissiveScreenMaterial } from './materials';
import { GlassFacade } from './Facade';
import { RooftopMechanicals, AntennaSpire, RoofCap } from './RooftopDetail';
import type { BuildingShape } from '../../utils/buildingVariants';
import type { BuildingSilhouette } from '../../utils/buildingVariety';
import type { DistrictTheme } from '../../utils/districtThemes';

export interface ArchetypeProps {
  shape: BuildingShape;
  height: number;
  width: number;
  depth: number;
  shell: string;
  glass: string;
  trim: string;
  glow: string;
  seed: number;
  isNight: boolean;
  landmark: boolean;
  damaged: boolean;
  activityIntensity: number;
  silhouette?: BuildingSilhouette;
  districtTheme?: DistrictTheme;
}

function TierSpec(totalHeight: number, baseW: number, maxTiers = 6) {
  const tiers: { y: number; w: number; h: number }[] = [];
  let rem = totalHeight;
  let w = baseW;
  let y = 0;
  while (rem > 0.4 && tiers.length < maxTiers) {
    const h = Math.min(rem, Math.max(0.85, totalHeight / maxTiers));
    tiers.push({ y: y + h / 2, w, h });
    y += h;
    rem -= h;
    w *= 0.86 + (tiers.length % 3) * 0.01;
  }
  return tiers;
}

function CorporateSkyscraper(p: ArchetypeProps) {
  const { height, width, depth, shell, glass, trim, glow, seed, isNight, landmark, damaged, activityIntensity } = p;
  const nightGlow = isNight ? 0.25 + activityIntensity * 0.35 : 0.06;
  const podiumH = height * 0.12;

  return (
    <group>
      <mesh position={[0, podiumH / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width * 1.15, podiumH, depth * 1.15]} />
        <ConcreteMaterial color="#6b7280" />
      </mesh>
      <mesh position={[0, height / 2 + podiumH * 0.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, height - podiumH, depth]} />
        <ShellMaterial color={shell} emissive={glow} emissiveIntensity={nightGlow * 0.4} damaged={damaged} />
      </mesh>
      <mesh position={[0, height / 2 + podiumH * 0.5, 0]}>
        <boxGeometry args={[width * 0.94, height - podiumH - 0.1, depth * 0.94]} />
        <GlassMaterial
          color={glass}
          emissive={glow}
          emissiveIntensity={nightGlow + activityIntensity * 0.4}
          damaged={damaged}
        />
      </mesh>
      <GlassFacade
        width={width}
        height={height - podiumH}
        y={height / 2 + podiumH * 0.5}
        glow={glow}
        seed={seed}
        isNight={isNight}
        litRatio={0.55 + activityIntensity * 0.25}
        damaged={damaged}
      />
      <mesh position={[0, 0.08, width * 0.52]}>
        <boxGeometry args={[width * 0.9, 0.06, 0.08]} />
        <SteelMaterial />
      </mesh>
      <RoofCap width={width} y={height + podiumH * 0.5} trim={trim} glow={glow} isNight={isNight} />
      <RooftopMechanicals width={width} y={height + podiumH * 0.5 + 0.1} seed={seed} glow={glow} isNight={isNight} />
      <AntennaSpire height={height + podiumH * 0.5 + 0.2} glow={glow} isNight={isNight} landmark={landmark} />
    </group>
  );
}

export function TieredTower(p: ArchetypeProps) {
  const tiers = TierSpec(p.height, p.width, 5 + (p.seed % 3));
  const nightGlow = p.isNight ? 0.2 + p.activityIntensity * 0.3 : 0.05;

  return (
    <group>
      {tiers.map((t, i) => (
        <group key={i}>
          <mesh position={[0, t.y, 0]} castShadow receiveShadow>
            <boxGeometry args={[t.w, t.h, t.w * 0.88]} />
            <ShellMaterial
              color={i === 0 ? p.trim : p.shell}
              emissive={p.glow}
              emissiveIntensity={nightGlow * (i === tiers.length - 1 ? 1.2 : 0.5)}
              damaged={p.damaged}
            />
          </mesh>
          <mesh position={[0, t.y, 0]}>
            <boxGeometry args={[t.w * 0.9, t.h * 0.96, t.w * 0.82]} />
            <GlassMaterial
              color={p.glass}
              emissive={p.glow}
              emissiveIntensity={nightGlow}
              damaged={p.damaged}
            />
          </mesh>
          <GlassFacade
            width={t.w}
            height={t.h}
            y={t.y}
            glow={p.glow}
            seed={p.seed + i * 7}
            isNight={p.isNight}
            damaged={p.damaged}
          />
          {i < tiers.length - 1 && (
            <mesh position={[0, t.y + t.h / 2 + 0.03, 0]}>
              <boxGeometry args={[t.w + 0.08, 0.05, t.w + 0.08]} />
              <SteelMaterial />
            </mesh>
          )}
        </group>
      ))}
      <RooftopMechanicals width={tiers[tiers.length - 1].w} y={p.height + 0.08} seed={p.seed} glow={p.glow} isNight={p.isNight} />
      <AntennaSpire height={p.height + 0.15} glow={p.glow} isNight={p.isNight} landmark={p.landmark} />
    </group>
  );
}

export function TechCampus(p: ArchetypeProps) {
  const { height, width, glow, seed, isNight, shell, glass, trim, damaged, activityIntensity } = p;
  const nightGlow = isNight ? 0.22 + activityIntensity * 0.3 : 0.05;
  const wings = useMemo(() => {
    const n = 3 + (seed % 2);
    return Array.from({ length: n }, (_, i) => ({
      x: (i - (n - 1) / 2) * width * 0.38,
      w: width * (0.32 + (hash(i, seed) % 20) / 100),
      h: height * (0.35 + (hash(i + 1, seed) % 30) / 100),
      z: ((hash(i + 2, seed) % 100) / 100 - 0.5) * width * 0.2,
    }));
  }, [width, height, seed]);

  function hash(i: number, s: number) {
    return Math.abs((s + i * 7919) % 100);
  }

  return (
    <group>
      <mesh position={[0, 0.15, 0]} receiveShadow>
        <boxGeometry args={[width * 1.4, 0.3, width * 1.1]} />
        <ConcreteMaterial color="#9ca3af" />
      </mesh>
      {wings.map((w, i) => (
        <group key={i} position={[w.x, w.h / 2 + 0.3, w.z]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[w.w, w.h, w.w * 0.75]} />
            <ShellMaterial color={i % 2 === 0 ? shell : trim} emissive={glow} emissiveIntensity={nightGlow * 0.3} damaged={damaged} />
          </mesh>
          <mesh>
            <boxGeometry args={[w.w * 0.88, w.h * 0.95, w.w * 0.68]} />
            <GlassMaterial color={glass} emissive={glow} emissiveIntensity={nightGlow} damaged={damaged} />
          </mesh>
          <GlassFacade width={w.w} height={w.h} y={w.h / 2} glow={glow} seed={seed + i * 13} isNight={isNight} damaged={damaged} />
        </group>
      ))}
      <mesh position={[0, height * 0.72, 0]} castShadow>
        <boxGeometry args={[width * 0.35, height * 0.35, width * 0.35]} />
        <GlassMaterial color={glass} emissive={glow} emissiveIntensity={nightGlow * 1.5} />
      </mesh>
    </group>
  );
}

export function StartupCreative(p: ArchetypeProps) {
  const { height, width, shell, glass, glow, seed, isNight, trim, damaged } = p;
  const twist = (seed % 20) / 100;
  const offset = width * 0.18;

  return (
    <group rotation={[0, twist, 0]}>
      <mesh position={[-offset, height * 0.38, 0]} castShadow receiveShadow>
        <boxGeometry args={[width * 0.55, height * 0.75, width * 0.5]} />
        <ShellMaterial color={shell} emissive={glow} emissiveIntensity={isNight ? 0.35 : 0.08} damaged={damaged} />
      </mesh>
      <mesh position={[offset * 0.8, height * 0.55, offset * 0.3]} castShadow>
        <boxGeometry args={[width * 0.42, height * 0.55, width * 0.48]} />
        <GlassMaterial color={glass} emissive={glow} emissiveIntensity={isNight ? 0.55 : 0.1} damaged={damaged} />
      </mesh>
      <GlassFacade width={width * 0.55} height={height * 0.75} y={height * 0.38} glow={glow} seed={seed} isNight={isNight} damaged={damaged} />
      <mesh position={[0, height * 0.88, offset]} rotation={[0.2, 0.4, 0]}>
        <boxGeometry args={[width * 0.25, 0.08, width * 0.6]} />
        <ShellMaterial color={trim} emissive={glow} emissiveIntensity={isNight ? 0.5 : 0.1} />
      </mesh>
      <mesh position={[0, height + 0.2, 0]}>
        <coneGeometry args={[width * 0.2, 0.5, 3]} />
        <meshStandardMaterial color={trim} emissive={glow} emissiveIntensity={isNight ? 0.8 : 0.2} metalness={0.6} roughness={0.2} />
      </mesh>
    </group>
  );
}

export function DataCenterCore(p: ArchetypeProps) {
  const { height, width, glow, isNight, shell, damaged, activityIntensity } = p;
  const r = width * 0.48;
  const coreGlow = isNight ? 1.2 + activityIntensity * 1.5 : 0.3;

  return (
    <group>
      <mesh position={[0, height * 0.42, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[r * 1.08, r * 1.12, height * 0.82, 32]} />
        <ShellMaterial color={shell} emissive={glow} emissiveIntensity={isNight ? 0.2 : 0.05} damaged={damaged} />
      </mesh>
      <mesh position={[0, height * 0.42, 0]}>
        <cylinderGeometry args={[r * 0.92, r * 0.92, height * 0.78, 32]} />
        <GlassMaterial color="#0ea5e9" emissive={glow} emissiveIntensity={isNight ? 0.4 : 0.08} opacity={0.45} />
      </mesh>
      {isNight && (
        <mesh position={[0, height * 0.42, 0]}>
          <cylinderGeometry args={[r * 0.35, r * 0.35, height * 0.5, 24]} />
          <meshStandardMaterial
            color={glow}
            emissive={glow}
            emissiveIntensity={coreGlow}
            transparent
            opacity={0.55}
          />
        </mesh>
      )}
      <mesh position={[0, height * 0.88, 0]} castShadow>
        <cylinderGeometry args={[r * 0.55, r * 0.7, height * 0.2, 24]} />
        <ShellMaterial color="#1e293b" emissive={glow} emissiveIntensity={isNight ? 0.35 : 0.1} />
      </mesh>
      <mesh position={[0, height + 0.15, 0]}>
        <torusGeometry args={[r * 0.4, 0.06, 12, 32]} />
        <meshStandardMaterial color={glow} emissive={glow} emissiveIntensity={coreGlow * 1.2} metalness={0.9} roughness={0.1} />
      </mesh>
      <RooftopMechanicals width={r * 2} y={height + 0.2} seed={p.seed} glow={glow} isNight={isNight} />
    </group>
  );
}

export function NetworkNOC(p: ArchetypeProps) {
  const tiers = TierSpec(p.height, p.width, 4);
  const nightGlow = p.isNight ? 0.4 + p.activityIntensity * 0.5 : 0.1;

  return (
    <group>
      {tiers.map((t, i) => (
        <group key={i}>
          <mesh position={[0, t.y, 0]} castShadow receiveShadow>
            <boxGeometry args={[t.w, t.h, t.w * 0.9]} />
            <ShellMaterial color={p.shell} damaged={p.damaged} />
          </mesh>
          <mesh position={[0, t.y, 0]}>
            <boxGeometry args={[t.w * 0.85, t.h * 0.92, t.w * 0.78]} />
            <GlassMaterial color={p.glass} emissive={p.glow} emissiveIntensity={nightGlow} />
          </mesh>
          <GlassFacade width={t.w} height={t.h} y={t.y} glow={p.glow} seed={p.seed + i} isNight={p.isNight} litRatio={0.7} />
        </group>
      ))}
      <mesh position={[0, p.height * 0.35, p.width * 0.42]}>
        <boxGeometry args={[p.width * 0.7, p.height * 0.25, 0.06]} />
        <EmissiveScreenMaterial color={p.glow} intensity={nightGlow * 2} />
      </mesh>
      <mesh position={[0, p.height * 0.55, -p.width * 0.42]}>
        <boxGeometry args={[p.width * 0.5, p.height * 0.18, 0.06]} />
        <EmissiveScreenMaterial color="#22d3ee" intensity={nightGlow * 1.5} />
      </mesh>
      <AntennaSpire height={p.height + 0.1} glow={p.glow} isNight={p.isNight} landmark />
    </group>
  );
}

export function IndustrialSmart(p: ArchetypeProps) {
  const { height, width, shell, glow, isNight, seed, damaged } = p;

  return (
    <group>
      <mesh position={[0, height * 0.25, 0]} castShadow receiveShadow>
        <boxGeometry args={[width * 1.2, height * 0.5, width * 0.9]} />
        <ShellMaterial color={shell} roughness={0.65} metalness={0.25} damaged={damaged} />
      </mesh>
      <mesh position={[width * 0.35, height * 0.55, 0]} castShadow>
        <boxGeometry args={[width * 0.35, height * 0.35, width * 0.4]} />
        <SteelMaterial color="#475569" />
      </mesh>
      <mesh position={[-width * 0.3, height * 0.45, width * 0.2]}>
        <cylinderGeometry args={[0.08, 0.12, height * 0.5, 8]} />
        <SteelMaterial />
      </mesh>
      <RooftopMechanicals width={width} y={height * 0.52} seed={seed} glow={glow} isNight={isNight} />
    </group>
  );
}

function SupertallSlender(p: ArchetypeProps) {
  const w = p.width * 0.72;
  return (
    <group>
      <CorporateSkyscraper {...p} width={w} depth={w * 0.72} />
      <mesh position={[w * 0.55, p.height * 0.35, 0]}>
        <boxGeometry args={[w * 0.35, p.height * 0.25, w * 0.3]} />
        <GlassMaterial color={p.glass} emissive={p.glow} emissiveIntensity={p.isNight ? 0.35 : 0.05} />
      </mesh>
    </group>
  );
}

function TwinTowers(p: ArchetypeProps) {
  const gap = p.width * 0.28;
  const tw = p.width * 0.38;
  const th = p.height * 0.92;

  return (
    <group>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * gap, 0, 0]}>
          <mesh position={[0, th / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[tw, th, tw * 0.85]} />
            <ShellMaterial color={p.shell} emissive={p.glow} emissiveIntensity={p.isNight ? 0.25 : 0.06} damaged={p.damaged} />
          </mesh>
          <GlassFacade width={tw} height={th} y={th / 2} glow={p.glow} seed={p.seed + side * 5} isNight={p.isNight} damaged={p.damaged} />
          <AntennaSpire height={th + 0.1} glow={p.glow} isNight={p.isNight} landmark={p.landmark && side === 1} />
        </group>
      ))}
      <mesh position={[0, p.height * 0.55, 0]}>
        <boxGeometry args={[gap * 2.2, 0.12, tw * 0.5]} />
        <SteelMaterial />
      </mesh>
    </group>
  );
}

function TerracedCrown(p: ArchetypeProps) {
  return <TieredTower {...p} />;
}

function TwistedSpire(p: ArchetypeProps) {
  const segments = Math.min(14, Math.max(6, Math.floor(p.height / 1.1)));
  const nightGlow = p.isNight ? 0.2 + p.activityIntensity * 0.35 : 0.05;

  return (
    <group>
      {Array.from({ length: segments }, (_, i) => {
        const t = i / segments;
        const segH = p.height / segments;
        const y = i * segH + segH / 2;
        const w = p.width * (1 - t * 0.38);
        const angle = t * Math.PI * 0.55;
        return (
          <mesh key={i} position={[0, y, 0]} rotation={[0, angle, 0]} castShadow={i % 2 === 0}>
            <boxGeometry args={[w, segH * 0.94, w * 0.88]} />
            {i % 2 === 0 ? (
              <GlassMaterial
                color={p.glass}
                emissive={p.glow}
                emissiveIntensity={nightGlow}
                damaged={p.damaged}
              />
            ) : (
              <ShellMaterial color={p.shell} emissive={p.glow} emissiveIntensity={nightGlow * 0.5} damaged={p.damaged} />
            )}
          </mesh>
        );
      })}
      <RooftopMechanicals width={p.width * 0.55} y={p.height + 0.05} seed={p.seed} glow={p.glow} isNight={p.isNight} />
      <AntennaSpire height={p.height + 0.1} glow={p.glow} isNight={p.isNight} landmark={p.landmark} />
    </group>
  );
}

export function MetropolisArchetype(props: ArchetypeProps) {
  switch (props.shape) {
    case 'glass-office-tower':
    case 'executive-skyscraper':
      return <CorporateSkyscraper {...props} />;
    case 'innovation-hub':
    case 'creative-studio':
      return <StartupCreative {...props} />;
    case 'data-center':
      return <DataCenterCore {...props} />;
    case 'api-gateway-tower':
    case 'control-center':
      return <NetworkNOC {...props} />;
    case 'research-laboratory':
      return <TwistedSpire {...props} />;
    case 'technology-campus':
      return <TechCampus {...props} />;
    case 'corporate-headquarters':
      return <TwinTowers {...props} />;
    case 'security-fortress':
    case 'observatory-tower':
      return <IndustrialSmart {...props} />;
    default:
      return <CorporateSkyscraper {...props} />;
  }
}
