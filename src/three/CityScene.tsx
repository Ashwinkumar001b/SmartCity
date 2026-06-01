import { Suspense, useMemo, useState, useCallback, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Canvas } from '@react-three/fiber';
import { PerspectiveCamera, Environment } from '@react-three/drei';
import { EffectComposer, Vignette } from '@react-three/postprocessing';
import { useAppStore } from '../store/useAppStore';
import { useCityLayout } from '../hooks/useCityLayout';
import { MonsterField } from './Monster';
import { UrbanEnvironment } from './Environment';
import { DistrictLabels } from './DistrictLabels';
import { OVERVIEW_FOV } from '../utils/cityCamera';
import { CityAtmosphere, CityLighting } from './CityAtmosphere';
import { CameraController } from './CameraController';
import BuildingMesh from './Building';
import { LandmarksField } from './Landmarks';
import { CityTerrain } from './CityTerrain';
import { SkyBridges } from './SkyBridges';
import { PerformanceBridge, buildingDetailAt, buildingLodRef } from './PerformanceBridge';
import { RepositoryMappingDebug } from './RepositoryMappingDebug';
import { DependencyBeamNetwork, type DependencyBeam } from './DependencyBeamNetwork';
import { CityLife } from './CityLife';
import { DistrictGateways } from './DistrictGateways';
import { CentralCodePlaza } from './CentralCodePlaza';

function CitySceneContent() {
  const analysis = useAppStore((s) => s.analysis);
  const { cityView, openRepositoryFile, selectMonster } = useAppStore();
  const {
    buildingPositions,
    buildingHeights,
    buildingTiers,
    visibleFiles,
    worldLayout,
    positionedMonsters,
    maxComplexity,
  } = useCityLayout();
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const lodTick = useRef(0);

  useFrame(() => {
    lodTick.current += 1;
    if (lodTick.current % 12 !== 0) return;
    const map = buildingLodRef.byFileId;
    map.clear();
    visibleFiles.forEach((file) => {
      const pos = buildingPositions.get(file.id);
      const h = buildingHeights.get(file.id);
      if (pos && h) map.set(file.id, buildingDetailAt(pos, h));
    });
  });

  const districtLookup = useMemo(() => {
    const map = new Map<string, { path: string; name: string; theme: string }>();
    if (!analysis) return map;
    analysis.districts.forEach((d) => {
      d.files.forEach((f) => map.set(f.id, { path: d.path, name: d.name, theme: d.path }));
    });
    return map;
  }, [analysis]);

  const fileById = useMemo(() => {
    const m = new Map<string, import('../types').CodeFile>();
    analysis?.files.forEach((f) => m.set(f.id, f));
    return m;
  }, [analysis]);

  const dependencyBeams = useMemo((): DependencyBeam[] => {
    if (!analysis) return [];
    return analysis.dependencies
      .map((dep) => {
        const fromPos = buildingPositions.get(dep.from);
        const toPos = buildingPositions.get(dep.to);
        if (!fromPos || !toPos) return null;
        const fromFile = fileById.get(dep.from);
        const toFile = fileById.get(dep.to);
        const strength =
          1 +
          Math.min(
            6,
            (fromFile?.dependencies.length ?? 0) +
              (toFile?.dependents.length ?? 0) +
              (fromFile?.dependents.length ?? 0) / 2
          );
        const isCircular = analysis.monsters.some(
          (m) => m.dragonRole === 'roadblock' && (m.fileId === dep.from || m.fileId === dep.to)
        );
        return {
          start: fromPos,
          end: toPos,
          isCircular,
          strength,
        };
      })
      .filter(Boolean) as DependencyBeam[];
  }, [analysis, buildingPositions, fileById]);

  const componentsFiles = useMemo(
    () =>
      visibleFiles.filter((f) => {
        const d = districtLookup.get(f.id);
        return d && /component/i.test(d.path);
      }),
    [visibleFiles, districtLookup]
  );

  const handlePointerMissed = useCallback(() => setHoveredId(null), []);

  const handleBuildingClick = useCallback(
    (fileId: string) => {
      openRepositoryFile(fileId);
    },
    [openRepositoryFile]
  );

  if (!analysis) return null;

  const isNight = cityView.dayNightMode === 'night';
  const showBridges = componentsFiles.length > 0 && componentsFiles.length <= 35;
  const showDistrictLabels = visibleFiles.length <= 80;
  const downtown = worldLayout?.downtownCenter ?? [0, 0];

  return (
    <group onPointerMissed={handlePointerMissed}>
      <PerformanceBridge />
      <CityAtmosphere isNight={isNight} />
      <CityLighting isNight={isNight} />

      <Environment preset={isNight ? 'night' : 'city'} environmentIntensity={isNight ? 0.28 : 0.38} background={false} />

      <PerspectiveCamera makeDefault position={[26, 22, 26]} fov={OVERVIEW_FOV} near={0.4} far={180} />
      <CameraController autoRotate={cityView.flyMode} worldLayout={worldLayout} layoutKey={analysis.analyzedAt} />

      <CityTerrain isNight={isNight} worldLayout={worldLayout} />
      <UrbanEnvironment isNight={isNight} districts={analysis.districts} worldLayout={worldLayout} />

      <CentralCodePlaza center={downtown} analysis={analysis} isNight={isNight} />
      <DistrictGateways worldLayout={worldLayout} districts={analysis.districts} isNight={isNight} />

      {worldLayout && <LandmarksField landmarks={worldLayout.landmarks} isNight={isNight} />}

      {showDistrictLabels && (
        <DistrictLabels districts={analysis.districts} worldLayout={worldLayout} />
      )}

      {visibleFiles.map((file) => {
        const pos = buildingPositions.get(file.id);
        const height = buildingHeights.get(file.id);
        const district = districtLookup.get(file.id);
        if (!pos || !height) return null;
        return (
          <BuildingMesh
            key={file.id}
            file={file}
            position={pos}
            height={height}
            districtPath={district?.path}
            districtName={district?.name}
            skylineTier={buildingTiers.get(file.id)}
            maxComplexity={maxComplexity}
            selected={cityView.selectedFileId === file.id}
            hovered={hoveredId === file.id}
            isNight={isNight}
            onClick={() => handleBuildingClick(file.id)}
            onPointerOver={() => setHoveredId(file.id)}
            onPointerOut={() => setHoveredId((id) => (id === file.id ? null : id))}
          />
        );
      })}

      {cityView.showRepositoryMapping && (
        <RepositoryMappingDebug worldLayout={worldLayout} />
      )}

      {showBridges && (
        <SkyBridges
          files={componentsFiles}
          positions={buildingPositions}
          heights={buildingHeights}
          tiers={buildingTiers}
          isNight={isNight}
        />
      )}

      <DependencyBeamNetwork beams={dependencyBeams.slice(0, 120)} glowing={cityView.showDependencies} />

      <CityLife worldLayout={worldLayout} districts={analysis.districts} />

      <MonsterField
        monsters={positionedMonsters}
        selectedId={cityView.selectedMonsterId}
        onSelect={selectMonster}
      />

      <EffectComposer multisampling={0}>
        <Vignette offset={0.45} darkness={isNight ? 0.15 : 0.08} />
      </EffectComposer>
    </group>
  );
}

export function HeroCityScene() {
  return (
    <Canvas dpr={[1, 1]} gl={{ antialias: false }} style={{ background: '#0f1419' }}>
      <CityAtmosphere isNight={false} />
      <CityLighting isNight={false} />
      <PerspectiveCamera makeDefault position={[6, 5, 6]} fov={42} />
    </Canvas>
  );
}

export default function CityScene() {
  return (
    <Canvas
      shadows={false}
      dpr={[1, 1]}
      frameloop="always"
      gl={{
        antialias: false,
        powerPreference: 'high-performance',
        toneMapping: 4,
        toneMappingExposure: 1.02,
      }}
      style={{ width: '100%', height: '100%', touchAction: 'none' }}
    >
      <Suspense fallback={null}>
        <CitySceneContent />
      </Suspense>
    </Canvas>
  );
}
