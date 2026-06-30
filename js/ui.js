/* =========================================================================
   ui.js — Conecta los datos de PLANETS con el HUD: panel lateral, riel de
   chips, controles de reproducción/velocidad y el reticle de "tracking".
   ========================================================================= */
import { PLANETS } from './data.js';

function fmtKm(n) { return n.toLocaleString('es-CO') + ' km'; }

export function initUI({ THREE, camera, orbitLines, onFocus, onClear, onSpeedChange, onTogglePlay, onToggleOrbits, onToggleLabels }) {
  const infoPanel = document.getElementById('infoPanel');
  const reticle = document.getElementById('reticle');
  const rail = document.getElementById('planetRail');

  PLANETS.forEach(p => {
    const chip = document.createElement('div');
    chip.className = 'chip';
    chip.textContent = p.nombre;
    chip.dataset.id = p.id;
    chip.addEventListener('click', () => focusOn(p));
    rail.appendChild(chip);
    p._chip = chip;
  });

  function focusOn(p) {
    onFocus(p);

    document.querySelectorAll('.chip').forEach(c => {
      const active = c.dataset.id === p.id;
      c.classList.toggle('active', active);
      c.style.background = active ? `#${p.color.toString(16).padStart(6, '0')}` : '';
    });
    orbitLines.forEach(o => { o.material.opacity = 0.12; o.material.color.set(0x5ad1e6); });
    p._orbitMat.opacity = 0.55;
    p._orbitMat.color.set(0xffb454);

    document.getElementById('pTag').textContent = p.tag.toUpperCase();
    document.getElementById('pName').textContent = p.nombre;
    document.getElementById('pDist').textContent = p.distUA.toFixed(2) + ' UA';
    document.getElementById('pRadius').textContent = fmtKm(p.radioKm);
    document.getElementById('pPeriod').textContent = p.periodoDias.toLocaleString('es-CO') + ' días';
    document.getElementById('pEcc').textContent = p.ecc.toFixed(3);
    document.getElementById('pMoons').textContent = p.moons;
    document.getElementById('pFact').textContent = p.fact;
    infoPanel.classList.add('open');
    reticle.style.display = 'block';
    document.getElementById('reticleTag').textContent = p.nombre.toUpperCase();
  }

  function clearFocus() {
    onClear();
    document.querySelectorAll('.chip').forEach(c => { c.classList.remove('active'); c.style.background = ''; });
    orbitLines.forEach(o => { o.material.opacity = 0.22; o.material.color.set(0x5ad1e6); });
    infoPanel.classList.remove('open');
    reticle.style.display = 'none';
  }

  document.getElementById('closePanel').addEventListener('click', clearFocus);
  document.getElementById('resetView').addEventListener('click', clearFocus);

  // ---- play / pause ----
  const playBtn = document.getElementById('playPause');
  const iconPlay = document.getElementById('iconPlay'), iconPause = document.getElementById('iconPause');
  let isPlaying = true;
  playBtn.addEventListener('click', () => {
    isPlaying = !isPlaying;
    iconPlay.style.display = isPlaying ? 'none' : 'block';
    iconPause.style.display = isPlaying ? 'block' : 'none';
    onTogglePlay(isPlaying);
  });

  // ---- velocidad ----
  const speedSlider = document.getElementById('speedSlider');
  const speedVal = document.getElementById('speedVal');
  function applySpeed() {
    const speedMul = Math.pow(speedSlider.value / 20, 2); // curva no lineal: más control en velocidades bajas
    speedVal.textContent = (speedMul < 1 ? speedMul.toFixed(2) : speedMul.toFixed(0)) + ' d/s';
    onSpeedChange(speedMul);
  }
  speedSlider.addEventListener('input', applySpeed);
  applySpeed();

  // ---- toggles ----
  document.getElementById('toggleOrbits').addEventListener('change', e => onToggleOrbits(e.target.checked));
  document.getElementById('toggleLabels').addEventListener('change', e => onToggleLabels(e.target.checked));

  // ---- telemetría + reticle (llamados desde el loop principal) ----
  const dayCounterEl = document.getElementById('dayCounter');
  const yearCounterEl = document.getElementById('yearCounter');

  function updateTelemetry(simDay) {
    dayCounterEl.textContent = 'DÍA ' + Math.floor(simDay).toLocaleString('es-CO');
    yearCounterEl.textContent = (simDay / 365.25).toFixed(2);
  }

  function updateReticle(focusedMesh) {
    if (!focusedMesh) return;
    const v = focusedMesh.position.clone().project(camera);
    if (v.z > 1) { reticle.style.display = 'none'; return; }
    reticle.style.display = 'block';
    reticle.style.left = ((v.x * 0.5 + 0.5) * innerWidth) + 'px';
    reticle.style.top = ((-v.y * 0.5 + 0.5) * innerHeight) + 'px';
  }

  document.getElementById('loading').style.display = 'none';

  return { updateTelemetry, updateReticle };
}
