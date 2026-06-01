import { memo, useMemo } from 'react';
import type { CodeFile } from '../types';
import { getBuildingVariant, getBuildingWidth } from '../utils/buildingVariants';
import { formatBuildingDisplayName } from '../utils/buildingNames';
import type { SkylineTier } from '../utils/worldGeneration';
import { PolygonCityBuilding } from './buildings/PolygonCityBuilding';
import { BuildingLabel } from './BuildingLabel';
import { BuildingSelectionFX } from './BuildingSelectionFX';

interface BuildingMeshProps {
  file: CodeFile;
  position: [number, number, number];
  height: number;
  selected: boolean;
  hovered: boolean;
  isNight: boolean;
  districtPath?: string;
  districtName?: string;
  skylineTier?: SkylineTier;
  maxComplexity?: number;
  onClick: () => void;
  onPointerOver: () => void;
  onPointerOut: () => void;
}

function InteractionVolume({
  radius, height, onClick, onPointerOver, onPointerOut,
}: {
  radius: number;
  height: number;
  onClick: () => void;
  onPointerOver: () => void;
  onPointerOut: () => void;
}) {
  return (
    <mesh
      visible={false}
      position={[0, height / 2, 0]}
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      onPointerOver={(e) => { e.stopPropagation(); onPointerOver(); }}
      onPointerOut={onPointerOut}
    >
      <cylinderGeometry args={[radius, radius, height, 8]} />
    </mesh>
  );
}

function BuildingMeshInner({
  file, position, height, selected, hovered, isNight,
  districtPath, districtName, skylineTier = 'medium', maxComplexity = 30,
  onClick, onPointerOver, onPointerOut,
}: BuildingMeshProps) {
  const variant = useMemo(
    () => getBuildingVariant(file, districtPath, districtName, skylineTier, { maxComplexity }),
    [file, districtPath, districtName, skylineTier, maxComplexity]
  );
  const width = useMemo(
    () => getBuildingWidth(file, skylineTier, variant.isKeyLandmark),
    [file, skylineTier, variant.isKeyLandmark]
  );
  const displayName = useMemo(() => formatBuildingDisplayName(file), [file]);
  const pickRadius = Math.max(width, 1.2) * 0.55;
  const scale = selected || hovered ? 1.03 : 1;

  if (height < 1.2) return null;

  return (
    <group position={position} rotation={[0, variant.rotation, 0]} scale={scale}>
      <InteractionVolume
        radius={pickRadius}
        height={height}
        onClick={onClick}
        onPointerOver={onPointerOver}
        onPointerOut={onPointerOut}
      />

      <PolygonCityBuilding
        file={file}
        height={height}
        worldPosition={position}
        districtPath={districtPath}
        districtName={districtName}
        skylineTier={skylineTier}
        isNight={isNight}
        maxComplexity={maxComplexity}
      />

      {(selected || hovered) && (
        <BuildingLabel
          text={displayName}
          y={height + (variant.isKeyLandmark ? 1.2 : 0.55)}
          accent={variant.accentColor}
          selected={selected}
          hovered={hovered}
          file={file}
          tier={skylineTier}
          worldPosition={position}
        />
      )}

      <BuildingSelectionFX
        width={width}
        height={height}
        color={variant.accentColor}
        active={selected || hovered}
        pulse={selected}
      />

      {variant.isKeyLandmark && (
        <mesh position={[0, height + 0.25, 0]}>
          <boxGeometry args={[0.14, 0.14, 0.14]} />
          <meshBasicMaterial color={variant.accentColor} />
        </mesh>
      )}
    </group>
  );
}

const BuildingMesh = memo(BuildingMeshInner);
export default BuildingMesh;
