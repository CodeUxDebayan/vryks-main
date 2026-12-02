import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Home } from './pages/Home';
import { CustomCursor } from './components/CustomCursor';

const HeroPage = lazy(() => import('./pages/HeroPage').then((m) => ({ default: m.HeroPage })));
const EnterStudioPage = lazy(() => import('./pages/EnterStudioPage').then((m) => ({ default: m.EnterStudioPage })));
const FourPillarsPage = lazy(() => import('./pages/FourPillarsPage').then((m) => ({ default: m.FourPillarsPage })));
const ClientsPage = lazy(() => import('./pages/ClientsPage').then((m) => ({ default: m.ClientsPage })));
const WhyChooseUsPage = lazy(() => import('./pages/WhyChooseUsPage').then((m) => ({ default: m.WhyChooseUsPage })));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));

export default function App() {
  return (
    <Router>
      <CustomCursor />
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/hero" element={<HeroPage />} />
          <Route path="/enter-studio" element={<EnterStudioPage />} />
          <Route path="/four-pillars" element={<FourPillarsPage />} />
          <Route path="/clients" element={<ClientsPage />} />
          <Route path="/why-choose-us" element={<WhyChooseUsPage />} />
          <Route path="/404" element={<NotFoundPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </Router>
  );
}
