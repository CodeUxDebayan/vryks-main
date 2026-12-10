import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Experience } from './experience/Experience';

const NotFound = lazy(() => import('./pages/NotFound').then((m) => ({ default: m.NotFoundPage })));
const BrandAudit = lazy(() => import('./pages/BrandAudit'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Terms = lazy(() => import('./pages/Terms'));

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<Experience />} />
          <Route path="/brand-audit" element={<BrandAudit />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
