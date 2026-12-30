import { HomeLink } from '../HomeLink';
import { NextLesson } from '../NextLesson';
import { useEnglish } from '../../core/utils/useEnglish';
import { useRef, useState, useEffect, memo, type CSSProperties } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import GroupE, { BuildingDetails } from './GroupE';
import SunriseChallenge from './SunriseChallenge';
import Zenith from './Zenith';
import { buildingAt, plazaPosition, latitude as groupLatitude } from './plaza';
import {
  Sunrise,
  Landmark,
  Sun,
  Star,
  RotateCcw,
  Play,
  Pause,
  Info,
  MapPin,
  ChevronDown,
  X
} from 'lucide-react';
import {
  declination,
  sunriseAzimuth,
  KEY_DAYS,
  dayOfYear,
  zenithPassages
} from '../../core/astro/sun';
import { horizonImage, sites } from './config';
import './sunrise.css';
import './mobile.css';

const {
  marchEquinox: march,
  juneSolstice: june,
  decemberSolstice: dec,
  septemberEquinox: sept
} = KEY_DAYS;
const months = [
  'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre',
  'January February March April May June July August September October November December'
].map((s) => s.split(' '));
const starts = Array.from({ length: 12 }, (_, i) => dayOfYear(i + 1, 1));
const initialSite = sites.findIndex((s) => s.name === 'Chichén Itzá');
const passages = sites.map((s) => zenithPassages(s.lat).map(Math.round));

// Keep outgoing artwork alive until the crossfade finishes.
function useFadingScene(active: boolean) {
  const [retained, setRetained] = useState(active);
  useEffect(() => {
    if (active) setRetained(true);
    else if (retained) {
      const timer = window.setTimeout(() => setRetained(false), 700);
      return () => clearTimeout(timer);
    }
  }, [active, retained]);
  return active || retained;
}

// A static star field keeps the sky steady as the light moves.
const Stars = memo(function Stars() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current?.getContext('2d');
    if (!c) return;
    let seed = 678;
    const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
    c.clearRect(0, 0, 1920, 580);
    c.fillStyle = '#e4eef9';
    for (let i = 0; i < 2500; i++) {
      const x = 610 + random() * 1330,
        y = 70 + random() * 510,
        z = random() ** 5;
      c.globalAlpha = 0.85 * Math.min(1, (x - 610) / 420) * (1 - (y - 70) / 510) * (0.27 + z);
      c.beginPath();
      c.arc(x, y, 0.46 + z * 1.34, 0, Math.PI * 2);
      c.fill();
    }
  }, []);
  return <canvas ref={ref} width={1920} height={580} />;
});
const ticks = Array.from({ length: 69 }, (_, j) => (
  <path
    key={j}
    d={'M' + (1260 + (j - 34) * 17.6) + ' 796v-' + ((j - 34) % 5 ? 10 : 23)}
    stroke={(j - 34) % 5 ? '#f3dea18c' : '#ffdf8d'}
    strokeWidth={2}
  />
));
const rays = Array.from({ length: 14 }, (_, i) => (
  <path
    key={i}
    transform={'rotate(' + (i * 360) / 14 + ')'}
    d="M62 0h17"
    stroke="#ffe8a6aa"
    strokeWidth={2}
  />
));
const bandTicks = Array.from({ length: 73 }, (_, i) => (
  <i key={i} style={{ left: (i / 72) * 100 + '%' }} />
));

export default function Opening() {
  const [params] = useSearchParams();
  const group = params.get('activity') === 'egroup';
  const zenith = params.get('activity') === 'zenith';
  const challenge = params.get('activity') === 'challenge';
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (challenge) {
      cancelAnimationFrame(frame.current);
      setPlaying(false);
    }
  }, [challenge]);
  const showGroup = useFadingScene(group);
  const showZenith = useFadingScene(zenith);
  const [en, setEn] = useEnglish();
  const [site, setSite] = useState(initialSite);
  const [time, setTime] = useState<number>(zenith ? march : june);
  const [playing, setPlaying] = useState(false);
  const info = useRef<HTMLDialogElement>(null);
  const frame = useRef(0);
  const tr = (es: string, english: string) => (en ? english : es);
  const day = Math.min(365, Math.round(time));
  const month = starts.filter((s) => s <= day).length - 1;
  const names = months[Number(en)];
  const date = day - starts[month] + 1 + tr(' de ', ' ') + names[month];
  const lat = sites[site].lat;
  const days = passages[site];
  const pauseDays = useRef<number[]>([]);
  useEffect(() => {
    pauseDays.current = zenith ? days : [];
  }, [days, zenith]);
  const overhead = days.includes(day);
  const tilt = overhead ? 0 : lat - declination(time);
  const [found, setFound] = useState<number[]>([]);
  useEffect(() => {
    // Scrubbing across a passage or tweening through it isn't a discovery.
    if (!zenith || !overhead || playing) return;
    const timer = window.setTimeout(
      () => setFound((prev) => (prev.includes(day) ? prev : [...prev, day])),
      220
    );
    return () => clearTimeout(timer);
  }, [zenith, overhead, day, playing]);
  // The five low-latitude sites always have a sunrise.
  const offset = (d: number) => (sunriseAzimuth(lat, declination(d)) ?? 90) - 90;
  const angle = offset(time),
    x = 1260 + angle * 17.6;
  const points = [1260 + offset(june) * 17.6, 1260, 1260 + offset(dec) * 17.6];
  const labels = [
    tr('Junio', 'June'),
    tr('Marzo y septiembre', 'March and September'),
    tr('Diciembre', 'December')
  ];
  const directions = [tr('NORESTE', 'NORTHEAST'), tr('ESTE', 'EAST'), tr('SURESTE', 'SOUTHEAST')];
  const south = angle > 1;
  const nearEast = Math.abs(angle) <= 1;
  const position = plazaPosition(time);
  const building = buildingAt(position);
  const destination =
    [
      tr('Edificio del norte', 'Northern building'),
      tr('Edificio central', 'Middle building'),
      tr('Edificio del sur', 'Southern building')
    ][building] ?? tr('Entre edificios', 'Between buildings');
  const event =
    day === june
      ? tr('Solsticio de junio', 'June solstice')
      : day === dec
        ? tr('Solsticio de diciembre', 'December solstice')
        : day === march || day === sept
          ? tr('Equinoccio', 'Equinox')
          : tr('Posición del Sol', 'Sunrise direction');
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  function stop() {
    cancelAnimationFrame(frame.current);
    setPlaying(false);
  }
  function move(target?: number) {
    stop();
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (target !== undefined && reduce) {
      setTime(target);
      return;
    }
    setPlaying(target === undefined);
    const duration = target === undefined ? 18000 : 1100;
    let resumeAt = 0;
    let elapsed = 0,
      previous = performance.now(),
      last = -1;
    function step(now: number) {
      // Avoid skipping a season when the browser resumes a background tab.
      const before = elapsed;
      if (now >= resumeAt || !pauseDays.current.length) {
        elapsed += Math.max(0, Math.min(80, now - previous));
      }
      previous = now;
      // Read the current activity so switching tabs during playback keeps the same clock.
      if (target === undefined) {
        for (const d of pauseDays.current) {
          const at = (((d - time + 365) % 365) * duration) / 365;
          if (before < at && elapsed >= at) {
            elapsed = at;
            resumeAt = now + 1450;
            last = -500;
          }
        }
      }
      const t = Math.min(1, elapsed / duration);
      if (target !== undefined) setTime(time + (target - time) * t * t * (3 - 2 * t));
      else if (!reduce || elapsed - last >= 500 || t === 1) {
        last = elapsed;
        setTime(t === 1 ? time : 1 + ((time - 1 + 365 * t) % 365));
      }
      if (t < 1) frame.current = requestAnimationFrame(step);
      else setPlaying(false);
    }
    frame.current = requestAnimationFrame(step);
  }
  const solstice = day === june || day === dec;
  return (
    <main className="dawn" lang={tr('es', 'en')}>
      <div
        className={group ? 'dawn-board is-group' : zenith ? 'dawn-board is-zenith' : 'dawn-board'}
      >
        <header>
          <HomeLink en={en} />
          <i />
          <span>05</span>
          <strong>{tr('Observatorios del horizonte', 'Horizon Observatories')}</strong>
          <nav aria-label={tr('Actividades', 'Activities')}>
            <Link aria-current={group || zenith || challenge ? undefined : 'page'} to="/lesson/05">
              <Sunrise aria-hidden />
              {tr('El amanecer', 'Sunrise')}
            </Link>
            <Link aria-current={group ? 'page' : undefined} to="?activity=egroup">
              <Landmark aria-hidden />
              {tr('Grupo E', 'E-Group')}
            </Link>
            <Link aria-current={zenith ? 'page' : undefined} to="?activity=zenith">
              <Sun aria-hidden />
              {tr('El cenit', 'Zenith')}
            </Link>
            <Link aria-current={challenge ? 'page' : undefined} to="?activity=challenge">
              <Star aria-hidden />
              {tr('Reto final', 'Final challenge')}
            </Link>
          </nav>
          <i />
          <button
            className="reset"
            aria-label={tr('Reiniciar', 'Reset')}
            onClick={() => {
              stop();
              if (challenge) {
                setAttempt((n) => n + 1);
                return;
              }
              setTime(zenith ? march : june);
              setFound([]);
              if (!group) setSite(initialSite);
            }}
          >
            <RotateCcw />
            <span>{tr('Reiniciar', 'Reset')}</span>
          </button>
          <i />
          <button aria-pressed={!en} onClick={() => setEn(false)}>
            ES
          </button>{' '}
          /{' '}
          <button aria-pressed={en} onClick={() => setEn(true)}>
            EN
          </button>
          <NextLesson en={en} />
        </header>
        {challenge ? (
          <SunriseChallenge key={attempt} en={en} site={sites[site]} />
        ) : (
          <>
            <div className="sky-window">
              <div className="panorama" style={{ '--sun': x / 19.2 + '%' } as CSSProperties}>
                <div className="dawn-landscape" aria-hidden="true">
                  <div className="sky" />
                  <div className="land" style={{ backgroundImage: 'url(' + horizonImage + ')' }} />
                  <div className="shade" />
                  <Stars />
                  <div className="flare" />
                  <svg viewBox="0 0 1920 1080">
                    {points.map((p, j) => (
                      <g key={j} transform={'translate(' + p + ' 0)'}>
                        <text y="435" fontSize={Math.abs(p - x) < 70 ? 49 : 36}>
                          {labels[j]}
                        </text>
                        <circle cy="471" r="6" />
                        <path
                          d="M0 475v84"
                          stroke="#ffdf9bd4"
                          strokeDasharray="6 10"
                          strokeWidth="2"
                        />
                        <g opacity={Math.min(1, Math.max(0, (Math.abs(x - p) - 74) / 60))}>
                          <circle
                            cy="644"
                            r="34"
                            fill="#151b2e55"
                            stroke="#ffedba"
                            strokeWidth="2.4"
                          />
                          <circle cy="644" r="6" />
                        </g>
                        <circle cy="796" r="8" />
                        <text className="compass" y="843">
                          {directions[j]}
                        </text>
                      </g>
                    ))}
                    <g transform={'translate(' + x + ' 644)'}>
                      {rays}
                      <circle r="48" fill="#ffffda" />
                    </g>
                    <path d="M662 796h1196" stroke="#ecd1949c" strokeWidth="2" />
                    {ticks}
                    <path d={'M1260 796H' + x} stroke="#ffdc7a" strokeWidth="5" />
                    <circle
                      cx={x}
                      cy="796"
                      r="10"
                      stroke="#ffdf8d"
                      strokeWidth="6"
                      fill="#132130"
                    />
                    <text className="angle" x={(x + 1260) / 2} y="765">
                      {Math.abs(angle).toFixed(1)}°
                    </text>
                  </svg>
                </div>
                <div className="plaza-stage" aria-hidden="true">
                  {(showGroup || showZenith) && <Stars />}
                  <div className="group-art">
                    {showGroup && <GroupE position={position} en={en} />}
                  </div>
                  <div className="zenith-art">{showZenith && <Zenith tilt={tilt} en={en} />}</div>
                </div>
                {group && <BuildingDetails en={en} onInspect={stop} />}
              </div>
            </div>
            {group ? (
              <div className="site">
                <MapPin />
                Uaxactún · {groupLatitude.toFixed(1)}° N
              </div>
            ) : (
              <label className="site">
                <MapPin />
                {sites[site].name} · {lat.toFixed(1)}° N<ChevronDown />
                <select
                  aria-label={tr('Lugar', 'Location')}
                  value={site}
                  onChange={(e) => {
                    stop();
                    setFound([]);
                    setSite(Number(e.target.value));
                  }}
                >
                  {sites.map((s, i) => (
                    <option key={s.name} value={i}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <aside>
              {zenith ? (
                <>
                  <div className="tag">✦ {tr('El Sol al mediodía', 'The midday Sun')}</div>
                  <h1>
                    {overhead ? (
                      tr('¡Sin sombra!', 'No shadow!')
                    ) : (
                      <>
                        {tr('Sigue la', 'Follow the')} <br />
                        {tr('sombra', 'shadow')}
                      </>
                    )}
                  </h1>
                  <p>
                    {overhead
                      ? found.length === 2
                        ? tr(
                            '¡Encontraste las dos fechas! En ambas, el Sol pasa justo encima del poste.',
                            'You found both dates! On each one, the Sun passes directly above the post.'
                          )
                        : tr(
                            'El Sol está justo encima del poste. Aquí sucede dos veces al año. Busca la otra fecha.',
                            'The Sun is directly above the post. This happens twice a year here. Find the other date.'
                          )
                      : tr(
                          'Observa la sombra del poste al mediodía solar. Cambia la fecha. ¿Puedes hacer que desaparezca?',
                          'Watch the shadow at solar noon. Change the date. Can you make the shadow disappear?'
                        )}
                  </p>
                </>
              ) : group ? (
                <>
                  <div className="tag">✦ {tr('Una idea a prueba', 'Testing an idea')}</div>
                  <h1>{tr('El Grupo E', 'The E-Group')}</h1>
                  <p>
                    <span className="group-question">
                      {tr(
                        'Imagina que estás sobre la pirámide. ¿Detrás de qué edificio verías salir el Sol en junio?',
                        'Imagine standing on the pyramid. Which building would the Sun rise behind in June?'
                      )}
                    </span>
                    <span className="building-hint">
                      {tr(
                        '¿Detrás de qué edificio sale el Sol en junio? Toca un edificio para ampliarlo.',
                        'Which building does the Sun rise behind in June? Tap a building to enlarge it.'
                      )}
                    </span>
                  </p>
                </>
              ) : (
                <>
                  <div className="tag">
                    ✦ {tr('El Sol en el horizonte', 'The Sun on the horizon')}
                  </div>
                  <h1>
                    {south ? (
                      <>
                        {tr('Se movió', 'It moved')} <br />
                        {tr('hacia el sur', 'south')}
                      </>
                    ) : (
                      <>
                        {tr('¿Dónde sale', 'Where does')} <br />
                        {tr('el Sol?', 'the Sun rise?')}
                      </>
                    )}
                  </h1>
                  <p>
                    {south
                      ? tr(
                          'Compara diciembre con junio. ¿En qué mes sale el Sol más a la derecha?',
                          'Compare December with June. In which month does the Sun rise farther to the right?'
                        )
                      : tr(
                          'Mira al este. Mueve la fecha y observa dónde aparece el Sol.',
                          'Face east. Move the date to see how the sunrise shifts along the horizon.'
                        )}
                  </p>
                </>
              )}
              <div className="readout">
                <div className="tag">
                  {zenith
                    ? overhead
                      ? tr('Paso por el cenit', 'Zenith passage')
                      : tr('Mediodía solar', 'Solar noon')
                    : group
                      ? tr('Amanecer de ' + names[month], names[month] + ' sunrise')
                      : event}
                </div>
                <div className="direction">
                  {zenith
                    ? overhead
                      ? tr('Sol sobre el poste', 'Sun overhead')
                      : tilt > 0
                        ? tr('Sombra al norte', 'Shadow to the north')
                        : tr('Sombra al sur', 'Shadow to the south')
                    : group
                      ? destination
                      : nearEast
                        ? tr('Cerca del este', 'Close to east')
                        : south
                          ? tr('Al sur del este', 'South of east')
                          : tr('Al norte del este', 'North of east')}
                </div>
                <div className="presets">
                  {(zenith ? [march, ...days] : [march, june, dec]).map((d) => (
                    <button key={d} aria-pressed={d === day} onClick={() => move(d)}>
                      {names[starts.filter((s) => s <= d).length - 1]}
                    </button>
                  ))}
                </div>
              </div>
              <button
                className="help"
                onClick={() => {
                  stop();
                  info.current?.showModal();
                }}
              >
                <Info />
                {zenith
                  ? overhead
                    ? tr('¿Pasa en todos los lugares?', 'Does it happen everywhere?')
                    : tr('¿Qué es el cenit?', 'What is the zenith?')
                  : group
                    ? tr('¿Cómo lo sabemos?', 'How do we know?')
                    : solstice && !south
                      ? tr('¿Qué es un solsticio?', 'What is a solstice?')
                      : tr('¿Por qué cambia de lugar?', 'Why does it move?')}
              </button>
            </aside>
            <footer>
              <button
                className="play"
                aria-label={
                  playing ? tr('Pausar', 'Pause') : tr('Reproducir un año', 'Play one year')
                }
                onClick={() => (playing ? stop() : move())}
              >
                {playing ? <Pause /> : <Play />}
              </button>
              <div className="band">
                {bandTicks}
                {names.map((s, i) => (
                  <span
                    key={s}
                    style={{
                      left:
                        ((starts[i] - 1 + ((starts[i + 1] ?? 366) - starts[i]) / 2) / 365) * 100 +
                        '%'
                    }}
                  >
                    {s[0].toUpperCase() + s.slice(1, 3)}
                  </span>
                ))}
                <input
                  aria-label={tr('Fecha', 'Date')}
                  type="range"
                  min={1}
                  max={365}
                  value={day}
                  aria-valuetext={date}
                  style={{ '--fill': ((day - 1) / 364) * 100 + '%' } as CSSProperties}
                  onPointerDown={stop}
                  onChange={(e) => {
                    stop();
                    setTime(Number(e.target.value));
                  }}
                />
              </div>
              <output>{date}</output>
            </footer>
            <dialog ref={info} aria-labelledby="why">
              <button aria-label={tr('Cerrar', 'Close')} onClick={() => info.current?.close()}>
                <X />
              </button>
              {zenith ? (
                <>
                  <h2 id="why">{tr('El cenit', 'The zenith')}</h2>
                  <p>
                    {tr(
                      'El cenit es el punto del cielo justo sobre tu cabeza. Si el Sol pasa por ahí, la sombra de un poste vertical queda debajo de su base.',
                      'The zenith is the point in the sky directly above your head. When the Sun passes through it, the shadow of an upright post falls under its base.'
                    )}
                  </p>
                  <p>
                    {tr(
                      'En los lugares de esta actividad, el Sol pasa por el cenit dos veces al año. Fuera de los trópicos nunca llega a ese punto. Cambia de lugar para comparar las fechas.',
                      'At the places in this activity, the Sun reaches the zenith twice a year. Outside the tropics it never gets there. Switch locations to compare dates.'
                    )}
                  </p>
                  <p>
                    {tr(
                      'El dibujo amplía la sombra para que veas hacia dónde apunta.',
                      'The diagram enlarges the shadow to show which way it points.'
                    )}
                  </p>
                </>
              ) : group ? (
                <>
                  <h2 id="why">{tr('¿Un observatorio solar?', 'A solar observatory?')}</h2>
                  <p>
                    {tr(
                      'En Uaxactún, Guatemala, los arqueólogos observaron que, desde la pirámide del oeste, el Sol parece salir cerca de los tres edificios en distintas fechas del año.',
                      'In Uaxactún, Guatemala, archaeologists noticed that from the western pyramid, the Sun appears to rise near the three buildings at different times of year.'
                    )}
                  </p>
                  <p>
                    {tr(
                      'Aquí alineamos los edificios con el Sol para probar una idea. En la plaza real no coinciden exactamente. ¿Se usaba para seguir al Sol? Es posible. También pudo ser un lugar de ceremonias.',
                      'We lined up the buildings with the Sun to test an idea. In the real plaza the match is approximate. Did people use it to track the Sun? Possibly. It may also have been a place for ceremonies.'
                    )}
                  </p>
                </>
              ) : (
                <>
                  <h2 id="why">{tr('El viaje del Sol', 'The Sun’s journey')}</h2>
                  <p>
                    {tr(
                      'La Tierra gira sobre un eje inclinado. Al viajar alrededor del Sol, vemos que el amanecer cambia de lugar en el horizonte.',
                      'Earth spins on a tilted axis. As Earth travels around the Sun, we see the sunrise shift along the horizon.'
                    )}
                  </p>
                  <p>
                    {tr(
                      'En los solsticios, el Sol sale lo más al norte o al sur que llega en el año. Prueba junio y diciembre. En los equinoccios de marzo y septiembre, sale casi por el este.',
                      'At the solstices, the Sun rises as far north or south as it gets each year. Try June and December. At the March and September equinoxes, it rises almost due east.'
                    )}
                  </p>
                </>
              )}
              <Link to={zenith ? '?topic=zenith' : group ? '?topic=egroup' : '?topic=sunrise'}>
                {tr('Explorar el modelo en inglés', 'Explore the model in English')} →
              </Link>
            </dialog>
          </>
        )}
      </div>
    </main>
  );
}
