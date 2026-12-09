// Parcours (section en bas de la page Filmographie), du plus récent au plus ancien.
// films : titres séparés par « · » ; un titre de src/data/films.ts devient un lien vers sa page.
export const jobs = [
  {
    from: '2018', to: { en: 'today', fr: "aujourd'hui" }, company: 'Illumination Studio Paris',
    role: { en: 'Lighting Supervisor', fr: 'Superviseur lighting' },
    films: 'Sing: Holiday Dance-Off · Minions & Monsters · Sing: Thriller · Despicable Me 4 · Sing 2',
    fr: ["Former et guider une équipe pour produire des images à la hauteur d'Illumination.", 'Concevoir et optimiser les méthodes de travail pour tenir des délais et des budgets serrés.', 'Jurys d’écoles et recrutement de jeunes talents.'],
    en: ['Training and guiding a team to deliver high-quality visuals for Illumination.', 'Designing and optimizing workflows to meet strict deadlines and budgets.', 'School juries and recruiting junior talent.'],
  },
  {
    from: '2018', to: { en: '2019', fr: '2019' }, company: 'Université Paris 8 · ATI',
    role: { en: 'Lighting Instructor', fr: 'Intervenant lighting' },
    fr: ['Masterclass « Rendu » : sampling, color management, sources lumineuses, shading, volumétriques, hair, layering.'],
    en: ['“Rendering” masterclass: sampling, color management, light sources, shading, volumetrics, hair, layering.'],
  },
  {
    from: '2013', to: { en: '2018', fr: '2018' }, company: 'Illumination Mac Guff',
    role: { en: 'Lighting Lead', fr: 'Lead lighting' },
    films: 'The Grinch · Sing · Minions',
    fr: ['Encadrer une équipe et livrer à temps.', 'Créer les master lightings et suivre leur déclinaison.', 'Préproduction avec la R&D : look dev de la neige, des volumétriques et des shaders de cheveux.'],
    en: ['Managing a team and delivering on time.', 'Creating master lighting setups and overseeing their rollout.', 'Pre-production with R&D: look development for snow, volumetrics and hair shaders.'],
  },
  {
    from: '2011', to: { en: '2013', fr: '2013' }, company: 'Illumination Mac Guff',
    role: { en: 'Lighting Artist', fr: 'Graphiste lighting' },
    films: 'Despicable Me 2 · The Lorax',
    fr: ['Simplifier et optimiser le pipeline lighting.', "Développer et déployer des outils d'illumination globale."],
    en: ['Simplifying and optimizing the lighting pipeline.', 'Developing and rolling out global illumination tools.'],
  },
  {
    from: '2009', to: { en: '2010', fr: '2010' }, company: 'Mac Guff Ligne',
    role: { en: 'Pipeline, then Lighting & Shading', fr: 'Pipeline, puis lighting & shading' },
    films: 'La Vache qui rit · McDonald’s Happy Meal · Brad & Gary',
    fr: ['Monter un pipeline CG inspiré du long métrage, plus réactif pour la publicité.', 'Puis lighting et shading sur les pubs et le court métrage.'],
    en: ['Building a CG pipeline inspired by feature-film workflows, tuned for the pace of commercials.', 'Then lighting and shading on the commercials and the short film.'],
  },
  {
    from: '2008', to: { en: '', fr: '' }, company: 'Sparx Animation',
    role: { en: 'Modeling & Texturing (internship)', fr: 'Modélisation & texturing (stage)' },
    films: 'Fairy Tale Fight',
    fr: [], en: [],
  },
];

export const tools = ['Houdini', 'Maya', 'USD', 'Arnold', 'RenderMan', 'Nuke', 'Python', 'PySide / Qt', 'ShotGrid', 'OpenEXR', 'LPE', 'OCIO', 'Farm / PBS'];
