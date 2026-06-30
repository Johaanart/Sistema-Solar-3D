/* =========================================================================
   main.js — Punto de entrada. Orquesta scene.js / bodies.js /
   camera-controls.js / ui.js y corre el loop de animación.
   ========================================================================= */
import { PLANETS, planetPosition } from './data.js';
import { initScene } from './scene.js';
import { buildBodies } from './bodies.js';
import { createCameraControls } from './camera-controls.js';
import { initUI } from './ui.js';

const THREE = window.THREE; // cargado vía CDN como script clásico (ver index.html)

const wrapEl = document.getElementById('scene-wrap');
const { scene, camera, renderer, sun } = initScene(THREE, wrapEl);
const { planetMeshes, orbitLines } = buildBodies(THREE, scene);
const controls = createCameraControls(THREE, camera, renderer.domElement);

let simDay = 0;
let isPlaying = true;
let speedMul = 4; // días simulados por segundo real
let showOrbits = true, showLabels = true;

const ui = initUI({
  THREE, camera, orbitLines,
  onFocus: p => controls.focusOnMesh(p._mesh),
  onClear: () => controls.clearFocus(),
  onSpeedChange: v => { speedMul = v; },
  onTogglePlay: playing => { isPlaying = playing; },
  onToggleOrbits: checked => { showOrbits = checked; orbitLines.forEach(o => o.visible = checked); },
  onToggleLabels: checked => { showLabels = checked; PLANETS.forEach(p => p._label.visible = checked); },
});

// clic directo sobre un planeta en la escena 3D
renderer.domElement.addEventListener('pointerup', e => {
  const hit = controls.pickFromPointerUp(e, planetMeshes);
  if (hit) hit.userData._chip.click(); // reusa el mismo flujo que un click en el riel inferior
});

const clock = new THREE.Clock();

function tick() {
  requestAnimationFrame(tick);
  const dt = Math.min(clock.getDelta(), 0.1);
  if (isPlaying) simDay += dt * speedMul;

  PLANETS.forEach(p => {
    const pos = planetPosition(p, simDay);
    p._mesh.position.set(pos.x, pos.y, pos.z);
    p._mesh.rotation.y += dt * 0.4;
    if (p._ring) p._ring.position.set(pos.x, pos.y, pos.z);
  });

  sun.rotation.y += dt * 0.05;
  controls.update();
  ui.updateReticle(controls.focusedMesh);
  ui.updateTelemetry(simDay);

  renderer.render(scene, camera);
}

tick();
