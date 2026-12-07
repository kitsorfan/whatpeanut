export interface Formatters {
  money: (n: number) => string;
  grams: (n: number) => string;
  pct: (n: number) => string;
  mult: (n: number) => string;
}

export function makeFormatters(locale: string): Formatters {
  const money = new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' });
  const whole = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
  const oneDecimal = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const twoDecimals = new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return {
    money: (n) => money.format(n),
    grams: (n) => whole.format(n),
    // Small differences deserve a decimal ("3,4%"), big ones don't ("27%").
    pct: (n) => (Math.abs(n) < 10 ? oneDecimal : whole).format(n),
    mult: (n) => twoDecimals.format(n),
  };
}
