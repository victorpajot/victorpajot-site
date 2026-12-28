"""Rend la bannière Masterclass : « MASTERCLASS ATI 2017 – 2019 » modélisé en 3D, dans le décor, les lumières
et les matières des images de usd.victorpajot.com (dépôt visual-usd, tools/home-images), avec Cycles.

    pip install bpy usd-core fonttools brotli
    python3 ../visual-usd/tools/home-images/scenes.py /tmp/scenes-usd
    python3 scripts/cours/masterclass.py ../visual-usd /tmp/scenes-usd <dossier des rendus> [nom...]
    ECHELLE=0.2 SAMPLES=16 python3 scripts/cours/masterclass.py ...    essai rapide

Puis python3 scripts/make_bannieres_cours.py <dossier des rendus> masterclass."""
import os
import sys
from pathlib import Path

import bpy
from fontTools.ttLib import TTFont
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[2]
SAMPLES = int(os.environ.get('SAMPLES', 32))
ECHELLE = float(os.environ.get('ECHELLE', 1))
SOL, EPAISSEUR = -1.0, 1.1  # hauteur du sol, profondeur des lettres

# couleur linéaire, metallic, roughness : celles de scenes.py
MATIERES = {
    'or': ((0.88, 0.48, 0.06), 1.0, 0.28), 'rouge': ((0.72, 0.05, 0.04), 0.0, 0.12), 'ciel': ((0.10, 0.42, 0.85), 0.0, 0.22),
    'rose': ((0.80, 0.16, 0.34), 0.0, 0.3), 'turquoise': ((0.03, 0.45, 0.38), 0.0, 0.3), 'chrome': ((0.92, 0.92, 0.94), 1.0, 0.04),
}
# Lignes de haut en bas, toutes calées sur la même largeur ; une ligne = des morceaux (texte, matière).
LARGE = [[('MASTERCLASS', 0)], [('ATI', 1), ('2017 – 2019', 2)]]
HAUTE = [[('MASTER', 0)], [('CLASS', 0)], [('ATI', 1), ('2017 – 2019', 2)]]
UN, DEUX = ('rouge', 'or', 'ciel'), ('or', 'turquoise', 'rose')
# Très grande ouverture (l'échelle de la scène est en mètres) pour le même flou que l'image USD.
# Repère USD (Y vers le haut). nom : lignes, largeur du bloc, matières, format, oeil, cible, focale, ouverture
VUES = {
    'masterclass-paysage': (LARGE, 11.0, UN, (3840, 2288), (-2.6, 1.5, 23), (0, 0.1, 0), 65, 0.04),
    'masterclass-portrait': (HAUTE, 5.0, UN, (1500, 2440), (-1.6, 1.2, 24), (0, -0.55, 0), 146, 0.085),
    'masterclass-2-paysage': (LARGE, 11.0, DEUX, (3840, 2288), (6.5, 0.9, 21), (0, 0.1, 0), 62, 0.065),
    'masterclass-2-portrait': (HAUTE, 5.0, DEUX, (1500, 2440), (5.0, 0.9, 23.4), (0, -0.55, 0), 144, 0.12),
}


def blender(p):
    """USD (Y en haut) vers Blender (Z en haut)."""
    return Vector((p[0], -p[2], p[1]))


def matiere(nom):
    couleur, metal, rugosite = MATIERES[nom]
    m = bpy.data.materials.new(nom)
    m.use_nodes = True
    n = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    n.inputs['Base Color'].default_value = (*couleur, 1)
    n.inputs['Metallic'].default_value = metal
    n.inputs['Roughness'].default_value = rugosite
    return m


def texte(mot, police, mat, taille=1.0):
    c = bpy.data.curves.new(mot, 'FONT')
    c.body, c.font, c.size = mot, police, taille
    c.extrude, c.bevel_depth, c.bevel_resolution, c.resolution_u = EPAISSEUR / 2, 0.035, 4, 24
    c.offset = -0.02
    c.materials.append(mat)
    o = bpy.data.objects.new(mot, c)
    o.rotation_euler = (1.5707963, 0, 0)
    bpy.context.collection.objects.link(o)
    bpy.context.view_layer.update()
    return o


def boite(o):
    xs, ys = [p[0] for p in o.bound_box], [p[1] for p in o.bound_box]
    return min(xs), max(xs), min(ys), max(ys)


def compose(lignes, largeur, matieres, police):
    mats = [matiere(m) for m in matieres]
    y = SOL
    for ligne in reversed(lignes):
        # Largeurs à la taille 1, puis une taille unique pour la ligne : elle remplit la largeur du bloc.
        essais = [texte(mot, police, mats[k]) for mot, k in ligne]
        tailles = [boite(o)[1] - boite(o)[0] for o in essais]
        espace = 0.32 * (len(ligne) - 1)
        s = largeur / (sum(tailles) + espace)
        for o in essais:
            o.data.size = s
        bpy.context.view_layer.update()
        x = -largeur / 2
        for o in essais:
            x0, x1, y0, y1 = boite(o)
            o.location = blender((x - x0, y - y0, 0))
            x += x1 - x0 + 0.32 * s
        y += max(boite(o)[3] - boite(o)[2] for o in essais)
    return y


def reflecteur():
    """Grand panneau doux derrière la caméra : sans lui, les faces en or ne reflètent que du noir."""
    d = bpy.data.lights.new('Reflecteur', 'AREA')
    d.shape, d.size, d.size_y, d.energy, d.color = 'RECTANGLE', 40, 9, 1700, (1, 0.94, 0.86)
    o = bpy.data.objects.new('Reflecteur', d)
    o.location = blender((0, 4.5, 34))
    o.rotation_euler = (blender((0, 0.5, 0)) - o.location).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.collection.objects.link(o)


def main():
    depot, scenes, sortie = (Path(p).resolve() for p in sys.argv[1:4])
    noms = sys.argv[4:] or list(VUES)
    sortie.mkdir(parents=True, exist_ok=True)
    source = (depot / 'tools/home-images/render.py').read_text().split('source, target = Path')[0]
    outils = {'__name__': 'render'}
    exec(compile(source, 'render.py', 'exec'), outils)
    ttf = sortie / 'lato-700.ttf'
    f = TTFont(ROOT / 'public/fonts/lato-latin-700.woff2')
    f.flavor = None
    f.save(ttf)
    for nom in noms:
        lignes, largeur, matieres, (w, h), oeil, cible, focale, ouverture = VUES[nom]
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.wm.usd_import(filepath=str(scenes / 'banniere.render.usda'), set_frame_range=False)
        outils['soften']()
        scene = bpy.context.scene
        scene.frame_set(1)
        # Le sujet de la scène USD (sphère, cube, barre) laisse la place au texte ; la foule reste, floue, derrière.
        racine = next(o for o in bpy.data.objects if o.name == 'Set')
        for o in [racine, *racine.children_recursive]:
            o.hide_render = True
        compose(lignes, largeur, matieres, bpy.data.fonts.load(str(ttf)))
        reflecteur()
        cam = bpy.data.objects.new('Vue', bpy.data.cameras.new('Vue'))
        scene.collection.objects.link(cam)
        cam.location = blender(oeil)
        axe = blender(cible) - cam.location
        cam.rotation_euler = axe.to_track_quat('-Z', 'Y').to_euler()
        cam.data.sensor_fit, cam.data.sensor_width, cam.data.lens = 'HORIZONTAL', 36, focale
        cam.data.dof.use_dof = True
        cam.data.dof.aperture_fstop, cam.data.dof.focus_distance = ouverture, axe.length - EPAISSEUR / 2
        scene.camera = cam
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
