// Bannières de l'accueil pour Masterclass et Projets, lisibles sur téléphone. Rendu HTML imprimé en JPEG
// par Playwright, aux polices du site.
// Masterclass : des cartes au dessin de la page Masterclass (image 16:9 en haut, numéro, titre, date, texte,
// quiz). Ordinateur : les sept masterclass et une case de synthèse ; téléphone : quatre cartes par look.
// Projets : une carte par projet (captures, titre, genre, adresse, texte), nettement séparées.
// HDRI : les quatre panoramas bord à bord, nom et caractéristiques posés dessus (deux looks).
// Usage : node scripts/make_bannieres_cartes.mjs
// Sortie : src/assets/bannieres/{ressources,projets}[-2..-4] et hdri[-2]-{paysage,portrait,portrait-court}.jpg, en haute
// définition (paysage 3840 x 2288 ; téléphone 1500 x 2440 et 1500 x 2070, le site choisit le format le plus proche
// du cadre : mise en page en 2400 et 1200 px, rendue à l'échelle 1,6 et 1,25).
// Bord à bord, comme les photos : aucune marge extérieure, coins droits, filet fin entre les cases.
// Images sources en haute définition dans scripts/sources/ (vignettes : scripts/make_vignettes.py ;
// projets : captures 1920 x 1080 des sites).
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
// Téléphone : quatre cartes par look, en deux colonnes ([slug, n° de vignette]). Les sept masterclass
// tournent d'un look à l'autre ; images choisies avec le sujet au centre, car la case les recadre.
const QUATUORS = [
  [['sampling', 2], ['global-illumination', 3], ['color-management', 3], ['sources-lumineuses', 5]],
  [['shading', 1], ['volumetrics', 1], ['hair', 5], ['sampling', 2]],
  [['global-illumination', 6], ['color-management', 3], ['sources-lumineuses', 9], ['shading', 3]],
  [['volumetrics', 4], ['hair', 4], ['sampling', 4], ['global-illumination', 1]],
];
const totalQuiz = looksRessources[0].reduce((n, m) => n + m.quiz, 0);
const FILET_MC = '#0C0E1A'; // même filet sombre que les montages de photos
// Cartes au dessin de la page Masterclass : image 16:9 entière en haut, numéro, puis titre, date, texte, mots-clés.
//  mode « grille » (ordinateur) : image au format 16:9 exact, le texte remplit le reste de la case
//  mode « duo » (téléphone)    : le texte prend sa hauteur, l'image remplit le reste (recadrée)
//  fx, fd : taille du texte et de la ligne date + quiz par rapport au titre ; lignes : hauteur réservée au texte, pour aligner les cartes ;
//  marge : marge intérieure des textes (px), plus serrée quand les cartes sont en deux colonnes
const pageRessources = (cols, W, H, t, cartes, { mode, texte = true, tags = true, synthese = true, fx = 0.42, fd = 0.31, lignes = 0, marge = bord(W, t) }) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: L; font-weight: 300; src: url(${url('public/fonts/lato-latin-300.woff2')}); }
@font-face { font-family: L; font-weight: 700; src: url(${url('public/fonts/lato-latin-700.woff2')}); }
@font-face { font-family: O; font-weight: 400; src: url(${url('public/fonts/oxygen-latin-400.woff2')}); }
html, body { margin: 0; width: ${W}px; height: ${H}px; background: ${FILET_MC}; }
.g { box-sizing: border-box; width: ${W}px; height: ${H}px; display: grid; grid-template-columns: repeat(${cols}, minmax(0, 1fr)); grid-auto-rows: minmax(0, 1fr); gap: ${filet(W)}px; }
.c { display: flex; flex-direction: column; overflow: hidden; background: #151A30; min-height: 0; }
.v { position: relative; background: #000; overflow: hidden; ${mode === 'grille' ? 'aspect-ratio: 16 / 9; flex: none;' : 'flex: 1; min-height: 0;'} }
.v img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.n { position: absolute; left: ${marge * 0.55}px; top: ${marge * 0.5}px; padding: ${t * 0.1}px ${t * 0.17}px; border-radius: ${t * 0.1}px; background: rgba(0,0,0,.6); font: 700 ${t * 0.3}px/1 L; letter-spacing: .15em; color: #F2C94C; }
.b { display: flex; flex-direction: column; ${mode === 'grille' ? 'flex: 1; min-height: 0;' : ''} padding: ${t * 0.42}px ${marge}px ${marge * 0.8}px; }
h2 { margin: 0; font: 300 ${t}px/1.1 L; color: #F2ECD8; white-space: nowrap; }
.d { display: flex; align-items: center; justify-content: space-between; margin: ${t * 0.12}px 0 0; font: 700 ${t * fd}px/1 L; letter-spacing: .08em; color: #7B7FA0; }
.q { padding: ${t * 0.13}px ${t * 0.27}px; border: 2px solid #F2C94C; border-radius: 999px; color: #F2C94C; letter-spacing: .06em; white-space: nowrap; }
.x { margin: ${t * 0.36}px 0 0; font: 400 ${t * fx}px/1.45 O; color: #A9ACC8; ${lignes ? `min-height: ${lignes * 1.45}em;` : ''} }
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

// HDRI : les panoramas de la section HDRI de la page Ressources (src/data/hdri.ts, aperçus de public/hdri/),
// bord à bord, 2 x 2 sur ordinateur et empilés sur téléphone. Nom, lieu et caractéristiques posés en bas de
// chaque panorama. D'un look à l'autre, l'ordre change et chaque panorama est tourné vers un autre cap
// (`caps` : centre de la vue, de 0 à 1 sur la largeur du latlong, qui boucle).
const { hdris } = await import(pathToFileURL(path.join(root, 'src/data/hdri.ts')).href);
const infosHdri = JSON.parse(fs.readFileSync('src/data/hdri-infos.json', 'utf8'));
const hdri = (slug, cap) => {
  const h = hdris.find((x) => x.slug === slug), i = infosHdri[slug];
  return { img: `public/hdri/${slug}.webp`, titre: h.title, lieu: h.lieu.fr, specs: `${i.width}×${i.height} · EXR half · ${String(i.ev).replace('.', ',')} EV`, mo: (i.bytes / 1e6).toFixed(1).replace('.', ','), cap, num: String(hdris.indexOf(h) + 1).padStart(2, '0') };
};
const looksHdri = [
  [hdri('bains-arabes', 0.5), hdri('grenade-balcon', 0.5), hdri('sierra-de-las-nieves', 0.5), hdri('london-rose-flat', 0.5)],
  [hdri('sierra-de-las-nieves', 0), hdri('london-rose-flat', 0), hdri('bains-arabes', 0), hdri('grenade-balcon', 0)],
];
// `bref` (téléphone) : texte plus gros, lieu seul sous le nom (les caractéristiques seraient illisibles).
const pageHdri = (cols, W, H, t, cartes, bref = false) => {
  const g = filet(W), rangs = Math.ceil(cartes.length / cols);
  const w = (W - (cols - 1) * g) / cols, h = (H - (rangs - 1) * g) / rangs;
  // Le panorama (2:1) couvre la case. Largeur arrondie à 20 px pour tomber sur des pixels entiers aux deux
  // échelles de rendu : sinon un filet apparaît au raccord entre deux copies.
  const iw = Math.ceil(Math.max(w, 2 * h) / 20) * 20, ih = iw / 2;
  const m = bord(W, t);
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: L; font-weight: 300; src: url(${url('public/fonts/lato-latin-300.woff2')}); }
@font-face { font-family: L; font-weight: 700; src: url(${url('public/fonts/lato-latin-700.woff2')}); }
html, body { margin: 0; width: ${W}px; height: ${H}px; background: ${FILET_MC}; }
.g { width: ${W}px; height: ${H}px; display: grid; grid-template-columns: repeat(${cols}, ${w}px); grid-auto-rows: ${h}px; gap: ${g}px; }
.c { position: relative; overflow: hidden; background: #000; }
.r { position: absolute; top: ${-(ih - h) / 2}px; height: ${ih}px; width: ${3 * iw}px; display: flex; }
.r img { width: ${iw}px; height: ${ih}px; flex: none; display: block; }
.r img + img { margin-left: -2px; }
.o { position: absolute; inset: auto 0 0 0; height: ${bref ? 72 : 55}%; background: linear-gradient(transparent, rgba(8, 9, 20, ${bref ? 0.9 : 0.82})); }
.n { position: absolute; left: ${m * 0.55}px; top: ${m * 0.5}px; padding: ${t * 0.1}px ${t * 0.17}px; border-radius: ${t * 0.1}px; background: rgba(0,0,0,.6); font: 700 ${t * 0.3}px/1 L; letter-spacing: .15em; color: #F2C94C; }
.b { position: absolute; left: ${m}px; right: ${m}px; bottom: ${m * 0.8}px; display: flex; align-items: flex-end; justify-content: space-between; gap: ${t * 0.5}px; }
h2 { margin: 0; font: 300 ${t}px/1.1 L; color: #F2ECD8; white-space: nowrap; }
.d { margin: ${t * 0.16}px 0 0; font: 700 ${t * (bref ? 0.36 : 0.31)}px/1.3 L; letter-spacing: .08em; text-transform: uppercase; color: #C9CBE0; white-space: nowrap; }
.q { flex: none; padding: ${t * 0.13}px ${t * 0.27}px; border: 2px solid #F2C94C; border-radius: 999px; background: rgba(8, 9, 20, .45); color: #F2C94C; font: 700 ${t * (bref ? 0.36 : 0.31)}px/1 L; letter-spacing: .06em; white-space: nowrap; }
</style></head><body><div class="g">${cartes.map((c) => {
    // La vue est centrée sur le cap : trois copies côte à côte, celle du milieu sert de repère.
    const gauche = Math.round(-(iw + c.cap * iw - w / 2) / 20) * 20;
    return `<div class="c"><div class="r" style="left:${gauche}px">${`<img src="${url(c.img)}">`.repeat(3)}</div><div class="o"></div><span class="n">${c.num}</span><div class="b"><div><h2>${c.titre}</h2><p class="d">${bref ? c.lieu : `${c.lieu} · ${c.specs}`}</p></div><span class="q">EXR · ${c.mo} Mo</span></div></div>`;
  }).join('')}</div></body></html>`;
};

// Projets : une carte par projet, au même dessin que les masterclass (captures en haut, puis titre, genre,
// adresse et texte de src/data/projects.ts). Les cartes sont séparées par un filet sombre plus large que le
// reste, pour qu'un titre se lise avec SES captures et pas avec celles du projet voisin.
//  ordinateur : quatre colonnes, Alpha Lyca, Ray tracing et Antoine VIT avec deux captures chacun, AM en colonne de texte
//  téléphone  : Alpha Lyca, Ray tracing, Antoine VIT (une capture chacun) puis AM en bandeau
const { projects } = await import(pathToFileURL(path.join(root, 'src/data/projects.ts')).href);
const projet = (slug) => projects.find((x) => x.slug === slug);
const carteProjet = (slug, dir, caps, pos = 'top') => {
  const x = projet(slug);
  return { pos, imgs: caps.map((n) => `scripts/sources/projets/${dir}/${n}.webp`), titre: x.name, genre: x.tag.fr, lien: new URL(x.href).hostname.replace(/^www\./, ''), texte: x.fr };
};
const AL = (...caps) => carteProjet('alphalyca', 'alphalyca', caps);
const AV = (...caps) => carteProjet('antoine-vit', 'antoine-vit', caps);
// Ray tracing : captures cadrées au centre, où se trouve le rendu (le haut n'est que la barre de titre).
const RT = (...caps) => carteProjet('raytracing', 'raytracing', caps, 'center');
// Quatre looks : numéros des captures de chaque projet (la première sert aussi à la version téléphone).
const looksProjets = [
  [AL(1, 6), RT(1, 2), AV(3, 1)],
  [AL(3, 2), RT(2, 3), AV(2, 3)],
  [AL(2, 5), RT(3, 1), AV(1, 3)],
  [AL(4, 1), RT(1, 4), AV(3, 2)],
];
const ECART = (W) => (W > 1500 ? 36 : 52); // filet entre deux projets (px de mise en page)
const pageProjets = (cartes, large, W, H, t) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: L; font-weight: 300; src: url(${url('public/fonts/lato-latin-300.woff2')}); }
@font-face { font-family: L; font-weight: 700; src: url(${url('public/fonts/lato-latin-700.woff2')}); }
@font-face { font-family: O; font-weight: 400; src: url(${url('public/fonts/oxygen-latin-400.woff2')}); }
html, body { margin: 0; width: ${W}px; height: ${H}px; background: ${FILET_MC}; }
.g { box-sizing: border-box; width: ${W}px; height: ${H}px; display: grid; gap: ${ECART(W)}px; ${large ? 'grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1fr) minmax(0, .62fr); grid-template-rows: minmax(0, 1fr);' : 'grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(0, 1.45fr) minmax(0, 1.45fr) minmax(0, 1.45fr) minmax(0, .62fr);'} }
.c { display: flex; flex-direction: column; overflow: hidden; background: #151A30; min-height: 0; box-sizing: border-box; border: 3px solid #2C3358; }
.v { position: relative; flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 3px; background: #2C3358; }
.v img { display: block; flex: 1; min-height: 0; width: 100%; object-fit: cover; object-position: top; }
.b { padding: ${t * 0.42}px ${bord(W, t)}px ${bord(W, t) * 0.8}px; border-top: 3px solid #2C3358; }
h2 { margin: 0; font: 300 ${t}px/1.1 L; color: #F2ECD8; }
.l { display: flex; flex-wrap: wrap; row-gap: ${t * 0.2}px; align-items: center; gap: ${t * 0.3}px; margin-top: ${t * 0.26}px; font: 700 ${t * 0.31}px/1 L; letter-spacing: .08em; text-transform: uppercase; }
.a { color: #7B7FA0; }
.q { padding: ${t * 0.13}px ${t * 0.27}px; border: 2px solid #F2C94C; border-radius: 999px; color: #F2C94C; white-space: nowrap; }
.x { margin: ${t * 0.36}px 0 0; font: 400 ${t * 0.42}px/1.45 O; color: #A9ACC8; }
.b .x { min-height: 4.35em; } /* trois lignes : les deux cartes gardent la même hauteur de texte */
.s { justify-content: center; padding: ${large ? bord(W, t) * 1.1 : 0}px ${bord(W, t)}px; box-sizing: border-box; }
.s i { font: 300 ${t * (large ? 2.6 : 1.5)}px/1 L; font-style: normal; color: #F2C94C; }
.s .l { margin-top: ${large ? t * 0.5 : t * 0.22}px; }
${large ? '' : `.s { flex-direction: row; align-items: center; justify-content: flex-start; gap: ${t * 0.5}px; } .s div { min-width: 0; } .s b { display: block; font: 300 ${t * 0.56}px/1.2 L; color: #F2ECD8; }`}
</style></head><body><div class="g">${cartes.map((c) => `<div class="c"><div class="v">${c.imgs.slice(0, large ? 2 : 1).map((i) => `<img src="${url(i)}" style="object-position: ${c.pos}">`).join('')}</div><div class="b"><h2>${c.titre}</h2><div class="l"><span class="q">${c.genre}</span><span class="a">${c.lien}</span></div>${large ? `<p class="x">${c.texte}</p>` : ''}</div></div>`).join('')}
${large
  ? `<div class="c s"><i>${projet('am').name}</i><div class="l"><span class="q">${projet('am').tag.fr}</span></div><p class="x">${projet('am').fr}</p></div>`
  : `<div class="c s"><i>${projet('am').name}</i><div><b>Gestionnaire d'assets USD versionnés</b><div class="l"><span class="q">${projet('am').tag.fr}</span><span class="a">Python</span></div></div></div>`}</div></body></html>`;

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
  const quatre = QUATUORS[k].map(([slug, n]) => fiche(slug, n));
  await rendreRessources(`${nom('ressources', k)}-paysage`, 4, 2400, 1430, 60, looksRessources[k], { mode: 'grille', tags: false });
  await rendreRessources(`${nom('ressources', k)}-portrait`, 2, 1200, HAUT, 54, quatre, { mode: 'duo', tags: false, synthese: false, fx: 0.64, fd: 0.42, lignes: 4, marge: 40 });
  await rendreRessources(`${nom('ressources', k)}-portrait-court`, 2, 1200, COURT, 54, quatre, { mode: 'duo', tags: false, synthese: false, fx: 0.56, fd: 0.42, lignes: 3, marge: 40 });
}
const rendreProjets = async (nom, cartes, large, W, H, t) => {
  const p = page(nom);
  await p.setViewportSize({ width: W, height: H });
  const tmp = path.join(os.tmpdir(), `banniere-${nom}.html`);
  fs.writeFileSync(tmp, pageProjets(cartes, large, W, H, t));
  await p.goto(pathToFileURL(tmp).href, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: `src/assets/bannieres/${nom}.jpg`, type: 'jpeg', quality: 90 });
  console.log(`src/assets/bannieres/${nom}.jpg`);
};
for (let k = 0; k < LOOKS; k++) {
  await rendreProjets(`${nom('projets', k)}-paysage`, looksProjets[k], true, 2400, 1430, 62);
  await rendreProjets(`${nom('projets', k)}-portrait`, looksProjets[k], false, 1200, HAUT, 68); // titres réduits : quatre cartes depuis Ray tracing
  await rendreProjets(`${nom('projets', k)}-portrait-court`, looksProjets[k], false, 1200, COURT, 62);
}
const rendreHdri = async (nom, cols, W, H, t, cartes, bref) => {
  const p = page(nom);
  await p.setViewportSize({ width: W, height: H });
  const tmp = path.join(os.tmpdir(), `banniere-${nom}.html`);
  fs.writeFileSync(tmp, pageHdri(cols, W, H, t, cartes, bref));
  await p.goto(pathToFileURL(tmp).href, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: `src/assets/bannieres/${nom}.jpg`, type: 'jpeg', quality: 90 });
  console.log(`src/assets/bannieres/${nom}.jpg`);
};
for (let k = 0; k < looksHdri.length; k++) {
  await rendreHdri(`${nom('hdri', k)}-paysage`, 2, 2400, 1430, 68, looksHdri[k]);
  await rendreHdri(`${nom('hdri', k)}-portrait`, 1, 1200, HAUT, 88, looksHdri[k], true);
  await rendreHdri(`${nom('hdri', k)}-portrait-court`, 1, 1200, COURT, 84, looksHdri[k], true);
}
await b.close();
