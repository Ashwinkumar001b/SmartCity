import { useMemo } from 'react';
import type { CodeFile } from '../../types';
import { DistrictArchitectureMesh } from './districtBuildings';
import { getBuildingVariant, getBuildingWidth, getBuildingDepth } from '../../utils/buildingVariants';
import { validateBuildingDimensions } from '../../utils/buildingGeometry';
import { shouldCastBuildingShadow } from '../../utils/cityPerformance';
import type { SkylineTier } from '../../utils/worldGeneration';
import { getBuildingDetailForFile } from '../PerformanceBridge';
import type { BuildingDetail } from '../../utils/cityPerformance';

interface PolygonCityBuildingProps {
  file: CodeFile;
  height: number;
  worldPosition: [number, number, number];
  districtPath?: string;
  districtName?: string;
  skylineTier?: SkylineTier;
  isNight: boolean;
  maxComplexity?: number;
}

export function PolygonCityBuilding({
  file,
  height,
  worldPosition,
  districtPath,
  districtName,
  skylineTier = 'medium',
  isNight,
  maxComplexity = 30,
}: PolygonCityBuildingProps) {
  const detail: BuildingDetail = getBuildingDetailForFile(file.id);
  const variant = useMemo(
    () => getBuildingVariant(file, districtPath, districtName, skylineTier, { maxComplexity }),
    [file, districtPath, districtName, skylineTier, maxComplexity]
  );
  const width = useMemo(() => getBuildingWidth(file, skylineTier), [file, skylineTier]);
  const depth = useMemo(() => getBuildingDepth(file, width), [file, width]);
  const seed = useMemo(() => file.id.split('').reduce((a, c) => a + c.charCodeAt(0), 0), [file.id]);

  const validation = useMemo(
    () => validateBuildingDimensions(width, height, depth),
    [width, height, depth]
  );

  if (!validation.valid) return null;

  const displayHeight = height * (1 - variant.procedural.taper * 0.08);
  const castShadow = shouldCastBuildingShadow(
    skylineTier,
    variant.landmark,
    variant.isKeyLandmark
  );

  if (detail === 'impostor') {
    const baseH = displayHeight * (skylineTier === 'small' ? 0.55 : skylineTier === 'medium' ? 0.72 : 0.88);
    const capH = displayHeight * 0.14;
    return (
      <group>
        <mesh position={[0, baseH / 2, 0]} castShadow={castShadow} receiveShadow>
          <boxGeometry args={[width * 0.88, baseH, depth * 0.88]} />
          <meshStandardMaterial
            color={variant.shellColor}
            emissive={variant.glowColor}
            emissiveIntensity={isNight ? 0.2 : 0.06}
            roughness={0.5}
            metalness={0.12}
            transparent={false}
            opacity={1}
          />
        </mesh>
        {skylineTier !== 'small' && (
          <mesh position={[0, baseH + capH / 2, 0]}>
            <boxGeometry args={[width * 0.72, capH, depth * 0.72]} />
            <meshStandardMaterial
              color={variant.trimColor}
              emissive={variant.glowColor}
              emissiveIntensity={isNight ? 0.35 : 0.1}
            />
          </mesh>
        )}
        {skylineTier === 'anchor' && (
          <mesh position={[0, baseH + capH + 0.15, 0]}>
            <coneGeometry args={[width * 0.2, capH * 1.2, 4]} />
            <meshStandardMaterial color={variant.accentColor} emissive={variant.glowColor} emissiveIntensity={isNight ? 0.5 : 0.15} />
          </mesh>
        )}
      </group>
    );
  }

  return (
    <group>
      <DistrictArchitectureMesh
        architecture={variant.architecture}
        shape={variant.architecture}
        height={displayHeight}
        width={width}
        depth={depth}
        shell={variant.shellColor}
        glass={variant.glassColor}
        trim={variant.trimColor}
        glow={variant.glowColor}
        seed={seed + variant.modelIndex}
        isNight={isNight}
        landmark={variant.landmark}
        damaged={variant.damaged}
        activityIntensity={variant.activityIntensity}
        isKeyLandmark={variant.isKeyLandmark}
        silhouette={variant.silhouette}
        districtTheme={variant.districtTheme}
        detail={detail}
        castShadow={castShadow}
        skylineTier={skylineTier}
        file={file}
      />
    </group>
  );
}
