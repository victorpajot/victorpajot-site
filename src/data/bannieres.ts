// Bannière défilante de l'accueil : une image paysage (5:2) par rubrique, sur le principe
// du site d'Antoine VIT. Pour changer une image : déposer le fichier dans
// src/assets/bannieres/ et renseigner `image` ci-dessous. Sans image, la bannière
// affiche un fond provisoire (titre et phrase de la rubrique sur fond sombre).
//
//  image   chemin dans src/assets/ (sans image = fond provisoire)
//  portrait  version verticale pour téléphone (scripts/make_bannieres.py refait les deux)
//  ajuste    « contain » : image entière, sans recadrage (cartes titrées sur le fond de la bannière)
//  position  cadrage CSS de l'image dans le format 5:2 (object-position), « center » par défaut
export interface Banniere {
  href: string;
  en: string;
  fr: string;
  den: string;
  dfr: string;
  image?: string;
  portrait?: string;
  ajuste?: 'cover' | 'contain';
  position?: string;
}

export const bannieres: Banniere[] = [
  { href: '/filmographie/', en: 'Films & career', fr: 'Films & parcours', den: 'Nine Illumination films and my career, from pipeline to supervision.', dfr: "Neuf films Illumination et mon parcours, du pipeline à la supervision.", image: 'bannieres/filmographie-paysage.jpg', portrait: 'bannieres/filmographie-portrait.jpg', ajuste: 'contain' },
  { href: '/ressources/', en: 'Resources', fr: 'Ressources', den: 'Rendering masterclasses and the references I recommend.', dfr: 'Masterclass de rendu et références recommandées.', image: 'bannieres/ressources-paysage.jpg', portrait: 'bannieres/ressources-portrait.jpg', ajuste: 'contain' },
  { href: '/projets/', en: 'Projects', fr: 'Projets', den: 'Alpha Lyca, Antoine VIT, AM and what comes next.', dfr: 'Alpha Lyca, Antoine VIT, AM et la suite.', image: 'bannieres/projets-paysage.jpg', portrait: 'bannieres/projets-portrait.jpg', ajuste: 'contain' },
  { href: '/photos/', en: 'Photos', fr: 'Photos', den: 'Light, outside of the render farm.', dfr: 'La lumière, hors de la render farm.', image: 'bannieres/photos-paysage.jpg', portrait: 'bannieres/photos-portrait.jpg' },
];
