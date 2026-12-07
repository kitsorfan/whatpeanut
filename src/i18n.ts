import type { NutId } from './lib/nuts';

export type Lang = 'el' | 'en';

export interface Strings {
  locale: string;
  otherLangLabel: string;
  switchLang: string;
  tagline: string;
  nutTitle: string;
  nuts: Record<NutId, string>;
  nutNotes: Partial<Record<NutId, string>>;
  yieldLabel: string;
  typical: (lo: number, hi: number) => string;
  reset: string;
  pack: (letter: string) => string;
  inShell: string;
  shelled: string;
  price: string;
  weight: string;
  gramsUnit: string;
  readAsKg: (grams: string) => string;
  /** Shown after the big price in each pack, e.g. "/kg nut" */
  perKgNut: string;
  nutInside: (grams: string) => string;
  addPack: string;
  removePack: (letter: string) => string;
  needMore: string;
  wins: (letter: string) => string;
  winsSub: (pct: string, other: string) => string;
  breakEven: (letter: string, price: string) => string;
  tie: string;
  tieSub: string;
  ruleTitle: string;
  ruleBody: (mult: string) => string;
  ruleExample: (letter: string, perKg: string, limit: string) => string;
  accuracyTitle: string;
  accuracyPoints: string[];
  measureTip: string;
  footer: string;
  madeBy: string;
}

const WJ = '⁠'; // word joiner: keeps "€/kg" on one line

const en: Strings = {
  locale: 'en-IE',
  otherLangLabel: 'ΕΛ',
  switchLang: 'Αλλαγή σε Ελληνικά',
  tagline: 'Shell or no shell? See which pack gives you more nut per euro.',
  nutTitle: 'What are you buying?',
  nuts: {
    peanut: 'Peanuts',
    pistachio: 'Pistachios',
    almond: 'Almonds',
    walnut: 'Walnuts',
    hazelnut: 'Hazelnuts',
    custom: 'Other',
  },
  nutNotes: {
    almond: 'Hard shell ≈ 30–40 %. Soft shell you can crack with your fingers ≈ 55–65 %.',
    pistachio: 'Closed pistachios you can’t open count as shell too.',
  },
  yieldLabel: 'Nut inside the shell',
  typical: (lo, hi) => `typical ${lo}–${hi}%`,
  reset: 'reset',
  pack: (l) => `Pack ${l}`,
  inShell: 'In shell',
  shelled: 'Shelled',
  price: 'Price',
  weight: 'Weight',
  gramsUnit: 'g',
  readAsKg: (g) => `= ${g} g`,
  perKgNut: `${WJ}/${WJ}kg nut`,
  nutInside: (g) => `${g} g of nut inside`,
  addPack: '+ Add a pack',
  removePack: (l) => `Remove pack ${l}`,
  needMore: 'Enter price and weight for two packs.',
  wins: (l) => `Pack ${l} wins`,
  winsSub: (pct, other) => `${pct}% cheaper per kg of nut than pack ${other}.`,
  breakEven: (l, p) => `Pack ${l} would have to cost ${p} or less to match.`,
  tie: 'Practically a tie',
  tieSub: 'Less than 2 % apart. Shells keep nuts fresher and slow you down 😄',
  ruleTitle: 'Quick rule',
  ruleBody: (m) => `Shelled pays off when its €${WJ}/${WJ}kg is below the in-shell €${WJ}/${WJ}kg × ${m}.`,
  ruleExample: (l, perKg, limit) => `Pack ${l} is ${perKg}${WJ}/${WJ}kg in shell → shelled wins below ${limit}${WJ}/${WJ}kg.`,
  accuracyTitle: 'How accurate is this?',
  accuracyPoints: [
    'The maths is exact: price ÷ (weight × % nut) = € per kg of real nut.',
    'The % nut is a typical average. Real bags vary with variety, size and moisture, often by ±5 %.',
    'Closed pistachios and empty peanut pods lower the real yield a little.',
    'Salt and roasting add a little weight. Ignored here.',
  ],
  measureTip: 'Want it exact? Weigh 100 g in shell, shell them, weigh the kernels. That number is your %.',
  footer: 'Made for supermarket dilemmas',
  madeBy: 'Made by',
};

const el: Strings = {
  locale: 'el-GR',
  otherLangLabel: 'EN',
  switchLang: 'Switch to English',
  tagline: 'Με κέλυφος ή χωρίς; Δες ποιο σακουλάκι σου δίνει περισσότερο καρπό για κάθε ευρώ.',
  nutTitle: 'Τι αγοράζεις;',
  nuts: {
    peanut: 'Αράπικα',
    pistachio: 'Φιστίκια Αιγίνης',
    almond: 'Αμύγδαλα',
    walnut: 'Καρύδια',
    hazelnut: 'Φουντούκια',
    custom: 'Άλλο',
  },
  nutNotes: {
    almond: 'Σκληρό κέλυφος ≈ 30–40 %. Μαλακό, που σπάει με τα δάχτυλα ≈ 55–65 %.',
    pistachio: 'Τα κλειστά φιστίκια που δεν ανοίγουν μετράνε κι αυτά ως κέλυφος.',
  },
  yieldLabel: 'Καρπός μέσα στο κέλυφος',
  typical: (lo, hi) => `συνήθως ${lo}–${hi}%`,
  reset: 'επαναφορά',
  pack: (l) => `Σακουλάκι ${l}`,
  inShell: 'Κέλυφος',
  shelled: 'Ψίχα',
  price: 'Τιμή',
  weight: 'Βάρος',
  gramsUnit: 'γρ.',
  readAsKg: (g) => `= ${g} γρ.`,
  perKgNut: `${WJ}/${WJ}κιλό καρπού`,
  nutInside: (g) => `${g} γρ. καρπός μέσα`,
  addPack: '+ Πρόσθεσε σακουλάκι',
  removePack: (l) => `Αφαίρεση σακουλακιού ${l}`,
  needMore: 'Βάλε τιμή και βάρος σε δύο σακουλάκια.',
  wins: (l) => `Κερδίζει το ${l}`,
  winsSub: (pct, other) => `${pct}% φθηνότερο ανά κιλό καρπού από το ${other}.`,
  breakEven: (l, p) => `Το ${l} θα έπρεπε να κοστίζει ${p} ή λιγότερο για να ισοφαρίσει.`,
  tie: 'Πρακτικά ισοπαλία',
  tieSub: 'Διαφορά κάτω από 2 %. Το κέλυφος τα κρατάει πιο φρέσκα και σε κάνει να τρως πιο αργά 😄',
  ruleTitle: 'Γρήγορος κανόνας',
  ruleBody: (m) => `Η ψίχα συμφέρει όταν το €${WJ}/${WJ}κιλό της είναι κάτω από το €${WJ}/${WJ}κιλό με κέλυφος × ${m}.`,
  ruleExample: (l, perKg, limit) => `Το ${l} κάνει ${perKg}${WJ}/${WJ}κιλό με κέλυφος → η ψίχα συμφέρει κάτω από ${limit}${WJ}/${WJ}κιλό.`,
  accuracyTitle: 'Πόσο ακριβές είναι;',
  accuracyPoints: [
    'Τα μαθηματικά είναι ακριβή: τιμή ÷ (βάρος × % καρπού) = € ανά κιλό καθαρού καρπού.',
    'Το % καρπού είναι τυπικός μέσος όρος. Κάθε σακουλάκι διαφέρει ανάλογα με ποικιλία, μέγεθος και υγρασία, συχνά ±5 %.',
    'Τα κλειστά φιστίκια και τα άδεια αράπικα μειώνουν λίγο την πραγματική απόδοση.',
    'Το αλάτι και το καβούρδισμα προσθέτουν λίγο βάρος. Δεν το υπολογίζουμε.',
  ],
  measureTip: 'Θες ακρίβεια; Ζύγισε 100 γρ. με κέλυφος, καθάρισέ τα και ζύγισε την ψίχα. Αυτό είναι το ποσοστό σου.',
  footer: 'Φτιαγμένο για διλήμματα στο σούπερ μάρκετ',
  madeBy: 'Φτιαγμένο από τον',
};

export const STRINGS: Record<Lang, Strings> = { en, el };

export function detectLang(): Lang {
  if (typeof navigator === 'undefined') return 'en';
  return navigator.language?.toLowerCase().startsWith('el') ? 'el' : 'en';
}

export function isLang(v: unknown): v is Lang {
  return v === 'el' || v === 'en';
}
