// Bannière défilante de l'accueil : une image paysage (5:2) par rubrique ; Ressources et Projets ont une
// bannière par élément (Masterclass & quiz, HDRI ; Alpha Lyca, Antoine VIT), qui mène chacune à sa partie
// de la page, sur le principe du site d'Antoine VIT. Les cours interactifs (USD, IA, Ray tracing) ouvrent
// directement leur site. Pour changer une image : déposer le fichier dans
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
//          Les scripts scripts/make_bannieres.py, make_bannieres_cartes.mjs, make_bannieres_captures.py et make_bannieres_cours.py refont les fichiers.
//  texte     titre, phrase, repère et bouton posés sur l'image (à gauche ; en haut sur téléphone) : l'image doit
//            laisser cette place libre (scripts/make_bannieres_cours.py). Sans `titre` (Masterclass : il est
//            modélisé dans l'image), le reste se place en bas, au centre
//  page      rubrique du site à laquelle se rattache une adresse externe (évite de la proposer dans
//            « À découvrir aussi » sur cette même page)
//  sansTelephone  versions de `looks` qu'on ne montre pas sur un écran en hauteur (téléphone) ; l'ordinateur les garde
//  parPassage  nombre de versions montrées à chaque passage sur la rubrique (2 par défaut ; 2,1 s chacune)
//  ajuste    « contain » : image entière, sans recadrage (plus utilisé : tout est monté bord à bord)
//  position  cadrage CSS de l'image dans le format 5:2 (object-position), « center » par défaut
interface Texte { titre?: string; phrase: string; repere: string; bouton: string }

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
  texte?: { en: Texte; fr: Texte };
  page?: string;
}

export const bannieres: Banniere[] = [
  { href: '/filmographie/', en: 'Films & career', fr: 'Films & parcours', den: 'Ten Illumination films and my career, from pipeline to supervision.', dfr: "Dix films Illumination et mon parcours, du pipeline à la supervision.", image: 'bannieres/filmographie-paysage.jpg', looks: ['bannieres/filmographie', 'bannieres/filmographie-2', 'bannieres/filmographie-3', 'bannieres/filmographie-4'], parPassage: 3 },
  {
    href: 'https://usd.victorpajot.com/', page: '/ressources/', en: 'USD', fr: 'USD', den: "Universal Scene Description, lesson by lesson.", dfr: "Universal Scene Description, leçon par leçon.",
    image: 'bannieres/usd-paysage.jpg', looks: ['bannieres/usd', 'bannieres/usd-2'],
    texte: {
      fr: { titre: "USD, une notion à la fois", phrase: "Universal Scene Description pour les graphistes : des schémas à manipuler et le code Python.", repere: "26 leçons · 26 quiz", bouton: "Ouvrir le cours" },
      en: { titre: "USD, one notion at a time", phrase: "Universal Scene Description for CG artists: diagrams to play with and the Python code.", repere: "26 lessons · 26 quizzes", bouton: "Open the course" },
    },
  },
  {
    href: 'https://ia.victorpajot.com/', page: '/ressources/', en: 'AI', fr: 'IA', den: "AI explained to CG artists.", dfr: "L'IA expliquée aux graphistes.",
    image: 'bannieres/ia-paysage.jpg', looks: ['bannieres/ia', 'bannieres/ia-2'],
    texte: {
      fr: { titre: "L'IA, une notion à la fois", phrase: "Ce qu'est l'IA et comment elle fonctionne, pour les graphistes, dans l'ordre de son histoire.", repere: "Première leçon en ligne · la suite arrive", bouton: "Ouvrir le cours" },
      en: { titre: "AI, one notion at a time", phrase: "What AI is and how it works, for CG artists, in the order of its history.", repere: "First lesson online · more to come", bouton: "Open the course" },
    },
  },
  {
    href: 'https://raytracing.victorpajot.com/', page: '/ressources/', en: 'Ray tracing', fr: 'Ray tracing', den: "The Ray Tracing in One Weekend series as an interactive course.", dfr: "La série Ray Tracing in One Weekend en cours interactif.",
    image: 'bannieres/raytracing-paysage.jpg', looks: ['bannieres/raytracing', 'bannieres/raytracing-2'],
    texte: {
      fr: { titre: "Le ray tracing, rayon par rayon", phrase: "Les livres Ray Tracing in One Weekend, avec un vrai moteur de rendu dans le navigateur.", repere: "3 livres · 28 leçons", bouton: "Ouvrir le cours" },
      en: { titre: "Ray tracing, one ray at a time", phrase: "The Ray Tracing in One Weekend book series, with a real renderer in your browser.", repere: "3 books · 28 lessons", bouton: "Open the course" },
    },
  },
  {
    href: '/ressources/#masterclass', en: 'Masterclasses & quizzes', fr: 'Masterclass & quiz', den: 'Rendering masterclasses and their graded quizzes.', dfr: 'Masterclass de rendu et leurs quiz corrigés.',
    image: 'bannieres/masterclass-paysage.jpg', looks: ['bannieres/masterclass', 'bannieres/masterclass-2'],
    texte: {
      fr: { phrase: "Les masterclass de rendu que j'ai données à l'ATI, avec un quiz corrigé pour chacune.", repere: '7 masterclass · 140 questions', bouton: 'Voir les masterclass' },
      en: { phrase: 'The rendering masterclasses I taught at ATI, each with a graded quiz.', repere: '7 masterclasses · 140 questions', bouton: 'See the masterclasses' },
    },
  },
  { href: '/ressources/#hdri', en: 'HDRIs', fr: 'HDRI', den: 'Four HDRIs I shot, free to download as EXR.', dfr: "Quatre HDRI que j'ai shootées, à télécharger en EXR.", image: 'bannieres/hdri-paysage.jpg', looks: ['bannieres/hdri', 'bannieres/hdri-2'] },
  { href: '/projets/#alphalyca', en: 'Alpha Lyca', fr: 'Alpha Lyca', den: 'Tree of Knowledge, a free game about the history of science.', dfr: "Arbre des savoirs, un jeu libre sur l'histoire des sciences.", image: 'bannieres/alphalyca-paysage.jpg', looks: ['bannieres/alphalyca', 'bannieres/alphalyca-2'] },
  { href: '/projets/#antoine-vit', en: 'Antoine VIT', fr: 'Antoine VIT', den: 'The website of painter Antoine VIT.', dfr: 'Le site du peintre Antoine VIT.', image: 'bannieres/antoine-vit-paysage.jpg', looks: ['bannieres/antoine-vit', 'bannieres/antoine-vit-2'] },
  { href: '/photos/', en: 'Photos', fr: 'Photos', den: 'A selection of my photographs.', dfr: 'Une sélection de mes photographies.', image: 'bannieres/photos-paysage.jpg', looks: ['bannieres/photos', 'bannieres/photos-2', 'bannieres/photos-3', 'bannieres/photos-4'] },
];
