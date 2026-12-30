import { HomeLink } from '../HomeLink';
import { NextLesson } from '../NextLesson';
import { useEnglish } from '../../core/utils/useEnglish';
import { Fragment, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Box, MapPin, Pause, Play, Sun, X } from 'lucide-react';
import { SceneCanvas } from '../../core/components/SceneCanvas';
import { ViewportScaler } from '../../core/components/ViewportScaler';
import { initialExploration, views, type Picker } from './architecture';
import { chapterText } from './architectureCopy';
import ArchitecturePanel from './ArchitecturePanel';
import { useLessonAssetCleanup } from '../../core/utils/useLessonAssetCleanup';
import { useTexture } from '@react-three/drei';
import { lesson01Config, openingConfig } from './config';
import { OpeningScene } from './OpeningScene';
import { preloadLessonModels } from '../../core/components/ModelLoader';
import './opening.css';
import { useMobileFrame } from './mobileFrame';
import './mobile.css';

const textures = Object.values(openingConfig.textures);
const models = lesson01Config.assets.models.map((a) => a.url);
const noSkies: string[] = [];
const ArchitectureScene = lazy(() => import('./ArchitectureScene'));
const layout = lesson01Config.assets.models.find((model) => model.id === 'layout');
const copy = {
  es: {
    temple: 'Templo de Kukulkán',
    location: 'Chichén Itzá, México',
    title: ['La serpiente', 'de luz'],
    hint: ['Mueve el Sol y observa', 'el borde de la escalera.'],
    info: 'Arqueoastronomía',
    explanation: [
      '¿Cómo se forma la serpiente?',
      'Al girar la Tierra, el Sol parece moverse por el cielo. Por la tarde, las esquinas de las terrazas de la pirámide maya proyectan sombras sobre el muro de la escalera norte.',
      'Entre las sombras quedan triángulos de luz. Junto a la cabeza de piedra, parecen el cuerpo de una serpiente que baja.',
      'Esto se ve varios días cerca de los equinoccios, en marzo y septiembre. No sabemos si los constructores querían señalar un día exacto.'
    ],
    architecture: 'Arquitectura',
    return: 'Volver al templo',
    play: 'Reproducir',
    pause: 'Pausa',
    slider: 'Mueve el Sol',
    topics: 'Explorar temas'
  },
  en: {
    temple: 'Temple of Kukulkán',
    location: 'Chichén Itzá, Mexico',
    title: ['The serpent', 'of light'],
    hint: ['Move the Sun and watch', 'the edge of the stairs.'],
    info: 'Archeoastronomy',
    explanation: [
      'How does the serpent appear?',
      'As Earth turns, the Sun seems to move across the sky. In the afternoon, the corners of the Maya pyramid’s terraces cast shadows on the wall beside the north stairs.',
      'Triangles of sunlight shine between the shadows. Together with the carved stone head, they look like a serpent sliding down.',
      'This happens on several days near the March and September equinoxes. We don’t know if the builders meant to mark one exact day.'
    ],
    architecture: 'Architecture',
    return: 'Back to the temple',
    play: 'Play',
    pause: 'Pause',
    slider: 'Move the Sun',
    topics: 'Explore topics'
  }
};

export default function Opening() {
  const mobile = useMobileFrame();
  const Overlay = mobile ? Fragment : ViewportScaler;
  const [english, setEnglish] = useEnglish();
  const lang = english ? 'en' : 'es';
  const [info, setInfo] = useState(false);
  const [stop, setStop] = useState<number | null>(null);
  const [sliderPosition, setPosition] = useState(0);
  const [ready, setReady] = useState(false);
  const [playing, play] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const plate = useRef<HTMLDivElement>(null);
  const snapshot = useRef<((c: HTMLCanvasElement) => void) | null>(null);
  const [from, setFrom] = useState<number | null>(null);
  const queued = useRef<number | null>(null);
  const moving = from !== null;
  const t = copy[lang];
  const { title, hint } = t;
  const [progress, explore] = useState(initialExploration);
  // The phone range starts at the first terrace, including after a resize or reset.
  const showSlider = !!mobile && (stop === 1 || from === 1);
  const state = useMemo(
    () => (showSlider && !progress.count ? { ...progress, count: 1 } : progress),
    [showSlider, progress]
  );
  const [help, setHelp] = useState(false);
  const picker = useRef<Picker | null>(null);
  const chapter = stop === null ? null : chapterText(lang, stop, state, help);
  const card = info ? t.explanation : null;
  function choose(id: number) {
    if (stop === 0) explore({ ...state, part: state.part === id ? -1 : id });
    if (stop === 1) {
      if (mobile) {
        explore({ ...state, count: id + 1 });
        return;
      }
      setHelp(id !== state.count);
      if (id === state.count) explore({ ...state, count: state.count + 1 });
    }
    if (stop === 2)
      explore({
        ...state,
        stairs: state.stairs.map((selected, i) => (i === id ? !selected : selected))
      });
  }
  function reset() {
    setHelp(false);
    if (stop === 1) explore({ ...state, count: 0 });
    if (stop === 2) explore({ ...state, stairs: initialExploration.stairs });
  }
  useLessonAssetCleanup(models, noSkies);
  useEffect(() => {
    preloadLessonModels(models);
    useTexture.preload(textures);
    return () => {
      useTexture.clear(textures);
    };
  }, []);
  useEffect(() => {
    if (!playing || !ready) return;
    let last = performance.now();
    let frame: number;
    const tick = (now: number) => {
      const elapsed = Math.min(100, Math.max(0, now - last));
      last = now;
      // Speed up the descent without changing the first glint, finish or manual scrubbing.
      setPosition((n) => {
        const { baseDurationMs, midpointSpeed } = openingConfig.playback;
        const speed = 1 + (midpointSpeed - 1) * Math.sin(Math.PI * n) ** 2;
        return Math.min(1, n + (elapsed * speed) / baseDurationMs);
      });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, ready]);
  useEffect(() => {
    if (sliderPosition === 1) play(false);
  }, [sliderPosition]);
  function finish() {
    plate.current?.replaceChildren();
    setFrom(null);
    const next = queued.current;
    queued.current = null;
    if (next !== null && stop !== next && stop !== null) {
      setFrom(stop);
      setStop(next);
    }
  }
  function showStop(index: number | null) {
    play(false);
    setHelp(false);
    if (index !== null && moving) {
      if (index === stop) {
        queued.current = null;
        finish();
      } else queued.current = index;
      return;
    }
    if (index === stop) return;
    queued.current = null;
    if (
      index !== null &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
      (stop !== null || ready)
    ) {
      if (stop === null && plate.current) {
        const picture = document.createElement('canvas');
        snapshot.current?.(picture);
        plate.current.replaceChildren(picture);
      }
      for (const name of ['in', 'out', 'tabs', 'drawing', 'plate', 'pull'])
        root.current?.style.removeProperty('--' + name);

      setFrom(stop ?? -1);
    } else {
      setFrom(null);
      plate.current?.replaceChildren();
    }
    setStop(index);
  }
  useEffect(() => {
    if (!card && stop === null) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (stop !== null) {
        queued.current = null;
        setFrom(null);
        setStop(null);
        plate.current?.replaceChildren();
      } else setInfo(false);
    };
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [card, stop]);
  function revealInfo() {
    if (info) return;
    setInfo(true);
  }
  function toggle() {
    if (!playing) revealInfo();
    if (!playing && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPosition(sliderPosition < 1 ? 1 : 0);
      return;
    }
    if (sliderPosition === 1) setPosition(0);
    play(!playing);
  }
  return (
    <div
      ref={root}
      style={mobile?.style}
      data-phone={mobile ? (mobile.portrait ? 'portrait' : 'wide') : undefined}
      data-motion={moving ? (from === -1 ? 'entry' : 'chapter') : undefined}
      className={stop === null ? 'o1-frame' : 'o1-frame arch-mode'}
    >
      <div className="o1-projection" data-stop={stop}>
        <div ref={plate} className="temple-plate" aria-hidden="true" />
        {stop !== null && (
          <svg
            key={String(from)}
            className="arch-shadow"
            viewBox="0 0 1920 1080"
            aria-hidden="true"
          >
            <polygon points={views[stop].shadow} fill="#04060b" stroke="#04060b" strokeWidth="17" />
          </svg>
        )}
        <SceneCanvas
          className={
            stop === null ? 'o1-photo absolute inset-x-0 bottom-0 h-[93.333333%]' : 'arch-canvas'
          }
          cameraConfig={lesson01Config.camera}
          gltfUrls={models}
          textureUrls={textures}
          loadingFallback={
            <div
              role="status"
              lang={lang}
              className="absolute inset-0 grid place-items-center pl-[32%] bg-maya-bg text-maya-cream"
            >
              {lang === 'es' ? 'Cargando el templo…' : 'Loading the temple…'}
            </div>
          }
        >
          {stop !== null && layout ? (
            <ArchitectureScene
              move={from === null ? null : { from, root, finish }}
              url={layout.url}
              stop={stop}
              state={state}
              picker={picker}
            />
          ) : (
            <OpeningScene
              crop={mobile?.crop}
              snapshot={snapshot}
              progress={sliderPosition}
              setReady={setReady}
            />
          )}
        </SceneCanvas>
      </div>
      <Overlay>
        <div className="o1" lang={lang}>
          <header>
            <HomeLink en={english} />
            <i />
            <strong>01</strong>
            {mobile ? (
              <span className="site-name">{t.temple}</span>
            ) : (
              <Link to="?topic=serpent-descent" title={t.topics}>
                {t.temple}
              </Link>
            )}
            <div className="grow" />
            {layout && !mobile?.portrait && (
              <button className="architecture" onClick={() => showStop(stop === null ? 0 : null)}>
                {stop === null ? <Box size={34} /> : <ArrowLeft size={34} />}
                {stop === null ? t.architecture : t.return}
              </button>
            )}
            <i />
            {(['es', 'en'] as const).map((l, i) => (
              <span key={l}>
                {i === 1 && '/'}
                <button
                  aria-pressed={lang === l}
                  onClick={() => {
                    setEnglish(l === 'en');
                  }}
                >
                  {l.toUpperCase()}
                </button>
              </span>
            ))}
            <NextLesson en={english} />
          </header>
          {mobile?.portrait && layout && (
            <nav className="modes" aria-label={t.temple}>
              <button aria-pressed={stop === null} onClick={() => showStop(null)}>
                <Sun />
                {english ? 'Serpent of light' : 'Serpiente de luz'}
              </button>
              <button aria-pressed={stop !== null} onClick={() => showStop(0)}>
                <Box />
                {t.architecture}
              </button>
            </nav>
          )}
          {from !== null && from >= 0 && (
            <div
              className="departing"
              aria-hidden="true"
              ref={(node) => {
                if (node) node.inert = true;
              }}
            >
              <ArchitecturePanel
                mobile={mobile}
                stop={from}
                state={state}
                picker={picker}
                text={chapterText(lang, from, state, false)}
                choose={choose}
                reset={reset}
                change={showStop}
                label={t.architecture}
              />
            </div>
          )}
          {stop !== null && chapter && (
            <ArchitecturePanel
              mobile={mobile}
              moving={moving}
              stop={stop}
              state={state}
              picker={picker}
              text={chapter}
              choose={choose}
              reset={reset}
              change={showStop}
              label={t.architecture}
            />
          )}
          {(stop === null || from === -1) && (
            <main
              ref={(node) => {
                if (node) node.inert = !!moving;
              }}
            >
              <div className="shade" />
              {card ? (
                <section className="guide" aria-live="polite" aria-labelledby="guide-title">
                  <div className="guide-bar">
                    {mobile && <Sun size={18} />}
                    {t.info}
                    <button
                      aria-label={t.return}
                      onClick={() => {
                        setInfo(false);
                      }}
                    >
                      <X size={38} />
                    </button>
                  </div>
                  <h2 id="guide-title">{card[0]}</h2>
                  {mobile ? (
                    <p>
                      {english
                        ? 'The terraces cast shadows on the stairway. Between them, triangles of light look like a serpent’s body.'
                        : 'Las terrazas proyectan sombras sobre la escalera. Entre ellas quedan triángulos de luz que parecen el cuerpo de una serpiente.'}
                    </p>
                  ) : (
                    card.slice(1).map((line) => <p key={line}>{line}</p>)
                  )}
                </section>
              ) : (
                <article>
                  <div className="tag">
                    <MapPin size={30} strokeWidth={2.2} />
                    {t.location}
                  </div>
                  <h1>
                    {title[0]}
                    {mobile?.portrait ? ' ' : <br />}
                    {title[1]}
                  </h1>
                  <p>
                    {mobile ? (
                      english ? (
                        'Move the Sun and watch the light change on the stairway.'
                      ) : (
                        'Mueve el Sol y observa cómo cambia la luz en la escalera.'
                      )
                    ) : (
                      <>
                        {hint[0]}
                        <br />
                        {hint[1]}
                      </>
                    )}
                  </p>
                </article>
              )}
              <footer>
                <button className="play" aria-label={playing ? t.pause : t.play} onClick={toggle}>
                  {playing ? <Pause size={34} /> : <Play size={34} />}
                </button>
                <div className="track">
                  <div className="fill" style={{ width: sliderPosition * 100 + '%' }}>
                    <div className="knob">
                      <Sun size={56} strokeWidth={1.6} />
                    </div>
                  </div>
                  <input
                    type="range"
                    aria-label={t.slider}
                    aria-valuetext={Math.round(sliderPosition * 100) + '%'}
                    min={0}
                    max={100}
                    step={0.1}
                    value={sliderPosition * 100}
                    onPointerDown={revealInfo}
                    onChange={(e) => {
                      revealInfo();
                      play(false);
                      setPosition(e.currentTarget.valueAsNumber / 100);
                    }}
                  />
                </div>
              </footer>
            </main>
          )}
        </div>
      </Overlay>
    </div>
  );
}
