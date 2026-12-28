"""Rend les visuels de la bannière USD (accueil et carte de Ressources) avec Cycles, à partir des
scènes de la page d'accueil de usd.victorpajot.com (dépôt visual-usd, tools/home-images/scenes.py),
recadrées aux formats de ce site.

    pip install bpy usd-core
    python3 ../visual-usd/tools/home-images/scenes.py /tmp/scenes-usd
    python3 scripts/cours/usd.py ../visual-usd /tmp/scenes-usd <dossier des rendus> [nom...]
    ECHELLE=0.25 SAMPLES=16 python3 scripts/cours/usd.py ...    essai rapide

Puis python3 scripts/make_bannieres_cours.py <dossier des rendus>."""
import os
import sys
from pathlib import Path

from pxr import Gf, Usd, UsdGeom

# nom : scène d'origine, format, oeil, cible, focale (capteur de 36 mm en largeur), ouverture, mise au point
VUES = {
    'usd-paysage': ('banniere', (3840, 2288), (-2.2, 3.4, 23), (-3.65, 1.0, 0), 66, 3.2, 22),
    'usd-portrait': ('banniere', (1500, 2440), (-2.2, 3.6, 24), (-1.2, 2.6, 0), 125, 3.2, 23),
    'usd-2-paysage': ('partie-3', (3840, 2288), (0, 3.6, 11), (0, -1.4, 0), 36, 0, None),
    'usd-2-portrait': ('partie-3', (1500, 2440), (0, 5.2, 11), (0, -1.4, 0), 36, 0, None),
}
SAMPLES = int(os.environ.get('SAMPLES', 32))
ECHELLE = float(os.environ.get('ECHELLE', 1))


def recadre(source, cible, vue):
    _, (w, h), oeil, vise, focale, ouverture, point = vue
    stage = Usd.Stage.Open(str(source))
    cam = UsdGeom.Camera(stage.GetPrimAtPath('/Camera'))
    matrice = Gf.Matrix4d().SetLookAt(Gf.Vec3d(*oeil), Gf.Vec3d(*vise), Gf.Vec3d(0, 1, 0)).GetInverse()
    cam.GetPrim().GetAttribute('xformOp:transform').Set(matrice)
    cam.GetFocalLengthAttr().Set(focale)
    cam.GetHorizontalApertureAttr().Set(36)
    cam.GetVerticalApertureAttr().Set(36 * h / w)
    cam.GetFStopAttr().Set(ouverture)
    cam.GetFocusDistanceAttr().Set(point or (Gf.Vec3d(*oeil) - Gf.Vec3d(*vise)).GetLength())
    stage.Export(str(cible))


def main():
    depot, scenes, sortie = (Path(p).resolve() for p in sys.argv[1:4])
    noms = sys.argv[4:] or list(VUES)
    sortie.mkdir(parents=True, exist_ok=True)
    # render.py se lance normalement en script : une liste vide d'images, et on garde ses fonctions.
    sys.path.insert(0, str(depot / 'tools/home-images'))
    sys.argv = ['render.py', str(scenes), str(sortie), 'quiz']
    source = (depot / 'tools/home-images/render.py').read_text().split('source, target = Path')[0]
    outils = {'__name__': 'render'}
    exec(compile(source, 'render.py', 'exec'), outils)
    import bpy
    for nom in noms:
        vue = VUES[nom]
        w, h = vue[1]
        fichier = scenes / f'{nom}.vue.usda'
        recadre(scenes / f'{vue[0]}.render.usda', fichier, vue)
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.wm.usd_import(filepath=str(fichier), set_frame_range=False)
        outils['soften']()
        outils['link_prototypes']()
        scene = bpy.context.scene
        scene.frame_set(1)
        scene.camera = next(o for o in bpy.data.objects if o.type == 'CAMERA')
        scene.camera.data.sensor_fit = 'HORIZONTAL'
        outils['world']((0.007, 0.01, 0.026), 1.0)
        scene.render.engine = 'CYCLES'
        scene.render.resolution_x, scene.render.resolution_y = round(w * ECHELLE), round(h * ECHELLE)
        scene.render.resolution_percentage = 100
        scene.cycles.samples = SAMPLES
        scene.cycles.use_denoising = True
        scene.view_settings.view_transform = 'AgX'
        scene.view_settings.look = 'AgX - Medium High Contrast'
        scene.render.image_settings.file_format = 'PNG'
        scene.render.filepath = str(sortie / f'{nom}.png')
        bpy.ops.render.render(write_still=True)


main()
