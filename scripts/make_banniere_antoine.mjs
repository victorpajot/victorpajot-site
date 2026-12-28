// Bannière Antoine VIT de l'accueil : une seule capture de son site, plein cadre (choix de Victor, 2026-12-28).
// Ordinateur : page en largeur 1536 ; téléphone : version mobile du site, pour que rien ne soit coupé.
// Usage : NODE_PATH=$(npm root -g) node scripts/make_banniere_antoine.mjs
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'); // Playwright installé globalement
import sharp from 'sharp';

const PAGE = 'https://www.antoine-vit.com/making-of-pastels/';
// suffixe, taille de l'image, largeur de la page affichée
const FORMATS = [['paysage', 3840, 2288, 1536], ['portrait', 1500, 2440, 420], ['portrait-court', 1500, 2070, 420]];

const b = await chromium.launch();
for (const [suffixe, W, H, largeur] of FORMATS) {
  const echelle = W / largeur, mobile = largeur < 800;
  const c = await b.newContext({ viewport: { width: largeur, height: Math.ceil(H / echelle) + 1 }, deviceScaleFactor: echelle, isMobile: mobile, hasTouch: mobile });
  const p = await c.newPage();
  await p.goto(PAGE, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(1500); // fondus d'apparition des images
  const dst = `src/assets/bannieres/antoine-vit-${suffixe}.jpg`;
  await sharp(await p.screenshot()).resize(W, H, { fit: 'cover', position: 'top' }).jpeg({ quality: 88, progressive: true, mozjpeg: true }).toFile(dst);
  console.log(dst, W, H);
  await c.close();
}
await b.close();
