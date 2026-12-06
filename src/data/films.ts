// Filmographie, du plus récent au plus ancien. Chaque film a sa page /filmographie/<slug>/.
// Ton texte sur le film : src/content/films/<slug>.fr.md et <slug>.en.md.
// Affiche : déposer src/assets/films/<slug>.jpg (ou .webp, .png). Sans fichier, la carte affiche un
// « carton titre » à la place. Les affiches sont publiées en petit (600 px de haut au plus).
export interface Film {
  slug: string;
  en: string;
  fr: string;
  year: string;
  kind?: { en: string; fr: string };
  role: { en: string; fr: string };
  /** Réalisation (d'après TMDB). */
  directors?: string;
  /** Bandes-annonces officielles : identifiant YouTube (ce qui suit « v= »), anglaise et française. */
  trailer?: { en?: string; fr?: string };
}

const SUP = { en: 'Lighting Supervisor', fr: 'Superviseur lighting' };
const LEAD = { en: 'Lighting Lead', fr: 'Lead lighting' };
const COSUP = { en: 'Co-Lighting Supervisor', fr: 'Co-superviseur lighting' };
const KEY = { en: 'Key Lighting', fr: 'Key lighting' };
const ARTIST = { en: 'Lighting Artist', fr: 'Graphiste lighting' };

export const films: Film[] = [
  // Sing: Dance Off retiré le 2026-12-06 (NDA : pas encore annoncé par Universal). À remettre le jour de l'annonce :
  // { slug: 'sing-dance-off', en: 'Sing: Dance Off', fr: 'Sing: Dance Off', year: '—', kind: { en: 'Short', fr: 'Court métrage' }, role: SUP },
  { slug: 'minions-and-monsters', en: 'Minions & Monsters', fr: 'Minions & Monsters', year: '2026', role: SUP, directors: 'Pierre Coffin', trailer: { en: 'ZSdOwt-G49w', fr: '9iLgsjeFq6s' } },
  { slug: 'sing-thriller', en: 'Sing: Thriller', fr: 'Tous en scène : Thriller', year: '2024', kind: { en: 'Short', fr: 'Court métrage' }, role: SUP, directors: 'Garth Jennings', trailer: { en: 'RiRiTEhiyP4' } },
  { slug: 'despicable-me-4', en: 'Despicable Me 4', fr: 'Moi, moche et méchant 4', year: '2024', role: SUP, directors: 'Chris Renaud', trailer: { en: 'qQlr9-rF32A', fr: '5HgS6G0xhLY' } },
  { slug: 'sing-2', en: 'Sing 2', fr: 'Tous en scène 2', year: '2021', role: COSUP, directors: 'Garth Jennings', trailer: { en: 'EPZu5MA2uqI', fr: 'y1evSLqGzcY' } },
  { slug: 'the-grinch', en: 'The Grinch', fr: 'Le Grinch', year: '2018', role: LEAD, directors: 'Yarrow Cheney, Scott Mosier', trailer: { en: 'vjnqABgxfO0', fr: 'uSmnMc8zawg' } },
  { slug: 'sing', en: 'Sing', fr: 'Tous en scène', year: '2016', role: LEAD, directors: 'Garth Jennings', trailer: { en: 'Zvjmt4pwtdg', fr: 'yT0xM06V7Ac' } },
  { slug: 'minions', en: 'Minions', fr: 'Les Minions', year: '2015', role: LEAD, directors: 'Pierre Coffin, Kyle Balda', trailer: { en: 'P9-FCC6I7u0', fr: 'aGxyOwkwJyc' } },
  { slug: 'despicable-me-2', en: 'Despicable Me 2', fr: 'Moi, moche et méchant 2', year: '2013', role: KEY, directors: 'Pierre Coffin, Chris Renaud', trailer: { en: 'TlbnGSMJQbQ', fr: 'ewvQa7bH5Ws' } },
  { slug: 'the-lorax', en: 'The Lorax', fr: 'Le Lorax', year: '2012', role: ARTIST, directors: 'Chris Renaud', trailer: { en: 'dNMBVVdrMKo', fr: '9UooSj741GA' } },
];

export const studio = 'Illumination';
