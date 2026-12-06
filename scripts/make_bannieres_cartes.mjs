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

// Ressources : les masterclass qui ont un lecteur, avec le nombre de questions de leur quiz
// (lu dans src/data/quiz/<slug>.json), plus une carte de synthèse. La grille remplit tout le cadre.
const quiz = (slug) => JSON.parse(fs.readFileSync(`src/data/quiz/${slug}.json`, 'utf8')).questions.length;
const mc = (slug, titre, n, annee) => ({ img: `public/masterclass/${slug}/vignette-${n}.webp`, titre, annee, quiz: quiz(slug) });
const ressources = [
  mc('sampling', 'Sampling', 3, 2018),
  mc('global-illumination', 'Global Illumination', 3, 2017),
  mc('color-management', 'Color Management', 3, 2019),
  mc('sources-lumineuses', 'Sources lumineuses', 1, 2017),
  mc('shading', 'Shading', 1, 2017),
  mc('volumetrics', 'Volumetrics', 1, 2018),
  mc('hair', 'Hair', 1, 2018),
];
const totalQuiz = ressources.reduce((n, m) => n + m.quiz, 0);
const pageRessources = (cols, W, H, t) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: B; font-weight: 500 800; src: url(${url('public/fonts/bricolage-grotesque-500-800.woff2')}); }
@font-face { font-family: M; font-weight: 500 700; src: url(${url('public/fonts/jetbrains-mono-500-700.woff2')}); }
html, body { margin: 0; width: ${W}px; height: ${H}px; background: ${FOND}; }
.g { box-sizing: border-box; width: ${W}px; height: ${H}px; padding: ${t * 0.45}px; display: grid; grid-template-columns: repeat(${cols}, 1fr); grid-auto-rows: 1fr; gap: ${t * 0.4}px; }
.c { position: relative; border-radius: ${t * 0.45}px; overflow: hidden; background: #1C2240; min-height: 0; }
.c img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.c::after { content: ''; position: absolute; inset: 0; background: linear-gradient(to top, rgba(8,9,20,.94) 0%, rgba(8,9,20,.6) 34%, rgba(8,9,20,0) 62%); }
.t { position: absolute; left: 0; right: 0; bottom: 0; z-index: 1; padding: ${t * 0.55}px ${t * 0.6}px; }
.t b { display: block; font: 800 ${t}px/1.05 B; color: #F4EBDD; }
.l { display: flex; align-items: center; gap: ${t * 0.3}px; margin-top: ${t * 0.3}px; font: 700 ${t * 0.36}px/1 M; letter-spacing: .08em; text-transform: uppercase; }
.a { color: #B9BEDA; }
.q { padding: ${t * 0.16}px ${t * 0.3}px; border: 2px solid #F2C14E; border-radius: 999px; color: #F2C14E; white-space: nowrap; }
.s { display: flex; flex-direction: column; justify-content: center; padding: ${t * 0.7}px; border: 2px solid #F2C14E; box-sizing: border-box; }
.s::after { display: none; }
.s i { font: 800 ${t * 2.3}px/1 B; font-style: normal; color: #F2C14E; }
.s span { font: 700 ${t * 0.42}px/1.3 M; letter-spacing: .08em; text-transform: uppercase; color: #F4EBDD; margin: ${t * 0.1}px 0 ${t * 0.5}px; }
.s span:last-child { margin-bottom: 0; }
</style></head><body><div class="g">${ressources.map((c) => `<div class="c"><img src="${url(c.img)}"><div class="t"><b>${c.titre}</b><div class="l"><span class="a">${c.annee}</span><span class="q">Quiz · ${c.quiz}</span></div></div></div>`).join('')}
<div class="c s"><i>${ressources.length + 1}</i><span>masterclass</span><i>${totalQuiz}</i><span>questions de quiz</span></div></div></body></html>`;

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
const rendreRessources = async (nom, cols, W, H, t) => {
  await p.setViewportSize({ width: W, height: H });
  const tmp = path.join(os.tmpdir(), `banniere-${nom}.html`);
  fs.writeFileSync(tmp, pageRessources(cols, W, H, t));
  await p.goto(pathToFileURL(tmp).href, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: `src/assets/bannieres/${nom}.jpg`, type: 'jpeg', quality: 88 });
  console.log(`src/assets/bannieres/${nom}.jpg`);
};
await rendreRessources('ressources-paysage', 4, 2400, 1580, 56);
await rendreRessources('ressources-portrait', 2, 1200, 1640, 50);
await rendre('projets-paysage', projets, 2, 2400, 1600, 66, '16 / 8');
await rendre('projets-portrait', projets.slice(0, 2), 1, 1200, 2200, 70);
await b.close();
