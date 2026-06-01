import { useMemo } from 'react';
import { useAppStore } from '../store/useAppStore';
import {
  getWorldLayout,
  getBuildingSkylineTier,
  type SkylineTier,
} from '../utils/cityLayout';
import { placeMonstersOnWorld } from '../utils/monsterPlacement';
import { computeMaxComplexity, heightFromLoc } from '../utils/metropolisVisuals';
import { buildBuildingVarietyMap } from '../utils/buildingVariety';
import { selectRenderableFiles } from '../utils/cityPerformance';
import type { BugMonster, CodeFile } from '../types';

export function useCityLayout() {
  const analysis = useAppStore((s) => s.analysis);

  return useMemo(() => {
    if (!analysis) {
      return {
        buildingPositions: new Map(),
        buildingHeights: new Map(),
        buildingTiers: new Map<string, SkylineTier>(),
        visibleFiles: [] as CodeFile[],
        positionedMonsters: [] as BugMonster[],
        worldLayout: null,
        ambientBuildings: [] as never[],
        locRange: { min: 0, max: 100 },
        maxComplexity: 30,
      };
    }

    const worldLayout = getWorldLayout(analysis.districts);
    const visibleFiles = selectRenderableFiles(analysis.files);
    buildBuildingVarietyMap(visibleFiles, analysis.districts);
    const maxComplexity = computeMaxComplexity(visibleFiles);
    const locValues = visibleFiles.map((f) => f.linesOfCode);
    const locMin = locValues.length ? Math.min(...locValues) : 1;
    const locMax = locValues.length ? Math.max(...locValues, locMin) : 100;
    const locRange = { min: locMin, max: locMax };

    const buildingPositions = new Map<string, [number, number, number]>();
    const buildingHeights = new Map<string, number>();
    const buildingTiers = new Map<string, SkylineTier>();

    visibleFiles.forEach((file) => {
      const placement = worldLayout.buildings.get(file.id);
      if (!placement) return;

      buildingPositions.set(file.id, placement.position);
      buildingTiers.set(file.id, placement.tier);
      buildingHeights.set(file.id, heightFromLoc(file.linesOfCode, locMin, locMax));
    });

    const positionedMonsters = placeMonstersOnWorld(
      analysis.monsters,
      worldLayout,
      buildingHeights
    );

    return {
      buildingPositions,
      buildingHeights,
      buildingTiers,
      visibleFiles,
      positionedMonsters,
      worldLayout,
      ambientBuildings: worldLayout.ambientBuildings,
      totalBuildings: visibleFiles.length,
      locRange,
      maxComplexity,
    };
  }, [analysis]);
}

export function useSelectedFile() {
  const analysis = useAppStore((s) => s.analysis);
  const selectedFileId = useAppStore((s) => s.cityView.selectedFileId);

  return useMemo(() => {
    if (!analysis || !selectedFileId) return null;
    return analysis.files.find((f) => f.id === selectedFileId) ?? null;
  }, [analysis, selectedFileId]);
}

export function useSelectedMonster() {
  const analysis = useAppStore((s) => s.analysis);
  const selectedMonsterId = useAppStore((s) => s.cityView.selectedMonsterId);

  return useMemo(() => {
    if (!analysis || !selectedMonsterId) return null;
    return analysis.monsters.find((m) => m.id === selectedMonsterId) ?? null;
  }, [analysis, selectedMonsterId]);
}

export function useMetricsTrend() {
  const analysis = useAppStore((s) => s.analysis);
  if (!analysis) return [];

  const { metrics } = analysis;
  return [
    { name: 'Jan', health: 65, complexity: 35, coverage: 55 },
    { name: 'Feb', health: 68, complexity: 33, coverage: 58 },
    { name: 'Mar', health: 70, complexity: 32, coverage: 62 },
    { name: 'Apr', health: metrics.codeHealthScore - 5, complexity: metrics.avgComplexity + 3, coverage: metrics.testCoverage - 5 },
    { name: 'May', health: metrics.codeHealthScore, complexity: metrics.avgComplexity, coverage: metrics.testCoverage },
  ];
}
