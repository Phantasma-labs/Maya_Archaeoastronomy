import React, { Suspense, lazy } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useMatch,
  useSearchParams
} from 'react-router-dom';
import { getLessonEntry } from './lessons/registry';
import { LandingPage } from './pages/LandingPage';
import { ViewportGuard } from './core/components/ViewportGuard';

// Route-level code splitting (TECH_DEBT H3): LessonPage pulls in the whole
// three/drei/R3F stack via SceneCanvas. Lazy-loading the route keeps the
// landing page free of the 3D stack — the lesson chunk (and its GLB preload)
// only loads when the user navigates to /lesson/:id.
const LessonRoute = lazy(() =>
  import('./pages/LessonRoute').then((m) => ({ default: m.LessonRoute }))
);

const Credits = lazy(() => import('./pages/Credits'));

function AppViewport({ children }: React.PropsWithChildren) {
  const route = useMatch('/lesson/:lessonId');
  const [params] = useSearchParams();
  const entry = route?.params.lessonId && getLessonEntry(route.params.lessonId);
  // The catalog is responsive, so the back link from a phone opening must reach it.
  if (!route) return <>{children}</>;
  if (
    entry &&
    entry.responsiveOpening &&
    entry.Opening &&
    !params.has('topic') &&
    !params.has('step')
  )
    return <>{children}</>;
  return <ViewportGuard>{children}</ViewportGuard>;
}

export const App: React.FC = () => {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AppViewport>
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/credits" element={<Credits />} />
            <Route path="/lesson/:lessonId" element={<LessonRoute />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </AppViewport>
    </BrowserRouter>
  );
};
