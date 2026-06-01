import { useAppStore } from './store/useAppStore';
import LandingPage from './pages/LandingPage';
import LoadingScreen from './components/LoadingScreen';
import CityPage from './pages/CityPage';

export default function App() {
  const phase = useAppStore((s) => s.phase);
  const analysis = useAppStore((s) => s.analysis);

  return (
    <>
      {phase === 'loading' && <LoadingScreen />}
      {phase === 'landing' && <LandingPage />}
      {(phase === 'city' || phase === 'demo') && analysis && <CityPage />}
    </>
  );
}
