import { lazy, Suspense, useEffect } from 'react';
import Navbar from './components/Navbar';
import Loader from './components/Loader';
import { useHashRoute } from './hooks/useHashRoute';

// Each page is its own chunk; the Three.js bundle only loads with 3D pages.
const LandingPage = lazy(() => import('./pages/LandingPage'));
const DeviceLabPage = lazy(() => import('./pages/DeviceLabPage'));
const DetectPage = lazy(() => import('./pages/DetectPage'));
const MethodExplorer = lazy(() => import('./pages/MethodExplorer'));
const ArchitecturePage = lazy(() => import('./pages/ArchitecturePage'));

const TITLES = {
  home: 'BuzzGuard · Real-time Aedes aegypti identification',
  lab: '3D Device Lab · BuzzGuard',
  detect: 'Live Detection · BuzzGuard',
  method: 'Methodology · BuzzGuard',
  architecture: 'System Architecture · BuzzGuard',
};

export default function App() {
  const { page, param } = useHashRoute();

  useEffect(() => {
    document.title = TITLES[page] || TITLES.home;
    window.scrollTo({ top: 0 });
  }, [page]);

  let content;
  switch (page) {
    case 'lab':
      content = <DeviceLabPage />;
      break;
    case 'detect':
      content = <DetectPage />;
      break;
    case 'method':
      content = <MethodExplorer stageId={param || 1} />;
      break;
    case 'architecture':
      content = <ArchitecturePage />;
      break;
    default:
      content = <LandingPage />;
  }

  return (
    <>
      <Navbar page={TITLES[page] ? page : 'home'} />
      <Suspense
        fallback={
          <div className="h-[100svh] pt-16">
            <Loader />
          </div>
        }
      >
        {content}
      </Suspense>
    </>
  );
}
