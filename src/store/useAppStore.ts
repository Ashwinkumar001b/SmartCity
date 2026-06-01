import { create } from 'zustand';
import type { AppState, LoadingStep, RepositoryAnalysis, AdvisorMessage } from '../types';
import {
  analyzeZipFile,
  analyzeGitHubUrl,
  analyzeSampleRepository,
  RepositoryAnalysisError,
} from '../services/analyzer';
import { RepositoryFetchError } from '../services/githubRepository';
import { getAdvisorResponse, checkLocalAIAvailability } from '../services/localAI';
import { generateId } from '../utils/constants';
import { getWorldLayout } from '../utils/cityLayout';
import { computeRepositoryMappingReport } from '../utils/repositoryMapping';
import { placeMonstersOnWorld } from '../utils/monsterPlacement';
import { heightFromLoc } from '../utils/metropolisVisuals';
import { folderPathsToReveal } from '../utils/repoTree';

interface AppActions {
  setGithubUrl: (url: string) => void;
  setPhase: (phase: AppState['phase']) => void;
  setLoadingStep: (step: LoadingStep, progress: number) => void;
  analyzeFromZip: (file: File) => Promise<void>;
  analyzeFromGitHub: (url: string) => Promise<void>;
  loadSampleRepo: () => Promise<void>;
  selectFile: (fileId: string | null) => void;
  focusOnBuilding: (fileId: string) => void;
  clearCameraTarget: () => void;
  selectMonster: (monsterId: string | null) => void;
  toggleDayNight: () => void;
  toggleDependencies: () => void;
  toggleFlyMode: () => void;
  setTimelineIndex: (index: number) => void;
  toggleAdvisor: () => void;
  toggleQuestsPanel: () => void;
  toggleInsightsPanel: () => void;
  toggleRepositoryExplorer: () => void;
  setRepositoryExplorerOpen: (open: boolean) => void;
  toggleExplorerFolder: (folderPath: string) => void;
  toggleRepositoryVerification: () => void;
  toggleRepositoryMapping: () => void;
  selectDistrict: (districtId: string | null) => void;
  openRepositoryFile: (fileId: string) => void;
  askAdvisor: (question: string) => Promise<void>;
  addXp: (amount: number) => void;
  reset: () => void;
}

const LOADING_SEQUENCE: { step: LoadingStep; progress: number; delay: number }[] = [
  { step: 'scanning', progress: 15, delay: 600 },
  { step: 'dependencies', progress: 30, delay: 700 },
  { step: 'complexity', progress: 45, delay: 600 },
  { step: 'smells', progress: 60, delay: 700 },
  { step: 'building', progress: 80, delay: 900 },
  { step: 'insights', progress: 95, delay: 600 },
  { step: 'complete', progress: 100, delay: 400 },
];

const initialCityView = {
  dayNightMode: 'day' as const,
  showDependencies: true,
  flyMode: false,
  selectedFileId: null,
  selectedMonsterId: null,
  selectedDistrictId: null,
  showRepositoryMapping: false,
  timelineIndex: 4,
  cameraTarget: null,
};

export const useAppStore = create<AppState & AppActions>((set, get) => ({
  phase: 'landing',
  analysis: null,
  loadingStep: 'scanning',
  loadingProgress: 0,
  error: null,
  cityView: initialCityView,
  advisorMessages: [],
  advisorOpen: false,
  questsPanelOpen: false,
  insightsPanelOpen: false,
  repositoryExplorerOpen: false,
  repositoryVerificationOpen: false,
  explorerExpandedPaths: [] as string[],
  githubUrl: '',
  playerXp: 0,
  playerLevel: 1,

  setGithubUrl: (url) => set({ githubUrl: url }),
  setPhase: (phase) => set({ phase }),

  setLoadingStep: (step, progress) => set({ loadingStep: step, loadingProgress: progress }),

  analyzeFromZip: async (file) => {
    set({
      phase: 'loading',
      error: null,
      analysis: null,
      loadingStep: 'scanning',
      loadingProgress: 0,
      explorerExpandedPaths: [],
      githubUrl: '',
    });
    try {
      await runLoadingSequence();
      const analysis = await analyzeZipFile(file);
      await finishAnalysis(analysis, set);
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'Failed to analyze ZIP', phase: 'landing' });
    }
  },

  analyzeFromGitHub: async (url) => {
    set({
      phase: 'loading',
      error: null,
      analysis: null,
      loadingStep: 'scanning',
      loadingProgress: 0,
      githubUrl: url,
      explorerExpandedPaths: [],
      cityView: initialCityView,
    });
    try {
      await runLoadingSequence();
      const analysis = await analyzeGitHubUrl(url);
      await finishAnalysis(analysis, set);
    } catch (err) {
      const message =
        err instanceof RepositoryFetchError ||
        err instanceof RepositoryAnalysisError
          ? err.message
          : err instanceof Error
            ? err.message
            : 'Failed to analyze repository';
      set({ error: message, phase: 'landing', analysis: null });
    }
  },

  loadSampleRepo: async () => {
    set({
      phase: 'loading',
      error: null,
      analysis: null,
      loadingStep: 'scanning',
      loadingProgress: 0,
      explorerExpandedPaths: [],
    });
    try {
      await runLoadingSequence();
      const analysis = await analyzeSampleRepository();
      set({ githubUrl: analysis.url ?? '' });
      await finishAnalysis(analysis, set);
    } catch (err) {
      const message =
        err instanceof RepositoryFetchError || err instanceof RepositoryAnalysisError
          ? err.message
          : err instanceof Error
            ? err.message
            : 'Failed to load sample repository';
      set({ error: message, phase: 'landing', analysis: null });
    }
  },

  selectFile: (fileId) =>
    set((s) => {
      if (!fileId) {
        return {
          cityView: { ...s.cityView, selectedFileId: null },
        };
      }
      const file = s.analysis?.files.find((f) => f.id === fileId);
      return {
        cityView: { ...s.cityView, selectedFileId: fileId, selectedMonsterId: null },
        explorerExpandedPaths: file ? folderPathsToReveal(file.path) : s.explorerExpandedPaths,
        repositoryExplorerOpen: true,
      };
    }),

  focusOnBuilding: (fileId) =>
    set((s) => {
      if (!s.analysis) return s;
      const file = s.analysis.files.find((f) => f.id === fileId);
      const world = getWorldLayout(s.analysis.districts);
      const placement = world.buildings.get(fileId);
      if (!placement) return s;

      const locs = s.analysis.files.map((f) => f.linesOfCode);
      const locMin = locs.length ? Math.min(...locs) : 1;
      const locMax = locs.length ? Math.max(...locs, locMin) : 100;
      const bHeight = file ? heightFromLoc(file.linesOfCode, locMin, locMax) : 6;
      const [tx, , tz] = placement.position;

      return {
        cityView: {
          ...s.cityView,
          selectedFileId: fileId,
          selectedMonsterId: null,
          cameraTarget: [tx, bHeight * 0.45 + 2, tz] as [number, number, number],
        },
        explorerExpandedPaths: file ? folderPathsToReveal(file.path) : s.explorerExpandedPaths,
        repositoryExplorerOpen: true,
      };
    }),

  clearCameraTarget: () =>
    set((s) => ({
      cityView: { ...s.cityView, cameraTarget: null },
    })),

  selectMonster: (monsterId) =>
    set((s) => ({
      cityView: { ...s.cityView, selectedMonsterId: monsterId, selectedFileId: null },
    })),

  toggleDayNight: () =>
    set((s) => ({
      cityView: {
        ...s.cityView,
        dayNightMode: s.cityView.dayNightMode === 'day' ? 'night' : 'day',
      },
    })),

  toggleDependencies: () =>
    set((s) => ({
      cityView: { ...s.cityView, showDependencies: !s.cityView.showDependencies },
    })),

  toggleFlyMode: () =>
    set((s) => ({
      cityView: { ...s.cityView, flyMode: !s.cityView.flyMode },
    })),

  setTimelineIndex: (index) =>
    set((s) => ({ cityView: { ...s.cityView, timelineIndex: index } })),

  toggleAdvisor: () => set((s) => ({ advisorOpen: !s.advisorOpen })),
  toggleQuestsPanel: () => set((s) => ({ questsPanelOpen: !s.questsPanelOpen })),
  toggleInsightsPanel: () => set((s) => ({ insightsPanelOpen: !s.insightsPanelOpen })),

  toggleRepositoryExplorer: () =>
    set((s) => ({ repositoryExplorerOpen: !s.repositoryExplorerOpen })),

  setRepositoryExplorerOpen: (open) => set({ repositoryExplorerOpen: open }),

  toggleExplorerFolder: (folderPath) =>
    set((s) => {
      const next = new Set(s.explorerExpandedPaths);
      if (next.has(folderPath)) next.delete(folderPath);
      else next.add(folderPath);
      return { explorerExpandedPaths: [...next] };
    }),

  toggleRepositoryVerification: () =>
    set((s) => ({ repositoryVerificationOpen: !s.repositoryVerificationOpen })),

  toggleRepositoryMapping: () =>
    set((s) => ({
      cityView: {
        ...s.cityView,
        showRepositoryMapping: !s.cityView.showRepositoryMapping,
      },
    })),

  selectDistrict: (districtId) =>
    set((s) => {
      if (!districtId) {
        return {
          cityView: {
            ...s.cityView,
            selectedDistrictId: null,
            cameraTarget: null,
          },
        };
      }
      if (!s.analysis) return s;
      const world = getWorldLayout(s.analysis.districts);
      const block = world.blocks.find((b) => b.districtId === districtId);
      const district = s.analysis.districts.find((d) => d.id === districtId);
      const pos = block?.center ?? district?.position ?? [0, 0];
      return {
        cityView: {
          ...s.cityView,
          selectedDistrictId: districtId,
          selectedFileId: null,
          selectedMonsterId: null,
          cameraTarget: [pos[0], 2, pos[1]] as [number, number, number],
          showRepositoryMapping: true,
        },
      };
    }),

  openRepositoryFile: (fileId) => {
    get().focusOnBuilding(fileId);
  },

  askAdvisor: async (question) => {
    const { analysis } = get();
    if (!analysis) return;

    const userMsg: AdvisorMessage = {
      id: generateId('msg'),
      role: 'user',
      content: question,
      timestamp: Date.now(),
    };

    set((s) => ({ advisorMessages: [...s.advisorMessages, userMsg] }));

    const { response } = await getAdvisorResponse(question, analysis);

    const assistantMsg: AdvisorMessage = {
      id: generateId('msg'),
      role: 'assistant',
      content: response,
      timestamp: Date.now(),
    };

    set((s) => ({ advisorMessages: [...s.advisorMessages, assistantMsg] }));
  },

  addXp: (amount) =>
    set((s) => {
      const newXp = s.playerXp + amount;
      const newLevel = Math.floor(newXp / 1000) + 1;
      return { playerXp: newXp, playerLevel: newLevel };
    }),

  reset: () =>
    set({
      phase: 'landing',
      analysis: null,
      error: null,
      cityView: initialCityView,
      advisorMessages: [],
      advisorOpen: false,
      questsPanelOpen: false,
      insightsPanelOpen: false,
      repositoryExplorerOpen: false,
      repositoryVerificationOpen: false,
      explorerExpandedPaths: [],
      playerXp: 0,
      playerLevel: 1,
    }),
}));

async function runLoadingSequence(): Promise<void> {
  for (const { step, progress, delay } of LOADING_SEQUENCE) {
    useAppStore.getState().setLoadingStep(step, progress);
    await new Promise((r) => setTimeout(r, delay));
  }
}

async function finishAnalysis(
  analysis: RepositoryAnalysis,
  set: (partial: Partial<AppState>) => void
): Promise<void> {
  if (!analysis.files.length) {
    set({
      error: 'Repository has no analyzable source files. The city was not generated.',
      phase: 'landing',
      analysis: null,
    });
    return;
  }

  await checkLocalAIAvailability();

  const worldLayout = getWorldLayout(analysis.districts);
  const renderedFileIds = new Set(worldLayout.buildings.keys());
  const locs = analysis.files.map((f) => f.linesOfCode);
  const locMin = Math.min(...locs);
  const locMax = Math.max(...locs, locMin);
  const buildingHeights = new Map<string, number>();
  analysis.files.forEach((file) => {
    if (renderedFileIds.has(file.id)) {
      buildingHeights.set(file.id, heightFromLoc(file.linesOfCode, locMin, locMax));
    }
  });
  const positionedMonsters = placeMonstersOnWorld(
    analysis.monsters,
    worldLayout,
    buildingHeights
  );
  const placedMonsterIds = new Set(positionedMonsters.map((m) => m.id));
  const roadsCreated = analysis.dependencies.filter(
    (d) => renderedFileIds.has(d.from) && renderedFileIds.has(d.to)
  ).length;

  const mappingReport = computeRepositoryMappingReport(
    analysis,
    worldLayout,
    renderedFileIds,
    roadsCreated,
    placedMonsterIds
  );

  const lastTimeline = Math.max(0, analysis.timeline.length - 1);
  set({
    analysis: { ...analysis, mappingReport },
    phase: 'city',
    loadingStep: 'complete',
    loadingProgress: 100,
    playerXp: 100,
    cityView: {
      ...initialCityView,
      timelineIndex: lastTimeline,
      showDependencies: true,
    },
    advisorMessages: [
      {
        id: generateId('msg'),
        role: 'assistant',
        content: `🏙️ Welcome to **${analysis.name}**! ${analysis.metrics.totalFiles} source files → ${analysis.metrics.totalFiles} unique skyscrapers across ${analysis.districts.length} districts. Health score: **${analysis.metrics.codeHealthScore}/100**.`,
        timestamp: Date.now(),
      },
    ],
  });
}
