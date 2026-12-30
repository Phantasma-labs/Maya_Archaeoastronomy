import { House } from 'lucide-react';
import { Link } from 'react-router-dom';

export function HomeLink({ en, className }: { en: boolean; className?: string }) {
  const label = en ? 'Home' : 'Inicio';
  return (
    <Link
      to="/"
      className={className ?? 'inline-flex min-h-11 min-w-11 items-center justify-center'}
      aria-label={label}
      title={label}
    >
      <House size={35} aria-hidden="true" />
    </Link>
  );
}
