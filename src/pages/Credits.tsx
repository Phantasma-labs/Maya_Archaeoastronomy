import { HomeLink } from '../lessons/HomeLink';
import { useEnglish } from '../core/utils/useEnglish';
import { TZOLKIN_NAMES } from '../core/calendar/maya';
import { tzolkinOpening } from '../lessons/lesson02/config';

export default function Credits() {
  const [en] = useEnglish();
  return (
    <main className="mx-auto max-w-3xl p-6 text-maya-cream">
      <HomeLink en={en} />
      <h1 className="my-6 font-serif text-2xl">Tzolk’in · Glifos / Day signs</h1>
      <p>
        CJLL Wright · Wikimedia Commons ·{' '}
        <a className="underline" href="https://creativecommons.org/licenses/by/2.5/">
          CC BY 2.5
        </a>
      </p>
      <p className="my-3">Color adaptado / Color adjusted</p>
      <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5">
        {tzolkinOpening.signs.map(({ url, source }, i) => (
          <li key={source}>
            <a
              href={source}
              className="grid justify-items-center gap-2 rounded-lg bg-maya-surface p-3 text-maya-goldLight hover:underline"
            >
              <img src={url} className="h-16 w-16 object-contain invert" alt="" />
              {TZOLKIN_NAMES[i].replace(/'/g, '’')}
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}
