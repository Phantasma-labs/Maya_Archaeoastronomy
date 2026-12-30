import { ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import { BUILDINGS } from './site';

interface Props {
  index: number;
  en: boolean;
  select: (index: number) => void;
  sunrise: () => void;
}

export default function Temples({ index, en, select, sunrise }: Props) {
  const names = en ? ['North', 'Center', 'South'] : ['Norte', 'Centro', 'Sur'];
  const title = en
    ? ['The northern temple', 'The middle temple', 'The southern temple']
    : ['El templo del norte', 'El templo del centro', 'El templo del sur'];
  const description = en
    ? [
        'In this model, the Sun appears above this temple at the June solstice.',
        'In this model, the Sun appears above this temple in March and September.',
        'In this model, the Sun appears above this temple at the December solstice.'
      ]
    : [
        'En este modelo, el Sol aparece sobre este templo en el solsticio de junio.',
        'En este modelo, el Sol aparece sobre este templo en marzo y septiembre.',
        'En este modelo, el Sol aparece sobre este templo en el solsticio de diciembre.'
      ];
  return (
    <>
      <div className="ux-temple-shade" />
      <article className="ux-temple-copy">
        <svg
          className="ux-locator"
          viewBox="0 0 210 45"
          role="img"
          aria-label={
            en
              ? `From the plaza, left to right: North, Center, South. Selected: ${names[index]}.`
              : `Desde la plaza, de izquierda a derecha: norte, centro y sur. Selección: ${names[index]}.`
          }
        >
          <path d="M3 29H207M0 32H210" stroke="currentColor" opacity=".65" />
          {BUILDINGS.map(({ id }, i) => (
            <g key={id} transform={`translate(${35 + i * 70} 0)`} data-active={i === index}>
              <path
                d="M-20 29V25H-16V21H-12V17H-9V7H-11V4H11V7H9V17H12V21H16V25H20V29Z"
                stroke="currentColor"
              />
              <path d="M-3 17V9H3V17L7 29H-7Z" fill="var(--plaza)" />
              <path d="M-4 20H4M-5 23H5M-6 26H6" stroke="currentColor" />
              <text y="43" textAnchor="middle" fill="currentColor">
                {names[i]}
              </text>
            </g>
          ))}
        </svg>
        <div aria-live="polite" aria-atomic="true">
          <div key={index}>
            <span>
              {en ? 'Temple' : 'Templo'} {BUILDINGS[index].id}
            </span>
            <h1>{title[index]}</h1>
            <p>{description[index]}</p>
            <p>
              {en
                ? 'How does it look from the pyramid across the plaza?'
                : '¿Cómo se ve desde la pirámide del otro lado de la plaza?'}
            </p>
          </div>
        </div>
        <button onClick={sunrise}>
          <Eye />
          {en ? 'See the sunrise' : 'Ver el amanecer'}
        </button>
      </article>
      <div className="ux-controls ux-temples" role="group" aria-label={en ? 'Temples' : 'Templos'}>
        <button aria-label={en ? 'Previous' : 'Anterior'} onClick={() => select((index + 2) % 3)}>
          <ChevronLeft />
          <span>{en ? 'Previous' : 'Anterior'}</span>
        </button>
        {BUILDINGS.map(({ id }, i) => (
          <button key={id} aria-pressed={i === index} onClick={() => select(i)}>
            {names[i]} <span>· {id}</span>
          </button>
        ))}
        <button aria-label={en ? 'Next' : 'Siguiente'} onClick={() => select((index + 1) % 3)}>
          <span>{en ? 'Next' : 'Siguiente'}</span>
          <ChevronRight />
        </button>
      </div>
    </>
  );
}
