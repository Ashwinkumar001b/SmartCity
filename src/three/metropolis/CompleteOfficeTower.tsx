import type { BuildingShape } from '../../utils/buildingVariants';
import { FLOOR_HEIGHT } from '../../utils/worldGeneration';
import { GlassFacade } from './Facade';
import { BuildingEntrance } from './BuildingEntrance';
import { RoofCap, RooftopMechanicals } from './RooftopDetail';
import { ConcreteMaterial, SteelMaterial } from './materials';
import { MetropolisArchetype, type ArchetypeProps } from './archetypes';

export interface CompleteOfficeProps extends ArchetypeProps {
  shape: BuildingShape;
}

export function CompleteOfficeTower(props: CompleteOfficeProps) {
  const { height, width, depth, shell, glass, trim, glow, seed, isNight, landmark, damaged, activityIntensity, shape } =
    props;

  if (height < 1.8 || width < 1.2 || depth < 1) return null;

  const floors = Math.max(2, Math.min(20, Math.round(height / FLOOR_HEIGHT)));
  const floorH = height / floors;
  const podiumH = Math.min(1.4, height * 0.08);
  const nightGlow = isNight ? 0.06 + activityIntensity * 0.08 : 0.03;

  const useComplex =
    floors >= 8 &&
    (shape === 'glass-office-tower' ||
      shape === 'data-center' ||
      shape === 'innovation-hub' ||
      shape === 'api-gateway-tower' ||
      shape === 'executive-skyscraper');

  if (useComplex) {
    return <MetropolisArchetype {...props} />;
  }

  return (
    <group>
      <mesh position={[0, podiumH / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width * 1.06, podiumH, depth * 1.06]} />
        <ConcreteMaterial color="#94a3b8" />
      </mesh>

      <BuildingEntrance width={width} depth={depth} glow={glow} isNight={isNight} />

      {Array.from({ length: floors }).map((_, fi) => {
        const y = podiumH + fi * floorH + floorH / 2;
        const taper = 1 - fi * 0.008;
        const fw = width * taper;
        const fd = depth * taper;
        return (
          <group key={fi}>
            <mesh position={[0, y, 0]} castShadow={fi % 3 === 0} receiveShadow>
              <boxGeometry args={[fw * 0.98, floorH * 0.9, fd * 0.98]} />
              <meshStandardMaterial color={shell} roughness={0.5} metalness={0.12} />
            </mesh>
            <GlassFacade
              width={fw}
              height={floorH * 0.85}
              y={y}
              glow={glow}
              seed={seed + fi * 13}
              isNight={isNight}
              litRatio={0.35 + activityIntensity * 0.15}
              damaged={damaged}
            />
            {fi > 0 && (
              <mesh position={[0, y - floorH / 2, 0]}>
                <boxGeometry args={[fw + 0.05, 0.05, fd + 0.05]} />
                <SteelMaterial />
              </mesh>
            )}
          </group>
        );
      })}

      <RoofCap width={width * 0.92} y={height} trim={trim} glow={trim} isNight={isNight} />
      {floors >= 4 && (
        <RooftopMechanicals width={width * 0.65} y={height} seed={seed} glow={trim} isNight={isNight} />
      )}
    </group>
  );
}

export function canRenderCompleteOffice(height: number, width: number, depth: number): boolean {
  return height >= 1.8 && width >= 1.3 && depth >= 1.1;
}
