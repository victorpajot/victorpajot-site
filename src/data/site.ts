// Réglages globaux du site : nom, contact, menu.
export const site = {
  name: 'Victor Pajot',
  taglineFr: 'Superviseur lighting',
  taglineEn: 'Lighting Supervisor',
  description:
    "Victor Pajot, superviseur lighting chez Illumination Studio Paris depuis 2018. Filmographie, parcours, masterclass de rendu et projets personnels. Lighting supervisor at Illumination Studio Paris.",
  email: 'victorpajot@gmail.com',
  // Profil LinkedIn (vide = lien masqué).
  linkedin: 'https://www.linkedin.com/in/victorpajot',
  origin: 'https://victorpajot.com',
};

// Menu principal : libellé anglais / français, adresse, rubrique (pour surligner l'entrée en cours).
export const nav = [
  { href: '/filmographie/', en: 'Films & career', fr: 'Films & parcours', section: 'films' },
  { href: '/masterclass/', en: 'Masterclasses', fr: 'Masterclass', section: 'masterclass' },
  { href: '/projets/', en: 'Projects', fr: 'Projets', section: 'projets' },
  { href: '/photos/', en: 'Photos', fr: 'Photos', section: 'photos' },
];
