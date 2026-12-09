"""HDRI de la page Masterclass : copie des EXR et aperçus.
Usage : python3 scripts/make_hdri.py <dossier des EXR>
(pip install OpenEXR numpy pillow)

Pour chaque entrée de src/data/hdri.ts, lit <dossier>/<source> (EXR latlong) et produit :
  public/files/hdri/<slug>.exr          copie à l'octet près de l'original (téléchargement et visionneuse)
  public/hdri/<slug>.webp               aperçu latlong 960x480, et <slug>-480.webp
  src/data/hdri-infos.json              résolution, poids, luminance max, dynamique en EV
Aperçu : exposition réglée pour poser la luminance médiane sur 0,18 (+ réglage `ev` de hdri.ts),
puis courbe ACES (approximation de Narkowicz) et OETF sRGB."""
import json
import re
import shutil
import sys
from pathlib import Path

import numpy as np
import OpenEXR
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
src = Path(sys.argv[1])
ts = (ROOT / 'src/data/hdri.ts').read_text()
entries = re.findall(r"slug: '([^']+)', source: '([^']+)'(?:, ev: (-?[\d.]+))?", ts)
(ROOT / 'public/files/hdri').mkdir(parents=True, exist_ok=True)
(ROOT / 'public/hdri').mkdir(parents=True, exist_ok=True)
REC709 = np.array([0.2126, 0.7152, 0.0722])


def aces(x):
    return np.clip((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0, 1)


def srgb(x):
    return np.where(x <= 0.0031308, 12.92 * x, 1.055 * np.power(x, 1 / 2.4) - 0.055)


infos = {}
for slug, source, ev in entries:
    f = src / source
    channels = OpenEXR.File(str(f)).parts[0].channels
    px = next(iter(channels.values())).pixels if len(channels) == 1 else np.stack([channels[c].pixels for c in 'RGB'], -1)
    rgb = px[..., :3].astype(np.float32)
    h, w = rgb.shape[:2]
    lum = rgb @ REC709
    expo = 0.18 / max(float(np.median(lum)), 1e-4) * 2 ** float(ev or 0)
    img = (srgb(aces(rgb * expo)) * 255 + 0.5).astype(np.uint8)
    big = Image.fromarray(img).resize((960, 480), Image.LANCZOS)
    big.save(ROOT / f'public/hdri/{slug}.webp', quality=86, method=6)
    big.resize((480, 240), Image.LANCZOS).save(ROOT / f'public/hdri/{slug}-480.webp', quality=84, method=6)
    shutil.copyfile(f, ROOT / f'public/files/hdri/{slug}.exr')
    lo = max(float(np.percentile(lum, 0.5)), 1e-4)
    infos[slug] = {
        'width': w, 'height': h, 'bytes': f.stat().st_size,
        'max': round(float(lum.max()), 1), 'ev': round(float(np.log2(lum.max() / lo)), 1),
        'expo': round(float(np.log2(expo)), 2),
    }
    print(slug, infos[slug])

(ROOT / 'src/data/hdri-infos.json').write_text(json.dumps(infos, indent=2) + '\n')
