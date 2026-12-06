#!/usr/bin/env python3
"""Portrait du parcours et du CV : fond de studio et cadrage élargi.

Entrées  : scripts/sources/portrait/original.jpg (photo du CV, noir et blanc)
           scripts/sources/portrait/tete.png     (masque tête, cheveux et cou)
Sortie   : src/assets/portrait/victor-pajot.jpg  (3:4)
Usage    : python3 scripts/retouche_portrait.py      (numpy + opencv-python-headless)

Ce qui change par rapport à l'original : le mur est remplacé par un dégradé gris
(plus clair derrière la tête) pour détacher le cou et le pull, et le cadre gagne
170 px en haut et 150 px de chaque côté. Le visage n'est pas retouché, à part des
niveaux très légers. Sur les côtés, le pull est prolongé par symétrie puis flouté.
"""
from pathlib import Path
import cv2
import numpy as np

RACINE = Path(__file__).resolve().parent.parent
SRC = RACINE / 'scripts/sources/portrait'
COTE, HAUT = 150, 170                # marges ajoutées (px)
CENTRE, BORD = 158, 84               # gris du fond derrière la tête et dans les coins
NOIR, BLANC = 6, 230                 # niveaux du sujet

g0 = cv2.imread(str(SRC / 'original.jpg'), 0).astype(np.float32)
tete0 = cv2.imread(str(SRC / 'tete.png'), 0).astype(np.float32) / 255
H0, W0 = g0.shape

g = cv2.copyMakeBorder(g0, HAUT, 0, COTE, COTE, cv2.BORDER_REFLECT_101)
tete = cv2.copyMakeBorder(tete0, HAUT, 0, COTE, COTE, cv2.BORDER_CONSTANT, value=0)
H, W = g.shape
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
xo = np.arange(W, dtype=np.float32) - COTE          # abscisse dans l'original

# Ligne des épaules relevée sur l'original, prolongée sur les marges.
ligne = np.interp(xo, [-400, 0, 120, 200, 260, 300, 1040, 1090, 1367, 1767],
                  [1745, 1645, 1612, 1580, 1545, 1500, 1500, 1538, 1665, 1825]) + HAUT
pull = cv2.GaussianBlur((yy > ligne[None, :]).astype(np.float32), (0, 0), 9)
sujet = np.maximum(tete, pull)

s = 255 * np.clip((g - NOIR) / (BLANC - NOIR), 0, 1)
k = np.clip(np.maximum(-xo, xo - (W0 - 1)) / 60, 0, 1)[None, :]
s = s * (1 - k) + cv2.GaussianBlur(s, (0, 0), 14) * k   # efface l'effet miroir sur les marges

grain = g - cv2.GaussianBlur(g, (0, 0), 2)              # grain d'origine, gardé sur le fond
d = np.sqrt(((xx - W * 0.5) / (W * 0.85)) ** 2 + ((yy - (H0 * 0.36 + HAUT)) / (H * 0.62)) ** 2)
fond = BORD + (CENTRE - BORD) * np.clip(1 - d, 0, 1) ** 1.3 + grain * 0.8

out = s * sujet + fond * (1 - sujet) + np.random.default_rng(3).normal(0, 0.6, g.shape)
sortie = RACINE / 'src/assets/portrait/victor-pajot.jpg'
cv2.imwrite(str(sortie), np.clip(out, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 93])
print(sortie, f'{W}x{H}')
