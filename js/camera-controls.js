/* =========================================================================
   camera-controls.js — Cámara orbital manual (sin THREE.OrbitControls).
   Drag para rotar, scroll para zoom. Si hay un planeta enfocado, el
   "target" sigue su posición en movimiento (efecto de tracking).
   ========================================================================= */
export function createCameraControls(THREE, camera, domElement) {
  const cam = {
    target: new THREE.Vector3(0, 0, 0),
    theta: 0.7, phi: 1.05,
    radius: 150, targetRadius: 150,
    minR: 8, maxR: 420,
  };
  let focusedMesh = null;
  let dragging = false, lastX = 0, lastY = 0, downX = 0, downY = 0;

  domElement.addEventListener('pointerdown', e => {
    dragging = true; lastX = e.clientX; lastY = e.clientY;
    downX = e.clientX; downY = e.clientY;
    domElement.setPointerCapture(e.pointerId);
  });
  domElement.addEventListener('pointerup', () => { dragging = false; });
  domElement.addEventListener('pointercancel', () => { dragging = false; });
  domElement.addEventListener('pointermove', e => {
    if (!dragging) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    cam.theta -= dx * 0.0045;
    cam.phi = Math.min(Math.PI - 0.18, Math.max(0.18, cam.phi - dy * 0.0045));
  });
  domElement.addEventListener('wheel', e => {
    e.preventDefault();
    cam.targetRadius *= (1 + e.deltaY * 0.0011);
    cam.targetRadius = Math.min(cam.maxR, Math.max(cam.minR, cam.targetRadius));
  }, { passive: false });

  const raycaster = new THREE.Raycaster();
  const mouseNDC = new THREE.Vector2();

  /** Devuelve el primer objeto de `meshes` bajo el cursor, o null si fue un drag (no un click). */
  function pickFromPointerUp(e, meshes) {
    if (Math.abs(e.clientX - downX) > 5 || Math.abs(e.clientY - downY) > 5) return null;
    mouseNDC.x = (e.clientX / innerWidth) * 2 - 1;
    mouseNDC.y = -(e.clientY / innerHeight) * 2 + 1;
    raycaster.setFromCamera(mouseNDC, camera);
    const hits = raycaster.intersectObjects(meshes);
    return hits.length ? hits[0].object : null;
  }
  function focusOnMesh(mesh) {
    focusedMesh = mesh;
    const r = mesh.userData.visR || 1;
    cam.targetRadius = Math.max(r * 7, 14);
  }
  function clearFocus() {
    focusedMesh = null;
    cam.targetRadius = 150;
  }

  function update() {
    cam.radius += (cam.targetRadius - cam.radius) * 0.09;
    const desired = focusedMesh ? focusedMesh.position : new THREE.Vector3(0, 0, 0);
    cam.target.lerp(desired, 0.08);
    const sinPhi = Math.sin(cam.phi);
    camera.position.set(
      cam.target.x + cam.radius * sinPhi * Math.cos(cam.theta),
      cam.target.y + cam.radius * Math.cos(cam.phi),
      cam.target.z + cam.radius * sinPhi * Math.sin(cam.theta),
    );
    camera.lookAt(cam.target);
  }

  return { cam, focusOnMesh, clearFocus, update, pickFromPointerUp, get focusedMesh() { return focusedMesh; } };
}
