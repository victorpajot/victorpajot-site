// Produit public/files/cv-victor-pajot-fr.pdf et -en.pdf en imprimant la page /cv/.
// Usage : npm run build && node scripts/make_cv.mjs   (puis re-build pour les inclure dans dist/)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'); // Playwright installé globalement
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const dist = path.resolve('dist');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.png': 'image/png' };
const srv = http.createServer((req, res) => {
  let f = path.join(dist, decodeURIComponent(req.url.split('?')[0]));
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': types[path.extname(f)] ?? 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(0);
const port = srv.address().port;
const b = await chromium.launch();
const p = await b.newPage();
for (const lang of ['fr', 'en']) {
  await p.goto(`http://localhost:${port}/cv/?lang=${lang}`, { waitUntil: 'networkidle' });
  await p.emulateMedia({ media: 'print' });
  await p.evaluate(() => document.fonts.ready);   // Lato et Oxygen chargées avant l'impression
  await p.pdf({ path: `public/files/cv-victor-pajot-${lang}.pdf`, format: 'A4', printBackground: true, preferCSSPageSize: true, scale: 0.86 });
  console.log(`public/files/cv-victor-pajot-${lang}.pdf`);
}
await b.close();
srv.close();
