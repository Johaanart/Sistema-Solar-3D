# Sistema Solar 3D

Simulación interactiva del sistema solar, renderizada en tiempo real en el navegador con Three.js y WebGL. Cámara libre, navegación por planeta y datos astronómicos reales.

## Historial del proyecto

La primera versión se hizo con Python y Plotly (`solar_system_sim.py`): un script que precalculaba 60 frames de la animación y los exportaba a un único HTML estático. Sirvió para tener algo desplegable rápido, pero tenía limitaciones de fondo — la más notoria, un error de escala donde el radio visual del Sol terminaba siendo más grande que la órbita de Mercurio, así que los planetas internos quedaban literalmente metidos dentro del Sol.

Esa versión se conserva en `legacy/` como referencia.

En la rama `refactor-threejs` se reescribió el proyecto sobre Three.js/WebGL, con estos cambios principales:

- Corrección de la escala, para que cada órbita quede despejada del Sol y del resto de planetas.
- Animación orbital continua en el cliente (60 fps) en vez de frames precalculados.
- Cámara orbital manual (arrastrar para rotar, scroll para zoom) y clic directo sobre un planeta para enfocarlo, con panel de datos y la cámara seguíendolo en movimiento.
- Identidad visual propia (HUD tipo telemetría) en vez de la plantilla por defecto de Plotly.
- Código dividido en módulos con responsabilidad única (`css/`, `js/data.js`, `js/scene.js`, etc.) en vez de un solo script.

## Demo

El proyecto usa ES modules (`<script type="module">`), así que no se puede abrir con doble clic — el navegador bloquea los imports por seguridad cuando el archivo se abre directo desde el disco (`file://`). Hay que servirlo con algo:

```bash
python -m http.server 8000
# abre http://localhost:8000
```

O publicarlo en GitHub Pages (ver abajo).

## Arquitectura