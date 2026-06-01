import type {
  CodeFile,
  District,
  RepositoryAnalysis,
  RepositoryMappingReport,
  MappingWarning,
  DistrictMappingValidation,
  BuildingMappingRecord,
} from '../types';
import type { WorldLayout } from './worldGeneration';

/** Parent folder path for a file (same rule as analyzer). */
export function folderPathForFile(filePath: string): string {
  const parts = filePath.replace(/\\/g, '/').split('/');
  if (parts.length <= 1) return 'root';
  return parts.slice(0, -1).join('/') || 'root';
}

/** Immediate parent folder of each file (districts that contain buildings). */
export function discoverFolderPaths(files: CodeFile[]): string[] {
  const folders = new Set<string>();
  files.forEach((f) => folders.add(folderPathForFile(f.path)));
  return [...folders].sort();
}

/** Every folder in the repository tree (including nested sub-districts). */
export function discoverAllFolderPaths(files: CodeFile[]): string[] {
  const folders = new Set<string>();
  files.forEach((f) => {
    const normalized = f.path.replace(/\\/g, '/');
    const parts = normalized.split('/');
    for (let i = 1; i < parts.length; i++) {
      const folder = parts.slice(0, i).join('/');
      if (folder) folders.add(folder);
    }
    if (parts.length === 1) folders.add('root');
  });
  if (folders.size === 0) folders.add('root');
  return [...folders].sort();
}

export function countIssues(analysis: RepositoryAnalysis): number {
  const smellCount = analysis.files.reduce((s, f) => s + f.codeSmells.length, 0);
  const circular = analysis.metrics.circularDependencies;
  return smellCount + circular;
}

export function buildBuildingRecords(files: CodeFile[]): BuildingMappingRecord[] {
  return files.map((f) => ({
    fileId: f.id,
    fileName: f.name,
    filePath: f.path,
    linesOfCode: f.linesOfCode,
    complexity: f.complexity,
    dependencyCount: f.dependencies.length,
    dependentCount: f.dependents.length,
    districtId: f.districtId,
  }));
}

export function computeRepositoryMappingReport(
  analysis: RepositoryAnalysis,
  worldLayout: WorldLayout | null,
  renderedFileIds: Set<string>,
  renderedRoadCount: number,
  placedMonsterIds: Set<string>
): RepositoryMappingReport {
  const foldersFound = discoverAllFolderPaths(analysis.files).length;
  const districtsCreated = analysis.districts.length;
  const filesFound = analysis.files.length;
  const buildingsCreated = renderedFileIds.size;
  const dependenciesFound = analysis.dependencies.length;
  const roadsCreated = renderedRoadCount;
  const issuesFound = countIssues(analysis);
  const monstersSpawned = placedMonsterIds.size;

  const warnings: MappingWarning[] = [];

  const missingBuildingFileIds = analysis.files
    .filter((f) => !renderedFileIds.has(f.id))
    .map((f) => f.id);

  if (filesFound !== buildingsCreated) {
    warnings.push({
      code: 'files_buildings_mismatch',
      message: `${filesFound - buildingsCreated} file(s) were not represented in the city.`,
      severity: 'error',
    });
  }

  if (foldersFound !== districtsCreated) {
    warnings.push({
      code: 'folders_districts_mismatch',
      message: `${Math.abs(foldersFound - districtsCreated)} folder(s) and district(s) do not align.`,
      severity: foldersFound > districtsCreated ? 'error' : 'warning',
    });
  }

  const districtPaths = new Set(analysis.districts.map((d) => d.path));
  const missingDistrictPaths = discoverAllFolderPaths(analysis.files).filter((p) => !districtPaths.has(p));

  if (dependenciesFound !== roadsCreated) {
    warnings.push({
      code: 'dependencies_roads_mismatch',
      message: `${dependenciesFound - roadsCreated} dependency link(s) could not be drawn (missing building placement).`,
      severity: 'warning',
    });
  }

  const unmappedMonsterIds = analysis.monsters
    .filter((m) => !placedMonsterIds.has(m.id))
    .map((m) => m.id);

  if (issuesFound > 0 && monstersSpawned < analysis.monsters.length) {
    warnings.push({
      code: 'monsters_placement',
      message: `${analysis.monsters.length - monstersSpawned} monster(s) could not be placed near a building.`,
      severity: 'warning',
    });
  }

  const districtValidation: DistrictMappingValidation[] = analysis.districts.map((d) => ({
    districtId: d.id,
    districtName: d.name,
    folderPath: d.path,
    fileCount: d.files.length,
    files: d.files.map((f) => f.name),
  }));

  const buildingValidation = buildBuildingRecords(analysis.files);

  const layoutBuildingIds = worldLayout
    ? [...worldLayout.buildings.keys()]
    : [];

  const isComplete =
    missingBuildingFileIds.length === 0 &&
    missingDistrictPaths.length === 0 &&
    unmappedMonsterIds.length === 0 &&
    filesFound === buildingsCreated &&
    foldersFound === districtsCreated;

  return {
    foldersFound,
    districtsCreated,
    filesFound,
    buildingsCreated,
    dependenciesFound,
    roadsCreated,
    issuesFound,
    monstersSpawned,
    warnings,
    districtValidation,
    buildingValidation,
    missingBuildingFileIds,
    missingDistrictPaths,
    unmappedMonsterIds,
    layoutBuildingIds,
    isComplete,
  };
}
