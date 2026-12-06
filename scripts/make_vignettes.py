"""Vignettes 16:9 des masterclass (page Ressources), d'après src/data/vignettes.json.
Source : public/masterclass/<slug>/NN.webp (produit par make_masterclass.py).
Sortie : public/masterclass/<slug>/vignette.webp (960x540) et vignette-480.webp."""
import json
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
cfg = json.loads((ROOT / 'src/data/vignettes.json').read_text())
for slug, v in cfg.items():
    if slug.startswith('_'):
        continue
    d = ROOT / 'public/masterclass' / slug
    im = Image.open(d / f"{v['slide']:02d}.webp").convert('RGB')
    W, H = im.size
    x0, y0, x1, y1 = v['crop']
    im = im.crop((int(x0 * W), int(y0 * H), int(x1 * W), int(y1 * H)))
    # recadrage « cover » en 16:9 autour du centre
    w, h = im.size
    if w / h > 16 / 9:
        nw = int(h * 16 / 9); im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
    else:
        nh = int(w * 9 / 16); im = im.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
    im.resize((960, 540), Image.LANCZOS).save(d / 'vignette.webp', quality=84)
    im.resize((480, 270), Image.LANCZOS).save(d / 'vignette-480.webp', quality=82)
    print(slug, 'ok')
