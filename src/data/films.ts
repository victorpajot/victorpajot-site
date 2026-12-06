// Filmographie, du plus récent au plus ancien.
// Affiche : déposer src/assets/films/<slug>.jpg (ou .webp, .png). Sans fichier, la carte affiche un
// « carton titre » à la place. Les affiches sont publiées en petit (600 px de haut au plus).
export interface Film {
  slug: string;
  en: string;
  fr: string;
  year: string;
  kind?: { en: string; fr: string };
  role: { en: string; fr: string };
}

const SUP = { en: 'Lighting Supervisor', fr: 'Superviseur lighting' };
const LEAD = { en: 'Lighting Lead', fr: 'Lead lighting' };
const ARTIST = { en: 'Lighting Artist', fr: 'Graphiste lighting' };

export const films: Film[] = [
  { slug: 'sing-dance-off', en: 'Sing: Dance Off', fr: 'Sing: Dance Off', year: '—', kind: { en: 'Short', fr: 'Court métrage' }, role: SUP },
  { slug: 'minions-and-monsters', en: 'Minions & Monsters', fr: 'Minions & Monsters', year: '2026', role: SUP },
  { slug: 'sing-thriller', en: 'Sing: Thriller', fr: 'Tous en scène : Thriller', year: '2024', kind: { en: 'Short', fr: 'Court métrage' }, role: SUP },
  { slug: 'despicable-me-4', en: 'Despicable Me 4', fr: 'Moi, moche et méchant 4', year: '2024', role: SUP },
  { slug: 'sing-2', en: 'Sing 2', fr: 'Tous en scène 2', year: '2021', role: SUP },
  { slug: 'the-grinch', en: 'The Grinch', fr: 'Le Grinch', year: '2018', role: LEAD },
  { slug: 'sing', en: 'Sing', fr: 'Tous en scène', year: '2016', role: LEAD },
  { slug: 'minions', en: 'Minions', fr: 'Les Minions', year: '2015', role: LEAD },
  { slug: 'despicable-me-2', en: 'Despicable Me 2', fr: 'Moi, moche et méchant 2', year: '2013', role: ARTIST },
  { slug: 'the-lorax', en: 'The Lorax', fr: 'Le Lorax', year: '2012', role: ARTIST },
];

export const studio = 'Illumination';
