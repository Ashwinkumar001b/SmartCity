import { useMemo } from 'react';
import * as THREE from 'three';
import { useAppStore } from '../store/useAppStore';
import type { WorldLayout } from '../utils/worldGeneration';

/** Highlights selected district folder and selected source file when mapping debug is on. */
export function RepositoryMappingDebug({ worldLayout }: { worldLayout: WorldLayout | null }) {
  const showMapping = useAppStore((s) => s.cityView.showRepositoryMapping);
  const selectedDistrictId = useAppStore((s) => s.cityView.selectedDistrictId);
  const selectedFileId = useAppStore((s) => s.cityView.selectedFileId);
  const analysis = useAppStore((s) => s.analysis);

  const districtRing = useMemo(() => {
    if (!showMapping || !worldLayout || !selectedDistrictId || !analysis) return null;
    const block = worldLayout.blocks.find((b) => b.districtId === selectedDistrictId);
    if (!block) return null;
    const [cx, cz] = block.center;
    const r = Math.max(block.width, block.depth) * 0.55 + 1.2;
    return { cx, cz, r };
  }, [showMapping, worldLayout, selectedDistrictId, analysis]);

  const fileMarker = useMemo(() => {
    if (!showMapping || !worldLayout || !selectedFileId) return null;
    const placement = worldLayout.buildings.get(selectedFileId);
    if (!placement) return null;
    return placement.position;
  }, [showMapping, worldLayout, selectedFileId]);

  if (!showMapping) return null;

  return (
    <group>
      {districtRing && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[districtRing.cx, 0.08, districtRing.cz]}>
          <ringGeometry args={[districtRing.r * 0.85, districtRing.r, 48]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.55} side={THREE.DoubleSide} />
        </mesh>
      )}
      {fileMarker && (
        <>
          <mesh position={[fileMarker[0], 0.1, fileMarker[2]]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.1, 1.6, 32]} />
            <meshBasicMaterial color="#a78bfa" transparent opacity={0.7} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[fileMarker[0], 0.05, fileMarker[2]]}>
            <boxGeometry args={[0.2, 0.2, 0.2]} />
            <meshBasicMaterial color="#c4b5fd" />
          </mesh>
        </>
      )}
    </group>
  );
}
