import React from 'react';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import type { InstrumentLessonConfig } from '../../types/lesson.types';

interface InstrumentShellProps {
  config: InstrumentLessonConfig;
  selectedTopicId: string;
  onSelectTopic: (id: string) => void;
  children: React.ReactNode;
}

/**
 * Common chrome for instrument lessons: the flat header bar (home, lesson
 * label, topic tabs) that matches the 3D lessons, and a 1280×720 body slot.
 * Lessons own everything inside the body.
 */
export const InstrumentShell: React.FC<InstrumentShellProps> = ({
  config,
  selectedTopicId,
  onSelectTopic,
  children
}) => (
  <div className="absolute inset-0 flex flex-col bg-gradient-to-b from-maya-bg via-maya-bg to-[#0d1018]">
    <a
      href="#lesson-instrument"
      className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:rounded-md focus:bg-maya-gold focus:text-maya-bg focus:text-sm focus:font-medium"
    >
      Skip to the instrument
    </a>

    <header className="bg-maya-surface border-b border-maya-gold/20 flex-shrink-0">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-6 py-2">
        <Link
          to="/"
          aria-label="Back to all lessons"
          title="Back to all lessons"
          className="flex items-center justify-center w-7 h-7 rounded-md text-maya-textDim hover:text-maya-gold transition-colors"
        >
          <Home className="w-4 h-4" />
        </Link>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono font-bold uppercase text-maya-gold">
            Lesson {config.id}
          </span>
          <h1 className="font-serif text-xs font-bold text-maya-cream tracking-wide truncate max-w-md">
            {config.content.monumentName}
          </h1>
        </div>
        <nav className="ml-auto flex flex-wrap gap-1" aria-label="Lesson topics">
          {config.content.topics.map((topic) => {
            const selected = topic.id === selectedTopicId;
            return (
              <button
                key={topic.id}
                onClick={() => onSelectTopic(topic.id)}
                aria-pressed={selected}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  selected
                    ? 'bg-maya-gold/20 text-maya-cream'
                    : 'text-maya-textDim hover:text-maya-text'
                }`}
              >
                {topic.title}
              </button>
            );
          })}
        </nav>
      </div>
    </header>

    <main id="lesson-instrument" className="relative flex-1 min-h-0">
      {children}
    </main>
  </div>
);
