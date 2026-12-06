// Bannières « cartes » de l'accueil (Ressources, Projets) : quelques grandes images titrées,
// lisibles sur téléphone. Rendu HTML imprimé en JPEG par Playwright, aux polices du site.
// Usage : node scripts/make_bannieres_cartes.mjs
// Sortie : src/assets/bannieres/{ressources,projets}-{paysage,portrait}.jpg
// Affichées en « contain » sur le fond de la bannière (voir src/data/bannieres.ts, ajuste).
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import fs from 'node:fs';
import os from 'node:os';
const { chromium } = createRequire(import.meta.url)('playwright'); // Playwright installé globalement

const root = path.resolve('.');
const url = (p) => pathToFileURL(path.join(root, p)).href;
const FOND = '#151A30';

const mc = (slug, titre, n, annee) => ({ img: `public/masterclass/${slug}/vignette-${n}.webp`, titre, sous: `Masterclass · ${annee}` });
const ressources = [
  mc('sampling', 'Sampling', 3, 2018),
  mc('global-illumination', 'Global Illumination', 3, 2017),
  mc('color-management', 'Color Management', 3, 2019),
  mc('sources-lumineuses', 'Sources lumineuses', 1, 2017),
  mc('shading', 'Shading', 1, 2017),
  mc('hair', 'Hair', 1, 2018),
];
const pr = (dir, n, titre, sous) => ({ img: `public/projets/${dir}/${n}.webp`, titre, sous });
const projets = [
  pr('alphalyca', 1, 'Alpha Lyca', 'alphalyca.com'),
  pr('antoine-vit', 3, 'Antoine VIT', 'antoine-vit.com'),
  pr('alphalyca', 3, 'Alpha Lyca', 'alphalyca.com'),
  pr('antoine-vit', 1, 'Antoine VIT', 'antoine-vit.com'),
];

const page = (cartes, cols, W, H, titre, ratio) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: B; font-weight: 500 800; src: url(${url('public/fonts/bricolage-grotesque-500-800.woff2')}); }
@font-face { font-family: M; font-weight: 500 700; src: url(${url('public/fonts/jetbrains-mono-500-700.woff2')}); }
html, body { margin: 0; width: ${W}px; min-height: ${H}px; background: ${FOND}; }
.g { box-sizing: border-box; width: 100%; min-height: ${H}px; padding: ${Math.round(W * 0.035)}px; display: grid; grid-template-columns: repeat(${cols}, 1fr); gap: ${Math.round(W * 0.025)}px; align-content: center; }
.c { border-radius: ${Math.round(W * 0.018)}px; overflow: hidden; background: #1C2240; border: 2px solid #2A3156; }
.c img { display: block; width: 100%; aspect-ratio: ${ratio}; object-fit: cover; object-position: top; }
.t { padding: ${titre * 0.55}px ${titre * 0.8}px ${titre * 0.7}px; }
.t b { display: block; font: 800 ${titre}px/1.05 B; color: #F4EBDD; }
.t span { display: block; margin-top: ${titre * 0.3}px; font: 700 ${titre * 0.42}px/1 M; letter-spacing: .12em; text-transform: uppercase; color: #F2C14E; }
</style></head><body><div class="g">${cartes.map((c) => `<div class="c"><img src="${url(c.img)}"><div class="t"><b>${c.titre}</b><span>${c.sous}</span></div></div>`).join('')}</div></body></html>`;

const b = await chromium.launch();
const p = await b.newPage();
const rendre = async (nom, cartes, cols, W, H, titre, ratio = '16 / 9') => {
  await p.setViewportSize({ width: W, height: H });
  const tmp = path.join(os.tmpdir(), `banniere-${nom}.html`);
  fs.writeFileSync(tmp, page(cartes, cols, W, H, titre, ratio));
  await p.goto(pathToFileURL(tmp).href, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  const dst = `src/assets/bannieres/${nom}.jpg`;
  await p.screenshot({ path: dst, type: 'jpeg', quality: 88, fullPage: true }); // hauteur minimale H, plus si le contenu dépasse
  console.log(dst);
};
await rendre('ressources-paysage', ressources, 3, 2400, 1600, 62);
await rendre('ressources-portrait', ressources.slice(0, 3), 1, 1200, 2200, 64, '16 / 8');
await rendre('projets-paysage', projets, 2, 2400, 1600, 66, '16 / 8');
await rendre('projets-portrait', projets.slice(0, 2), 1, 1200, 2200, 70);
await b.close();
