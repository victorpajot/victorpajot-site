// Bannière défilante de l'accueil : une image paysage (5:2) par rubrique (la rubrique Ressources en a
// deux, « Masterclass & quiz » puis « HDRI », qui mènent chacune à sa partie de la page), sur le principe
// du site d'Antoine VIT. Pour changer une image : déposer le fichier dans
// src/assets/bannieres/ et renseigner `image` ci-dessous. Sans image, la bannière
// affiche un fond provisoire (titre et phrase de la rubrique sur fond sombre).
//
//  image   chemin dans src/assets/ (sans image = fond provisoire) ; sert aussi au bloc « À découvrir aussi »
//  looks   les versions de la bannière, sans le suffixe : « bannieres/photos-2 » désigne
//          bannieres/photos-2-paysage.jpg (ordinateur) et bannieres/photos-2-portrait.jpg (téléphone).
//          Les grilles (films, masterclass, HDRI, projets) ont aussi un -portrait-court.jpg, moins haut :
//          le site prend celui des deux qui remplit le mieux le cadre du téléphone.
//          À chaque passage sur la rubrique, le site en montre deux tirées au hasard (ou `parPassage`) ;
//          la toute première image à l'ouverture du site est tirée au hasard elle aussi.
//          Les scripts scripts/make_bannieres.py et make_bannieres_cartes.mjs refont les fichiers.
//  sansTelephone  versions de `looks` qu'on ne montre pas sur un écran en hauteur (téléphone) ; l'ordinateur les garde
//  parPassage  nombre de versions montrées à chaque passage sur la rubrique (2 par défaut ; 2,1 s chacune)
//  ajuste    « contain » : image entière, sans recadrage (plus utilisé : tout est monté bord à bord)
//  position  cadrage CSS de l'image dans le format 5:2 (object-position), « center » par défaut
export interface Banniere {
  href: string;
  en: string;
  fr: string;
  den: string;
  dfr: string;
  image?: string;
  looks?: string[];
  sansTelephone?: string[];
  parPassage?: number;
  ajuste?: 'cover' | 'contain';
  position?: string;
}

export const bannieres: Banniere[] = [
  { href: '/filmographie/', en: 'Films & career', fr: 'Films & parcours', den: 'Ten Illumination films and my career, from pipeline to supervision.', dfr: "Dix films Illumination et mon parcours, du pipeline à la supervision.", image: 'bannieres/filmographie-paysage.jpg', looks: ['bannieres/filmographie', 'bannieres/filmographie-2', 'bannieres/filmographie-3', 'bannieres/filmographie-4'], parPassage: 3 },
  { href: '/ressources/#masterclass', en: 'Masterclasses & quizzes', fr: 'Masterclass & quiz', den: 'Rendering masterclasses and their graded quizzes.', dfr: 'Masterclass de rendu et leurs quiz corrigés.', image: 'bannieres/ressources-paysage.jpg', looks: ['bannieres/ressources', 'bannieres/ressources-2', 'bannieres/ressources-3', 'bannieres/ressources-4'], sansTelephone: ['bannieres/ressources-2', 'bannieres/ressources-3'] },
  { href: '/ressources/#hdri', en: 'HDRIs', fr: 'HDRI', den: 'Four HDRIs I shot, free to download as EXR.', dfr: "Quatre HDRI que j'ai shootées, à télécharger en EXR.", image: 'bannieres/hdri-paysage.jpg', looks: ['bannieres/hdri', 'bannieres/hdri-2'] },
  { href: '/projets/', en: 'Projects', fr: 'Projets', den: 'Alpha Lyca, Ray tracing, Antoine VIT, AM and what comes next.', dfr: 'Alpha Lyca, Ray tracing, Antoine VIT, AM et la suite.', image: 'bannieres/projets-paysage.jpg', looks: ['bannieres/projets', 'bannieres/projets-2', 'bannieres/projets-3', 'bannieres/projets-4'] },
  { href: '/photos/', en: 'Photos', fr: 'Photos', den: 'A selection of my photographs.', dfr: 'Une sélection de mes photographies.', image: 'bannieres/photos-paysage.jpg', looks: ['bannieres/photos', 'bannieres/photos-2', 'bannieres/photos-3', 'bannieres/photos-4'] },
];
