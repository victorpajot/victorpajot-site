// Fabrique l'aperçu de partage et les icônes du site, aux couleurs et aux polices du site.
//   public/partage.jpg           1200 x 630, affiché quand on partage un lien (LinkedIn, messageries…)
//   public/apple-touch-icon.png  180 x 180, icône sur l'écran d'accueil des téléphones
//   public/favicon.ico           32 x 32, pour les navigateurs qui ne lisent pas favicon.svg
// Usage : NODE_PATH=$(npm root -g) node scripts/make_share.mjs
import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
const { chromium } = createRequire(import.meta.url)('playwright'); // Playwright installé globalement

const url = (p) => pathToFileURL(path.resolve(p)).href;
const ampoule = (taille, verre = '#F2C94C') => `<svg viewBox="0 0 24 24" width="${taille}" height="${taille}" fill="none" stroke-linecap="round" stroke-linejoin="round">
  <path d="M12 2.6a6.6 6.6 0 0 0-3.9 11.9c.7.5 1.1 1.3 1.1 2.1v.6h5.6v-.6c0-.8.4-1.6 1.1-2.1A6.6 6.6 0 0 0 12 2.6Z" fill="${verre}" stroke="${verre}" stroke-width="1.2"/>
  <path d="M10.2 11.2l1 1.2 .8-1.2 .8 1.2 1-1.2M12 12.4v4.8" stroke="#0E1020" stroke-width="1.1"/>
  <path d="M9.4 19.4h5.2M10.2 21.7h3.6" stroke="#F2ECD8" stroke-width="1.6"/></svg>`;
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: B; font-weight: 500 800; src: url(${url('public/fonts/bricolage-grotesque-500-800.woff2')}); }
@font-face { font-family: M; font-weight: 500 700; src: url(${url('public/fonts/jetbrains-mono-500-700.woff2')}); }
html, body { margin: 0; width: 1200px; height: 630px; }
body { box-sizing: border-box; padding: 76px 84px; display: flex; flex-direction: column; justify-content: space-between;
  background: radial-gradient(90% 120% at 82% 18%, #1D2340 0%, #0E1020 62%); color: #F2ECD8; }
.haut { display: flex; align-items: center; justify-content: space-between; }
.k { font: 700 22px/1 M; letter-spacing: .16em; text-transform: uppercase; color: #F2C94C; }
h1 { margin: 0; font: 800 124px/1 B; letter-spacing: .05em; text-transform: uppercase; }
h1 b { font-weight: inherit; color: #F2C94C; }
.r { margin-top: 26px; font: 700 26px/1 M; letter-spacing: .12em; text-transform: uppercase; color: #A9ACC8; }
.bas { display: flex; gap: 14px; font: 700 21px/1 M; letter-spacing: .1em; text-transform: uppercase; }
.bas span { padding: 13px 20px; border: 2px solid #2C3358; border-radius: 999px; color: #F2ECD8; background: #151A30; }
</style></head><body>
<div class="haut"><span class="k">Lighting Supervisor</span>${ampoule(92)}</div>
<div><h1>Victor <b>Pajot</b></h1><div class="r">Illumination Studio Paris</div></div>
<div class="bas"><span>Films</span><span>Masterclass</span><span>Projets</span><span>Photos</span></div>
</body></html>`;

const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
const tmp = path.join(os.tmpdir(), 'partage.html');
fs.writeFileSync(tmp, html);
await p.goto(pathToFileURL(tmp).href, { waitUntil: 'load' });
await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: 'public/partage.jpg', type: 'jpeg', quality: 90 });
await b.close();
console.log('public/partage.jpg');

// Icônes, à partir de public/favicon.svg.
const svg = fs.readFileSync('public/favicon.svg');
// Icône de téléphone : fond plein (le système arrondit lui-même les coins).
const plein = Buffer.from(svg.toString().replace('rx="14"', 'rx="0"'));
await sharp(plein, { density: 400 }).resize(180, 180).png().toFile('public/apple-touch-icon.png');
console.log('public/apple-touch-icon.png');
// favicon.ico : un PNG 32 x 32 dans une enveloppe ICO (format accepté par tous les navigateurs actuels).
const png = await sharp(svg, { density: 400 }).resize(32, 32).png().toBuffer();
const ico = Buffer.alloc(22);
ico.writeUInt16LE(0, 0); ico.writeUInt16LE(1, 2); ico.writeUInt16LE(1, 4);
ico.writeUInt8(32, 6); ico.writeUInt8(32, 7); ico.writeUInt8(0, 8); ico.writeUInt8(0, 9);
ico.writeUInt16LE(1, 10); ico.writeUInt16LE(32, 12); ico.writeUInt32LE(png.length, 14); ico.writeUInt32LE(22, 18);
fs.writeFileSync('public/favicon.ico', Buffer.concat([ico, png]));
console.log('public/favicon.ico');
