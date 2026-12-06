// Bannières de l'accueil pour Masterclass et Projets : grilles plein cadre de grandes cases titrées,
// lisibles sur téléphone. Rendu HTML imprimé en JPEG par Playwright, aux polices du site.
// Usage : node scripts/make_bannieres_cartes.mjs
// Sortie : src/assets/bannieres/{ressources,projets}-{paysage,portrait}.jpg
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import fs from 'node:fs';
import os from 'node:os';
const { chromium } = createRequire(import.meta.url)('playwright'); // Playwright installé globalement

const root = path.resolve('.');
const url = (p) => pathToFileURL(path.join(root, p)).href;
const FOND = '#151A30';

// Masterclass (fichiers « ressources-* », ancien nom de la rubrique) : les masterclass qui ont un lecteur, avec le nombre de questions de leur quiz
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
// Second look : les mêmes masterclass avec une autre image.
const ressources2 = [
  mc('sampling', 'Sampling', 1, 2018),
  mc('global-illumination', 'Global Illumination', 6, 2017),
  mc('color-management', 'Color Management', 1, 2019),
  mc('sources-lumineuses', 'Sources lumineuses', 3, 2017),
  mc('shading', 'Shading', 2, 2017),
  mc('volumetrics', 'Volumetrics', 3, 2018),
  mc('hair', 'Hair', 3, 2018),
];
const pageRessources = (cols, W, H, t, ressources) => `<!doctype html><html><head><meta charset="utf-8"><style>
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

// Projets : même principe, plein cadre. Une case par capture, plus une case texte pour AM (pas de visuel).
const pr = (dir, n, titre, genre, lien) => ({ img: `public/projets/${dir}/${n}.webp`, titre, genre, lien });
const projets = [
  pr('alphalyca', 1, 'Alpha Lyca', 'Jeu', 'alphalyca.com'),
  pr('antoine-vit', 3, 'Antoine VIT', 'Site web', 'antoine-vit.com'),
  pr('alphalyca', 6, 'Alpha Lyca', 'Jeu', 'alphalyca.com'),
];
const projets2 = [
  pr('antoine-vit', 2, 'Antoine VIT', 'Site web', 'antoine-vit.com'),
  pr('alphalyca', 3, 'Alpha Lyca', 'Jeu', 'alphalyca.com'),
  pr('antoine-vit', 1, 'Antoine VIT', 'Site web', 'antoine-vit.com'),
];
const pageProjets = (cartes, cols, W, H, t) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: B; font-weight: 500 800; src: url(${url('public/fonts/bricolage-grotesque-500-800.woff2')}); }
@font-face { font-family: M; font-weight: 500 700; src: url(${url('public/fonts/jetbrains-mono-500-700.woff2')}); }
html, body { margin: 0; width: ${W}px; height: ${H}px; background: ${FOND}; }
.g { box-sizing: border-box; width: ${W}px; height: ${H}px; padding: ${t * 0.45}px; display: grid; grid-template-columns: repeat(${cols}, 1fr); ${cols === 1 ? 'grid-template-rows: 1.45fr 1.45fr .7fr;' : 'grid-auto-rows: 1fr;'} gap: ${t * 0.4}px; }
.c { position: relative; display: flex; flex-direction: column; border-radius: ${t * 0.45}px; overflow: hidden; background: #1C2240; min-height: 0; }
.c img { display: block; flex: 1; min-height: 0; width: 100%; object-fit: cover; object-position: top; }
.t { padding: ${t * 0.45}px ${t * 0.6}px ${t * 0.5}px; border-top: 2px solid #2A3156; }
.t b { display: block; font: 800 ${t}px/1.05 B; color: #F4EBDD; }
.l { display: flex; align-items: center; gap: ${t * 0.3}px; margin-top: ${t * 0.3}px; font: 700 ${t * 0.36}px/1 M; letter-spacing: .08em; text-transform: uppercase; }
.a { color: #B9BEDA; }
.q { padding: ${t * 0.16}px ${t * 0.3}px; border: 2px solid #F2C14E; border-radius: 999px; color: #F2C14E; white-space: nowrap; }
.s { display: flex; flex-direction: column; justify-content: center; padding: ${t * 0.7}px; border: 2px solid #F2C14E; box-sizing: border-box; }
.s i { font: 800 ${t * (cols === 1 ? 1.5 : 2.3)}px/1 B; font-style: normal; color: #F2C14E; }
.s b { font: 800 ${t * 0.62}px/1.2 B; color: #F4EBDD; margin-top: ${t * 0.2}px; }
.s span { font: 700 ${t * 0.36}px/1.4 M; letter-spacing: .08em; text-transform: uppercase; color: #B9BEDA; margin-top: ${t * 0.4}px; }
</style></head><body><div class="g">${cartes.map((c) => `<div class="c"><img src="${url(c.img)}"><div class="t"><b>${c.titre}</b><div class="l"><span class="q">${c.genre}</span><span class="a">${c.lien}</span></div></div></div>`).join('')}
<div class="c s"><i>AM</i><b>Gestionnaire d'assets USD versionnés</b><span>Pipeline USD · Python · code ouvert prochainement</span></div></div></body></html>`;

const b = await chromium.launch();
const p = await b.newPage();
const rendreRessources = async (nom, cols, W, H, t, liste = ressources) => {
  await p.setViewportSize({ width: W, height: H });
  const tmp = path.join(os.tmpdir(), `banniere-${nom}.html`);
  fs.writeFileSync(tmp, pageRessources(cols, W, H, t, liste));
  await p.goto(pathToFileURL(tmp).href, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: `src/assets/bannieres/${nom}.jpg`, type: 'jpeg', quality: 88 });
  console.log(`src/assets/bannieres/${nom}.jpg`);
};
await rendreRessources('ressources-paysage', 4, 2400, 1430, 56);
await rendreRessources('ressources-portrait', 2, 1200, 1640, 50);
await rendreRessources('ressources-2-paysage', 4, 2400, 1430, 56, ressources2);
await rendreRessources('ressources-2-portrait', 2, 1200, 1640, 50, ressources2);
const rendreProjets = async (nom, cartes, cols, W, H, t) => {
  await p.setViewportSize({ width: W, height: H });
  const tmp = path.join(os.tmpdir(), `banniere-${nom}.html`);
  fs.writeFileSync(tmp, pageProjets(cartes, cols, W, H, t));
  await p.goto(pathToFileURL(tmp).href, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: `src/assets/bannieres/${nom}.jpg`, type: 'jpeg', quality: 88 });
  console.log(`src/assets/bannieres/${nom}.jpg`);
};
await rendreProjets('projets-paysage', projets, 2, 2400, 1430, 62);
await rendreProjets('projets-portrait', projets.slice(0, 2), 1, 1200, 1640, 54);
await rendreProjets('projets-2-paysage', projets2, 2, 2400, 1430, 62);
await rendreProjets('projets-2-portrait', projets2.slice(0, 2), 1, 1200, 1640, 54);
await b.close();
