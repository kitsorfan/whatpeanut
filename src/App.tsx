import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Background } from './components/Background';
import { NutIcon } from './components/NutIcon';
import { PackCard } from './components/PackCard';
import { Verdict } from './components/Verdict';
import { usePersistentState } from './hooks';
import { detectLang, isLang, STRINGS } from './i18n';
import { makeFormatters } from './lib/format';
import { getNut, isNutId, NUTS, YIELD_MAX, YIELD_MIN, type NutId } from './lib/nuts';
import { compareOffers, shelledMultiplier, type Offer } from './lib/value';

const LETTERS = ['A', 'B', 'C', 'D'];
const MAX_PACKS = LETTERS.length;
const STORAGE = 'whatpeanut:v1:';

const newId = () => Math.random().toString(36).slice(2, 9);

const defaultOffers = (): Offer[] => [
  { id: newId(), price: '', weight: '', shelled: false },
  { id: newId(), price: '', weight: '', shelled: true },
];

function isOffers(v: unknown): v is Offer[] {
  return (
    Array.isArray(v) &&
    v.length >= 2 &&
    v.length <= MAX_PACKS &&
    v.every(
      (o) =>
        o &&
        typeof o.id === 'string' &&
        typeof o.price === 'string' &&
        typeof o.weight === 'string' &&
        typeof o.shelled === 'boolean',
    )
  );
}

const isYield = (v: unknown): v is number => typeof v === 'number' && v >= YIELD_MIN && v <= YIELD_MAX;

export default function App() {
  const [lang, setLang] = usePersistentState(STORAGE + 'lang', detectLang, isLang);
  const [nutId, setNutId] = usePersistentState<NutId>(STORAGE + 'nut', () => 'peanut', isNutId);
  const [yieldPct, setYieldPct] = usePersistentState(STORAGE + 'yield', () => getNut(nutId).yieldPct, isYield);
  const [offers, setOffers] = usePersistentState(STORAGE + 'offers', defaultOffers, isOffers);

  const t = STRINGS[lang];
  const fmt = useMemo(() => makeFormatters(t.locale), [t.locale]);
  const nut = getNut(nutId);
  const cmp = useMemo(() => compareOffers(offers, yieldPct), [offers, yieldPct]);
  const mult = shelledMultiplier(yieldPct);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Make the 3D nuts spin whenever a (new) winner shows up.
  const winnerKey = cmp.best ? (cmp.tie ? 'tie' : cmp.best.id) : null;
  const [celebrate, setCelebrate] = useState(0);
  const prevWinner = useRef(winnerKey);
  useEffect(() => {
    if (winnerKey && winnerKey !== prevWinner.current) setCelebrate((c) => c + 1);
    prevWinner.current = winnerKey;
  }, [winnerKey]);

  const letterOf = (id: string) => LETTERS[offers.findIndex((o) => o.id === id)] ?? '?';
  const resultOf = (id: string) => cmp.results.find((r) => r.id === id) ?? null;

  const pickNut = (id: NutId) => {
    setNutId(id);
    setYieldPct(getNut(id).yieldPct);
  };
  const updateOffer = (id: string, patch: Partial<Offer>) =>
    setOffers((list) => list.map((o) => (o.id === id ? { ...o, ...patch } : o)));
  const removeOffer = (id: string) => setOffers((list) => list.filter((o) => o.id !== id));
  const addOffer = () =>
    setOffers((list) => [...list, { id: newId(), price: '', weight: '', shelled: list.length % 2 === 1 }]);

  // Example for the quick rule: the first in-shell pack the user filled in.
  const inShellExample = cmp.results.find((r) => !r.shelled);
  const note = t.nutNotes[nutId];
  const yieldFill = ((yieldPct - YIELD_MIN) / (YIELD_MAX - YIELD_MIN)) * 100;

  return (
    <>
      <Background nut={nutId} celebrate={celebrate} />

      <main className="app">
        <header className="top">
          <h1 className="logo">
            what<span>Peanut</span>?
          </h1>
          <button
            type="button"
            className="lang-btn"
            onClick={() => setLang(lang === 'el' ? 'en' : 'el')}
            aria-label={t.switchLang}
          >
            {t.otherLangLabel}
          </button>
        </header>
        <p className="tagline">{t.tagline}</p>

        <section className="panel">
          <h2 className="label">{t.nutTitle}</h2>
          <div className="chips" role="group" aria-label={t.nutTitle}>
            {NUTS.map((n) => (
              <button
                key={n.id}
                type="button"
                className="chip"
                aria-pressed={n.id === nutId}
                onClick={() => pickNut(n.id)}
              >
                <NutIcon type={n.id} size={22} />
                {t.nuts[n.id]}
              </button>
            ))}
          </div>

          <div className="yield">
            <label htmlFor="yield">{t.yieldLabel}</label>
            <output htmlFor="yield">{yieldPct}%</output>
            <input
              id="yield"
              type="range"
              min={YIELD_MIN}
              max={YIELD_MAX}
              step={1}
              value={yieldPct}
              onChange={(e) => setYieldPct(Number(e.target.value))}
              style={{ '--fill': `${yieldFill}%` } as CSSProperties}
            />
            <p className="yield-meta">
              {nutId !== 'custom' && t.typical(nut.range[0], nut.range[1])}
              {yieldPct !== nut.yieldPct && (
                <button type="button" className="link-btn" onClick={() => setYieldPct(nut.yieldPct)}>
                  {t.reset}
                </button>
              )}
            </p>
            {note && <p className="note">{note}</p>}
          </div>
        </section>

        <section className="packs">
          {offers.map((o, i) => (
            <PackCard
              key={o.id}
              offer={o}
              letter={LETTERS[i]}
              result={resultOf(o.id)}
              isBest={!!cmp.best && !cmp.tie && cmp.best.id === o.id}
              canRemove={offers.length > 2}
              t={t}
              fmt={fmt}
              onChange={(patch) => updateOffer(o.id, patch)}
              onRemove={() => removeOffer(o.id)}
            />
          ))}
          {offers.length < MAX_PACKS && (
            <button type="button" className="add-btn" onClick={addOffer}>
              {t.addPack}
            </button>
          )}
        </section>

        <Verdict cmp={cmp} letterOf={letterOf} t={t} fmt={fmt} />

        <section className="panel rule">
          <span className="rule-mult" aria-hidden="true">
            ×{fmt.mult(mult)}
          </span>
          <div>
            <h2 className="label">{t.ruleTitle}</h2>
            <p>{t.ruleBody(fmt.mult(mult))}</p>
            {inShellExample && (
              <p className="rule-example">
                {t.ruleExample(
                  letterOf(inShellExample.id),
                  fmt.money(inShellExample.labelPerKg),
                  fmt.money(inShellExample.labelPerKg * mult),
                )}
              </p>
            )}
          </div>
        </section>

        <details className="panel accuracy">
          <summary>{t.accuracyTitle}</summary>
          <ul>
            {t.accuracyPoints.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          <p className="note">{t.measureTip}</p>
        </details>

        <footer className="foot">
          <p>🥜 {t.footer}</p>
          <p className="credit">
            {t.madeBy} Kitsos Orfanopoulos (
            <a href="https://www.kitsorfan.com" target="_blank" rel="noopener">
              www.kitsorfan.com
            </a>
            )
          </p>
        </footer>
      </main>
    </>
  );
}
