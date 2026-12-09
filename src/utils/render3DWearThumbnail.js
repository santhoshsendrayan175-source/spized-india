import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildGarment3DGroup } from './garment3dBuilder';

let sharedRenderer = null;
let sharedScene = null;
let sharedCamera = null;
const thumbnailCache = new Map();

function ensureOffscreenStudio() {
  if (sharedRenderer) return true;
  try {
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    renderer.setSize(320, 320);
    renderer.setPixelRatio(1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;

    const scene = new THREE.Scene();

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.58;
    roomEnv.dispose();
    pmrem.dispose();

    const ambient = new THREE.AmbientLight(0xffffff, 0.28);
    scene.add(ambient);

    const hemi = new THREE.HemisphereLight(0xf8fafc, 0x94a3b8, 0.65);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfffcf8, 1.38);
    keyLight.position.set(2.4, 3.8, 3.4);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 1.05);
    rimLight.position.set(-2.6, 1.8, -2.5);
    scene.add(rimLight);

    const camera = new THREE.PerspectiveCamera(33, 1, 0.1, 20);
    // 3/4 editorial studio angle
    camera.position.set(0.95, 0.28, 3.3);
    camera.lookAt(0, 0, 0);

    sharedRenderer = renderer;
    sharedScene = scene;
    sharedCamera = camera;
    return true;
  } catch {
    return false;
  }
}

export function render3DWearThumbnail(config) {
  const key = JSON.stringify({
    v: 'pro-studio-v28',
    apparelType: config.apparelType,
    sleeveStyle: config.sleeveStyle || '',
    genderFit: config.genderFit || 'Men',
    primaryColor: config.primaryColor,
    accentColor: config.accentColor,
    textColor: config.textColor || 'auto',
    collarStyle: config.collarStyle,
    pattern: config.pattern,
    fontStyle: config.fontStyle || 'Varsity Block',
    textOutline: Boolean(config.textOutline),
    sleeveTrim: config.sleeveTrim !== false,
    flagBadge: config.flagBadge || 'None',
    teamName: config.teamName || '',
    jerseyNumber: config.jerseyNumber || '',
    sponsorSubText: config.sponsorSubText || '',
    sportName: config.sportName || '',
    layout: config.layout || null,
    logoDataUrl: config.logoDataUrl ? config.logoDataUrl.slice(0, 64) : '',
  });

  if (thumbnailCache.has(key)) {
    return thumbnailCache.get(key);
  }

  if (!ensureOffscreenStudio()) {
    return null;
  }

  const thumbDist =
    config.apparelType === 'Full Jersey Kit' || config.apparelType === 'Tracksuit'
      ? 3.84
      : config.apparelType === 'Track Pants' || config.apparelType === 'Compression Tights'
      ? 3.46
      : config.apparelType === 'Athletic Socks'
      ? 2.82
      : 3.05;
  sharedCamera.position.set(0.46, 0.3, thumbDist);
  sharedCamera.lookAt(0, -0.02, 0);

  const { group, dispose } = buildGarment3DGroup(config);
  // Crisp studio 3/4 editorial framing matching product lookbook grid
  group.rotation.y = -0.22;
  sharedScene.add(group);
  sharedRenderer.render(sharedScene, sharedCamera);
  const dataUrl = sharedRenderer.domElement.toDataURL('image/png');
  sharedScene.remove(group);
  dispose();

  if (thumbnailCache.size > 120) {
    thumbnailCache.clear();
  }
  thumbnailCache.set(key, dataUrl);
  return dataUrl;
}
