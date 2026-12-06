#!/usr/bin/env python3
"""Lecteur de slides d'une masterclass, à partir de deux exports Google Slides.

    python3 scripts/make_masterclass.py <slug> <export.pdf> <export.pptx>

- Le PDF donne l'image nette de chaque slide (rendue en WebP, 1920 et 960 px de large).
- Le PPTX donne les GIF animés et leur position exacte : ils sont convertis en WebP animé
  (plus léger) et replacés par-dessus le slide dans le lecteur.
Sortie : public/masterclass/<slug>/ (images) et src/data/slides/<slug>.json (description).
Nécessite : pdftoppm (poppler), python-pptx, Pillow.
"""
import io, json, os, shutil, subprocess, sys, tempfile
from pptx import Presentation
from pptx.enum.shapes import MSO_SHAPE_TYPE
from PIL import Image

A = '{http://schemas.openxmlformats.org/drawingml/2006/main}'


def pictures(shapes, ox=0.0, oy=0.0, sx=1.0, sy=1.0):
    """Images d'un slide, groupes compris, en coordonnées du slide."""
    for sh in shapes:
        if sh.shape_type == MSO_SHAPE_TYPE.GROUP:
            x = sh._element.grpSpPr.find(A + 'xfrm')
            off, ext, choff, chext = (x.find(A + t) for t in ('off', 'ext', 'chOff', 'chExt'))
            gx = int(ext.get('cx')) / max(1, int(chext.get('cx')))
            gy = int(ext.get('cy')) / max(1, int(chext.get('cy')))
            yield from pictures(sh.shapes,
                                ox + (int(off.get('x')) - int(choff.get('x')) * gx) * sx,
                                oy + (int(off.get('y')) - int(choff.get('y')) * gy) * sy, sx * gx, sy * gy)
        elif sh.shape_type == MSO_SHAPE_TYPE.PICTURE:
            yield sh, ox + sh.left * sx, oy + sh.top * sy, sh.width * sx, sh.height * sy


def gif_to_webp(blob, dest, max_w):
    im = Image.open(io.BytesIO(blob))
    frames, durations = [], []
    for i in range(im.n_frames):
        im.seek(i)
        f = im.convert('RGBA')
        if f.width > max_w:
            f = f.resize((max_w, round(f.height * max_w / f.width)), Image.LANCZOS)
        frames.append(f)
        durations.append(im.info.get('duration', 100) or 100)
    frames[0].save(dest, format='WEBP', save_all=True, append_images=frames[1:], duration=durations,
                   loop=0, quality=80, method=6)


def main(slug, pdf, pptx):
    out = os.path.join('public', 'masterclass', slug)
    shutil.rmtree(out, ignore_errors=True)
    os.makedirs(out)
    # Slides : 1920 px (720 pt à 192 dpi) puis 960 px.
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(['pdftoppm', '-r', '192', '-png', pdf, os.path.join(tmp, 'p')], check=True)
        pages = sorted(os.listdir(tmp))
        for n, name in enumerate(pages, 1):
            im = Image.open(os.path.join(tmp, name)).convert('RGB')
            im.save(os.path.join(out, f'{n:02d}.webp'), quality=82, method=6)
            im.resize((960, round(im.height * 960 / im.width)), Image.LANCZOS).save(
                os.path.join(out, f'{n:02d}-960.webp'), quality=80, method=6)
        ratio = im.width / im.height
    # GIF animés du PPTX.
    p = Presentation(pptx)
    W, H = p.slide_width, p.slide_height
    slides = [{'gifs': []} for _ in range(len(pages))]
    done = {}
    for i, slide in enumerate(p.slides):
        if i >= len(slides):
            break
        for sh, x, y, w, h in pictures(slide.shapes):
            img = sh.image
            if img.ext.lower() != 'gif' or getattr(Image.open(io.BytesIO(img.blob)), 'n_frames', 1) < 2:
                continue
            name = f'anim-{img.sha1[:10]}.webp'
            if name not in done:
                # Largeur utile : celle de l'image à l'écran pour un slide de 1920 px, recadrage compris.
                visible = max(0.05, 1 - sh.crop_left - sh.crop_right)
                gif_to_webp(img.blob, os.path.join(out, name), min(1920, round(w / W * 1920 / visible)))
                done[name] = True
            slides[i]['gifs'].append({
                'src': name,
                'x': round(x / W, 5), 'y': round(y / H, 5), 'w': round(w / W, 5), 'h': round(h / H, 5),
                'crop': [round(c, 5) for c in (sh.crop_left, sh.crop_top, sh.crop_right, sh.crop_bottom)],
            })
    os.makedirs(os.path.join('src', 'data', 'slides'), exist_ok=True)
    with open(os.path.join('src', 'data', 'slides', f'{slug}.json'), 'w') as f:
        json.dump({'ratio': round(ratio, 5), 'slides': slides}, f, indent=1)
    size = sum(os.path.getsize(os.path.join(out, n)) for n in os.listdir(out))
    print(f'{slug} : {len(pages)} slides, {len(done)} animations, {size / 1e6:.1f} Mo')


if __name__ == '__main__':
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    main(*sys.argv[1:])
