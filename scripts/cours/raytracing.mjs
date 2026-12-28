/**
 * Rend les visuels de la bannière Ray tracing (accueil et carte de Ressources) avec le moteur du site
 * raytracing.victorpajot.com (dépôt visual-raytracing, src/engine/cpu) : la scène finale du tome 1, puis
 * la même image en passe de normales. À lancer depuis le dépôt visual-raytracing (npm ci fait) :
 *
 *   node ../victorpajot-site/scripts/cours/raytracing.mjs <dossier des rendus> [nom...]
 *   ECHELLE=0.25 SAMPLES=8 node ...    essai rapide
 *
 * Puis python3 scripts/make_bannieres_cours.py <dossier des rendus>. Sortie en PPM.
 */
import { availableParallelism } from 'node:os';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';

const { createServer } = await import(pathToFileURL(createRequire(resolve('package.json')).resolve('vite')).href);

const PAYSAGE = { taille: [3840, 2288], camera: { vfov: 24, lookfrom: [13, 1.7, 4.2], lookat: [0, 0.95, 1.5], defocusAngle: 0.5, focusDist: 9.6 } };
const PORTRAIT = { taille: [1500, 2440], camera: { vfov: 36, lookfrom: [13, 2.2, 3.6], lookat: [0, 2.6, -0.25], defocusAngle: 0.5, focusDist: 9.6 } };
const VUES = {
  'raytracing-paysage': PAYSAGE,
  'raytracing-portrait': PORTRAIT,
  'raytracing-2-paysage': { ...PAYSAGE, normales: true },
  'raytracing-2-portrait': { ...PORTRAIT, normales: true },
};
const ECHELLE = Number(process.env.ECHELLE ?? 1);
const SAMPLES = Number(process.env.SAMPLES ?? 32);

async function charge() {
  const s = await createServer({ configFile: false, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false, ws: false, watch: null } });
  return { load: (p) => s.ssrLoadModule(p), close: () => s.close() };
}
async function scene(load, nom) {
  const { taille: [w, h], camera, normales } = VUES[nom];
  const s = (await load('/src/scenes/final.ts')).finalScene({ samplesPerPixel: SAMPLES });
  const cam = { ...s.camera, ...camera, imageWidth: Math.round(w * ECHELLE), aspectRatio: w / h };
  delete cam.focalLength; delete cam.verticalAperture;
  return { ...s, camera: cam, render: { ...s.render, samplesPerPixel: normales ? Math.min(32, SAMPLES) : SAMPLES, accel: 'bvh', ...(normales && { integrator: 'normals' }) } };
}

if (isMainThread) {
  const [dossier, ...noms] = process.argv.slice(2);
  mkdirSync(dossier, { recursive: true });
  const { load, close } = await charge();
  const { cameraGeometry } = await load('/src/engine/camera.ts');
  const { accumToRgba } = await load('/src/engine/output.ts');
  const fils = availableParallelism();
  for (const nom of noms.length ? noms : Object.keys(VUES)) {
    const t0 = Date.now();
    const s = await scene(load, nom);
    const { imageWidth: w, imageHeight: h } = cameraGeometry(s.camera);
    const accum = new Float32Array(3 * w * h);
    await Promise.all(Array.from({ length: fils }, (_, index) => new Promise((fini, rate) => {
      const fil = new Worker(new URL(import.meta.url), { argv: process.argv.slice(2), workerData: { nom, index, fils } });
      fil.on('message', ({ j, ligne }) => accum.set(ligne, 3 * w * j));
      fil.on('error', rate);
      fil.on('exit', fini);
    })));
    const rgba = accumToRgba(accum, w * h, s.render.samplesPerPixel, undefined, s.render.gamma ?? s.render.integrator !== 'normals');
    const rgb = Buffer.alloc(3 * w * h);
    for (let i = 0; i < w * h; i++) for (let c = 0; c < 3; c++) rgb[3 * i + c] = rgba[4 * i + c];
    writeFileSync(resolve(dossier, `${nom}.ppm`), Buffer.concat([Buffer.from(`P6\n${w} ${h}\n255\n`), rgb]));
    console.log(`${nom} : ${w} x ${h}, ${s.render.samplesPerPixel} samples, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
  await close();
} else {
  const { nom, index, fils } = workerData;
  const { load, close } = await charge();
  const s = await scene(load, nom);
  const { compileScene, traceSample } = await load('/src/engine/cpu/tracer.ts');
  const { cameraGeometry } = await load('/src/engine/camera.ts');
  const { imageWidth: w, imageHeight: h } = cameraGeometry(s.camera);
  const cs = compileScene(s);
  for (let j = index; j < h; j += fils) {
    const ligne = new Float32Array(3 * w);
    for (let i = 0; i < w; i++) for (let k = 0; k < s.render.samplesPerPixel; k++) {
      const c = traceSample(cs, i, j, k).color;
      ligne[3 * i] += c.x; ligne[3 * i + 1] += c.y; ligne[3 * i + 2] += c.z;
    }
    parentPort.postMessage({ j, ligne });
  }
  await close();
}
