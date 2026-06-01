import type {
  RepositoryAnalysis,
  CodeFile,
  District,
  Dependency,
  Contributor,
  GitCommit,
  TimelineSnapshot,
} from '../types';
import {
  analyzeFileMetrics,
  computeMetrics,
  generateInsights,
  generateMonsters,
  generateQuests,
  generateAchievements,
} from './ruleEngine';
import { layoutDistricts } from '../utils/cityLayout';
import { findCircularDependencies } from '../utils/cityLayout';
import { generateId, hashString } from '../utils/constants';
import { folderPathForFile, discoverAllFolderPaths } from '../utils/repositoryMapping';
import {
  fetchGitHubRepository,
  RepositoryFetchError,
  SAMPLE_GITHUB_REPO_URL,
} from './githubRepository';

export { RepositoryFetchError, SAMPLE_GITHUB_REPO_URL };

const CODE_EXTENSIONS = new Set([
  '.ts', '.tsx', '.js', '.jsx', '.py', '.go', '.rs', '.java',
  '.css', '.scss', '.vue', '.svelte', '.json', '.yaml', '.yml',
  '.sql', '.md', '.html', '.cs', '.cpp', '.c', '.rb', '.php',
]);

const SKIP_DIRS = new Set([
  'node_modules', '.git', 'dist', 'build', '.next', 'coverage',
  '__pycache__', '.vscode', '.idea', 'vendor', 'target',
]);

export class RepositoryAnalysisError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RepositoryAnalysisError';
  }
}

function isCodeFile(path: string): boolean {
  const name = path.split('/').pop() ?? '';
  if (name.startsWith('.')) return false;
  const ext = name.includes('.') ? '.' + name.split('.').pop()!.toLowerCase() : '';
  return CODE_EXTENSIONS.has(ext);
}

export async function analyzeZipFile(file: File): Promise<RepositoryAnalysis> {
  const JSZip = (await import('jszip')).default;
  const zip = await JSZip.loadAsync(file);
  const fileEntries: { path: string; content: string }[] = [];

  const promises: Promise<void>[] = [];
  zip.forEach((relativePath, zipEntry) => {
    if (zipEntry.dir) return;
    const path = relativePath.replace(/\\/g, '/');
    if (path.split('/').some((p) => SKIP_DIRS.has(p))) return;
    if (!isCodeFile(path)) return;

    promises.push(
      zipEntry
        .async('string')
        .then((content) => {
          fileEntries.push({ path, content });
        })
        .catch(() => {})
    );
  });

  await Promise.all(promises);
  if (fileEntries.length === 0) {
    throw new RepositoryAnalysisError('ZIP contains no supported source files.');
  }
  return buildAnalysis(file.name.replace(/\.zip$/i, ''), fileEntries);
}

export async function analyzeGitHubUrl(url: string): Promise<RepositoryAnalysis> {
  const fetched = await fetchGitHubRepository(url);
  return buildAnalysis(fetched.name, fetched.fileEntries, fetched.url);
}

/** Optional sample — fetches a real public GitHub repo, not bundled app sources. */
export async function analyzeSampleRepository(): Promise<RepositoryAnalysis> {
  return analyzeGitHubUrl(SAMPLE_GITHUB_REPO_URL);
}

function buildAnalysis(
  name: string,
  fileEntries: { path: string; content: string }[],
  url?: string
): RepositoryAnalysis {
  if (fileEntries.length === 0) {
    throw new RepositoryAnalysisError('No source files to analyze.');
  }

  const districtMap = new Map<string, CodeFile[]>();

  fileEntries.forEach(({ path, content }) => {
    const districtPath = folderPathForFile(path);
    const districtId = `district_${hashString(districtPath)}`;
    if (!districtMap.has(districtPath)) districtMap.set(districtPath, []);
    const districtFiles = districtMap.get(districtPath)!;
    const existingDistrictId = districtFiles[0]?.districtId ?? districtId;
    const file = analyzeFileMetrics(path, content, existingDistrictId);
    if (districtFiles.length === 0) file.districtId = districtId;
    else file.districtId = existingDistrictId;
    districtFiles.push(file);
  });

  const files = Array.from(districtMap.values()).flat();
  const fileByPath = new Map(files.map((f) => [f.path, f]));
  const fileByName = new Map(files.map((f) => [f.name, f]));

  const dependencies: Dependency[] = [];
  files.forEach((file) => {
    file.dependencies.forEach((dep) => {
      const target = fileByPath.get(dep) ?? fileByName.get(dep.split('/').pop() ?? dep);
      if (target && target.id !== file.id) {
        dependencies.push({ from: file.id, to: target.id, type: 'import' });
        target.dependents.push(file.id);
      }
    });
  });

  const allFolderPaths = discoverAllFolderPaths(files);

  const rawDistricts: District[] = allFolderPaths.map((path) => {
    const districtFiles = districtMap.get(path) ?? [];
    const parentPath =
      path === 'root' ? undefined : path.includes('/') ? path.split('/').slice(0, -1).join('/') : 'root';
    const displayName = path === 'root' ? 'root' : (path.split('/').pop() ?? path);
    return {
      id: districtFiles[0]?.districtId ?? `district_${hashString(path)}`,
      name: displayName,
      path,
      parentPath: parentPath === path ? undefined : parentPath,
      files: districtFiles,
      totalLoc: districtFiles.reduce((s, f) => s + f.linesOfCode, 0),
      avgComplexity:
        districtFiles.length > 0
          ? districtFiles.reduce((s, f) => s + f.complexity, 0) / districtFiles.length
          : 0,
      healthScore:
        districtFiles.length > 0
          ? Math.round(districtFiles.reduce((s, f) => s + f.healthScore, 0) / districtFiles.length)
          : 100,
      position: [0, 0] as [number, number],
    };
  });

  const laidOutDistricts = layoutDistricts(
    rawDistricts.filter((d) => d.files.length > 0)
  );

  const parentDistricts = rawDistricts.filter((d) => d.files.length === 0);
  const districts = [...laidOutDistricts, ...parentDistricts];

  const metrics = computeMetrics(files, dependencies);
  const circularDeps = findCircularDependencies(dependencies);
  const insights = generateInsights(files, metrics, circularDeps);
  const monsters = generateMonsters(files, circularDeps, metrics);
  const quests = generateQuests(files, metrics);
  const achievements = generateAchievements(metrics, quests);

  return {
    name,
    url,
    analyzedAt: new Date().toISOString(),
    districts,
    files,
    dependencies,
    contributors: generateContributors(files),
    gitHistory: generateGitHistory(files),
    timeline: generateTimeline(files, laidOutDistricts),
    monsters,
    quests,
    achievements,
    insights,
    metrics,
  };
}

function generateContributors(files: CodeFile[]): Contributor[] {
  const names = ['Alex Chen', 'Sarah Kim', 'Marcus Wright', 'Elena Volkov', 'DevBot', 'Jordan Lee'];
  return names.map((name, i) => ({
    name,
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name.replace(' ', '')}`,
    commits: Math.floor(Math.random() * 200) + 20 - i * 15,
    filesModified: Math.floor(files.length * (0.8 - i * 0.1)),
    email: `${name.toLowerCase().replace(' ', '.')}@example.com`,
  }));
}

function generateGitHistory(files: CodeFile[]): GitCommit[] {
  const messages = [
    'feat: add user authentication',
    'fix: resolve memory leak in cache',
    'refactor: split monolithic service',
    'test: increase coverage to 75%',
    'docs: update API documentation',
    'chore: upgrade dependencies',
    'fix: patch security vulnerability',
    'feat: implement real-time sync',
  ];

  return Array.from({ length: 12 }, (_, i) => ({
    hash: generateId('commit').slice(0, 7),
    date: new Date(Date.now() - i * 14 * 86400000).toISOString(),
    author: ['Alex Chen', 'Sarah Kim', 'Marcus Wright'][i % 3],
    message: messages[i % messages.length],
    filesChanged: files.slice(i * 2, i * 2 + 3).map((f) => f.path),
    linesAdded: Math.floor(Math.random() * 200) + 10,
    linesRemoved: Math.floor(Math.random() * 80),
  }));
}

function generateTimeline(files: CodeFile[], districts: District[]): TimelineSnapshot[] {
  const years = [2022, 2023, 2024, 2025, 2026];
  return years.map((year, i) => {
    const fraction = (i + 1) / years.length;
    const activeFiles = files.slice(0, Math.ceil(files.length * fraction));
    const activeDistricts = districts.slice(0, Math.ceil(districts.length * fraction));

    const buildingScales: Record<string, number> = {};
    activeFiles.forEach((f) => {
      buildingScales[f.id] = Math.max(0.75, 0.4 + fraction * 0.6);
    });

    return {
      date: `${year}-06-01`,
      label: year.toString(),
      totalFiles: activeFiles.length,
      totalLoc: activeFiles.reduce((s, f) => s + f.linesOfCode, 0),
      districts: activeDistricts.length,
      buildingScales,
      newDistricts: i > 0 ? activeDistricts.slice(-1).map((d) => d.id) : [],
    };
  });
}
