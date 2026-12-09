// Visionneuse 3D des HDRI (page Masterclass). Chargée seulement au premier clic (import dynamique),
// three.js est servi par le site lui-même : aucune requête vers un autre domaine.
// L'EXR d'origine sert à la fois de fond et d'éclairage (environment) d'une boule chrome
// et d'une boule grise à 18 %, comme sur un plateau. Exposition en EV, courbe ACES.
// L'image n'est recalculée que quand quelque chose change (pas de boucle permanente).
import {
  ACESFilmicToneMapping, Color, EquirectangularReflectionMapping, Group, HalfFloatType, Mesh,
  MeshStandardMaterial, PerspectiveCamera, Scene, SphereGeometry, WebGLRenderer, type DataTexture,
} from 'three';
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

let renderer: WebGLRenderer | null = null;
let chrome: Mesh, gris: Mesh;
let scene: Scene, camera: PerspectiveCamera, controls: OrbitControls, groupe: Group;
let texture: DataTexture | null = null;
let obs: ResizeObserver | null = null;
const cache = new Map<string, Promise<DataTexture>>();

const rendre = () => renderer?.render(scene, camera);

function preparer(vue: HTMLElement) {
  if (!renderer) {
    renderer = new WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    scene = new Scene();
    camera = new PerspectiveCamera(55, 1, 0.05, 100);
    // Vue de départ : face au centre du latlong, les boules un peu en dessous du regard.
    camera.position.set(0, 0.35, 3.2);
    controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0, 0);
    controls.enableDamping = false;
    controls.enablePan = false;
    controls.minDistance = 1.6;
    controls.maxDistance = 7;
    controls.rotateSpeed = 0.5; // on « attrape » le décor, comme dans une vue panoramique
    controls.addEventListener('change', rendre);
    groupe = new Group();
    const geo = new SphereGeometry(0.5, 96, 64);
    chrome = new Mesh(geo, new MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0 }));
    gris = new Mesh(geo, new MeshStandardMaterial({ color: new Color(0.18, 0.18, 0.18), metalness: 0, roughness: 1 }));
    groupe.add(chrome, gris);
    scene.add(groupe);
  }
  vue.append(renderer.domElement);
  obs?.disconnect();
  obs = new ResizeObserver(() => {
    const w = vue.clientWidth, h = vue.clientHeight;
    if (!w || !h) return;
    renderer!.setSize(w, h, false);
    camera.aspect = w / h;
    // Écran en hauteur (téléphone) : boules l'une au-dessus de l'autre, sinon côte à côte.
    const haut = w / h < 0.8;
    chrome.position.set(haut ? 0 : -0.6, haut ? 0.6 : 0, 0);
    gris.position.set(haut ? 0 : 0.6, haut ? -0.6 : 0, 0);
    camera.updateProjectionMatrix();
    rendre();
  });
  obs.observe(vue);
}

function charger(url: string) {
  if (!cache.has(url)) {
    const p = new EXRLoader().setDataType(HalfFloatType).loadAsync(url).then((t) => {
      t.mapping = EquirectangularReflectionMapping;
      return t as DataTexture;
    });
    p.catch(() => cache.delete(url));
    cache.set(url, p);
  }
  return cache.get(url)!;
}

export async function ouvrir(vue: HTMLElement, url: string) {
  preparer(vue);
  if (!renderer!.getContext()) throw new Error('WebGL');
  texture = await charger(url);
  scene.background = texture;
  scene.environment = texture;
  camera.position.set(0, 0.35, 3.2);
  controls.update();
  rendre();
}

export function exposition(ev: number) {
  if (!renderer) return;
  // three.js divise l'exposition par 0,6 dans sa courbe ACES : on compense pour retrouver l'aperçu.
  renderer.toneMappingExposure = 0.6 * 2 ** ev;
  rendre();
}

export function boules(visibles: boolean) {
  if (!renderer) return;
  groupe.visible = visibles;
  rendre();
}

export function fermer() {
  obs?.disconnect();
  obs = null;
}
