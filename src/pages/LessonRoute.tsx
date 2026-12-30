import React, { Suspense, lazy } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Clock } from 'lucide-react';
import { getLessonEntry } from '../lessons/registry';

// Each host is its own chunk. The 3D host statically imports SceneCanvas
// (three/drei/R3F); the instrument host must never — that is the whole point
// of ADR-002 (a second lesson kind that ships without the 3D stack).
const SceneLessonPage = lazy(() => import('./LessonPage').then((m) => ({ default: m.LessonPage })));
const InstrumentLessonPage = lazy(() =>
  import('./InstrumentLessonPage').then((m) => ({ default: m.InstrumentLessonPage }))
);

const BackToCatalog: React.FC = () => (
  <Link
    to="/"
    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-maya-gold text-black font-semibold text-xs tracking-wider uppercase hover:brightness-110 transition-all shadow-lg"
  >
    <ArrowLeft className="w-4 h-4" />
    Return to Lesson Catalog
  </Link>
);

/**
 * Route entry for /lesson/:lessonId — resolves the registry entry and hands it
 * to the host that matches its `kind`. Owns the not-found and coming-soon
 * states so neither host needs them.
 */
export const LessonRoute: React.FC = () => {
  const { lessonId = '01' } = useParams<{ lessonId: string }>();
  const entry = getLessonEntry(lessonId);
  const [params] = useSearchParams();

  if (!entry) {
    return (
      <div className="min-h-screen bg-maya-bg text-maya-text flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-full bg-amber-950/40 border border-maya-gold/30 flex items-center justify-center mb-6 text-maya-gold">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h1 className="font-serif text-2xl font-bold text-maya-cream mb-2">Lesson Not Found</h1>
        <p className="text-sm text-maya-textDim max-w-md mb-6">
          Lesson "{lessonId}" is not registered in the lesson catalog.
        </p>
        <BackToCatalog />
      </div>
    );
  }

  if (entry.config.status === 'coming-soon') {
    return (
      <div className="min-h-screen bg-maya-bg text-maya-text flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-full bg-amber-950/40 border border-maya-gold/30 flex items-center justify-center mb-6 text-maya-gold">
          <Clock className="w-8 h-8" />
        </div>
        <h1 className="font-serif text-2xl font-bold text-maya-cream mb-2">{entry.config.title}</h1>
        <p className="text-sm text-maya-textDim max-w-md mb-6">
          This module is still in production — assets and curriculum are being authored.
        </p>
        <BackToCatalog />
      </div>
    );
  }

  return (
    <Suspense fallback={null}>
      {entry.Opening && !params.has('topic') && !params.has('step') ? (
        <entry.Opening key={entry.config.id} />
      ) : entry.kind === 'scene' ? (
        <SceneLessonPage key={entry.config.id} entry={entry} />
      ) : (
        <InstrumentLessonPage key={entry.config.id} entry={entry} />
      )}
    </Suspense>
  );
};
