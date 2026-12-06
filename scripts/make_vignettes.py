"""Vignettes 16:9 des masterclass (page Masterclass), qui passent en fondu sur chaque tuile.
Configuration : src/data/vignettes.json, une liste d'images par masterclass, dans l'ordre :
  {"slide": N, "crop": [x0, y0, x1, y1]}        un slide du lecteur, recadré (fractions)
  {"anim": "anim-xxx.webp", "frame": -1}         une image d'un GIF du lecteur (-1 = dernière)
  {"pptx": N, "pic": 0, "frame": -1}             la plus grande image (pic 0) du slide N du PPTX
                                                 d'origine, en pleine définition (--pptx requis)
  {"pile": [ … ]}                                plusieurs des précédentes empilées
  "crop" est possible partout.
Usage : python3 scripts/make_vignettes.py [--pptx <slug>=<fichier.pptx> …]
Sortie : public/masterclass/<slug>/vignette-<i>.webp (960x540) et vignette-<i>-480.webp,
plus scripts/sources/vignettes/<slug>-<i>.webp en haute définition (jusqu'à 1920x1080, jamais agrandie),
qui sert aux bannières de l'accueil (scripts/make_bannieres_cartes.mjs) et n'est pas publiée."""
import io
import json
import sys
from pathlib import Path
from PIL import Image, ImageOps, ImageSequence

ROOT = Path(__file__).resolve().parent.parent
HD = ROOT / 'scripts/sources/vignettes'
HD.mkdir(parents=True, exist_ok=True)
cfg = json.loads((ROOT / 'src/data/vignettes.json').read_text())
pptx = dict(a.split('=', 1) for a in sys.argv[1:] if '=' in a)


def frame_of(im, n):
    frames = [f.convert('RGB').copy() for f in ImageSequence.Iterator(im)]
    return frames[n]


def pictures(path, slide):
    from pptx import Presentation
    from pptx.enum.shapes import MSO_SHAPE_TYPE

    def walk(shapes):
        for s in shapes:
            if s.shape_type == MSO_SHAPE_TYPE.GROUP:
                yield from walk(s.shapes)
            elif s.shape_type == MSO_SHAPE_TYPE.PICTURE:
                yield s
    sl = Presentation(path).slides[slide - 1]
    return sorted(walk(sl.shapes), key=lambda s: -(s.width * s.height))


def source(d, slug, p):
    if 'pile' in p:
        parts = [source(d, slug, q) for q in p['pile']]
        w = min(q.width for q in parts)
        parts = [q.resize((w, round(q.height * w / q.width)), Image.LANCZOS) for q in parts]
        im = Image.new('RGB', (w, sum(q.height for q in parts) + 6 * (len(parts) - 1)), (12, 14, 26))
        y = 0
        for q in parts:
            im.paste(q, (0, y)); y += q.height + 6
    elif 'anim' in p:
        im = frame_of(Image.open(d / p['anim']), p.get('frame', 0))
    elif 'pptx' in p:
        pic = pictures(pptx[slug], p['pptx'])[p.get('pic', 0)]
        im = frame_of(Image.open(io.BytesIO(pic.image.blob)), p.get('frame', 0))
    else:
        im = Image.open(d / f"{p['slide']:02d}.webp").convert('RGB')
    if 'crop' in p:
        W, H = im.size
        c = p['crop']
        im = im.crop((int(c[0] * W), int(c[1] * H), int(c[2] * W), int(c[3] * H)))
    return im


for slug, items in cfg.items():
    if slug.startswith('_'):
        continue
    d = ROOT / 'public/masterclass' / slug
    for old in d.glob('vignette*.webp'):
        old.unlink()
    for i, p in enumerate(items, 1):
        if 'pptx' in p and slug not in pptx:
            sys.exit(f'{slug} : --pptx {slug}=<fichier> requis')
        src = source(d, slug, p)
        w = min(1920, src.width, src.height * 16 // 9)
        ImageOps.fit(src, (w, w * 9 // 16), Image.LANCZOS).save(HD / f'{slug}-{i}.webp', quality=90)
        im = ImageOps.fit(src, (960, 540), Image.LANCZOS)
        im.save(d / f'vignette-{i}.webp', quality=84)
        im.resize((480, 270), Image.LANCZOS).save(d / f'vignette-{i}-480.webp', quality=82)
    print(slug, len(items))
