import { NumberArt } from './NumberArt';
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Info } from 'lucide-react';
import { Pieces } from './Pieces';

const digit = (value: number, unit: number) => Math.floor(value / unit) % 20;

export function PlaceValue({ en, mobile }: { en: boolean; mobile: boolean }) {
  const tr = (es: string, english: string) => (en ? english : es);
  const [{ value, from }, setMove] = useState({ value: 19, from: 19 });
  const help = useRef<HTMLDialogElement>(null);
  const step = (next: number) => setMove({ value: next, from: value });
  const units = value >= 400 ? [400, 20, 1] : [20, 1];
  const labels: Record<number, string> = {
    400: tr('Grupos de 400', 'Groups of 400'),
    20: tr('Veintenas', 'Twenties'),
    1: tr('Unidades', 'Ones')
  };
  const crossing = (from === 19 && value === 20) || (from === 20 && value === 19);
  const focus = value >= 400 && value % 400 === 0 ? 400 : value > 0 && value % 20 === 0 ? 20 : 1;
  const note =
    value === 19 ? (
      tr(
        'Suma 1. ¿Qué pasará con los puntos y las barras de abajo?',
        'Add 1. What will happen to the dots and bars below?'
      )
    ) : value === 20 ? (
      <>
        {tr('El punto de arriba vale ', 'The top dot is worth ')}
        <em>20</em>
        {tr(
          '. La concha indica que abajo hay cero unidades.',
          '. The shell shows there are zero ones below.'
        )}
      </>
    ) : value === 400 ? (
      tr(
        '¡Un nuevo nivel! 20 grupos de 20 forman 400. Las dos conchas valen cero.',
        'A new level! 20 groups of 20 make 400. Both shells stand for zero.'
      )
    ) : value === 0 ? (
      tr(
        'Las dos conchas valen cero. Suma 1 y observa qué cambia.',
        'Both shells mean zero. Add 1 and see what changes.'
      )
    ) : value < 19 ? (
      tr(
        'Cada punto de abajo vale 1 y cada barra vale 5. Intenta llegar a 20.',
        'Each bottom dot is worth 1 and each bar is worth 5. Try to reach 20.'
      )
    ) : (
      tr(
        'Multiplica cada número por el valor de su nivel. Luego suma los resultados.',
        'Multiply each number by the value of its level. Then add the results.'
      )
    );
  return (
    <>
      <aside>
        <div className="number-prompt">
          <div className="tag">
            <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
              <circle cx="10" cy="7" r="3.5" />
              <circle cx="22" cy="7" r="3.5" />
              <rect x="2" y="14" width="28" height="5" rx="2" />
              <rect x="2" y="23" width="28" height="5" rx="2" />
            </svg>
            {tr('El valor del cero', 'The value of zero')}
          </div>
          <h1>
            {tr('El lugar', 'Place')}
            <br /> {tr('importa', 'matters')}
          </h1>
          <p aria-live="polite">{note}</p>
        </div>
        <div className="number-actions">
          <div className="box">
            <div className="caps">{tr('Tu número', 'Your number')}</div>
            <output className="val">{value}</output>
            <div className="row">
              <button disabled={!value} onClick={() => step(value - 1)}>
                −1
              </button>
              <button className="increase" disabled={value >= 7999} onClick={() => step(value + 1)}>
                +1
              </button>
            </div>
          </div>
          <div className="row">
            <button onClick={() => step(value >= 400 ? 19 : 400)}>
              {value >= 400 ? tr('Volver a 19', 'Back to 19') : tr('Probar con 400', 'Try 400')}
            </button>
          </div>
          <button className="sub" onClick={() => help.current?.showModal()}>
            <Info />
            {tr('¿Qué cambia al sumar uno?', 'What changes when you add one?')}
          </button>
        </div>
      </aside>
      <section className={'places' + (units.length === 3 ? ' tall' : '')}>
        <h2>{tr('Lee de abajo hacia arriba', 'Read from bottom to top')} ↑</h2>
        <NumberArt>
          <div
            key={value}
            className={'tablets' + (crossing ? (value === 20 ? ' carry' : ' carry reverse') : '')}
          >
            {units.map((unit) => {
              const n = digit(value, unit);
              const size = n === 0 ? 53 : n === 1 ? 77 : n < 5 ? 55 : n < 15 ? 48 : 39;
              return (
                <div className="place-row" key={unit}>
                  <div className="place-caption">
                    {labels[unit]}
                    <small>
                      {mobile
                        ? tr('Un punto vale ', 'One dot = ')
                        : tr('Cada punto vale ', 'Each dot is worth ')}
                      {unit}
                    </small>
                  </div>
                  <div
                    className={'stone' + (focus === unit ? ' chosen' : '')}
                    style={{
                      backgroundPosition:
                        'center, 20% ' + (unit === 1 ? 80 : unit === 20 ? 0 : 45) + '%'
                    }}
                  >
                    {crossing ? (
                      <>
                        <div className="start-value">
                          <Pieces value={unit === 1 ? 19 : 0} added={0} />
                          {unit === 1 && <div className="dot incoming" />}
                        </div>
                        <div className="end-value">
                          <Pieces value={unit === 1 ? 0 : 1} added={0} />
                        </div>
                      </>
                    ) : (
                      <div style={{ fontSize: size + 'px' }}>
                        <Pieces
                          value={n}
                          added={unit === 1 && from + 1 === value && n > 0 ? 1 : 0}
                        />
                      </div>
                    )}
                  </div>
                  <div className="place-product">
                    {n} × {unit}
                  </div>
                </div>
              );
            })}
            {crossing && <div className="dot traveler" aria-hidden="true" />}
          </div>
        </NumberArt>
        <div className="rule" aria-live="polite">
          {units.map((unit) => digit(value, unit) * unit).join(' + ')} = {value}
        </div>
      </section>
      <dialog ref={help} aria-labelledby="place-help">
        <h2 id="place-help">{tr('De 19 a 20', 'From 19 to 20')}</h2>
        <p>
          {tr(
            'Al juntar 20 unidades, las cambiamos por un punto en el nivel de arriba. Abajo queda una concha. Si sumas otra unidad, tendrás 20 + 1 = 21.',
            'Trade 20 ones for one dot on the next level. A shell stays below. Add another one and you have 20 + 1 = 21.'
          )}
        </p>
        <div className="row">
          <button onClick={() => help.current?.close()}>{tr('Volver', 'Back')}</button>
          <button
            onClick={() => {
              step(19);
              help.current?.close();
            }}
          >
            {tr('Probar con 19', 'Try 19')}
          </button>
        </div>
        <Link className="practice" to="?topic=numerals">
          {tr('Más ejercicios en inglés', 'More exercises')}
        </Link>
      </dialog>
    </>
  );
}
