// Bannières de l'accueil pour Masterclass et Projets, lisibles sur téléphone. Rendu HTML imprimé en JPEG
// par Playwright, aux polices du site.
// Masterclass : des cartes au dessin de la page Masterclass (image 16:9 en haut, numéro, titre, date, texte,
// quiz). Ordinateur : les sept masterclass et une case de synthèse ; téléphone : deux grandes cartes par look.
// Projets : grille plein cadre de grandes cases titrées.
// Usage : node scripts/make_bannieres_cartes.mjs
// Sortie : src/assets/bannieres/{ressources,projets}[-2..-4]-{paysage,portrait,portrait-court}.jpg, en haute
// définition (paysage 3840 x 2288 ; téléphone 1500 x 2440 et 1500 x 2070, le site choisit le format le plus proche
// du cadre : mise en page en 2400 et 1200 px, rendue à l'échelle 1,6 et 1,25).
// Bord à bord, comme les photos : aucune marge extérieure, coins droits, filet fin entre les cases.
// Images sources en haute définition dans scripts/sources/ (vignettes : scripts/make_vignettes.py ;
// projets : captures 1920 x 1080 des deux sites).
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import fs from 'node:fs';
import os from 'node:os';
const { chromium } = createRequire(import.meta.url)('playwright'); // Playwright installé globalement

const root = path.resolve('.');
const url = (p) => pathToFileURL(path.join(root, p)).href;
const FOND = '#151A30';
// Filet entre les cases (px de mise en page) : même épaisseur que dans les triptyques de photos.
const filet = (W) => (W > 1500 ? 16 : 14);
// Marge intérieure des textes : un peu plus large sur téléphone, où le cadre peut rogner 2 à 3 % du bord.
const bord = (W, t) => (W > 1500 ? t * 0.6 : t * 0.9);

// Masterclass (fichiers « ressources-* », ancien nom de la rubrique) : les masterclass qui ont un lecteur, avec le nombre de questions de leur quiz
// (lu dans src/data/quiz/<slug>.json), plus une carte de synthèse. La grille remplit tout le cadre.
const quiz = (slug) => JSON.parse(fs.readFileSync(`src/data/quiz/${slug}.json`, 'utf8')).questions.length;
// Quatre looks : les mêmes masterclass, avec une image différente à chaque fois (numéros de vignette).
const MC = [
  ['sampling', 'Sampling', 2018, [3, 1, 5, 6]],
  ['global-illumination', 'Global Illumination', 2017, [3, 6, 4, 5]],
  ['color-management', 'Color Management', 2019, [3, 1, 2, 3]],
  ['sources-lumineuses', 'Sources lumineuses', 2017, [1, 3, 5, 9]],
  ['shading', 'Shading', 2017, [1, 2, 3, 2]],
  ['volumetrics', 'Volumetrics', 2018, [1, 3, 4, 6]],
  ['hair', 'Hair', 2018, [1, 3, 5, 4]],
];
const LOOKS = 4;
const nom = (base, k) => (k === 0 ? base : `${base}-${k + 1}`);
// Textes des cartes : les mêmes que sur la page Masterclass (src/data/masterclass.ts).
const { masterclasses } = await import(pathToFileURL(path.join(root, 'src/data/masterclass.ts')).href);
const fiche = (slug, n) => {
  const i = masterclasses.findIndex((m) => m.slug === slug);
  const m = masterclasses[i];
  return { img: `scripts/sources/vignettes/${slug}-${n}.webp`, num: String(i + 1).padStart(2, '0'), titre: m.title, date: m.date.fr, texte: m.fr, tags: m.topics, quiz: quiz(slug) };
};
// Ordinateur : les sept masterclass, avec une image différente à chaque look, plus la case de synthèse.
const looksRessources = Array.from({ length: LOOKS }, (_, k) => MC.map(([slug, , , v]) => fiche(slug, v[k])));
// Téléphone : deux grandes cartes par look, comme sur la page Masterclass ([slug, n° de vignette]).
const DUOS = [
  [['sampling', 2], ['shading', 1]],
  [['global-illumination', 3], ['hair', 5]],
  [['color-management', 3], ['volumetrics', 1]],
  [['sources-lumineuses', 5], ['volumetrics', 4]],
];
const totalQuiz = looksRessources[0].reduce((n, m) => n + m.quiz, 0);
const FILET_MC = '#0C0E1A'; // même filet sombre que les montages de photos
// Cartes au dessin de la page Masterclass : image 16:9 entière en haut, numéro, puis titre, date, texte, mots-clés.
//  mode « grille » (ordinateur) : image au format 16:9 exact, le texte remplit le reste de la case
//  mode « duo » (téléphone)    : le texte prend sa hauteur, l'image remplit le reste (rognage de quelques %)
const pageRessources = (cols, W, H, t, cartes, { mode, texte = true, tags = true, synthese = true }) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: L; font-weight: 300; src: url(${url('public/fonts/lato-latin-300.woff2')}); }
@font-face { font-family: L; font-weight: 700; src: url(${url('public/fonts/lato-latin-700.woff2')}); }
@font-face { font-family: O; font-weight: 400; src: url(${url('public/fonts/oxygen-latin-400.woff2')}); }
html, body { margin: 0; width: ${W}px; height: ${H}px; background: ${FILET_MC}; }
.g { box-sizing: border-box; width: ${W}px; height: ${H}px; display: grid; grid-template-columns: repeat(${cols}, minmax(0, 1fr)); grid-auto-rows: minmax(0, 1fr); gap: ${filet(W)}px; }
.c { display: flex; flex-direction: column; overflow: hidden; background: #151A30; min-height: 0; }
.v { position: relative; background: #000; overflow: hidden; ${mode === 'grille' ? 'aspect-ratio: 16 / 9; flex: none;' : 'flex: 1; min-height: 0;'} }
.v img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.n { position: absolute; left: ${bord(W, t) * 0.55}px; top: ${bord(W, t) * 0.5}px; padding: ${t * 0.1}px ${t * 0.17}px; border-radius: ${t * 0.1}px; background: rgba(0,0,0,.6); font: 700 ${t * 0.3}px/1 L; letter-spacing: .15em; color: #F2C94C; }
.b { display: flex; flex-direction: column; ${mode === 'grille' ? 'flex: 1; min-height: 0;' : ''} padding: ${t * 0.42}px ${bord(W, t)}px ${bord(W, t) * 0.8}px; }
h2 { margin: 0; font: 300 ${t}px/1.1 L; color: #F2ECD8; }
.d { display: flex; align-items: center; justify-content: space-between; margin: ${t * 0.12}px 0 0; font: 700 ${t * 0.31}px/1 L; letter-spacing: .08em; color: #7B7FA0; }
.q { padding: ${t * 0.13}px ${t * 0.27}px; border: 2px solid #F2C94C; border-radius: 999px; color: #F2C94C; letter-spacing: .06em; white-space: nowrap; }
.x { margin: ${t * 0.36}px 0 0; font: 400 ${t * 0.42}px/1.45 O; color: #A9ACC8; }
ul { list-style: none; margin: ${t * 0.36}px 0 0; padding: 0; display: flex; flex-wrap: wrap; gap: ${t * 0.13}px; }
li { padding: ${t * 0.07}px ${t * 0.17}px; border-radius: ${t * 0.12}px; background: #1D2340; color: #8FD3FF; font: 700 ${t * 0.27}px/1.5 L; }
.p { margin-top: auto; padding-top: ${t * 0.3}px; font: 700 ${t * 0.3}px/1 L; }
.p .q { display: inline-block; }
.s { justify-content: center; padding: ${bord(W, t) * 1.15}px; box-sizing: border-box; }
.s i { font: 300 ${t * 2.3}px/1 L; font-style: normal; color: #F2C94C; }
.s span { font: 700 ${t * 0.42}px/1.3 L; letter-spacing: .08em; text-transform: uppercase; color: #F2ECD8; margin: ${t * 0.1}px 0 ${t * 0.5}px; }
.s span:last-child { margin-bottom: 0; }
</style></head><body><div class="g">${cartes.map((c) => `<div class="c"><div class="v"><img src="${url(c.img)}"><span class="n">${c.num}</span></div><div class="b"><h2>${c.titre}</h2>${mode === 'grille'
  ? `<p class="d"><span>${c.date}</span></p>${texte ? `<p class="x">${c.texte}</p>` : ''}${tags ? `<ul>${c.tags.map((x) => `<li>${x}</li>`).join('')}</ul>` : ''}<p class="p"><span class="q">Quiz · ${c.quiz} questions</span></p>`
  : `<p class="d"><span>${c.date}</span><span class="q">Quiz · ${c.quiz} questions</span></p>${texte ? `<p class="x">${c.texte}</p>` : ''}${tags ? `<ul>${c.tags.map((x) => `<li>${x}</li>`).join('')}</ul>` : ''}`}</div></div>`).join('')}
${synthese ? `<div class="c s"><i>${masterclasses.length}</i><span>masterclass</span><i>${totalQuiz}</i><span>questions de quiz</span></div>` : ''}</div></body></html>`;

// Projets : même principe, plein cadre. Une case par capture, plus une case texte pour AM (pas de visuel).
const pr = (dir, n, titre, genre, lien) => ({ img: `scripts/sources/projets/${dir}/${n}.webp`, titre, genre, lien });
const AL = (n) => pr('alphalyca', n, 'Alpha Lyca', 'Jeu', 'alphalyca.com');
const AV = (n) => pr('antoine-vit', n, 'Antoine VIT', 'Site web', 'antoine-vit.com');
// Quatre looks (les deux premières cases servent aussi à la version téléphone).
const looksProjets = [
  [AL(1), AV(3), AL(6)],
  [AV(2), AL(3), AV(1)],
  [AL(2), AV(1), AL(5)],
  [AV(3), AL(4), AV(2)],
];
const pageProjets = (cartes, cols, W, H, t) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: B; font-weight: 500 800; src: url(${url('public/fonts/lato-latin-400.woff2')}); }
@font-face { font-family: M; font-weight: 500 700; src: url(${url('public/fonts/lato-latin-700.woff2')}); }
html, body { margin: 0; width: ${W}px; height: ${H}px; background: ${FOND}; }
.g { box-sizing: border-box; width: ${W}px; height: ${H}px; display: grid; grid-template-columns: repeat(${cols}, 1fr); ${cols === 1 ? 'grid-template-rows: 1.45fr 1.45fr .7fr;' : 'grid-auto-rows: 1fr;'} gap: ${filet(W)}px; }
.c { position: relative; display: flex; flex-direction: column; overflow: hidden; background: #1C2240; min-height: 0; }
.c img { display: block; flex: 1; min-height: 0; width: 100%; object-fit: cover; object-position: top; }
.t { padding: ${t * 0.45}px ${bord(W, t)}px ${W > 1500 ? t * 0.5 : t * 0.7}px; border-top: 2px solid #2A3156; }
.t b { display: block; font: 800 ${t}px/1.05 B; color: #F4EBDD; }
.l { display: flex; align-items: center; gap: ${t * 0.3}px; margin-top: ${t * 0.3}px; font: 700 ${t * 0.36}px/1 M; letter-spacing: .08em; text-transform: uppercase; }
.a { color: #B9BEDA; }
.q { padding: ${t * 0.16}px ${t * 0.3}px; border: 2px solid #F2C14E; border-radius: 999px; color: #F2C14E; white-space: nowrap; }
.s { display: flex; flex-direction: column; justify-content: center; padding: ${bord(W, t) * 1.15}px; box-sizing: border-box; }
.s i { font: 800 ${t * (cols === 1 ? 1.5 : 2.3)}px/1 B; font-style: normal; color: #F2C14E; }
.s b { font: 800 ${t * 0.62}px/1.2 B; color: #F4EBDD; margin-top: ${t * 0.2}px; }
.s span { font: 700 ${t * 0.36}px/1.4 M; letter-spacing: .08em; text-transform: uppercase; color: #B9BEDA; margin-top: ${t * 0.4}px; }
</style></head><body><div class="g">${cartes.map((c) => `<div class="c"><img src="${url(c.img)}"><div class="t"><b>${c.titre}</b><div class="l"><span class="q">${c.genre}</span><span class="a">${c.lien}</span></div></div></div>`).join('')}
<div class="c s"><i>AM</i><b>Gestionnaire d'assets USD versionnés</b><span>Pipeline USD · Python · code ouvert prochainement</span></div></div></body></html>`;

const b = await chromium.launch();
// Une page par format : mise en page identique, rendue plus finement (deviceScaleFactor).
const pages = { paysage: await b.newPage({ deviceScaleFactor: 1.6 }), portrait: await b.newPage({ deviceScaleFactor: 1.25 }) };
const page = (nom) => pages[nom.includes('portrait') ? 'portrait' : 'paysage'];
// Téléphone : deux formats (voir make_bannieres.py), 1500 x 2440 et 1500 x 2070 une fois rendus.
const HAUT = 1952, COURT = 1656;
const rendreRessources = async (nom, cols, W, H, t, liste, opts) => {
  const p = page(nom);
  await p.setViewportSize({ width: W, height: H });
  const tmp = path.join(os.tmpdir(), `banniere-${nom}.html`);
  fs.writeFileSync(tmp, pageRessources(cols, W, H, t, liste, opts));
  await p.goto(pathToFileURL(tmp).href, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: `src/assets/bannieres/${nom}.jpg`, type: 'jpeg', quality: 90 });
  console.log(`src/assets/bannieres/${nom}.jpg`);
};
for (let k = 0; k < LOOKS; k++) {
  const duo = DUOS[k].map(([slug, n]) => fiche(slug, n));
  await rendreRessources(`${nom('ressources', k)}-paysage`, 4, 2400, 1430, 60, looksRessources[k], { mode: 'grille', tags: false });
  await rendreRessources(`${nom('ressources', k)}-portrait`, 1, 1200, HAUT, 78, duo, { mode: 'duo', tags: false, synthese: false });
  await rendreRessources(`${nom('ressources', k)}-portrait-court`, 1, 1200, COURT, 74, duo, { mode: 'duo', texte: false, tags: false, synthese: false });
}
const rendreProjets = async (nom, cartes, cols, W, H, t) => {
  const p = page(nom);
  await p.setViewportSize({ width: W, height: H });
  const tmp = path.join(os.tmpdir(), `banniere-${nom}.html`);
  fs.writeFileSync(tmp, pageProjets(cartes, cols, W, H, t));
  await p.goto(pathToFileURL(tmp).href, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: `src/assets/bannieres/${nom}.jpg`, type: 'jpeg', quality: 90 });
  console.log(`src/assets/bannieres/${nom}.jpg`);
};
for (let k = 0; k < LOOKS; k++) {
  await rendreProjets(`${nom('projets', k)}-paysage`, looksProjets[k], 2, 2400, 1430, 62);
  await rendreProjets(`${nom('projets', k)}-portrait`, looksProjets[k].slice(0, 2), 1, 1200, HAUT, 54);
  await rendreProjets(`${nom('projets', k)}-portrait-court`, looksProjets[k].slice(0, 2), 1, 1200, COURT, 54);
}
await b.close();
