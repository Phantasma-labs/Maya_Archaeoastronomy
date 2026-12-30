import React, { lazy } from 'react';
import {
  AtmosphereSample,
  InstrumentLessonConfig,
  LessonConfig,
  LessonMeta,
  SkyKeyframe
} from '../core/types/lesson.types';
import { lesson01Config } from './lesson01/config';
import { lesson02Config } from './lesson02/config';
import { lesson03Config } from './lesson03/config';
import { lesson04Config } from './lesson04/config';
import { lesson05Config } from './lesson05/config';
import { lesson06Config } from './lesson06/config';

// Route-level code splitting (TECH_DEBT H3): the scene/overlay modules pull in
// the whole three/drei/R3F stack and preload the lesson GLBs at module scope.
// Lazy-loading them keeps the landing page free of the 3D stack — importing
// this registry (as LandingPage does) only loads the small config modules.
// Instrument hosts stay DOM/SVG. A separately loaded opening can opt into 3D.
const Lesson01Scene = lazy(() =>
  import('./lesson01/Lesson01Scene').then((m) => ({ default: m.Lesson01Scene }))
);
const Lesson01Overlay = lazy(() =>
  import('./lesson01/Lesson01Overlay').then((m) => ({ default: m.Lesson01Overlay }))
);

const Lesson06Scene = lazy(() =>
  import('./lesson06/Lesson06Scene').then((m) => ({ default: m.Lesson06Scene }))
);
const Lesson06Overlay = lazy(() =>
  import('./lesson06/Lesson06Overlay').then((m) => ({ default: m.Lesson06Overlay }))
);

const Lesson02Instrument = lazy(() =>
  import('./lesson02/Lesson02Instrument').then((m) => ({ default: m.Lesson02Instrument }))
);

const Lesson03Instrument = lazy(() =>
  import('./lesson03/Lesson03Instrument').then((m) => ({ default: m.Lesson03Instrument }))
);

const Lesson04Instrument = lazy(() =>
  import('./lesson04/Lesson04Instrument').then((m) => ({ default: m.Lesson04Instrument }))
);

const Lesson05Instrument = lazy(() =>
  import('./lesson05/Lesson05Instrument').then((m) => ({ default: m.Lesson05Instrument }))
);

/** A 3D scene lesson (R3F canvas + overlay). */
export interface SceneLessonEntry {
  kind: 'scene';
  responsiveOpening?: boolean;
  config: LessonConfig;
  /** Optional standalone opening. Topic and step links still use the full lesson host. */
  Opening?: React.ComponentType;
  SceneComponent: React.ComponentType<{
    config: LessonConfig;
    /** Derived sample of the Atmosphere Timeline at the current slider position. */
    atmosphere: AtmosphereSample;
    /** Selected topic id (lets a scene pick a per-topic presentation). */
    topicId: string;
    /** Continuous slider position — the sky position or, for tour topics, the tour step. */
    position: number;
  }>;
  OverlayComponent?: React.ComponentType<{
    config: LessonConfig;
    /** Continuous slider position in [1, N] over environment.skyTimeline. */
    sliderPosition: number;
    /** Live scrubbing updates (drag / keyboard nudges). */
    onSliderPositionChange: (position: number) => void;
    /** Step-marker clicks — the overlay animates the ~0.6 s sweep. */
    onStepSelect: (step: number) => void;
    /** Controlled selected topic id (lifted to LessonPage for slider reset). */
    selectedTopicId: string;
    /** Topic selection callback — parent resets the timeline position. */
    onSelectTopic: (id: string) => void;
    /** Active skyTimeline: the selected topic's own, or the lesson default. */
    skyTimeline: SkyKeyframe[];
  }>;
}

/** A 2D instrument lesson (DOM/SVG only — never imports three). */
export interface InstrumentLessonEntry {
  kind: 'instrument';
  Opening?: React.ComponentType;
  responsiveOpening?: boolean;
  config: InstrumentLessonConfig;
  InstrumentComponent: React.ComponentType<{ config: InstrumentLessonConfig }>;
}

export type LessonEntry = SceneLessonEntry | InstrumentLessonEntry;

/**
 * Global Lesson Registry
 * Adding a new lesson requires only registering its entry here.
 */
export const LESSON_REGISTRY: Record<string, LessonEntry> = {
  '01': {
    kind: 'scene',
    config: lesson01Config,
    Opening: lazy(() => import('./lesson01/Opening')),
    responsiveOpening: true,
    SceneComponent: Lesson01Scene,
    OverlayComponent: Lesson01Overlay
  },
  '02': {
    kind: 'instrument',
    config: lesson02Config,
    Opening: lazy(() => import('./lesson02/Opening')),
    responsiveOpening: true,
    InstrumentComponent: Lesson02Instrument
  },
  '03': {
    kind: 'instrument',
    config: lesson03Config,
    Opening: lazy(() => import('./lesson03/Opening')),
    responsiveOpening: true,
    InstrumentComponent: Lesson03Instrument
  },
  '04': {
    kind: 'instrument',
    config: lesson04Config,
    Opening: lazy(() => import('./lesson04/Opening')),
    responsiveOpening: true,
    InstrumentComponent: Lesson04Instrument
  },
  '05': {
    kind: 'instrument',
    config: lesson05Config,
    Opening: lazy(() => import('./lesson05/Opening')),
    responsiveOpening: true,
    InstrumentComponent: Lesson05Instrument
  },
  '06': {
    kind: 'scene',
    config: lesson06Config,
    Opening: lazy(() => import('./lesson06/Opening')),
    responsiveOpening: true,
    SceneComponent: Lesson06Scene,
    OverlayComponent: Lesson06Overlay
  }
};

/**
 * Fetch all registered lessons for the catalog/landing page
 */
export function getAllLessons(): LessonMeta[] {
  return Object.values(LESSON_REGISTRY).map((entry) => entry.config);
}

/**
 * Find a lesson entry by ID or slug (e.g., '01' or '1')
 */
export function getLessonEntry(idOrSlug: string): LessonEntry | undefined {
  const normalized = idOrSlug.padStart(2, '0');
  return LESSON_REGISTRY[normalized] || LESSON_REGISTRY[idOrSlug];
}
