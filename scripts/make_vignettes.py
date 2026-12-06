"""Vignettes 16:9 des masterclass (page Ressources), d'après src/data/vignettes.json.
Source : public/masterclass/<slug>/NN.webp (produit par make_masterclass.py).
Sortie : public/masterclass/<slug>/vignette.webp (960x540) et vignette-480.webp."""
import json
from pathlib import Path
from PIL import Image, ImageSequence

ROOT = Path(__file__).resolve().parent.parent
def source(d, p):
    if 'anim' in p:
        frames = [f.convert('RGB').copy() for f in ImageSequence.Iterator(Image.open(d / p['anim']))]
        return frames[p.get('frame', 0)]
    return Image.open(d / f"{p['slide']:02d}.webp").convert('RGB')


def cut(im, c):
    W, H = im.size
    return im.crop((int(c[0] * W), int(c[1] * H), int(c[2] * W), int(c[3] * H)))


cfg = json.loads((ROOT / 'src/data/vignettes.json').read_text())
for slug, v in cfg.items():
    if slug.startswith('_'):
        continue
    d = ROOT / 'public/masterclass' / slug
    if 'pile' in v:
        parts = [cut(source(d, p), p['crop']) for p in v['pile']]
        w = min(p.width for p in parts)
        parts = [p.resize((w, round(p.height * w / p.width)), Image.LANCZOS) for p in parts]
        G = 6
        im = Image.new('RGB', (w, sum(p.height for p in parts) + G * (len(parts) - 1)), (12, 14, 26))
        y = 0
        for p in parts:
            im.paste(p, (0, y)); y += p.height + G
    else:
        im = cut(source(d, v), v['crop'])
    # recadrage « cover » en 16:9 autour du centre
    w, h = im.size
    if w / h > 16 / 9:
        nw = int(h * 16 / 9); im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
    else:
        nh = int(w * 9 / 16); im = im.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
    im.resize((960, 540), Image.LANCZOS).save(d / 'vignette.webp', quality=84)
    im.resize((480, 270), Image.LANCZOS).save(d / 'vignette-480.webp', quality=82)
    print(slug, 'ok')
