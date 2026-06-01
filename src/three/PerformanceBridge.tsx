import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { getBuildingDetail, type BuildingDetail } from '../utils/cityPerformance';

export const cameraWorldRef = { current: new THREE.Vector3() };

export const buildingLodRef = {
  tick: 0,
  byFileId: new Map<string, BuildingDetail>(),
};

export function PerformanceBridge() {
  const { camera } = useThree();
  const vec = useRef(new THREE.Vector3());

  useFrame(() => {
    camera.getWorldPosition(vec.current);
    cameraWorldRef.current.copy(vec.current);
    buildingLodRef.tick += 1;
  });

  return null;
}

const scratch = new THREE.Vector3();

export function distanceToBuilding(worldPosition: [number, number, number], height = 0): number {
  scratch.set(worldPosition[0], worldPosition[1] + height * 0.5, worldPosition[2]);
  return cameraWorldRef.current.distanceTo(scratch);
}

export function buildingDetailAt(worldPosition: [number, number, number], height = 0): BuildingDetail {
  return getBuildingDetail(distanceToBuilding(worldPosition, height));
}

export function getBuildingDetailForFile(fileId: string): BuildingDetail {
  return buildingLodRef.byFileId.get(fileId) ?? 'medium';
}
