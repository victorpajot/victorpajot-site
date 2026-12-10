// Projets personnels (page Projets). `href` absent : pas de lien (projet pas encore public).
// `code` : dépôt public, affiché en second lien sous l'adresse du projet.
export const projects = [
  {
    slug: 'alphalyca',
    name: 'Alpha Lyca',
    href: 'https://www.alphalyca.com/',
    tag: { en: 'Game', fr: 'Jeu' },
    fr: "Arbre des savoirs, un jeu libre qui raconte l'histoire des sciences : apprendre, mémoriser, construire. Raconté par Alpha Lyca, l'IA de sa fiction.",
    en: 'Tree of Knowledge, a free and open-source game that tells the history of science: learn, remember, build. Narrated by Alpha Lyca, its fictional AI.',
  },
  {
    slug: 'raytracing',
    name: 'Ray tracing',
    href: 'https://raytracing.victorpajot.com/',
    code: 'https://github.com/victorpajot/visual-raytracing',
    tag: { en: 'Web app', fr: 'Application web' },
    fr: "Ray Tracing in One Weekend de Peter Shirley, étape par étape : le concept, le code Python, le rendu calculé en direct dans le navigateur et la scène vue de l'extérieur. Pour les graphistes.",
    en: 'Ray Tracing in One Weekend by Peter Shirley, step by step: the concept, the Python code, the render computed live in the browser and the scene seen from outside. Made for CG artists.',
  },
  {
    slug: 'antoine-vit',
    name: 'Antoine VIT',
    href: 'https://www.antoine-vit.com/',
    tag: { en: 'Website', fr: 'Site web' },
    fr: "Le site du peintre Antoine VIT : galeries de pastels, matières, techniques et expositions, en français et en anglais.",
    en: 'The website of painter Antoine VIT: pastel galleries, textures, techniques and exhibitions, in English and French.',
  },
  {
    slug: 'am',
    name: 'AM',
    tag: { en: 'USD pipeline', fr: 'Pipeline USD' },
    fr: "Gestionnaire d'assets USD versionnés en Python. Les layers ne contiennent que des identifiants stables ; la version vue dépend du contexte de résolution. Commits, flags, pins pour la farm, transactions et undo. Code ouvert prochainement.",
    en: 'A versioned USD asset manager in Python. Layers only hold stable identifiers; the version you see depends on the resolution context. Commits, flags, farm pins, transactions and undo. Open source soon.',
  },
];
