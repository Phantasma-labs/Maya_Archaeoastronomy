import { HomeLink } from '../HomeLink';
import { useEnglish } from '../../core/utils/useEnglish';
import {
  Component,
  Suspense,
  useEffect,
  useRef,
  useState,
  useCallback,
  type ReactNode
} from 'react';
import { Canvas } from '@react-three/fiber';
import { useGLTF, useTexture } from '@react-three/drei';
import { RotateCcw, Play, Pause, MapPin, Sunrise, Info, X, Landmark, Star } from 'lucide-react';
import { dawn, models, textures, tourTextures } from './config';
import { DawnScene } from './DawnScene';
import Temples from './Temples';
import FinalChallenge, { TempleDirections } from './FinalChallenge';
import { positionToAzimuthDeg, positionToDay, activeKeyDate } from './sunPath';
import './dawn.css';
import './temples.css';
import './challenge.css';
import './mobile.css';

const stops = [1, 2, 3, 4, 5];
const months = [
  'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre',
  'January February March April May June July August September October November December'
].map((row) => row.split(' '));
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function needsFallback() {
  const probe = document.createElement('canvas').getContext('webgl2');
  probe?.getExtension('WEBGL_lose_context')?.loseContext();
  return !probe;
}

// Slow down near the four named dates, including when resuming mid-season.
// Inverse smoothstep gives the playback phase for the current slider position.
function playbackPhase(position: number) {
  const base = Math.floor(position);
  return base + 0.5 - Math.sin(Math.asin(1 - 2 * (position - base)) / 3);
}

class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function Lightweight({ position }: { position: number }) {
  const angle = ((positionToAzimuthDeg(position) - 90) * Math.PI) / 180;
  const left = 50 + 77.27 * Math.tan(angle);
  const key = Math.max(0, Math.min(4, Math.round(2 + (angle * 180) / Math.PI / 12.32)));
  return (
    <div
      className="ux-lite"
      style={{
        backgroundImage:
          'radial-gradient(circle at ' +
          left +
          '% 40%,white 2.8%,#ffdeb1 3%,#efa45388 10%,transparent 29%),linear-gradient(#1b2b50,#efa177 44%,#291711 58%)'
      }}
    >
      <img alt="" src={dawn.light[key]} />
    </div>
  );
}

export default function Opening() {
  const [en, setEn] = useEnglish();
  const tr = (es: string, english: string) => (en ? english : es);
  const [position, setPosition] = useState(2);
  const [view, setView] = useState<number | 'challenge' | null>(null);
  const temple = typeof view === 'number' ? view : null;
  const challenge = view === 'challenge';
  const [attempt, setAttempt] = useState(0);
  // The challenge has its own observation. Preserve the child's timeline when they return.
  const scenePosition = challenge ? 5 : position;
  const [tourLoaded, setTourLoaded] = useState(false);
  const [returning, setReturning] = useState(false);
  useEffect(() => {
    if (!returning) return;
    const timer = window.setTimeout(() => setReturning(false), 2150);
    return () => window.clearTimeout(timer);
  }, [returning]);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const [lite, setLite] = useState(needsFallback);
  const frame = useRef(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const onReady = useCallback(() => setReady(true), []);
  useEffect(() => {
    if (lite) return;
    useGLTF.preload(models, '/draco/');
    useTexture.preload(textures);
    return () => {
      useTexture.clear(textures);
      useTexture.clear(tourTextures);
      useGLTF.clear(models);
    };
  }, [lite]);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  function stop() {
    setReturning(false);
    cancelAnimationFrame(frame.current);
    setPlaying(false);
  }
  function reset() {
    stop();
    if (challenge) {
      setAttempt((n) => n + 1);
      return;
    }
    if (temple !== null) {
      setView(1);
      return;
    }
    setStarted(false);
    setPosition(2);
  }
  function visit() {
    stop();
    setTourLoaded(true);
    setView(1);
  }
  function ask() {
    if (challenge) return;
    stop();
    setReturning(temple !== null && !lite && !reduced());
    setView('challenge');
  }
  function showSunrise() {
    if (challenge) {
      setView(null);
      return;
    }
    if (temple === null) return;
    setReturning(!lite && !reduced());
    setPosition([3, position > 3 ? 4 : 2, position < 2 ? 1 : 5][temple]);
    setStarted(true);
    setView(null);
  }
  function move(target: number, smooth = false) {
    stop();
    setStarted(true);
    if (!smooth || reduced()) {
      setPosition(target);
      return;
    }
    const start = performance.now();
    function step(now: number) {
      const t = Math.min(1, Math.max(0, (now - start) / 650));
      setPosition(position + (target - position) * t * t * (3 - 2 * t));
      if (t < 1) frame.current = requestAnimationFrame(step);
    }
    frame.current = requestAnimationFrame(step);
  }
  function play() {
    stop();
    if (playing) return;
    if (reduced()) {
      move(position >= 5 ? 2 : Math.floor(position) + 1);
      return;
    }
    setStarted(true);
    setPlaying(true);
    const start = performance.now();
    // Hold each seasonal stop for the last 12% of its 4.5-second segment.
    // Invert the moving portion on resume so the Sun never jumps.
    const moving = window.matchMedia(
      '(max-width: 960px), (max-height: 539px), (orientation: portrait)'
    ).matches
      ? 0.88
      : 1;
    const phase = Math.floor(position) + (playbackPhase(position) - Math.floor(position)) * moving;
    function step(now: number) {
      const t = Math.max(0, (now - start) / 18000);
      const segment = phase + t * 4;
      const f = Math.min(1, (segment - Math.floor(segment)) / moving);
      const raw = Math.floor(segment) + f * f * (3 - 2 * f);
      setPosition(t >= 1 ? position : raw > 5 ? raw - 4 : raw);
      if (t < 1) frame.current = requestAnimationFrame(step);
      else setPlaying(false);
    }
    frame.current = requestAnimationFrame(step);
  }
  const day = new Date(Date.UTC(2026, 0, 1 + Math.round(positionToDay(position))));
  const month = months[Number(en)][day.getUTCMonth()];
  const key = activeKeyDate(position, 4);
  const az = positionToAzimuthDeg(position);
  const north = az < 90;
  const side = az < 86;
  const marker = key === 2 ? 'Norte' : key === 1 || key === 3 ? 'Centro' : 'Sur';
  const label =
    marker === 'Centro'
      ? tr('Centro', 'Center') + ' · E-II'
      : marker === 'Norte'
        ? tr('Norte', 'North') + ' · E-I'
        : tr('Sur', 'South') + ' · E-III';
  const title =
    key === null
      ? tr('Sigue al Sol', 'Follow the Sun')
      : [
          tr('Solsticio de diciembre', 'December solstice'),
          tr('Equinoccio de marzo', 'March equinox'),
          tr('Solsticio de junio', 'June solstice'),
          tr('Equinoccio de septiembre', 'September equinox'),
          tr('Solsticio de diciembre', 'December solstice')
        ][key];
  const hint =
    key === null
      ? tr('¿A qué templo se acerca el Sol?', 'Which temple is the Sun approaching?')
      : marker === 'Centro'
        ? tr(
            'El Sol aparece sobre el templo del centro.',
            'The Sun appears above the middle temple.'
          )
        : north
          ? tr(
              'El Sol aparece a la izquierda, sobre el templo del norte.',
              'The Sun appears on the left, above the northern temple.'
            )
          : tr(
              'El Sol aparece a la derecha, sobre el templo del sur.',
              'The Sun appears on the right, above the southern temple.'
            );
  const instruction = tr(
    'Arrastra el círculo y observa dónde sale el Sol a lo largo del año.',
    'Drag the circle to see where the Sun rises throughout the year.'
  );
  const fallback =
    temple === null ? (
      <Lightweight position={scenePosition} />
    ) : (
      <img alt="" className="ux-still" src={dawn.closeups[temple]} />
    );
  return (
    <main className="ux-dawn" lang={tr('es', 'en')}>
      <section
        className={'ux-board' + (temple !== null ? ' ux-visit' : challenge ? ' ux-quiz' : '')}
      >
        <header>
          <HomeLink en={en} />
          <i />
          <span>06</span>
          <strong>{tr('Grupo E de Uaxactún', 'Group E at Uaxactún')}</strong>
          <nav aria-label={tr('Actividades', 'Activities')}>
            <button aria-current={view === null ? 'page' : undefined} onClick={showSunrise}>
              <Sunrise aria-hidden />
              {tr('El amanecer', 'Sunrise')}
            </button>
            <button aria-current={temple !== null ? 'page' : undefined} onClick={visit}>
              <Landmark aria-hidden />
              {tr('Los templos', 'Temples')}
            </button>
            <button aria-current={challenge ? 'page' : undefined} onClick={ask}>
              <Star aria-hidden />
              {tr('Reto final', 'Final challenge')}
            </button>
          </nav>
          <i />
          <button className="ux-reset" aria-label={tr('Reiniciar', 'Reset')} onClick={reset}>
            <RotateCcw />
            <b>{tr('Reiniciar', 'Reset')}</b>
          </button>
          <i />
          <button aria-pressed={!en} onClick={() => setEn(false)}>
            ES
          </button>{' '}
          /{' '}
          <button aria-pressed={en} onClick={() => setEn(true)}>
            EN
          </button>
        </header>
        <div className="ux-frame">
          <div className="ux-view" data-ready={ready || lite} aria-hidden="true">
            {lite ? (
              fallback
            ) : (
              <SceneBoundary fallback={fallback}>
                <Suspense fallback={fallback}>
                  <Canvas
                    frameloop="demand"
                    resize={{ offsetSize: true }}
                    dpr={[1, 1.5]}
                    gl={{ antialias: true }}
                    camera={dawn.camera}
                    onCreated={({ gl }) =>
                      gl.domElement.addEventListener('webglcontextlost', () => setLite(true), {
                        once: true
                      })
                    }
                  >
                    <DawnScene
                      position={scenePosition}
                      onReady={onReady}
                      temple={temple}
                      tourLoaded={tourLoaded}
                    />
                  </Canvas>
                </Suspense>
              </SceneBoundary>
            )}
          </div>
        </div>
        {challenge ? (
          !returning && <FinalChallenge key={attempt} en={en} explore={showSunrise} />
        ) : temple !== null ? (
          <Temples index={temple} en={en} select={setView} sunrise={showSunrise} />
        ) : (
          <>
            {!returning && <TempleDirections en={en} />}
            <div className="ux-phone ux-intro">
              <div>
                <MapPin />
                Petén, Guatemala
              </div>
              <h1>Uaxactún</h1>
              <p>{instruction}</p>
            </div>
            <div className={'ux-shade ' + (side ? 'east' : '')} />
            {!returning && (
              <div
                className={'ux-copy ' + (side ? 'east' : '')}
                key={started ? String(key) + side : 'intro'}
              >
                <div>
                  {started ? <Sunrise /> : <MapPin />}
                  {started ? tr('Observa el horizonte', 'Watch the horizon') : 'Petén, Guatemala'}
                </div>
                <h1 className={started ? 'small' : ''}>{started ? title : 'Uaxactún'}</h1>
                <p>{started ? hint : instruction}</p>
              </div>
            )}
            {!returning && started && key !== null && (
              <div
                className="ux-marker"
                key={key}
                style={{ left: 50 + 77.27 * Math.tan(((az - 90) * Math.PI) / 180) + '%' }}
              >
                {label}
              </div>
            )}
          </>
        )}
        {view === null && (
          <button
            className="ux-note"
            aria-label={tr('¿Qué nos dicen los templos?', 'What do the temples tell us?')}
            onClick={() => {
              stop();
              dialog.current?.showModal();
            }}
          >
            <Info />
            <span className="ux-phone">
              {tr('¿Qué nos dicen los templos?', 'What do the temples tell us?')}
            </span>
          </button>
        )}
        {view === null && (
          <div className="ux-controls ux-sun-controls">
            <div className="ux-phone ux-reading">
              <small>{key === null ? month : title}</small>
              <b>
                {key === null
                  ? tr('Sigue al Sol', 'Follow the Sun')
                  : marker === 'Centro'
                    ? tr('Templo del centro', 'Middle temple')
                    : north
                      ? tr('Templo del norte', 'Northern temple')
                      : tr('Templo del sur', 'Southern temple')}
              </b>
            </div>
            <button
              className="ux-play"
              onClick={play}
              aria-label={
                playing
                  ? tr('Pausa', 'Pause')
                  : reduced()
                    ? tr('Siguiente fecha', 'Next date')
                    : tr('Reproducir', 'Play')
              }
            >
              {playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
            </button>
            <div className="ux-track">
              {stops.map((n, i) => (
                <button
                  key={n}
                  style={{ left: i * 25 + '%' }}
                  aria-pressed={key === i}
                  aria-label={months[Number(en)][[11, 2, 5, 8, 11][i]]}
                  onClick={() => move(n, true)}
                >
                  {
                    (en
                      ? ['Dec', 'Mar', 'Jun', 'Sep', 'Dec']
                      : ['Dic', 'Mar', 'Jun', 'Sep', 'Dic'])[i]
                  }
                </button>
              ))}
              <div
                className="ux-rail"
                style={{
                  background:
                    'linear-gradient(to right,#f3e5ab ' + (position - 1) * 25 + '%,#60583d 0)'
                }}
              />
              <input
                type="range"
                min="1"
                max="5"
                step=".001"
                value={position}
                aria-label={tr('Fecha del amanecer', 'Sunrise date')}
                aria-valuetext={day.getUTCDate() + ' ' + month}
                onPointerDown={stop}
                onKeyDown={(e) => {
                  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
                    e.preventDefault();
                    move(
                      Math.max(
                        1,
                        Math.min(
                          5,
                          position + (['ArrowLeft', 'ArrowDown'].includes(e.key) ? -1 : 1) / 91
                        )
                      )
                    );
                  }
                }}
                onChange={(e) => move(e.target.valueAsNumber)}
              />
            </div>
            <output>{month}</output>
          </div>
        )}
        <dialog ref={dialog}>
          <button
            autoFocus
            aria-label={tr('Cerrar', 'Close')}
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
          <h2>{tr('¿Qué nos dicen los templos?', 'What do the temples tell us?')}</h2>
          <p>
            {temple !== null
              ? tr(
                  'Desde la pirámide occidental puedes comparar la posición del Sol con los tres templos del otro lado de la plaza. Elige «Ver el amanecer» para mirar desde allí.',
                  'From the western pyramid you can compare the Sun’s position with the three temples across the plaza. Choose “See the sunrise” for that view.'
                )
              : tr(
                  'Miras hacia el este desde la pirámide occidental. En este modelo, los tres templos mayas te ayudan a comparar por dónde sale el Sol en distintas épocas del año.',
                  'You are looking east from the western pyramid. In this model, the three Maya temples help you compare where the Sun rises at different times of year.'
                )}
          </p>
          <p>
            {tr(
              'Los edificios son de distintas épocas. No sabemos con certeza si se usaban para marcar estas fechas. Su posición aquí es aproximada y el Sol se muestra más grande para que puedas seguirlo.',
              'The buildings date to different periods. We do not know for sure whether they were used to mark these dates. Their positions are approximate here, and the Sun is enlarged to help you follow it.'
            )}
          </p>
        </dialog>
      </section>
    </main>
  );
}
