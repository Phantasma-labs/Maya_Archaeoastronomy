import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { CheckCircle2, Info, Pause, Play, RotateCcw, Star } from 'lucide-react';
import { DRESDEN_INTERVALS as intervals, MAYA_VENUS_CYCLE as cycle } from '../../core/astro/venus';
import { CALENDAR_ROUND } from '../../core/calendar/maya';
import { codexStone } from './config';
import './dresden.css';

const cycles = (2 * CALENDAR_ROUND) / cycle;
const stones = Array.from({ length: cycles }, (_, i) => ({
  backgroundPosition: i * 7 + '% ' + i * 5 + '%'
}));
const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function SymbolCarving({ index }: { index: number }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 160 160"
      fill="none"
      stroke="currentColor"
      strokeWidth="4"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {index % 2 ? (
        <>
          <circle cx="80" cy="80" r="36" />
          {Array.from({ length: 16 }, (_, j) => (
            <path key={j} transform={'rotate(' + j * 22.5 + ' 80 80)'} d="M80 15v16" />
          ))}
          <path d="M24 136L136 24" className="incision" strokeWidth="13" />
          <path d="M24 136L136 24" strokeWidth="6" />
        </>
      ) : (
        <>
          <path d="M16 113H144M31 128H129M51 143H109M43 113a37 37 0 0 1 74 0M80 65V54M27 83l10 6M132 83l-10 6" />
          <path fill="currentColor" d="M106 13l6 19 17 5-17 6-6 19-6-19-17-6 17-5z" />
          <path d={index ? 'M51 22v34M38 44l13 13 13-13' : 'M51 57V23M38 36l13-13 13 13'} />
        </>
      )}
    </svg>
  );
}

function begin(many: boolean) {
  const still = reduce();
  return { many, step: still ? (many ? cycles : intervals.length) : 1, paused: still };
}

function FinalCheck({ en }: { en: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [answer, setAnswer] = useState<number | null>(null);
  const tr = (es: string, english: string) => (en ? english : es);
  const total = cycles * cycle;
  const correct = answer !== null && answer * CALENDAR_ROUND === total;
  const fmt = (n: number) => n.toLocaleString(en ? 'en-US' : 'es-MX');

  return (
    <>
      <button
        className="final-check"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        {correct ? <CheckCircle2 /> : <Star />}
        {correct
          ? tr('Reto completado', 'Challenge complete')
          : tr('Prueba lo que aprendiste', 'Test what you learned')}
      </button>
      <dialog
        className="venus-quiz"
        ref={dialog}
        aria-labelledby="check-title"
        aria-describedby="check-given"
      >
        <div className="quiz-tag">✦ {tr('Reto final', 'Final challenge')}</div>
        <h2 id="check-title">
          {tr(
            '¿Cuántas ruedas calendáricas duran lo mismo que 65 ciclos de Venus?',
            'How many Calendar Rounds last as long as 65 Venus cycles?'
          )}
        </h2>
        <p id="check-given">
          {tr(
            'En el códice, cada ciclo suma 584 días.',
            'In the codex, each cycle lasts 584 days.'
          )}
        </p>
        <div className="quiz-options">
          {[1, 2, 5].map((n) => (
            <button
              key={n}
              aria-pressed={answer === n}
              disabled={correct && answer !== n}
              onClick={() => setAnswer(n)}
            >
              <span>{n}</span>
              {n === 1 ? tr('rueda', 'round') : tr('ruedas', 'rounds')}
            </button>
          ))}
        </div>
        <div role="status" className="quiz-feedback">
          {correct ? (
            <>
              <strong>
                {tr('¡Acertaste! Dos ruedas completas.', 'You got it! Two full rounds.')}
              </strong>
              <div>
                65 × {cycle} = 2 × {fmt(CALENDAR_ROUND)}
              </div>
              {tr('Ambas cuentas suman ', 'Both counts add up to ')}
              {fmt(total)} {tr('días.', 'days.')}
            </>
          ) : (
            <>
              <strong>
                {answer === null
                  ? tr('Pista', 'Hint')
                  : answer === 1
                    ? tr(
                        'Una rueda se queda corta. Prueba otra vez.',
                        'One round is too short. Try again.'
                      )
                    : tr(
                        'Cinco ruedas son demasiadas. Prueba otra vez.',
                        'Five rounds are too many. Try again.'
                      )}
              </strong>
              {tr('Una rueda dura ', 'One round lasts ')}
              {fmt(CALENDAR_ROUND)} {tr('días.', 'days.')}
              {answer !== null && (
                <div>
                  65 × {cycle} = {fmt(total)} {tr('días', 'days')}
                </div>
              )}
            </>
          )}
        </div>
        <form method="dialog">
          <button>
            {correct ? tr('Listo', 'Done') : tr('Volver a la tabla', 'Back to the table')}
          </button>
        </form>
      </dialog>
    </>
  );
}

export default function DresdenActivity({ en }: { en: boolean }) {
  const zoom = useRef<HTMLDialogElement>(null);
  const [{ many, step, paused }, setRun] = useState(() => begin(false));
  const dialog = useRef<HTMLDialogElement>(null);
  const tr = (es: string, english: string) => (en ? english : es);
  const fmt = (n: number) => n.toLocaleString(en ? 'en-US' : 'es-MX');
  const complete = step === (many ? cycles : intervals.length);
  const playing = !paused && !complete;
  const parts = intervals.slice(0, step);
  const total = many ? step * cycle : parts.reduce<number>((a, b) => a + b, 0);
  const days = tr('días', 'days');
  const question = many
    ? tr('¿Qué es la rueda calendárica?', 'What is the Calendar Round?')
    : tr('¿Qué es un códice?', 'What is a codex?');
  const names = en
    ? ['Morning', 'Hidden', 'Evening', 'Hidden']
    : ['Mañana', 'Sin verse', 'Tarde', 'Sin verse'];

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(
      () => setRun((s) => ({ ...s, step: s.step + 1 })),
      many ? 80 : 1180
    );
    const stop = () => {
      if (document.hidden) setRun((s) => ({ ...s, paused: true }));
    };
    document.addEventListener('visibilitychange', stop);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', stop);
    };
  }, [playing, many, step]);

  function toggle() {
    if (complete) setRun(begin(many));
    else setRun((s) => ({ ...s, paused: !s.paused }));
  }
  return (
    <>
      <aside>
        <div className="tag">✦ {tr('Astronomía maya', 'Maya astronomy')}</div>
        <h1>
          {many ? tr('Dos ruedas', 'Two full') : tr('La cuenta', 'The Venus')} <br />
          {many ? tr('completas', 'rounds') : tr('de Venus', 'count')}
        </h1>
        <p>
          {many
            ? tr(
                'Cada piedra representa un ciclo de 584 días. Con 65 ciclos se completan dos ruedas calendáricas.',
                'Each stone stands for a 584-day cycle. Together, 65 cycles make two Calendar Rounds.'
              )
            : tr(
                'En el Códice de Dresde, un libro maya, se cuentan cuatro etapas de Venus. Suma los días de cada una.',
                'The Dresden Codex is a Maya book. It counts four stages of Venus. Add up the days in each stage.'
              )}
        </p>
        <div className="box">
          <div className="caps">
            {many
              ? tr('Tiempo transcurrido', 'Time elapsed')
              : tr('Ciclo del códice', 'Codex cycle')}
          </div>
          <div className="val" aria-live={playing ? 'off' : 'polite'}>
            {fmt(total)} {days}
          </div>
          <button
            className="codex-play"
            aria-label={
              complete
                ? tr('Repetir', 'Replay')
                : paused
                  ? tr('Continuar', 'Resume')
                  : tr('Pausar', 'Pause')
            }
            onClick={toggle}
          >
            {complete ? <RotateCcw /> : paused ? <Play /> : <Pause />}
          </button>
          <div className="row">
            <button aria-pressed={!many} onClick={() => setRun(begin(false))}>
              {tr('1 ciclo', '1 cycle')}
            </button>
            <button aria-pressed={many} onClick={() => setRun(begin(true))}>
              {tr('65 ciclos', '65 cycles')}
            </button>
          </div>
        </div>
        <button
          className="sub"
          onClick={() => {
            setRun((s) => ({ ...s, paused: true }));
            dialog.current?.showModal();
          }}
        >
          <Info />
          {question}
        </button>
        {many && complete && <FinalCheck en={en} />}
      </aside>
      <div className="venus-table">
        <section
          className="codex"
          style={{ '--stone': 'url(' + codexStone + ')' } as CSSProperties}
          aria-labelledby="codex-title"
        >
          <div className="caps">
            {tr('Tabla de Venus', 'Venus table')} ·{' '}
            {many ? tr('65 ciclos', '65 cycles') : tr('Páginas 46 a 50', 'Pages 46 to 50')}
          </div>
          <h2 id="codex-title">
            {many
              ? tr('¿Cuánto tiempo pasó?', 'How much time passed?')
              : tr('Cuatro etapas, un ciclo', 'Four stages, one cycle')}
          </h2>
          {many ? (
            <>
              <div className="chain" aria-hidden="true">
                {stones.map((style, i) => (
                  <span className="tablet" style={style} data-lit={i < step} key={i}>
                    ✦
                  </span>
                ))}
              </div>
              <div className="rounds">
                {[0, 1].map((i) => (
                  <div key={i}>
                    <div className="round-track">
                      <span
                        style={{
                          transform:
                            'scaleX(' + Math.max(0, Math.min(1, total / CALENDAR_ROUND - i)) + ')'
                        }}
                      />
                    </div>
                    {en ? (i ? '2nd round' : '1st round') : i ? '2.ª rueda' : '1.ª rueda'}
                    <small>
                      {fmt(CALENDAR_ROUND)} {days}
                    </small>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <div className="strips">
                {intervals.map((n, i) => (
                  <button
                    key={n}
                    className="tile"
                    aria-pressed={i === step - 1}
                    onClick={() => {
                      setRun({ many: false, step: i + 1, paused: true });
                      if (window.matchMedia('(max-width: 959px), (max-height: 539px)').matches)
                        zoom.current?.showModal();
                    }}
                  >
                    <span
                      className="tablet"
                      data-lit={i < step}
                      style={{ backgroundPosition: i * 30 + '% 45%' }}
                    >
                      <SymbolCarving index={i} />
                    </span>
                    <strong>{names[i]}</strong>
                    <span className="amount">
                      {n} <small>{days}</small>
                    </span>
                  </button>
                ))}
              </div>
              <div className="barline" aria-hidden="true">
                {intervals.map((n, i) => (
                  <div key={n} style={{ flex: n }}>
                    <span style={{ transform: 'scaleX(' + (i < step ? 1 : 0) + ')' }} />
                  </div>
                ))}
              </div>
            </>
          )}
          <div className="sum">
            {many
              ? step + ' × ' + cycle + ' = '
              : parts.length > 1
                ? parts.join(' + ') + ' = '
                : ''}
            {fmt(total)} {days}
          </div>
          <dialog ref={zoom} className="carving-detail" aria-labelledby="stone-name">
            {!many && step > 0 && (
              <>
                <div className="tile">
                  <span
                    className="tablet"
                    style={{ backgroundPosition: (step - 1) * 30 + '% 45%' }}
                  >
                    <SymbolCarving index={step - 1} />
                  </span>
                </div>
                <h2 id="stone-name">
                  {names[step - 1]} · {intervals[step - 1]} {days}
                </h2>
                <p>
                  {tr('Total hasta aquí', 'Running total')} · {fmt(total)} {days}
                </p>
              </>
            )}
            <form method="dialog">
              <button>{tr('Cerrar', 'Close')}</button>
            </form>
          </dialog>
        </section>
        <div className="footnote">
          {many
            ? tr('Los símbolos son una guía para contar.', 'The symbols are counting aids.')
            : tr(
                'El códice usa tiempos fijos. En el cielo, cada etapa puede durar más o menos.',
                'The codex uses fixed counts. In the sky, each stage can last more or less time.'
              )}
        </div>
      </div>
      <dialog ref={dialog} aria-labelledby="codex-question">
        <h2 id="codex-question">{question}</h2>
        <p>
          {many
            ? tr(
                'El Tzolk’in tiene 260 días y el Haab’ tiene 365. La misma pareja de fechas vuelve cada 18,980 días. Eso es una rueda calendárica.',
                'The Tzolk’in has 260 days and the Haab’ has 365. The same pair of dates returns every 18,980 days. That is one Calendar Round.'
              )
            : tr(
                'Un códice es un libro antiguo. En el Códice de Dresde, los mayas anotaron cuentas para seguir las apariciones de Venus. Los dibujos de esta pantalla son modernos.',
                'A codex is an ancient book. In the Dresden Codex, Maya writers recorded counts to track when Venus appeared. These pictures are modern illustrations.'
              )}
        </p>
        <p>
          {many
            ? tr(
                'Dos ruedas suman 37,960 días. Es el mismo tiempo que 65 ciclos de 584 días.',
                'Two rounds add up to 37,960 days. That equals 65 cycles of 584 days.'
              )
            : tr(
                'Toca una piedra para sumar los días hasta esa etapa. Las dos piedras con el Sol tachado indican cuándo Venus se pierde de vista.',
                'Tap a stone to add the days through that stage. The two crossed-out Suns mark times when Venus is hidden.'
              )}
        </p>
        <form method="dialog">
          <button>{tr('Cerrar', 'Close')}</button>
        </form>
      </dialog>
    </>
  );
}
