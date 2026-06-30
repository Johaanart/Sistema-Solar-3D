/* =========================================================================
   scene.js — Escena base: renderer, cámara, luces, campo de estrellas y Sol.
   ========================================================================= */
import { SUN_VIS_R } from './data.js';
import { makePlanetTexture, makeGlowSprite } from './textures.js';

export function initScene(THREE, wrapEl) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48, innerWidth / innerHeight, 0.1, 4000);
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);
  wrapEl.appendChild(renderer.domElement);

  scene.add(new THREE.AmbientLight(0x335577, 0.35));
  const sunLight = new THREE.PointLight(0xfff2d6, 2.6, 0, 0);
  scene.add(sunLight);

  buildStarfield(THREE, scene);

  const sunGeo = new THREE.SphereGeometry(SUN_VIS_R, 48, 48);
  const sunMat = new THREE.MeshBasicMaterial({ map: makePlanetTexture(THREE, 0xffaa33, true) });
  const sun = new THREE.Mesh(sunGeo, sunMat);
  scene.add(sun);
  scene.add(makeGlowSprite(THREE, 0xffb454, SUN_VIS_R * 7));

  window.addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });

  return { scene, camera, renderer, sun };
}

function buildStarfield(THREE, scene) {
  const N = 3500;
  const pos = new Float32Array(N * 3);
  const col = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const r = 400 + Math.random() * 900;
    const theta = Math.acos(2 * Math.random() - 1);
    const phi = Math.random() * Math.PI * 2;
    pos[i * 3]     = r * Math.sin(theta) * Math.cos(phi);
    pos[i * 3 + 1] = r * Math.cos(theta);
    pos[i * 3 + 2] = r * Math.sin(theta) * Math.sin(phi);
    const b = 0.4 + Math.random() * 0.6;
    const tint = Math.random();
    col[i * 3]     = b * (tint > 0.85 ? 0.7 : 1);
    col[i * 3 + 1] = b * (tint > 0.85 ? 0.8 : 1);
    col[i * 3 + 2] = b;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const mat = new THREE.PointsMaterial({ size: 1.3, vertexColors: true, sizeAttenuation: false });
  scene.add(new THREE.Points(geo, mat));
}
