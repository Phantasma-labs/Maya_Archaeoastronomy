import { ArrowRight } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { getAllLessons } from './registry';
import './nextLesson.css';

export function NextLesson({ en }: { en: boolean }) {
  const { lessonId = '' } = useParams();
  const lessons = getAllLessons();
  const current = lessons.findIndex(({ id }) => id === lessonId.padStart(2, '0'));
  if (current < 0) return null;
  const next = lessons.slice(current + 1).find(({ status }) => status !== 'coming-soon');
  if (!next) return null;
  const label = en ? 'Lesson' : 'Lección';
  return (
    <Link className="next-lesson" to={`/lesson/${next.id}`} aria-label={`${label} ${next.id}`}>
      <span>{label}</span> {next.id}
      <ArrowRight aria-hidden="true" />
    </Link>
  );
}
