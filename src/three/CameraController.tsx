import { useRef, useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { useAppStore } from '../store/useAppStore';
import type { WorldLayout } from '../utils/worldGeneration';
import { getCityCameraFrame, OVERVIEW_FOV } from '../utils/cityCamera';

interface CameraControllerProps {
  autoRotate: boolean;
  worldLayout: WorldLayout | null;
  /** Changes when a new repository is loaded — resets default camera */
  layoutKey?: string;
}

export function CameraController({ autoRotate, worldLayout, layoutKey }: CameraControllerProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const cameraTarget = useAppStore((s) => s.cityView.cameraTarget);
  const clearCameraTarget = useAppStore((s) => s.clearCameraTarget);
  const initialized = useRef(false);
  const lastLayoutKey = useRef<string | undefined>(undefined);
  const focusTarget = useRef<THREE.Vector3 | null>(null);
  const focusCamera = useRef<THREE.Vector3 | null>(null);
  const lastFocusKey = useRef<string | null>(null);
  const { camera } = useThree();

  const { maxDistance } = useMemo(() => {
    const frame = getCityCameraFrame(worldLayout);
    return { maxDistance: frame.maxDistance };
  }, [worldLayout]);

  useEffect(() => {
    if (!worldLayout) return;
    if (layoutKey && layoutKey !== lastLayoutKey.current) {
      initialized.current = false;
      lastLayoutKey.current = layoutKey;
      focusTarget.current = null;
      focusCamera.current = null;
      lastFocusKey.current = null;
    }
    if (initialized.current) return;
    initialized.current = true;

    const frame = getCityCameraFrame(worldLayout);
    camera.position.copy(frame.position);

    if ('fov' in camera) {
      const cam = camera as THREE.PerspectiveCamera;
      cam.fov = OVERVIEW_FOV;
      cam.updateProjectionMatrix();
    }

    const controls = controlsRef.current;
    if (controls) {
      controls.target.copy(frame.center);
      controls.update();
    }
  }, [worldLayout, camera, layoutKey]);

  useEffect(() => {
    if (!cameraTarget) {
      focusTarget.current = null;
      focusCamera.current = null;
      lastFocusKey.current = null;
      return;
    }

    const key = cameraTarget.join(',');
    if (key === lastFocusKey.current) return;
    lastFocusKey.current = key;

    const ty = cameraTarget[1];
    const tx = cameraTarget[0];
    const tz = cameraTarget[2];

    focusTarget.current = new THREE.Vector3(tx, ty, tz);

    const dist = 14;
    focusCamera.current = new THREE.Vector3(
      tx + dist * 0.75,
      ty + dist * 0.55,
      tz + dist * 0.75
    );
  }, [cameraTarget]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    const smooth = 1 - Math.exp(-delta * 3.2);

    if (focusTarget.current) {
      controls.target.lerp(focusTarget.current, smooth);
    }

    if (focusCamera.current) {
      camera.position.lerp(focusCamera.current, smooth);
      if (camera.position.distanceTo(focusCamera.current) < 0.35 && focusTarget.current) {
        if (controls.target.distanceTo(focusTarget.current) < 0.25) {
          focusTarget.current = null;
          focusCamera.current = null;
          lastFocusKey.current = null;
          clearCameraTarget();
        }
      }
    }

    controls.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      enableRotate
      enablePan
      enableZoom
      dampingFactor={0.06}
      rotateSpeed={0.5}
      zoomSpeed={0.7}
      panSpeed={0.6}
      maxPolarAngle={Math.PI / 2.15}
      minPolarAngle={0.25}
      minDistance={6}
      maxDistance={maxDistance}
      autoRotate={autoRotate}
      autoRotateSpeed={0.2}
      screenSpacePanning
      mouseButtons={{
        LEFT: THREE.MOUSE.ROTATE,
        MIDDLE: THREE.MOUSE.DOLLY,
        RIGHT: THREE.MOUSE.PAN,
      }}
      touches={{
        ONE: THREE.TOUCH.ROTATE,
        TWO: THREE.TOUCH.DOLLY_PAN,
      }}
    />
  );
}
