// HDRI prises par Victor (2017), utilisées pendant les masterclass, dans le domaine public (CC0, choix de Victor le 2026-12-09).
// Fichiers et aperçus : python3 scripts/make_hdri.py <dossier des EXR> (lit `source` et `ev` ici).
// `ev` décale l'exposition de l'aperçu (en stops) ; la visionneuse part de la même valeur.
export interface Hdri {
  slug: string;
  source: string;
  title: string;
  lieu: { en: string; fr: string };
}

export const hdris: Hdri[] = [
  { slug: 'bains-arabes', source: 'BainsArabes.exr', title: 'Bains Arabes', lieu: { en: 'Ronda, Spain', fr: 'Ronda, Espagne' } },
  { slug: 'grenade-balcon', source: 'GrenadeBalcon.exr', title: 'Grenade, balcon', lieu: { en: 'Granada, Spain', fr: 'Grenade, Espagne' } },
  { slug: 'sierra-de-las-nieves', source: 'SierraDeLasNieves.exr', title: 'Sierra de las Nieves', lieu: { en: 'Andalusia, Spain', fr: 'Andalousie, Espagne' } },
  { slug: 'london-rose-flat', source: 'LondonRoseFlat.exr', title: 'London Rose Flat', lieu: { en: 'London, United Kingdom', fr: 'Londres, Royaume-Uni' } },
];
