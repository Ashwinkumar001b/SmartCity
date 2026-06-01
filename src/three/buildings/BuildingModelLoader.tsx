import { useMemo, Suspense } from 'react';
import { useLoader } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import { MTLLoader } from 'three/examples/jsm/loaders/MTLLoader.js';
import * as THREE from 'three';
import { getModelDef, getMtlPath, type BuildingModelDef } from '../../config/buildingAssets';
import { enhanceBuildingMaterials, fitModelToFootprint } from './enhanceBuildingMaterials';
import type { HealthStatus } from '../../types';
import { getDistrictNeonAccent, type DistrictTheme } from '../../utils/districtThemes';

function isGltfPath(path: string) {
  return /\.(glb|gltf)$/i.test(path);
}

function useObjScene(path: string) {
  const mtlPath = getMtlPath(path);
  const materials = useLoader(MTLLoader, mtlPath);
  const obj = useLoader(OBJLoader, path, (loader) => {
    materials.preload();
    loader.setMaterials(materials);
  });
  return obj;
}

interface PreparedModelProps {
  path: string;
  def: BuildingModelDef;
  height: number;
  width: number;
  isNight: boolean;
  glowColor: string;
  activityIntensity: number;
  damaged: boolean;
  healthStatus: HealthStatus;
  modelHue?: number;
  districtTheme?: DistrictTheme;
}

function PreparedObjModel({
  path, def, height, width, isNight, glowColor, activityIntensity, damaged,
  healthStatus, modelHue, districtTheme,
}: PreparedModelProps) {
  const source = useObjScene(path);

  const scene = useMemo(() => {
    const clone = source.clone(true);
    enhanceBuildingMaterials(clone, {
      isNight,
      glowColor,
      activityIntensity,
      damaged,
      healthStatus,
      modelHue,
      districtAccent: districtTheme ? getDistrictNeonAccent(districtTheme) : glowColor,
    });
    fitModelToFootprint(clone, height, width, def);
    return clone;
  }, [source, height, width, isNight, glowColor, activityIntensity, damaged, healthStatus, modelHue, districtTheme, def]);

  return <primitive object={scene} />;
}

function PreparedGltfModel({
  path, def, height, width, isNight, glowColor, activityIntensity, damaged,
  healthStatus, modelHue, districtTheme,
}: PreparedModelProps) {
  const { scene: source } = useGLTF(path);

  const scene = useMemo(() => {
    const clone = source.clone(true);
    enhanceBuildingMaterials(clone, {
      isNight,
      glowColor,
      activityIntensity,
      damaged,
      healthStatus,
      modelHue,
      districtAccent: districtTheme ? getDistrictNeonAccent(districtTheme) : glowColor,
    });
    fitModelToFootprint(clone, height, width, def);
    return clone;
  }, [source, height, width, isNight, glowColor, activityIntensity, damaged, healthStatus, modelHue, districtTheme, def]);

  return <primitive object={scene} />;
}

export interface RealisticBuildingModelProps {
  modelId: string;
  height: number;
  width: number;
  isNight: boolean;
  glowColor: string;
  activityIntensity: number;
  damaged: boolean;
  healthStatus: HealthStatus;
  modelHue?: number;
  districtTheme?: DistrictTheme;
}

function RealisticBuildingModelInner({
  modelId, height, width, isNight, glowColor, activityIntensity, damaged,
  healthStatus, modelHue, districtTheme,
}: RealisticBuildingModelProps) {
  const def = getModelDef(modelId);
  const props = {
    path: def.path,
    def,
    height,
    width,
    isNight,
    glowColor,
    activityIntensity,
    damaged,
    healthStatus,
    modelHue,
    districtTheme,
  };

  if (isGltfPath(def.path)) {
    return <PreparedGltfModel {...props} />;
  }
  return <PreparedObjModel {...props} />;
}

export function RealisticBuildingModel(props: RealisticBuildingModelProps) {
  return (
    <Suspense fallback={null}>
      <RealisticBuildingModelInner {...props} />
    </Suspense>
  );
}

export function preloadBuildingCatalog(paths: string[]) {
  paths.forEach((path) => {
    if (isGltfPath(path)) {
      useGLTF.preload(path);
    } else {
      useLoader.preload(MTLLoader, getMtlPath(path));
      useLoader.preload(OBJLoader, path);
    }
  });
}
