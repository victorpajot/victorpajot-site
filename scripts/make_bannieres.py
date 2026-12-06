"""Bannières de l'accueil, en deux formats : paysage (ordinateur) et portrait (téléphone).
Usage : python3 scripts/make_bannieres.py
Chaque rubrique a quatre looks (<rubrique>, <rubrique>-2, -3, -4) ; le site en tire deux au hasard à chaque passage.
Sortie : src/assets/bannieres/<rubrique>-paysage.jpg (3840 x 2288) et -portrait.jpg (1500 x 2500).
Mosaïques en colonnes décalées, sur le principe du mur d'affiches."""
import glob
from pathlib import Path
from PIL import Image, ImageDraw, ImageOps

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'src/assets/bannieres'
FOND = (12, 14, 26)
# Le cadre paysage du site a exactement ce format (2400 x 1430, voir Banniere.astro) : rien n'est recadré.
# Haute définition pour les grands écrans : 3840 px de large, à la limite des affiches sources (780 px).
PAYSAGE, PORTRAIT = (3840, 2288), (1500, 2500)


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
def affiche(s, look=0):
    """Affiche du film pour le look donné : l'affiche principale puis ses variantes
    (src/assets/films/variantes/<slug>-N.jpg), en boucle si le film en a moins que de looks."""
    choix = [ROOT / f'src/assets/films/{s}.jpg'] + sorted((ROOT / 'src/assets/films/variantes').glob(f'{s}-[0-9].jpg'))
    return charger(choix[look % len(choix)])


longs = [s for s in slugs if s != 'mac-guff-ligne']


def grille(liste, cols, largeur, variante=0):
    gap, marge = round(largeur * 20 / 2400 * (1 if cols > 3 else 2)), round(largeur * 24 / 2400 * (1 if cols > 3 else 2))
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


# Quatre looks : les mêmes films, avec leurs affiches successives.
LOOKS = 4
nom = lambda base, k: base if k == 0 else f'{base}-{k + 1}'
for k in range(LOOKS):
    ecrire(nom('filmographie', k), grille(longs + ['mac-guff-ligne'], 5, PAYSAGE[0], k), grille(longs, 3, PORTRAIT[0], k))

# Masterclass et Projets : cartes titrées, voir scripts/make_bannieres_cartes.mjs.

# Photos : uniquement des photos verticales. Paysage : triptyque de trois photos ; portrait : une seule.
def triptyque(noms, taille=PAYSAGE, gap=26):
    W, H = taille
    w = (W - 2 * gap) // 3
    out = Image.new('RGB', taille, (21, 26, 48))
    for k, n in enumerate(noms):
        out.paste(ImageOps.fit(charger(ROOT / f'src/assets/photos/{n}.jpg'), (w if k < 2 else W - 2 * (w + gap), H), Image.LANCZOS), (k * (w + gap), 0))
    return out


seule = lambda n: ImageOps.fit(charger(ROOT / f'src/assets/photos/{n}.jpg'), PORTRAIT, Image.LANCZOS)
PHOTOS = [
    (['heure-bleue', 'tempete', 'coucher-soleil-nuages'], 'heure-bleue'),
    (['gecko', 'coucher-soleil-02', 'araignee'], 'tempete'),
    (['coucher-soleil-01', 'araignee', 'coucher-soleil-filaos'], 'coucher-soleil-nuages'),
    (['tempete', 'gecko', 'heure-bleue'], 'gecko'),
]
for k, (trois, une) in enumerate(PHOTOS):
    ecrire(nom('photos', k), triptyque(trois), seule(une))
