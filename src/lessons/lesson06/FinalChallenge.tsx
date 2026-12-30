import { useRef, useEffect, useState } from 'react';
import { HomeLink } from '../HomeLink';
import { CircleCheck, RotateCcw, Target } from 'lucide-react';
import { BUILDINGS, OBSERVER_XZ } from './site';
import { dawn } from './config';

// Screen positions for the fixed, east-facing observer. Keep the labels
// registered to the temple centers even in the lightweight view.
const halfWidth = (Math.tan((dawn.camera.fov * Math.PI) / 360) * 16) / 9;
const centers = BUILDINGS.map(
  ({ xz }) => 50 + (50 * (xz[1] - OBSERVER_XZ[1])) / ((xz[0] - OBSERVER_XZ[0]) * halfWidth)
);

export function TempleDirections({ en, done = false }: { en: boolean; done?: boolean }) {
  const names = en ? ['North', 'Center', 'South'] : ['Norte', 'Centro', 'Sur'];
  return (
    <div className="ux-directions" aria-hidden="true">
      {names.map((name, i) => (
        <span
          key={BUILDINGS[i].id}
          style={{ left: centers[i] + '%' }}
          className={done && i === 2 ? 'ux-gold' : ''}
        >
          {name}
        </span>
      ))}
    </div>
  );
}

const months = ['March', 'June', 'December'] as const;
type Month = (typeof months)[number];

export default function FinalChallenge({ en, explore }: { en: boolean; explore: () => void }) {
  const [answers, setAnswers] = useState<Month[]>([]);
  const heading = useRef<HTMLHeadingElement>(null);
  const last = answers[answers.length - 1];
  const done = last === 'December';
  const tr = (es: string, english: string) => (en ? english : es);

  const title = done
    ? tr('Es diciembre', 'It’s December')
    : last
      ? tr('Mira otra vez', 'Look again')
      : tr('¿Qué mes es?', 'Which month is it?');
  const message = done
    ? tr(
        'En junio el Sol aparece a la izquierda. En diciembre lo vemos a la derecha.',
        'In June the Sun appears on the left. In December we see it on the right.'
      )
    : last === 'March'
      ? tr(
          'En marzo, el Sol aparece sobre el templo del centro. ¿Está ahí en esta vista?',
          'In March the Sun appears above the middle temple. Is that where you see it here?'
        )
      : last === 'June'
        ? tr(
            'En junio, el Sol aparece sobre el templo del norte, a la izquierda. ¿En qué lado lo ves ahora?',
            'In June the Sun appears above the northern temple, on the left. Which side is it on now?'
          )
        : tr(
            'Mira sobre qué templo aparece el Sol. Elige el mes que coincide con esta vista.',
            'Look at which temple the Sun is above. Choose the month that matches this view.'
          );

  useEffect(() => {
    // The selected button is removed or disabled. Restore a useful keyboard
    // starting point for the explanation and the remaining choices.
    heading.current?.focus({ preventScroll: true });
  }, [last]);

  return (
    <>
      <div className="ux-shade" />
      <div className="ux-copy ux-question" key={last ?? 'start'}>
        <div>
          {done ? <CircleCheck /> : <Target />}
          {done ? tr('¡Lo lograste!', 'You got it!') : tr('Reto final', 'Final challenge')}
        </div>
        <h1 ref={heading} tabIndex={-1} aria-describedby="ux-hint ux-observation">
          {title}
        </h1>
        <p id="ux-hint">{message}</p>
        <span className="sr-only" id="ux-observation">
          {tr(
            'El Sol está sobre el templo del sur, a la derecha.',
            'The Sun is above the southern temple, on the right.'
          )}
        </span>
      </div>
      <TempleDirections en={en} done={done} />
      <div
        className="ux-controls ux-answers"
        role="group"
        aria-label={tr('Reto final', 'Final challenge')}
      >
        {!done && (
          <small className="ux-phone">{tr('Elige una respuesta', 'Choose an answer')}</small>
        )}
        {done ? (
          <>
            <button className="ux-again" onClick={explore}>
              <RotateCcw />
              {tr('Volver a explorar', 'Explore again')}
            </button>
            <HomeLink en={en} />
          </>
        ) : (
          months.map((choice, i) => (
            <button
              key={choice}
              disabled={answers.includes(choice)}
              onClick={() => setAnswers((previous) => [...previous, choice])}
            >
              {en ? choice : ['Marzo', 'Junio', 'Diciembre'][i]}
            </button>
          ))
        )}
      </div>
    </>
  );
}
