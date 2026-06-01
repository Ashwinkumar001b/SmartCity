export type HealthStatus = 'healthy' | 'warning' | 'critical' | 'ai-generated';
export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';
export type BuildingType = 'file' | 'database' | 'api' | 'utility' | 'config';
export type MonsterType = 'dragon' | 'zombie' | 'ghost' | 'boss' | 'slime';
export type DragonRole = 'swarm' | 'district' | 'rooftop' | 'roadblock';
export type QuestStatus = 'active' | 'completed' | 'locked';
export type LoadingStep =
  | 'scanning'
  | 'dependencies'
  | 'complexity'
  | 'smells'
  | 'building'
  | 'insights'
  | 'complete';

export interface CodeSmell {
  id: string;
  name: string;
  severity: RiskLevel;
  description: string;
  line?: number;
}

export interface Dependency {
  from: string;
  to: string;
  type: 'import' | 'require' | 'dynamic';
}

export interface Contributor {
  name: string;
  avatar: string;
  commits: number;
  filesModified: number;
  email: string;
}

export interface GitCommit {
  hash: string;
  date: string;
  author: string;
  message: string;
  filesChanged: string[];
  linesAdded: number;
  linesRemoved: number;
}

export interface CodeFile {
  id: string;
  name: string;
  path: string;
  extension: string;
  linesOfCode: number;
  complexity: number;
  dependencies: string[];
  dependents: string[];
  codeSmells: CodeSmell[];
  testCoverage: number;
  riskLevel: RiskLevel;
  healthScore: number;
  healthStatus: HealthStatus;
  buildingType: BuildingType;
  lastCommitDate: string;
  topContributor: string;
  isAiGenerated: boolean;
  functions: number;
  districtId: string;
}

export interface District {
  id: string;
  name: string;
  path: string;
  /** Parent folder path for nested sub-districts (from repo tree). */
  parentPath?: string;
  files: CodeFile[];
  totalLoc: number;
  avgComplexity: number;
  healthScore: number;
  position: [number, number];
}

export interface BugMonster {
  id: string;
  type: MonsterType;
  dragonRole?: DragonRole;
  name: string;
  severity: RiskLevel;
  description: string;
  suggestedFix: string;
  fileId: string;
  position: [number, number, number];
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  target: number;
  progress: number;
  xpReward: number;
  badge: string;
  status: QuestStatus;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
}

export interface SmartInsight {
  id: string;
  category: 'strength' | 'weakness' | 'recommendation' | 'risk' | 'debt' | 'refactor';
  title: string;
  description: string;
  priority: RiskLevel;
  affectedFiles?: string[];
}

export interface TimelineSnapshot {
  date: string;
  label: string;
  totalFiles: number;
  totalLoc: number;
  districts: number;
  buildingScales: Record<string, number>;
  newDistricts: string[];
}

export interface RepositoryMetrics {
  totalFiles: number;
  totalLoc: number;
  avgComplexity: number;
  bugCount: number;
  technicalDebt: number;
  codeHealthScore: number;
  testCoverage: number;
  dependencyCount: number;
  circularDependencies: number;
  trends: {
    files: number;
    loc: number;
    complexity: number;
    bugs: number;
    debt: number;
    health: number;
  };
}

export interface BuildingMappingRecord {
  fileId: string;
  fileName: string;
  filePath: string;
  linesOfCode: number;
  complexity: number;
  dependencyCount: number;
  dependentCount: number;
  districtId: string;
}

export interface DistrictMappingValidation {
  districtId: string;
  districtName: string;
  folderPath: string;
  fileCount: number;
  files: string[];
}

export interface MappingWarning {
  code: string;
  message: string;
  severity: 'info' | 'warning' | 'error';
}

export interface RepositoryMappingReport {
  foldersFound: number;
  districtsCreated: number;
  filesFound: number;
  buildingsCreated: number;
  dependenciesFound: number;
  roadsCreated: number;
  issuesFound: number;
  monstersSpawned: number;
  warnings: MappingWarning[];
  districtValidation: DistrictMappingValidation[];
  buildingValidation: BuildingMappingRecord[];
  missingBuildingFileIds: string[];
  missingDistrictPaths: string[];
  unmappedMonsterIds: string[];
  layoutBuildingIds: string[];
  isComplete: boolean;
}

export interface RepositoryAnalysis {
  name: string;
  url?: string;
  analyzedAt: string;
  districts: District[];
  files: CodeFile[];
  dependencies: Dependency[];
  contributors: Contributor[];
  gitHistory: GitCommit[];
  timeline: TimelineSnapshot[];
  monsters: BugMonster[];
  quests: Quest[];
  achievements: Achievement[];
  insights: SmartInsight[];
  metrics: RepositoryMetrics;
  mappingReport?: RepositoryMappingReport;
}

export interface AdvisorMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface CityViewState {
  dayNightMode: 'day' | 'night';
  showDependencies: boolean;
  flyMode: boolean;
  selectedFileId: string | null;
  selectedMonsterId: string | null;
  selectedDistrictId: string | null;
  showRepositoryMapping: boolean;
  timelineIndex: number;
  cameraTarget: [number, number, number] | null;
}

export interface AppState {
  phase: 'landing' | 'loading' | 'city' | 'demo';
  analysis: RepositoryAnalysis | null;
  loadingStep: LoadingStep;
  loadingProgress: number;
  error: string | null;
  cityView: CityViewState;
  advisorMessages: AdvisorMessage[];
  advisorOpen: boolean;
  questsPanelOpen: boolean;
  insightsPanelOpen: boolean;
  repositoryExplorerOpen: boolean;
  repositoryVerificationOpen: boolean;
  /** Folder paths expanded in Repository Explorer (synced with selection). */
  explorerExpandedPaths: string[];
  githubUrl: string;
  playerXp: number;
  playerLevel: number;
}

export interface BuildingProps {
  file: CodeFile;
  position: [number, number, number];
  scale: number;
  selected: boolean;
  onClick: (fileId: string) => void;
}

export interface LocalAIConfig {
  enabled: boolean;
  endpoint: string;
  model: string;
  available: boolean;
}
