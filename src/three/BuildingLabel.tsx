import { useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { CodeFile } from '../types';
import type { SkylineTier } from '../utils/worldGeneration';
import { getLabelLodLevel, shouldShowBuildingLabel } from '../utils/labelLod';
import { isLandmarkLabelTarget } from '../utils/landmarkFiles';

interface BuildingLabelProps {
  text: string;
  y: number;
  accent: string;
  selected: boolean;
  hovered: boolean;
  file: CodeFile;
  tier: SkylineTier;
  worldPosition: [number, number, number];
}

/** Camera-facing label with distance LOD (40% smaller than prior revision) */
export function BuildingLabel({
  text,
  y,
  accent,
  selected,
  hovered,
  file,
  tier,
  worldPosition,
}: BuildingLabelProps) {
  const groupRef = useRef<THREE.Group>(null);
  const { camera } = useThree();
  const [visible, setVisible] = useState(selected || hovered);
  const worldVec = useRef(new THREE.Vector3(...worldPosition));
  const tick = useRef(0);
  const lastShow = useRef(visible);

  useFrame(() => {
    if (!groupRef.current) return;
    groupRef.current.lookAt(camera.position);
    worldVec.current.set(worldPosition[0], worldPosition[1] + y, worldPosition[2]);
    const dist = camera.position.distanceTo(worldVec.current);
    const scale = THREE.MathUtils.clamp(0.7 + dist * 0.02, 0.75, 1.8);
    groupRef.current.scale.setScalar(scale);

    tick.current += 1;
    if (tick.current % 6 !== 0 && !selected && !hovered) return;

    const lod = getLabelLodLevel(dist);
    const show = shouldShowBuildingLabel(lod, file, tier, selected, hovered, dist);
    if (show !== lastShow.current) {
      lastShow.current = show;
      setVisible(show);
    }
  });

  if (!visible) return null;

  const isKey = isLandmarkLabelTarget(file, tier);
  const fontSize = selected ? 16 : isKey ? 14 : 12;

  return (
    <group ref={groupRef} position={[0, y, 0]}>
      <Html center transform sprite distanceFactor={8} zIndexRange={[100, 0]} style={{ pointerEvents: 'none' }}>
        <div
          style={{
            fontSize,
            fontWeight: 700,
            fontFamily: "'Cinzel', 'Orbitron', serif",
            color: '#fff8f0',
            textShadow: `0 0 10px ${accent}, 0 0 18px ${accent}66`,
            background: 'linear-gradient(135deg, rgba(12, 8, 28, 0.92), rgba(28, 16, 48, 0.88))',
            backdropFilter: 'blur(8px)',
            padding: selected ? '6px 12px' : '5px 10px',
            borderRadius: 5,
            border: `${isKey ? 2 : 1.5}px solid ${accent}`,
            boxShadow: `0 0 ${isKey ? 20 : 14}px ${accent}${isKey ? '88' : '55'}`,
            whiteSpace: 'nowrap',
            letterSpacing: '0.05em',
          }}
        >
          {text}
        </div>
      </Html>
    </group>
  );
}
