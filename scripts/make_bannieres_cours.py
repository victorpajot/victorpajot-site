"""Bannières et vignettes des trois cours interactifs (USD, IA, Ray tracing), et bannière Masterclass.
Usage : python3 scripts/make_bannieres_cours.py <dossier des rendus> [cours | ia | masterclass]
Rendus attendus : ceux de scripts/cours/usd.py (PNG) et scripts/cours/raytracing.mjs (PPM). Les images
de l'IA sont dessinées ici, dans le style de l'accueil de ia.victorpajot.com (visual-ia, tools/home-images) ;
« ia » ne refait que celles-là. « masterclass » : rendus de scripts/cours/masterclass.py, où le titre est modélisé.
Sortie : src/assets/bannieres/<cours>[-2]-{paysage,portrait,portrait-court}.jpg et public/cours/<cours>/N*.webp.
Aucun texte dans les images des cours : titre, phrase et bouton sont posés par Banniere.astro (champ `texte` de
src/data/bannieres.ts), à gauche en paysage, en haut sur téléphone. Le sujet reste donc à droite ou en bas."""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageOps

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'src/assets/bannieres'
PAYSAGE, HAUT, COURT = (3840, 2288), (1500, 2440), (1500, 2070)
ENCRE, ENCRE_2, ENCRE_3 = (14, 16, 32), (21, 26, 48), (29, 35, 64)
OR, CIEL, BRUN, NUIT = (242, 201, 76), (143, 211, 255), (60, 38, 10), (16, 40, 66)


def mix(a, b, t):
    t = min(max(float(t), 0), 1)
    return tuple(round(x + (y - x) * t) for x, y in zip(a, b))


def case(d, x, y, cote, couleur):
    g = cote * 0.045
    d.rounded_rectangle([x + g, y + g, x + cote - g, y + cote - g], cote * 0.1, fill=couleur)


def boule(x, y, cx, cy, r):
    """Éclairement d'une sphère vue de face (Lambert), et ce qu'elle couvre."""
    dx, dy = (x - cx) / r, (y - cy) / r
    dz = np.sqrt(np.clip(1 - dx**2 - dy**2, 0, 1))
    return 0.18 + 0.82 * np.clip(-0.5 * dx - 0.62 * dy + 0.6 * dz, 0, 1), np.clip((1 - np.hypot(dx, dy)) * r + 0.5, 0, 1)


def ia_champ(taille, cote, sphere, cube, calme):
    """Du bruit, d'où se dégagent une sphère et un cube."""
    W, H = taille
    im = Image.new('RGB', taille, ENCRE)
    d = ImageDraw.Draw(im)
    rng = np.random.default_rng(4)
    lignes, colonnes = -(-H // cote), -(-W // cote)
    y, x = np.mgrid[:lignes, :colonnes] + 0.5
    bruit, teinte, net = rng.random((lignes, colonnes)), rng.random((lignes, colonnes)), calme(x, y)
    lum, dedans = boule(x, y, *sphere)
    cx, cy, demi = cube
    boite = (abs(x - cx) < demi) & (abs(y - cy) < demi)
    for r in range(lignes):
        for c in range(colonnes):
            propre = mix(ENCRE, ENCRE_3, 0.35)
            if dedans[r, c] > 0:
                propre = mix(propre, mix(BRUN, OR, lum[r, c]), dedans[r, c])
            if boite[r, c]:
                clair = 0.62 if (x[r, c] - cx) + (y[r, c] - cy) < -demi * 0.9 else 0.42
                propre = mix(NUIT, CIEL, clair + 0.06 * ((r + c) % 2))
            grain = mix(ENCRE, mix(CIEL, OR, teinte[r, c]), 0.05 + 0.62 * bruit[r, c] ** 2)
            case(d, c * cote, r * cote, cote, mix(grain, propre, net[r, c]))
    return im


def ia_etapes(taille, cote, x0, y0, ecart, n=12):
    """La même sphère, de moins en moins bruitée, en quatre étapes."""
    im = Image.new('RGB', taille, ENCRE)
    d = ImageDraw.Draw(im)
    rng = np.random.default_rng(11)
    bruit, teinte = rng.random((n, n)), rng.random((n, n))
    y, x = np.mgrid[:n, :n] + 0.5
    lum, dedans = boule(x, y, n / 2, n / 2, n * 0.4)
    for k, garde in enumerate([0, 0.4, 0.75, 1]):
        px, py = x0 + (k % 2) * (n * cote + ecart), y0 + (k // 2) * (n * cote + ecart)
        for r in range(n):
            for c in range(n):
                propre = mix(ENCRE_2, mix(BRUN, OR, lum[r, c]), dedans[r, c])
                grain = mix(ENCRE_2, mix(CIEL, OR, teinte[r, c]), 0.05 + 0.85 * bruit[r, c] ** 1.5)
                case(d, px + c * cote, py + r * cote, cote, mix(grain, propre, garde))
    return im


def ia():
    yield 'ia', ia_champ(PAYSAGE, 64, (39.5, 17, 9.5), (54, 22, 4.5), lambda x, y: np.clip((x - 20) / 15, 0, 1) ** 1.3), \
        ia_champ(HAUT, 60, (9, 28, 7.5), (20.5, 32, 3.5), lambda x, y: np.clip((y - 10) / 12, 0, 1) ** 1.3)
    yield 'ia-2', ia_etapes(PAYSAGE, 70, 1960, 254, 100), ia_etapes(HAUT, 46, 168, 1190, 60)


def rendus(dossier):
    for nom, ext in (('usd', 'png'), ('usd-2', 'png'), ('raytracing', 'ppm'), ('raytracing-2', 'ppm')):
        yield nom, *(Image.open(dossier / f'{nom}-{f}.{ext}').convert('RGB') for f in ('paysage', 'portrait'))


def vignette(nom, im):
    """Carte de la page Ressources : le sujet, cadré en 16:9 dans la partie droite de l'image paysage."""
    slug, n = (nom[:-2], 2) if nom.endswith('-2') else (nom, 1)
    d = ROOT / 'public/cours' / slug
    d.mkdir(parents=True, exist_ok=True)
    w = 2640
    h = w * 9 // 16
    x, y = PAYSAGE[0] - w, (PAYSAGE[1] - h) // 2
    im = im.crop((x, y, x + w, y + h))
    for suffixe, l in (('-1600', 1600), ('', 960), ('-480', 480)):
        im.resize((l, l * 9 // 16), Image.LANCZOS).save(d / f'{n}{suffixe}.webp', quality=86, method=6)


def masterclass(dossier):
    for nom in ('masterclass', 'masterclass-2'):
        yield nom, *(Image.open(dossier / f'{nom}-{f}.png').convert('RGB') for f in ('paysage', 'portrait'))


def main():
    dossier, choix = Path(sys.argv[1]), sys.argv[2] if len(sys.argv) > 2 else 'cours'
    images = {'cours': lambda: (*ia(), *rendus(dossier)), 'ia': ia, 'masterclass': lambda: masterclass(dossier)}[choix]
    for nom, paysage, haut in images():
        paysage, haut = (im if im.size == t else ImageOps.fit(im, t, Image.LANCZOS) for im, t in ((paysage, PAYSAGE), (haut, HAUT)))
        # Format court : le bas de l'image, où se trouve le sujet ; pour Masterclass, le titre 3D est plus haut.
        y = 130 if choix == 'masterclass' else HAUT[1] - COURT[1]
        court = haut.crop((0, y, COURT[0], y + COURT[1]))
        for suffixe, im in (('paysage', paysage), ('portrait', haut), ('portrait-court', court)):
            dst = OUT / f'{nom}-{suffixe}.jpg'
            im.save(dst, quality=88, optimize=True, progressive=True)
            print(dst.relative_to(ROOT), im.size)
        if choix != 'masterclass':
            vignette(nom, paysage)


main()
