"""Bannières de l'accueil, en deux formats : paysage (ordinateur) et portrait (téléphone).
Usage : python3 scripts/make_bannieres.py
Chaque rubrique a deux looks (<rubrique> et <rubrique>-2), affichés l'un après l'autre.
Sortie : src/assets/bannieres/<rubrique>-paysage.jpg (2400 x 1430) et -portrait.jpg (1200 x 2000).
Mosaïques en colonnes décalées, sur le principe du mur d'affiches."""
import glob
from pathlib import Path
from PIL import Image, ImageDraw, ImageOps

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'src/assets/bannieres'
FOND = (12, 14, 26)
# Le cadre paysage du site a exactement ce format (voir Banniere.astro) : rien n'est recadré.
PAYSAGE, PORTRAIT = (2400, 1430), (1200, 2000)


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

# Masterclass et Projets : cartes titrées, voir scripts/make_bannieres_cartes.mjs.

# Photos : uniquement des photos verticales. Paysage : triptyque de trois photos ; portrait : une seule.
def triptyque(noms, taille=PAYSAGE, gap=16):
    W, H = taille
    w = (W - 2 * gap) // 3
    out = Image.new('RGB', taille, (21, 26, 48))
    for k, n in enumerate(noms):
        out.paste(ImageOps.fit(charger(ROOT / f'src/assets/photos/{n}.jpg'), (w if k < 2 else W - 2 * (w + gap), H), Image.LANCZOS), (k * (w + gap), 0))
    return out


seule = lambda n: ImageOps.fit(charger(ROOT / f'src/assets/photos/{n}.jpg'), PORTRAIT, Image.LANCZOS)
ecrire('photos', triptyque(['heure-bleue', 'tempete', 'coucher-soleil-nuages']), seule('heure-bleue'))
ecrire('photos-2', triptyque(['gecko', 'coucher-soleil-02', 'araignee']), seule('tempete'))
