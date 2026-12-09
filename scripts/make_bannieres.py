"""Bannières de l'accueil, en deux formats : paysage (ordinateur) et portrait (téléphone).
Usage : python3 scripts/make_bannieres.py
Chaque rubrique a quatre looks (<rubrique>, <rubrique>-2, -3, -4) ; le site en tire deux au hasard à chaque passage.
Sortie : src/assets/bannieres/<rubrique>-paysage.jpg (3840 x 2288), -portrait.jpg (téléphone, format haut)
et, pour les grilles, -portrait-court.jpg (téléphone, format moins haut : le site choisit le plus proche du cadre).
Tout est monté bord à bord : aucune marge extérieure, coins droits, même filet fin entre les images."""
import glob
from pathlib import Path
from PIL import Image, ImageDraw, ImageOps

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'src/assets/bannieres'
FOND = (12, 14, 26)
# Le cadre paysage du site a exactement ce format (2400 x 1430, voir Banniere.astro) : rien n'est recadré.
# Haute définition pour les grands écrans : 3840 px de large, à la limite des affiches sources (780 px).
PAYSAGE, PORTRAIT = (3840, 2288), (1500, 2500)
# Grilles sur téléphone : deux formats, car la hauteur du cadre varie d'un téléphone à l'autre
# (0,615 = Android courant, 0,725 = iPhone dans Safari). Mêmes valeurs dans make_bannieres_cartes.mjs.
PORTRAIT_HAUT, PORTRAIT_COURT = (1500, 2440), (1500, 2070)
FILET = 26                           # filet entre les images, pour 3840 px de large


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


def ecrire(nom, paysage, portrait, court=None):
    for suffixe, im in (('paysage', paysage), ('portrait', portrait), ('portrait-court', court)):
        if im is None:
            continue
        dst = OUT / f'{nom}-{suffixe}.jpg'
        im.save(dst, quality=86, optimize=True, progressive=True)
        print(dst.relative_to(ROOT), im.size)


# Films : une affiche par film, sans doublon, dans l'ordre de src/data/films.ts.
# Paysage : grille de 5 colonnes. Avec dix films, deux rangées de cinq affiches ; s'il manque une case
# pour finir une rangée (neuf films), la tuile Mac Guff la complète.
# Portrait : neuf films en 3 x 3 ; dix films en trois rangées (voir PLANS plus bas).
# Bord à bord : les affiches remplissent tout le cadre, recadrées de quelques % au plus.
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


def grille(liste, cols, taille, variante=0):
    W, H = taille
    gap = max(8, round(W * FILET / 3840 * (1 if cols > 3 else 2)))
    rangs = -(-len(liste) // cols)
    xs = [round(c * (W + gap) / cols) for c in range(cols + 1)]
    ys = [round(r * (H + gap) / rangs) for r in range(rangs + 1)]
    out = Image.new('RGB', taille, (21, 26, 48))
    for k, s in enumerate(liste):
        c, r = k % cols, k // cols
        out.paste(ImageOps.fit(affiche(s, variante), (xs[c + 1] - xs[c] - gap, ys[r + 1] - ys[r] - gap), Image.LANCZOS), (xs[c], ys[r]))
    return out


def rangees(liste, plan, taille, variante=0):
    """Rangées de longueurs différentes (plan = nombre d'affiches par rangée) : la hauteur d'une rangée
    suit la largeur de ses affiches, pour que toutes gardent le même format."""
    W, H = taille
    gap = max(8, round(W * FILET / 3840 * 2))
    poids = [1 / n for n in plan]
    ys, y = [0], 0
    for p in poids:
        y += (H + gap) * p / sum(poids)
        ys.append(round(y))
    out = Image.new('RGB', taille, (21, 26, 48))
    k = 0
    for r, n in enumerate(plan):
        xs = [round(c * (W + gap) / n) for c in range(n + 1)]
        for c in range(n):
            out.paste(ImageOps.fit(affiche(liste[k], variante), (xs[c + 1] - xs[c] - gap, ys[r + 1] - ys[r] - gap), Image.LANCZOS), (xs[c], ys[r]))
            k += 1
    return out


# Quatre looks : les mêmes films, avec leurs affiches successives.
LOOKS = 4
nom = lambda base, k: base if k == 0 else f'{base}-{k + 1}'
paysage = longs if len(longs) % 5 == 0 else longs + ['mac-guff-ligne']
# Téléphone, dix films : le plan dépend du format, pour ne pas rogner les titres des affiches (format 2:3).
# Format haut : les deux films les plus récents en grand, puis deux rangées de quatre (rognage 8 % en largeur,
# comme l'ancienne grille 3 x 3 ; un plan 3 + 4 + 3 y couperait 15 % et entamerait les titres).
# Format court : 3 + 4 + 3, sans rognage.
PLANS = {10: {PORTRAIT_HAUT: [2, 4, 4], PORTRAIT_COURT: [3, 4, 3]}}
portrait = (lambda t, k: rangees(longs, PLANS[len(longs)][t], t, k)) if len(longs) in PLANS else (lambda t, k: grille(longs, 3, t, k))
for k in range(LOOKS):
    ecrire(nom('filmographie', k), grille(paysage, 5, PAYSAGE, k), portrait(PORTRAIT_HAUT, k), portrait(PORTRAIT_COURT, k))

# Masterclass et Projets : cartes titrées, voir scripts/make_bannieres_cartes.mjs.

# Photos : uniquement des photos verticales. Paysage : triptyque de trois photos ; portrait : une seule.
def triptyque(noms, taille=PAYSAGE, gap=FILET):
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
