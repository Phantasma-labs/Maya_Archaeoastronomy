import { useRef, useState, type CSSProperties } from 'react';
import { HomeLink } from '../HomeLink';
import { RotateCcw, Check } from 'lucide-react';
import { declination, KEY_DAYS, sunriseAzimuth } from '../../core/astro/sun';
import { horizonImage, type sites } from './config';
import './challenge.css';

const ticks = Array.from({ length: 69 }, (_, i) => <i key={i} />);
export default function SunriseChallenge({
  en,
  site
}: {
  en: boolean;
  site: (typeof sites)[number];
}) {
  const tr = (es: string, english: string) => (en ? english : es);
  const [choice, setChoice] = useState<number | null>(null);
  const first = useRef<HTMLButtonElement>(null);
  const offset = (day: number) => (sunriseAzimuth(site.lat, declination(day)) ?? 90) - 90;
  const bearings = [offset(KEY_DAYS.juneSolstice), 0, offset(KEY_DAYS.decemberSolstice)];
  const directions = [tr('Noreste', 'Northeast'), tr('Este', 'East'), tr('Sureste', 'Southeast')];
  const answered = choice !== null;
  const correct = choice === 0;
  function retry() {
    setChoice(null);
    first.current?.focus();
  }
  return (
    <section
      className={'prediction' + (answered ? ' revealed' : '')}
      aria-labelledby="predict-sun"
      style={{ '--sun': 50 + bearings[0] * 1.04 + '%' } as CSSProperties}
    >
      <div className="sky" />
      <div className="land" style={{ backgroundImage: 'url(' + horizonImage + ')' }} />
      <div className="shade" />
      <div className="prompt">
        <div className="tag">
          ✦ &nbsp; {tr('Reto final', 'Final challenge')} &nbsp; · &nbsp;{' '}
          {tr('Mirando al este', 'Facing east')}
        </div>
        <h1 id="predict-sun">
          {tr('¿Dónde saldrá el Sol en junio?', 'Where will the Sun rise in June?')}
        </h1>
        <p>
          {site.name} ·{' '}
          {tr(
            'Elige un punto del horizonte para comprobar tu predicción.',
            'Choose a point on the horizon to test your prediction.'
          )}
        </p>
      </div>
      <div className="horizon-rule" aria-hidden="true">
        {ticks}
      </div>
      {bearings.map((angle, i) => (
        <button
          key={i}
          ref={i === 0 ? first : undefined}
          className="prediction-point"
          style={{ left: 50 + angle * 1.04 + '%' }}
          aria-label={'ABC'[i] + ', ' + directions[i]}
          aria-pressed={choice === i}
          aria-disabled={answered}
          onClick={() => {
            if (!answered) setChoice(i);
          }}
        >
          <span>{'ABC'[i]}</span>
          <i />
          <b />
          <strong>{directions[i]}</strong>
        </button>
      ))}
      <div className="prediction-result">
        <div role="status" aria-live="polite">
          {!answered ? (
            tr('¿A la izquierda, al centro o a la derecha?', 'Left, center or right?')
          ) : (
            <>
              <strong>
                {correct ? (
                  <>
                    <Check />
                    {tr('¡Acertaste!', 'You got it!')}
                  </>
                ) : (
                  tr('Elegiste ', 'You chose ') + 'ABC'[choice] + '.'
                )}
              </strong>{' '}
              {tr(
                'En junio, el Sol sale al norte del este. Si miras al este, el norte queda a tu izquierda.',
                'In June the Sun rises north of east. When you face east, north is on your left.'
              )}
            </>
          )}
        </div>
        {answered && (
          <div className="result-actions">
            <button onClick={retry}>
              <RotateCcw />
              {correct ? tr('Repetir', 'Replay') : tr('Inténtalo de nuevo', 'Try again')}
            </button>
            {correct && <HomeLink en={en} />}
          </div>
        )}
      </div>
    </section>
  );
}
