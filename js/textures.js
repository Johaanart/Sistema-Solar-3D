/* =========================================================================
   textures.js — Texturas 100% procedurales generadas en <canvas>.
   El proyecto no descarga ni licencia ningún asset externo.
   ========================================================================= */

function hexToRgb(hex) { return [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255]; }
function shade([r, g, b], f) {
  return `rgb(${Math.min(255, Math.max(0, r * f)) | 0},${Math.min(255, Math.max(0, g * f)) | 0},${Math.min(255, Math.max(0, b * f)) | 0})`;
}

export function makePlanetTexture(THREE, colorHex, gasGiant) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 128;
  const ctx = c.getContext('2d');
  const rgb = hexToRgb(colorHex);
  ctx.fillStyle = shade(rgb, 1); ctx.fillRect(0, 0, 256, 128);

  if (gasGiant) {
    const bands = 9 + Math.floor(Math.random() * 4);
    for (let i = 0; i < bands; i++) {
      const y = (i / bands) * 128;
      const h = 128 / bands;
      ctx.fillStyle = shade(rgb, 0.75 + Math.random() * 0.55);
      ctx.globalAlpha = 0.55;
      ctx.fillRect(0, y, 256, h);
    }
    ctx.globalAlpha = 1;
  } else {
    ctx.globalAlpha = 0.35;
    for (let i = 0; i < 140; i++) {
      const x = Math.random() * 256, y = Math.random() * 128, r = 2 + Math.random() * 7;
      ctx.fillStyle = shade(rgb, Math.random() > 0.5 ? 1.3 : 0.65);
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

export function makeGlowSprite(THREE, colorHex, size) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const ctx = c.getContext('2d');
  const rgb = hexToRgb(colorHex);
  const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.9)`);
  grad.addColorStop(0.4, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.25)`);
  grad.addColorStop(1, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0)`);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(size, size, 1);
  return sprite;
}

export function makeLabel(THREE, text) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64;
  const ctx = c.getContext('2d');
  ctx.font = '500 30px "JetBrains Mono", monospace';
  ctx.fillStyle = '#e8ecf4';
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 6;
  ctx.fillText(text.toUpperCase(), 128, 40);
  const tex = new THREE.CanvasTexture(c);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(9, 2.25, 1);
  sprite.renderOrder = 10;
  return sprite;
}

/** Textura de anillo (banda horizontal) + corrección de UV radial para RingGeometry. */
export function buildRing(THREE, innerR, outerR) {
  const geo = new THREE.RingGeometry(innerR, outerR, 128, 1);
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  const v3 = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v3.fromBufferAttribute(pos, i);
    const r = v3.length();
    uv.setXY(i, (r - innerR) / (outerR - innerR), 1);
  }
  const c = document.createElement('canvas'); c.width = 256; c.height = 4;
  const ctx = c.getContext('2d');
  for (let x = 0; x < 256; x++) {
    const t = x / 256;
    const gap = (t > 0.32 && t < 0.36) || (t > 0.62 && t < 0.65);
    const alpha = gap ? 0.05 : 0.35 + 0.4 * Math.abs(Math.sin(t * 30));
    ctx.fillStyle = `rgba(225,210,175,${alpha})`;
    ctx.fillRect(x, 0, 1, 4);
  }
  const tex = new THREE.CanvasTexture(c);
  const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, transparent: true });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = Math.PI / 2;
  return mesh;
}
