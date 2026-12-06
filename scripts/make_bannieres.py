"""Bannières de l'accueil, en deux formats : paysage (ordinateur) et portrait (téléphone).
Usage : python3 scripts/make_bannieres.py
Sortie : src/assets/bannieres/<rubrique>-paysage.jpg (2400 x 1700) et -portrait.jpg (1200 x 2000).
Mosaïques en colonnes décalées, sur le principe du mur d'affiches."""
import glob
from pathlib import Path
from PIL import Image, ImageOps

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


# Films : affiches (et variantes) des films.
# (sans la mosaïque Mac Guff, trop chargée à cette taille)
garder = lambda f: 'mac-guff' not in f
affiches = [charger(f) for f in sorted(glob.glob(str(ROOT / 'src/assets/films/*.jpg'))) if garder(f)]
variantes = [charger(f) for f in sorted(glob.glob(str(ROOT / 'src/assets/films/variantes/*.jpg'))) if garder(f)]
films = [x for pair in zip(affiches, variantes[::3]) for x in pair] + affiches
ecrire('filmographie', mosaique(films, PAYSAGE, 5, 2 / 3), mosaique(films[5:], PORTRAIT, 2, 2 / 3))

# Ressources et Projets : cartes titrées, voir scripts/make_bannieres_cartes.mjs.

# Photos : Mafate en paysage, une photo verticale en portrait.
ecrire('photos', ImageOps.fit(charger(ROOT / 'src/assets/photos/mafate.jpg'), PAYSAGE, Image.LANCZOS, centering=(0.5, 0.45)),
       ImageOps.fit(charger(ROOT / 'src/assets/photos/heure-bleue.jpg'), PORTRAIT, Image.LANCZOS))
