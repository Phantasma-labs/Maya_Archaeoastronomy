import React, { Suspense } from 'react';
import type { InstrumentLessonEntry } from '../lessons/registry';
import { ViewportScaler } from '../core/components/ViewportScaler';

interface InstrumentLessonPageProps {
  entry: InstrumentLessonEntry;
}

/**
 * Host for 2D instrument lessons (ADR-002). Same letterboxed 16:9 frame and
 * 1280×720 design space as the 3D host, so every lesson shares one visual
 * grammar — but no canvas, no GLBs and no three.js in this chunk.
 */
export const InstrumentLessonPage: React.FC<InstrumentLessonPageProps> = ({ entry }) => {
  const { InstrumentComponent, config } = entry;
  return (
    <div className="w-screen h-screen overflow-hidden bg-maya-bg relative flex items-center justify-center">
      <div
        className="relative overflow-hidden bg-maya-bg"
        style={{ width: 'min(100%, calc(100vh * 16 / 9))', aspectRatio: '16 / 9' }}
      >
        <Suspense fallback={null}>
          <ViewportScaler>
            <div className="pointer-events-auto absolute inset-0">
              <InstrumentComponent config={config} />
            </div>
          </ViewportScaler>
        </Suspense>
      </div>
    </div>
  );
};
