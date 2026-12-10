"""Bannières de l'accueil faites de captures de sites : une bannière par élément (Ray tracing côté
Ressources, Alpha Lyca et Antoine VIT côté Projets), deux looks chacune.
Usage : python3 scripts/make_bannieres_captures.py
Sources : captures 1920 x 1080 de scripts/sources/{cours,projets}/<slug>/N.webp.
Sortie : src/assets/bannieres/<nom>[-2]-{paysage,portrait,portrait-court}.jpg, mêmes formats que make_bannieres.py.
Bord à bord : quatre captures en 2 x 2 (ou une grande et deux petites), filet fin entre elles.
Téléphone : les captures empilées (trois dans le format haut, deux dans le format court)."""
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'src/assets/bannieres'
FOND = (12, 14, 26)
PAYSAGE, HAUT, COURT = (3840, 2288), (1500, 2440), (1500, 2070)
FILET = 26

# nom de fichier, dossier source, cadrage vertical (0 = haut de la capture, 0.5 = centre), captures par look.
# Ray tracing : cadré au centre, où se trouve le rendu. Antoine VIT : captures 1 à 3 (la 4, Expositions, est terne).
BANNIERES = [
    ('raytracing', 'cours/raytracing', 0.5, [[1, 2, 3, 4], [3, 4, 2, 1]]),
    ('alphalyca', 'projets/alphalyca', 0.0, [[1, 2, 3, 4], [5, 6, 1, 3]]),
    ('antoine-vit', 'projets/antoine-vit', 0.0, [[1, 2, 3], [3, 1, 2]]),
]


def capture(dossier, n):
    return Image.open(ROOT / f'scripts/sources/{dossier}/{n}.webp').convert('RGB')


def case(out, im, box, cy):
    x0, y0, x1, y1 = box
    out.paste(ImageOps.fit(im, (x1 - x0, y1 - y0), Image.LANCZOS, centering=(0.5, cy)), (x0, y0))


def paysage(ims, cy):
    W, H = PAYSAGE
    out = Image.new('RGB', PAYSAGE, FOND)
    mx, my = (W - FILET) // 2, (H - FILET) // 2
    if len(ims) >= 4:
        boxes = [(0, 0, mx, my), (mx + FILET, 0, W, my), (0, my + FILET, mx, H), (mx + FILET, my + FILET, W, H)]
    else:  # une grande capture à gauche, deux petites à droite
        g = round(W * 0.62)
        boxes = [(0, 0, g, H), (g + FILET, 0, W, my), (g + FILET, my + FILET, W, H)]
    for im, b in zip(ims, boxes):
        case(out, im, b, cy)
    return out


def pile(ims, taille, n, cy):
    W, H = taille
    out = Image.new('RGB', taille, FOND)
    ys = [round(k * (H + FILET) / n) for k in range(n + 1)]
    for k in range(n):
        case(out, ims[k % len(ims)], (0, ys[k], W, ys[k + 1] - FILET), cy)
    return out


for nom, dossier, cy, looks in BANNIERES:
    for k, numeros in enumerate(looks):
        ims = [capture(dossier, n) for n in numeros]
        base = nom if k == 0 else f'{nom}-{k + 1}'
        for suffixe, im in (('paysage', paysage(ims, cy)), ('portrait', pile(ims, HAUT, 3, cy)), ('portrait-court', pile(ims, COURT, 2, cy))):
            dst = OUT / f'{base}-{suffixe}.jpg'
            im.save(dst, quality=86, optimize=True, progressive=True)
            print(dst.relative_to(ROOT), im.size)
