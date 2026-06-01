import CityScene from '../three/CityScene';
import CityDashboard from '../components/CityDashboard';
import BuildingPanel from '../components/BuildingPanel';
import MonsterPanel from '../components/MonsterPanel';
import AdvisorRobot from '../components/AdvisorRobot';
import QuestPanel from '../components/QuestPanel';
import InsightsPanel from '../components/InsightsPanel';
import ControlBar from '../components/ControlBar';
import CityLegend from '../components/CityLegend';
import RepositoryExplorer from '../components/RepositoryExplorer';
import RepositoryVerificationPanel from '../components/RepositoryVerificationPanel';
import { useAppStore } from '../store/useAppStore';

function MappingCompletenessBanner() {
  const analysis = useAppStore((s) => s.analysis);
  const report = analysis?.mappingReport;
  if (!report || report.isComplete) return null;
  return (
    <div className="absolute top-20 left-1/2 -translate-x-1/2 z-20 pointer-events-none px-4 py-2 rounded-lg border border-amber-500/50 bg-amber-950/90 text-amber-200 text-xs font-mono max-w-lg text-center">
      Repository mapping incomplete: {report.filesFound - report.buildingsCreated} file(s) may be missing from the city.
      Open Repo Mapping for details.
    </div>
  );
}

export default function CityPage() {
  return (
    <div className="relative w-full h-full overflow-hidden">
      <div className="absolute inset-0 z-0">
        <CityScene />
      </div>

      <div className="absolute inset-0 z-10 pointer-events-none">
        <MappingCompletenessBanner />
        <CityDashboard />
        <BuildingPanel />
        <MonsterPanel />
        <AdvisorRobot />
        <QuestPanel />
        <InsightsPanel />
        <RepositoryExplorer />
        <RepositoryVerificationPanel />
        <ControlBar />
        <CityLegend />
      </div>
    </div>
  );
}
