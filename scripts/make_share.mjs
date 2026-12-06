// Fabrique public/partage.jpg (1200 × 630), l'aperçu affiché quand on partage un lien du site.
// Usage : node scripts/make_share.mjs
import sharp from 'sharp';
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs>
    <radialGradient id="h" cx="0.7" cy="0.35" r="0.6"><stop offset="0" stop-color="#ffe9c4" stop-opacity=".55"/><stop offset=".12" stop-color="#f0b45a" stop-opacity=".22"/><stop offset="1" stop-color="#07080c" stop-opacity="0"/></radialGradient>
    <linearGradient id="s" x1="0" x2="1"><stop offset="0" stop-color="#8cc6ff" stop-opacity="0"/><stop offset=".7" stop-color="#cfe6ff" stop-opacity=".9"/><stop offset="1" stop-color="#8cc6ff" stop-opacity="0"/></linearGradient>
  </defs>
  <rect width="1200" height="630" fill="#07080c"/>
  <rect width="1200" height="630" fill="url(#h)"/>
  <rect x="0" y="219" width="1200" height="3" fill="url(#s)"/>
  <circle cx="840" cy="220" r="10" fill="#fff6e4"/>
  <circle cx="560" cy="430" r="40" fill="#8cc6ff" opacity=".06"/>
  <circle cx="420" cy="520" r="16" fill="#f0b45a" opacity=".12"/>
  <text x="80" y="380" font-family="Georgia, serif" font-size="110" fill="#ece8df" font-weight="300">Victor <tspan fill="#f0b45a" font-style="italic">Pajot</tspan></text>
  <text x="84" y="450" font-family="monospace" font-size="24" letter-spacing="6" fill="#a3a2a8">LIGHTING SUPERVISOR · ILLUMINATION STUDIO PARIS</text>
</svg>`;
await sharp(Buffer.from(svg)).jpeg({ quality: 86 }).toFile('public/partage.jpg');
console.log('public/partage.jpg');
