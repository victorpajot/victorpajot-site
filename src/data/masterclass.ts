// Masterclass « Rendu » données à l'ATI (Université Paris 8), écrites à partir de 2017.
// Une masterclass sans lecteur (pas de src/data/slides/<slug>.json) affiche « Bientôt disponible » sur sa carte.
// Les PDF de public/files/masterclass/ ne sont plus proposés (ils perdent les animations), sauf sans JavaScript.
export interface Masterclass {
  slug: string;
  title: string;
  date: { en: string; fr: string };
  fr: string;
  en: string;
  topics: string[];
}

export const masterclasses: Masterclass[] = [
  {
    slug: 'sampling', title: 'Sampling', date: { en: 'October 2018', fr: 'Octobre 2018' },
    fr: 'Découverte des techniques de raytracing : du rayon primaire au path tracing.',
    en: 'An introduction to raytracing, from primary rays to path tracing.',
    topics: ['Primary rays', 'Antialiasing', 'Filtering', 'Clamping', 'BSDF', 'Direct lighting', 'Path tracing'],
  },
  {
    slug: 'global-illumination', title: 'Global Illumination', date: { en: 'February 2017', fr: 'Février 2017' },
    fr: "Les méthodes d'illumination globale, du path tracing brut aux caches.",
    en: 'Global illumination methods, from brute-force path tracing to caches.',
    topics: ['Path tracing', 'Light cache', 'VCM', 'Photon map', 'Spherical harmonics', 'Irradiance map'],
  },
  {
    slug: 'color-management', title: 'Color Management', date: { en: 'October 2019', fr: 'Octobre 2019' },
    fr: 'Luminance et luminosité, linear workflow, tone mapping et espaces colorimétriques.',
    en: 'Luminance vs brightness, linear workflow, tone mapping and color spaces.',
    topics: ['Middle grey', 'Zone system', 'sRGB EOTF / OETF', 'Tone mapping', 'Color spaces'],
  },
  {
    slug: 'sources-lumineuses', title: 'Sources lumineuses', date: { en: 'March 2017', fr: 'Mars 2017' },
    fr: 'Température de couleur, intensité, décroissance : comprendre les lumières avant de les poser.',
    en: 'Color temperature, intensity, falloff: understanding lights before placing them.',
    topics: ['Kelvin', 'Lux', 'Inverse square law', 'Light types'],
  },
  {
    slug: 'shading', title: 'Shading', date: { en: 'March 2017', fr: 'Mars 2017' },
    fr: 'Métaux, diélectriques, SSS, transparence et displacement.',
    en: 'Metals, dielectrics, SSS, transmission and displacement.',
    topics: ['Metalness', 'Roughness', 'Anisotropy', 'SSS', 'IOR', 'Coat', 'Displacement'],
  },
  {
    slug: 'volumetrics', title: 'Volumetrics', date: { en: 'September 2018', fr: 'Septembre 2018' },
    fr: 'Voxels, step size, OpenVDB, shaders de volume et atmosphères.',
    en: 'Voxels, step size, OpenVDB, volume shaders and atmospherics.',
    topics: ['Step size', 'Volume GI', 'OpenVDB', 'Scatter', 'Anisotropy', 'Emission', 'Fog'],
  },
  {
    slug: 'hair', title: 'Hair', date: { en: 'September 2018', fr: 'Septembre 2018' },
    fr: 'Le rendu des cheveux et des poils : grooming, sampling et shading.',
    en: 'Rendering hair and fur: grooming, sampling and shading.',
    topics: ['Grooming', 'Guides', 'Sampling', 'Hair shading'],
  },
  {
    slug: 'layering', title: 'Layering', date: { en: 'September 2018', fr: 'Septembre 2018' },
    fr: 'Découper une scène en layers, deep, AOV et Light Path Expressions.',
    en: 'Splitting a scene into layers, deep data, AOVs and Light Path Expressions.',
    topics: ['Layers', 'Deep', 'AOV', 'LPE'],
  },
];
