import { Link } from 'react-router-dom';
import { getAllLessons } from '../lessons/registry';
import { useEnglish } from '../core/utils/useEnglish';
import './landing.css';

export function LandingPage() {
  const [en, setEn] = useEnglish();
  const tr = (es: string, english: string) => (en ? english : es);
  const lessons = getAllLessons();
  const cards: Record<string, { title: string; topic: string; action: string }> = {
    '01': {
      topic: tr('Chichén Itzá, México', 'Chichén Itzá, Mexico'),
      title: tr('Templo de Kukulkán', 'Temple of Kukulkán'),
      action: tr(
        'Mueve el Sol y mira cómo una serpiente de luz baja por la escalera.',
        'Move the Sun and watch a serpent of light descend the stairs.'
      )
    },
    '02': {
      topic: 'Tzolk’in · Haab’',
      title: tr('La rueda calendárica', 'The Calendar Round'),
      action: tr(
        'Gira las ruedas y busca tu cumpleaños en dos calendarios mayas.',
        'Turn the wheels and find your birthday in two Maya calendars.'
      )
    },
    '03': {
      topic: tr('Números mayas', 'Maya numbers'),
      title: tr('Contar el tiempo', 'Counting Time'),
      action: tr(
        'Forma números con puntos y barras y lee fechas talladas en piedra.',
        'Build numbers with dots and bars and read dates carved in stone.'
      )
    },
    '04': {
      topic: tr('Órbitas · Códice de Dresde', 'Orbits · Dresden Codex'),
      title: tr('La máquina de Venus', 'The Venus Machine'),
      action: tr(
        'Sigue a Venus y descubre por qué a veces se ve al amanecer y otras al atardecer.',
        'Track Venus and discover why it sometimes appears at dawn and sometimes at dusk.'
      )
    },
    '05': {
      topic: tr('El Sol y las estaciones', 'The Sun and the seasons'),
      title: tr('Observatorios del horizonte', 'Horizon Observatories'),
      action: tr(
        'Cambia la fecha y observa por dónde sale el Sol a lo largo del año.',
        'Change the date and watch where the Sun rises throughout the year.'
      )
    },
    '06': {
      topic: 'Petén, Guatemala',
      title: tr('Grupo E de Uaxactún', 'Group E at Uaxactún'),
      action: tr(
        'Explora los tres templos y predice dónde verás salir el Sol.',
        'Explore the three temples and predict where the Sun will rise.'
      )
    }
  };
  return (
    <div className="maya-home" lang={tr('es-MX', 'en')}>
      <a className="home-skip" href="#expeditions">
        {tr('Ir a las lecciones', 'Skip to lessons')}
      </a>
      <header>
        <div role="group" aria-label={tr('Idioma', 'Language')}>
          <button aria-pressed={!en} lang="es" aria-label="Español" onClick={() => setEn(false)}>
            ES
          </button>
          <span aria-hidden="true">/</span>
          <button aria-pressed={en} lang="en" aria-label="English" onClick={() => setEn(true)}>
            EN
          </button>
        </div>
      </header>
      <main>
        <div className="home-intro">
          <span>
            {lessons.length} {tr('lecciones interactivas', 'interactive lessons')}
          </span>
          <h1>{tr('Arqueoastronomía Maya', 'Maya Archaeoastronomy')}</h1>
          <p>
            {tr(
              'Sigue al Sol y a Venus por el cielo y descubre cómo los mayas medían el tiempo.',
              'Follow the Sun and Venus across the sky and discover how the Maya measured time.'
            )}
          </p>
        </div>
        <nav aria-label={tr('Lecciones', 'Lessons')} id="expeditions" tabIndex={-1}>
          <ol>
            {lessons.map((lesson) => {
              const card = cards[lesson.id];
              const available = lesson.status === 'available';
              const content = (
                <>
                  <img
                    data-lesson={lesson.id}
                    src={lesson.thumbnail}
                    width="500"
                    height="300"
                    alt=""
                  />
                  <b>{lesson.id}</b>
                  <div className="home-copy">
                    <span>{card?.topic}</span>
                    <h2>{card?.title ?? lesson.title}</h2>
                    <p>{card?.action}</p>
                  </div>
                </>
              );
              return (
                <li key={lesson.id}>
                  {available ? (
                    <Link to={`/lesson/${lesson.slug}`}>{content}</Link>
                  ) : (
                    <div>
                      {content}
                      <small>{tr('Próximamente', 'Coming soon')}</small>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      </main>
    </div>
  );
}
