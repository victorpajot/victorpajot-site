#!/usr/bin/env python3
"""Portrait du parcours et du CV : retouche très légère et cadrage élargi.

Entrées  : scripts/sources/portrait/original.jpg (photo du CV, noir et blanc)
           scripts/sources/portrait/tete.png     (masque tête, cheveux et cou)
           scripts/sources/portrait/bas.png      (masque cou et vêtements)
           scripts/sources/portrait/cou.png      (masque du cou seul)
Sortie   : src/assets/portrait/victor-pajot.jpg  (3:4)
Usage    : python3 scripts/retouche_portrait.py      (numpy + opencv-python-headless)

Le mur d'origine et le visage ne sont pas touchés. Le cou est à peine assombri et le
tee-shirt à peine éclairci (réglages validés par Victor le 2026-12-06 : rester discret).
Le cadre gagne 170 px en haut et 150 px de chaque côté : le mur et le tee-shirt y sont
prolongés par symétrie, puis floutés.
"""
from pathlib import Path
import cv2
import numpy as np

RACINE = Path(__file__).resolve().parent.parent
SRC = RACINE / 'scripts/sources/portrait'
COTE, HAUT = 150, 170                # marges ajoutées (px)
F_COU = (0.97, 0.937)                # cou : du menton vers le col (1 = inchangé, plus petit = plus sombre)
F_PULL = 1.025                       # tee-shirt : très légèrement éclairci

lire = lambda nom: cv2.imread(str(SRC / nom), 0).astype(np.float32)
g0, tete0, bas0, cou0 = lire('original.jpg'), lire('tete.png') / 255, lire('bas.png') / 255, lire('cou.png') / 255
H0, W0 = g0.shape
flou = lambda a, s: cv2.GaussianBlur(a, (0, 0), s)
marges = lambda a, mode, **k: cv2.copyMakeBorder(a, HAUT, 0, COTE, COTE, mode, **k)

g = marges(g0, cv2.BORDER_REFLECT_101)
H, W = g.shape
yy = np.mgrid[0:H, 0:W][0].astype(np.float32)
xo = np.arange(W, dtype=np.float32) - COTE          # abscisse dans l'original

# Ligne des épaules relevée sur l'original, prolongée sur les marges.
ligne = np.interp(xo, [-400, 0, 120, 200, 260, 300, 1040, 1090, 1367, 1767],
                  [1745, 1645, 1612, 1580, 1545, 1500, 1500, 1538, 1665, 1825]) + HAUT
pull = flou((yy > ligne[None, :]).astype(np.float32), 12)

# Mur seul (le sujet y est remplacé par le mur lissé), pour prolonger le fond sur les marges.
sujet0 = np.maximum(tete0, pull[HAUT:, COTE:COTE + W0])
w = 1 - sujet0 + 1e-3
mur = marges(g0 * (1 - sujet0) + sujet0 * flou(g0 * w, 50) / flou(w, 50), cv2.BORDER_REFLECT_101)
grain = g - flou(g, 2)
dehors = (xo[None, :] < 0) | (xo[None, :] > W0 - 1)
k = np.clip(np.maximum(-xo, xo - (W0 - 1)) / 70, 0, 1)[None, :]     # flou croissant : efface l'effet miroir
kh = np.clip((HAUT - yy) / 70, 0, 1)
marge = flou(mur, 16) * (1 - pull) + flou(g, 14) * pull + grain * 0.85
out = np.where(dehors, (mur * (1 - pull) + g * pull) * (1 - k) + marge * k, g)
out = out * (1 - kh) + (flou(mur, 16) + grain * 0.85) * kh

# Cou à peine assombri (dégradé du menton vers le col), tee-shirt à peine éclairci.
cou = marges(cou0, cv2.BORDER_CONSTANT, value=0)
tee = np.maximum(marges(bas0, cv2.BORDER_CONSTANT, value=0), pull) * (1 - cou)
f_cou = np.interp(yy[:, 0], [1300 + HAUT, 1560 + HAUT], F_COU)[:, None]
out = out * (1 - cou * (1 - f_cou)) * (1 + tee * (F_PULL - 1))
out += np.random.default_rng(3).normal(0, 0.4, out.shape) * dehors

sortie = RACINE / 'src/assets/portrait/victor-pajot.jpg'
cv2.imwrite(str(sortie), np.clip(out, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 93])
print(sortie, f'{W}x{H}')
