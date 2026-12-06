"""Bannières de l'accueil, en deux formats : paysage (ordinateur) et portrait (téléphone).
Usage : python3 scripts/make_bannieres.py
Chaque rubrique a deux looks (<rubrique> et <rubrique>-2), affichés l'un après l'autre.
Sortie : src/assets/bannieres/<rubrique>-paysage.jpg (2400 x 1700) et -portrait.jpg (1200 x 2000).
Mosaïques en colonnes décalées, sur le principe du mur d'affiches."""
import glob
from pathlib import Path
from PIL import Image, ImageDraw, ImageOps

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'src/assets/bannieres'
FOND = (12, 14, 26)
PAYSAGE, PORTRAIT = (2400, 1700), (1200, 2000)


def charger(f):
    return ImageOps.exif_transpose(Image.open(f)).convert('RGB')


def mosaique(images, taille, cols, ratio, gap=18, decalage=0.5, marge=18):
    """Colonnes de vignettes au ratio donné (largeur/hauteur), une colonne sur deux décalée vers le haut."""
    W, H = taille
    w = (W - 2 * marge - (cols - 1) * gap) / cols
    h = w / ratio
    out = Image.new('RGB', taille, FOND)
    k = 0
    for c in range(cols):
        x = round(marge + c * (w + gap))
        y = marge - (h + gap) * decalage * (c % 2 if cols > 1 else 1)
        while y < H:
            im = ImageOps.fit(images[k % len(images)], (round(w), round(h)), Image.LANCZOS)
            masque = Image.new('L', im.size, 0)
            from PIL import ImageDraw
            ImageDraw.Draw(masque).rounded_rectangle([0, 0, im.size[0] - 1, im.size[1] - 1], radius=round(w * 0.035), fill=255)
            out.paste(im, (x, round(y)), masque)
            y += h + gap
            k += 1
    return out


def ecrire(nom, paysage, portrait):
    for suffixe, im in (('paysage', paysage), ('portrait', portrait)):
        dst = OUT / f'{nom}-{suffixe}.jpg'
        im.save(dst, quality=86, optimize=True, progressive=True)
        print(dst.relative_to(ROOT), im.size)


# Films : une affiche par film, sans doublon, dans l'ordre de src/data/films.ts.
# Paysage : grille 5 x 2 (9 films + la tuile Mac Guff). Portrait : grille 3 x 3 (les 9 films).
# Affichées en « contain » (ajuste dans src/data/bannieres.ts) : aucune affiche coupée.
import re
# Lignes commentées de films.ts ignorées (films retirés du site), ainsi que les films sans affiche.
actives = [l for l in (ROOT / 'src/data/films.ts').read_text().splitlines() if not l.lstrip().startswith('//')]
slugs = [s for s in re.findall(r"slug: '([^']+)'", '\n'.join(actives)) if (ROOT / f'src/assets/films/{s}.jpg').exists()]
def affiche(s, variante=0):
    """Affiche principale, ou sa variante N (src/assets/films/variantes/<slug>-N.jpg) si elle existe."""
    v = ROOT / f'src/assets/films/variantes/{s}-{variante}.jpg'
    return charger(v if variante and v.exists() else ROOT / f'src/assets/films/{s}.jpg')
longs = [s for s in slugs if s != 'mac-guff-ligne']


def grille(liste, cols, largeur, variante=0, gap=20, marge=24):
    w = (largeur - 2 * marge - (cols - 1) * gap) // cols
    h = w * 3 // 2
    rangs = -(-len(liste) // cols)
    out = Image.new('RGB', (largeur, 2 * marge + rangs * h + (rangs - 1) * gap), (21, 26, 48))
    for k, s in enumerate(liste):
        im = ImageOps.fit(affiche(s, variante), (w, h), Image.LANCZOS)
        masque = Image.new('L', im.size, 0)
        ImageDraw.Draw(masque).rounded_rectangle([0, 0, w - 1, h - 1], radius=round(w * 0.04), fill=255)
        out.paste(im, (marge + (k % cols) * (w + gap), marge + (k // cols) * (h + gap)), masque)
    return out


ecrire('filmographie', grille(longs + ['mac-guff-ligne'], 5, 2400), grille(longs, 3, 1200))
# Second look : les mêmes films avec leur autre affiche.
ecrire('filmographie-2', grille(longs + ['mac-guff-ligne'], 5, 2400, 1), grille(longs, 3, 1200, 1))

# Ressources et Projets : cartes titrées, voir scripts/make_bannieres_cartes.mjs.

# Photos : Mafate en paysage, une photo verticale en portrait.
ecrire('photos', ImageOps.fit(charger(ROOT / 'src/assets/photos/mafate.jpg'), PAYSAGE, Image.LANCZOS, centering=(0.5, 0.45)),
       ImageOps.fit(charger(ROOT / 'src/assets/photos/heure-bleue.jpg'), PORTRAIT, Image.LANCZOS))
# Second look : une autre photo.
ecrire('photos-2', ImageOps.fit(charger(ROOT / 'src/assets/photos/tortue.jpg'), PAYSAGE, Image.LANCZOS),
       ImageOps.fit(charger(ROOT / 'src/assets/photos/coucher-soleil-filaos.jpg'), PORTRAIT, Image.LANCZOS))
