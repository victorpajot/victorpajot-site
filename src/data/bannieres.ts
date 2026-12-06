// Bannière défilante de l'accueil : une image paysage (5:2) par rubrique, sur le principe
// du site d'Antoine VIT. Pour changer une image : déposer le fichier dans
// src/assets/bannieres/ et renseigner `image` ci-dessous. Sans image, la bannière
// affiche un fond provisoire (titre et phrase de la rubrique sur fond sombre).
//
//  image   chemin dans src/assets/ (sans image = fond provisoire)
//  position  cadrage CSS de l'image dans le format 5:2 (object-position), « center » par défaut
export interface Banniere {
  href: string;
  en: string;
  fr: string;
  den: string;
  dfr: string;
  image?: string;
  position?: string;
}

export const bannieres: Banniere[] = [
  { href: '/filmographie/', en: 'Filmography', fr: 'Filmographie', den: 'Nine Illumination films, from The Lorax to today.', dfr: "Neuf films Illumination, du Lorax à aujourd'hui.", image: 'bannieres/filmographie.jpg' },
  { href: '/parcours/', en: 'Career', fr: 'Parcours', den: 'From pipeline to supervision, since 2009.', dfr: 'Du pipeline à la supervision, depuis 2009.' },
  { href: '/ressources/', en: 'Resources', fr: 'Ressources', den: 'Rendering masterclasses and the references I recommend.', dfr: 'Masterclass de rendu et références recommandées.' },
  { href: '/projets/', en: 'Projects', fr: 'Projets', den: 'Alpha Lyca, Antoine VIT, AM and what comes next.', dfr: 'Alpha Lyca, Antoine VIT, AM et la suite.', image: 'bannieres/projets.jpg', position: 'center top' },
  { href: '/photos/', en: 'Photos', fr: 'Photos', den: 'Light, outside of the render farm.', dfr: 'La lumière, hors de la render farm.', image: 'bannieres/photos.jpg' },
];
