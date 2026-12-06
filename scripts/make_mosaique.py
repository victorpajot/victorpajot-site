"""Affiche « mosaïque » d'une tuile qui regroupe plusieurs projets (ex. Mac Guff Ligne).
Usage : python3 scripts/make_mosaique.py <slug> img1 img2 [img3 [img4]]
Sortie : src/assets/films/<slug>.jpg, format affiche 2:3 (780 x 1170), images recadrées au centre.
  2 images : l'une au-dessus de l'autre ; 3 : une grande en haut, deux en bas ; 4 : grille 2 x 2.
  --bandes (4 images) : deux bandes larges en haut (images 16:9 ou plus), deux carrés en bas.
  --bandes (5 images) : une bande large en haut, puis deux rangées de deux carrés."""
import sys
from pathlib import Path
from PIL import Image, ImageOps

W, H, G = 780, 1170, 6
bandes = '--bandes' in sys.argv
args = [a for a in sys.argv[1:] if a != '--bandes']
slug, files = args[0], args[1:]
n = len(files)
if n == 2:
    boxes = [(0, 0, W, (H - G) // 2), (0, (H + G) // 2, W, H)]
elif n == 3:
    h1 = int(H * 0.55)
    boxes = [(0, 0, W, h1), (0, h1 + G, (W - G) // 2, H), ((W + G) // 2, h1 + G, W, H)]
elif n == 4 and bandes:
    hb = 380
    boxes = [(0, 0, W, hb), (0, hb + G, W, 2 * hb + G),
             (0, 2 * (hb + G), (W - G) // 2, H), ((W + G) // 2, 2 * (hb + G), W, H)]
elif n == 5 and bandes:
    hb, hr = 380, (H - 380 - 2 * G) // 2
    y1, y2 = hb + G, hb + G + hr + G
    boxes = [(0, 0, W, hb),
             (0, y1, (W - G) // 2, y1 + hr), ((W + G) // 2, y1, W, y1 + hr),
             (0, y2, (W - G) // 2, H), ((W + G) // 2, y2, W, H)]
elif n == 4:
    boxes = [(0, 0, (W - G) // 2, (H - G) // 2), ((W + G) // 2, 0, W, (H - G) // 2),
             (0, (H + G) // 2, (W - G) // 2, H), ((W + G) // 2, (H + G) // 2, W, H)]
else:
    sys.exit('2 à 4 images')
out = Image.new('RGB', (W, H), (12, 14, 26))
for f, (x0, y0, x1, y1) in zip(files, boxes):
    im = ImageOps.exif_transpose(Image.open(f)).convert('RGB')
    out.paste(ImageOps.fit(im, (x1 - x0, y1 - y0), Image.LANCZOS), (x0, y0))
dst = Path(__file__).resolve().parent.parent / 'src/assets/films' / f'{slug}.jpg'
out.save(dst, quality=88, optimize=True, progressive=True)
print(dst)
