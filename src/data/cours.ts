// Cours interactifs (page Ressources, section « Formations lighting »).
// Images en fondu : public/cours/<slug>/N.webp (960x540), N-480.webp et N-1600.webp, refaites par
// scripts/make_bannieres_cours.py en même temps que les bannières de l'accueil.
export const cours = [
  {
    slug: 'usd',
    name: 'USD',
    href: 'https://usd.victorpajot.com/',
    code: 'https://github.com/victorpajot/visual-usd',
    count: { en: '26 lessons · 26 quizzes', fr: '26 leçons · 26 quiz' },
    fr: "Universal Scene Description, une notion à la fois : décrire une scène, assembler des fichiers, produire des images. Des schémas à manipuler et le code Python de l'API.",
    en: 'Universal Scene Description, one notion at a time: describing a scene, assembling files, producing images. Diagrams to play with and the Python code of the API.',
    topics: ['Stage', 'Layers', 'Composition', 'Instances', 'Hydra'],
  },
  {
    slug: 'ia',
    name: 'IA',
    nameEn: 'AI',
    href: 'https://ia.victorpajot.com/',
    code: 'https://github.com/victorpajot/visual-ia',
    count: { en: 'First lesson online · more to come', fr: 'Première leçon en ligne · la suite arrive' },
    fr: "Ce qu'est l'IA et comment elle fonctionne, dans l'ordre de son histoire : apprendre par l'exemple, modéliser le langage, fabriquer des images.",
    en: 'What AI is and how it works, in the order of its history: learning from examples, modelling language, making images.',
    topics: ['Pixels', 'Tokens', 'Diffusion', 'Python'],
  },
  {
    slug: 'raytracing',
    name: 'Ray tracing',
    href: 'https://raytracing.victorpajot.com/',
    code: 'https://github.com/victorpajot/visual-raytracing',
    count: { en: '3 books · 28 lessons', fr: '3 livres · 28 leçons' },
    fr: 'La série Ray Tracing in One Weekend de Peter Shirley, Trevor David Black et Steve Hollasch, leçon par leçon, avec le code Python et un rendu calculé dans le navigateur.',
    en: 'The Ray Tracing in One Weekend series by Peter Shirley, Trevor David Black and Steve Hollasch, lesson by lesson, with the Python code and a render computed in the browser.',
    topics: ['Rays', 'Materials', 'Sampling', 'Volumes', 'Monte Carlo'],
  },
];
