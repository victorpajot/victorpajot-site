// Bannière « Filmographie » de l'accueil (src/assets/bannieres/filmographie.jpg) :
// les affiches de src/assets/films/ côte à côte, format 5:2, en deux rangées
// décalées, fondues dans le fond sur les bords. À relancer après l'ajout d'une affiche :  node scripts/make_banners.mjs
// (La bannière « Projets » est une capture de l'accueil d'alphalyca.com, faite à la main.)
import sharp from 'sharp';
import { readdirSync, existsSync } from 'node:fs';

const W = 2400, H = 960;           // 5:2
const ordre = ['despicable-me-4', 'sing-thriller', 'sing-2', 'the-grinch', 'minions-and-monsters', 'sing', 'minions', 'despicable-me-2', 'the-lorax'];
const dispo = readdirSync('src/assets/films').filter((f) => /\.jpg$/.test(f)).map((f) => f.replace(/\.\w+$/, ''));
const films = ordre.filter((s) => dispo.includes(s));

// Deux rangées décalées (mur d'affiches) : la seconde reprend les films dans un autre ordre.
const gap = 16, m = 32, ph = Math.round((H - 3 * m) / 2), pw = Math.round(ph * 2 / 3);
const rangee = films.length * pw + (films.length - 1) * gap;
// Pas de doublon : la première rangée montre les affiches principales, la seconde une
// autre version de chaque film (src/assets/films/variantes/<slug>-1.jpg), dans un autre ordre.
const variante = (s) => (existsSync(`src/assets/films/variantes/${s}-1.jpg`) ? `variantes/${s}-1` : null);
const second = [...films.slice(4), ...films.slice(0, 4)].map(variante).filter(Boolean);
const rangs = [
  { liste: films, x: Math.round((W - rangee) / 2) - Math.round(pw / 4), y: m },
  { liste: second, x: Math.round((W - (second.length * pw + (second.length - 1) * gap)) / 2) + Math.round(pw / 4), y: 2 * m + ph },
];
const masque = Buffer.from(`<svg width="${pw}" height="${ph}"><rect width="100%" height="100%" rx="16" fill="#fff"/></svg>`);
const tiles = (await Promise.all(rangs.flatMap((r) => r.liste.map(async (s, i) => ({
  input: await sharp(`src/assets/films/${s}.jpg`).resize(pw, ph, { fit: 'cover' }).composite([{ input: masque, blend: 'dest-in' }]).png().toBuffer(),
  left: r.x + i * (pw + gap), top: r.y,
}))))).filter((x) => x.left > -pw && x.left < W);

// sharp refuse les tuiles qui débordent : on les recadre à la main.
const clipped = await Promise.all(tiles.map(async (t) => {
  if (t.left >= 0 && t.left + pw <= W) return t;
  const l = Math.max(0, -t.left), w = Math.min(pw - l, W - Math.max(0, t.left));
  return { input: await sharp(t.input).extract({ left: l, top: 0, width: w, height: ph }).png().toBuffer(), left: Math.max(0, t.left), top: t.top };
}));

const fondu = Buffer.from(`<svg width="${W}" height="${H}"><defs>
  <linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#0E1020" stop-opacity=".95"/><stop offset=".18" stop-color="#0E1020" stop-opacity="0"/><stop offset=".82" stop-color="#0E1020" stop-opacity="0"/><stop offset="1" stop-color="#0E1020" stop-opacity=".95"/></linearGradient>
  </defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`);

await sharp({ create: { width: W, height: H, channels: 3, background: '#151A30' } })
  .composite([...clipped, { input: fondu }])
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile('src/assets/bannieres/filmographie.jpg');
console.log('src/assets/bannieres/filmographie.jpg', films.length, 'affiches');
