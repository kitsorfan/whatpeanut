import type { Strings } from '../i18n';
import type { Formatters } from '../lib/format';
import type { Comparison } from '../lib/value';

interface Props {
  cmp: Comparison;
  letterOf: (id: string) => string;
  t: Strings;
  fmt: Formatters;
}

export function Verdict({ cmp, letterOf, t, fmt }: Props) {
  const { best, runnerUp, tie } = cmp;

  if (!best || !runnerUp) {
    return (
      <section className="panel verdict is-waiting" aria-live="polite">
        <span className="verdict-emoji" aria-hidden="true">
          🥜
        </span>
        <p>{t.needMore}</p>
      </section>
    );
  }

  const losers = cmp.results
    .filter((r) => r.id !== best.id)
    .sort((a, b) => a.nutPerKg - b.nutPerKg || a.index - b.index);

  return (
    <section className={`panel verdict${tie ? ' is-tie' : ' is-win'}`} aria-live="polite">
      <span className="verdict-emoji" aria-hidden="true" key={best.id + String(tie)}>
        {tie ? '🤝' : '🏆'}
      </span>
      <div>
        <h2>{tie ? t.tie : t.wins(letterOf(best.id))}</h2>
        <p>{tie ? t.tieSub : t.winsSub(fmt.pct(cmp.savingsPct), letterOf(runnerUp.id))}</p>
        {!tie &&
          losers.map((r) => (
            <p key={r.id} className="verdict-small">
              {t.breakEven(letterOf(r.id), fmt.money(cmp.verdicts[r.id].breakEvenPrice))}
            </p>
          ))}
      </div>
    </section>
  );
}
