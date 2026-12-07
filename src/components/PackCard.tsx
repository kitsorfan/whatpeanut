import type { Strings } from '../i18n';
import type { Formatters } from '../lib/format';
import { parseWeightGrams, weightLooksLikeKg, type Offer, type OfferResult } from '../lib/value';

interface Props {
  offer: Offer;
  letter: string;
  result: OfferResult | null;
  isBest: boolean;
  canRemove: boolean;
  t: Strings;
  fmt: Formatters;
  onChange: (patch: Partial<Offer>) => void;
  onRemove: () => void;
}

export function PackCard({ offer, letter, result, isBest, canRemove, t, fmt, onChange, onRemove }: Props) {
  const kgGrams = weightLooksLikeKg(offer.weight) ? parseWeightGrams(offer.weight) : null;
  const priceId = `price-${offer.id}`;
  const weightId = `weight-${offer.id}`;

  return (
    <article className={`panel pack${isBest ? ' is-best' : ''}`} aria-label={t.pack(letter)}>
      <header className="pack-head">
        <span className="pack-letter">{letter}</span>
        {isBest && (
          <span className="best-badge" aria-hidden="true">
            🏆
          </span>
        )}
        {canRemove && (
          <button type="button" className="icon-btn" aria-label={t.removePack(letter)} onClick={onRemove}>
            ×
          </button>
        )}
      </header>

      <div className="seg" role="group" aria-label={t.pack(letter)}>
        <button type="button" aria-pressed={!offer.shelled} onClick={() => onChange({ shelled: false })}>
          {t.inShell}
        </button>
        <button type="button" aria-pressed={offer.shelled} onClick={() => onChange({ shelled: true })}>
          {t.shelled}
        </button>
      </div>

      <label className="field" htmlFor={priceId}>
        <span>{t.price}</span>
        <span className="input-wrap">
          <input
            id={priceId}
            inputMode="decimal"
            autoComplete="off"
            enterKeyHint="next"
            placeholder="0,00"
            value={offer.price}
            onChange={(e) => onChange({ price: e.target.value })}
          />
          <span className="suffix">€</span>
        </span>
      </label>

      <label className="field" htmlFor={weightId}>
        <span>{t.weight}</span>
        <span className="input-wrap">
          <input
            id={weightId}
            inputMode="decimal"
            autoComplete="off"
            enterKeyHint="next"
            placeholder="400"
            value={offer.weight}
            onChange={(e) => onChange({ weight: e.target.value })}
          />
          <span className="suffix">{t.gramsUnit}</span>
        </span>
        {kgGrams !== null && <small className="hint">{t.readAsKg(fmt.grams(kgGrams))}</small>}
      </label>

      <footer className={`pack-foot${result ? '' : ' is-empty'}`}>
        {result ? (
          <>
            <span className="pack-price">
              {fmt.money(result.nutPerKg)}
              <small>{t.perKgNut}</small>
            </span>
            <span className="pack-sub">{t.nutInside(fmt.grams(result.edibleG))}</span>
          </>
        ) : (
          <span className="pack-price">–</span>
        )}
      </footer>
    </article>
  );
}
