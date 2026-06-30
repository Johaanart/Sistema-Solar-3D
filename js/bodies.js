/* =========================================================================
   bodies.js — Construcción de planetas, líneas de órbita, anillos de
   Saturno y cinturón de asteroides.
   ========================================================================= */
import { PLANETS } from './data.js';
import { makePlanetTexture, makeLabel, buildRing } from './textures.js';

function buildOrbitLine(THREE, a, ecc, color) {
  const pts = [];
  const b = a * Math.sqrt(1 - ecc * ecc);
  const c = a * ecc;
  for (let i = 0; i <= 128; i++) {
    const t = (i / 128) * Math.PI * 2;
    pts.push(new THREE.Vector3(a * Math.cos(t) - c, 0, b * Math.sin(t)));
  }
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.22 });
  return new THREE.Line(geo, mat);
}

function buildAsteroidBelt(THREE, scene) {
  const COUNT = 700;
  const geo = new THREE.IcosahedronGeometry(0.35, 0);
  const mat = new THREE.MeshStandardMaterial({ color: 0x6b6458, roughness: 1 });
  const mesh = new THREE.InstancedMesh(geo, mat, COUNT);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < COUNT; i++) {
    const r = 62 + Math.random() * 18;
    const a = Math.random() * Math.PI * 2;
    const y = (Math.random() - 0.5) * 2.4;
    dummy.position.set(r * Math.cos(a), y, r * Math.sin(a));
    const s = 0.3 + Math.random() * 1.1;
    dummy.scale.set(s, s, s);
    dummy.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  scene.add(mesh);
}

/**
 * Construye los 8 planetas (+ anillos de Saturno) y el cinturón de asteroides.
 * Cuelga referencias a sus objetos 3D (_mesh, _label, _ring, _orbitMat)
 * directamente sobre cada entrada de PLANETS para que el loop principal
 * pueda actualizarlas sin tener que volver a buscarlas.
 */
export function buildBodies(THREE, scene) {
  const planetMeshes = [];
  const orbitLines = [];

  PLANETS.forEach(p => {
    const geo = new THREE.SphereGeometry(p.visR, 32, 32);
    const mat = new THREE.MeshStandardMaterial({
      map: makePlanetTexture(THREE, p.color, !!p.anillos || p.id === 'jupiter'),
      roughness: 0.85, metalness: 0.05,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.userData = p;
    scene.add(mesh);

    const label = makeLabel(THREE, p.nombre);
    mesh.add(label);
    label.position.y = p.visR + 2.2;
    p._label = label;

    if (p.anillos) {
      const ring = buildRing(THREE, p.visR * 1.5, p.visR * 2.5);
      scene.add(ring);
      p._ring = ring;
    }

    const orbit = buildOrbitLine(THREE, p.visDist, p.ecc, 0x5ad1e6);
    scene.add(orbit);
    p._orbitMat = orbit.material;
    orbitLines.push(orbit);

    p._mesh = mesh;
    planetMeshes.push(mesh);
  });

  buildAsteroidBelt(THREE, scene);

  return { planetMeshes, orbitLines };
}
