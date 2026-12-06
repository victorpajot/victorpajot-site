import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://victorpajot.com',
  trailingSlash: 'always',
  // Pages hors plan du site : le CV imprimable et l'ancienne adresse du parcours (non référencées).
  integrations: [sitemap({ filter: (page) => !/\/(cv|parcours)\/$/.test(page) })],
});
