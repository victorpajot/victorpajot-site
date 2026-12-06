// Bannière défilante de l'accueil : une image paysage (5:2) par rubrique, sur le principe
// du site d'Antoine VIT. Pour changer une image : déposer le fichier dans
// src/assets/bannieres/ et renseigner `image` ci-dessous. Sans image, la bannière
// affiche un fond provisoire (titre et phrase de la rubrique sur fond sombre).
//
//  image   chemin dans src/assets/ (sans image = fond provisoire)
//  portrait  version verticale pour téléphone (scripts/make_bannieres.py refait les deux)
//  image2, portrait2  second look de la rubrique, affiché juste après le premier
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
  image2?: string;
  portrait2?: string;
  ajuste?: 'cover' | 'contain';
  position?: string;
}

export const bannieres: Banniere[] = [
  { href: '/filmographie/', en: 'Films & career', fr: 'Films & parcours', den: 'Nine Illumination films and my career, from pipeline to supervision.', dfr: "Neuf films Illumination et mon parcours, du pipeline à la supervision.", image: 'bannieres/filmographie-paysage.jpg', portrait: 'bannieres/filmographie-portrait.jpg', image2: 'bannieres/filmographie-2-paysage.jpg', portrait2: 'bannieres/filmographie-2-portrait.jpg', ajuste: 'contain' },
  { href: '/masterclass/', en: 'Masterclasses', fr: 'Masterclass', den: 'Rendering masterclasses, their quizzes and the references I recommend.', dfr: 'Masterclass de rendu, leurs quiz et références recommandées.', image: 'bannieres/ressources-paysage.jpg', portrait: 'bannieres/ressources-portrait.jpg', image2: 'bannieres/ressources-2-paysage.jpg', portrait2: 'bannieres/ressources-2-portrait.jpg', ajuste: 'contain' },
  { href: '/projets/', en: 'Projects', fr: 'Projets', den: 'Alpha Lyca, Antoine VIT, AM and what comes next.', dfr: 'Alpha Lyca, Antoine VIT, AM et la suite.', image: 'bannieres/projets-paysage.jpg', portrait: 'bannieres/projets-portrait.jpg', image2: 'bannieres/projets-2-paysage.jpg', portrait2: 'bannieres/projets-2-portrait.jpg', ajuste: 'contain' },
  { href: '/photos/', en: 'Photos', fr: 'Photos', den: 'Light, outside of the render farm.', dfr: 'La lumière, hors de la render farm.', image: 'bannieres/photos-paysage.jpg', portrait: 'bannieres/photos-portrait.jpg', image2: 'bannieres/photos-2-paysage.jpg', portrait2: 'bannieres/photos-2-portrait.jpg' },
];
