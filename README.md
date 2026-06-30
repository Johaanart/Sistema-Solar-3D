# 🪐 Simulación 3D Interactiva del Sistema Solar

Simulación astronómica interactiva construida en **Python + Plotly**, que permite explorar los 8 planetas del sistema solar, sus órbitas elípticas y su movimiento relativo en el tiempo, con navegación libre de cámara (rotación, zoom y paneo).

## Demo
Abre `sistema_solar_3d.html` en cualquier navegador — no requiere instalación ni servidor.

## Características

- **Datos astronómicos reales**: distancias medias al Sol (UA), radios planetarios, períodos orbitales y excentricidad de cada órbita.
- **Escalado inteligente**: las distancias y tamaños usan escalas logarítmica y de raíz cuadrada para que todo el sistema solar sea visible y navegable en una sola escena (a escala real, Mercurio sería invisible junto a Júpiter).
- **Órbitas elípticas** calculadas con el Sol en el foco de la elipse (geometría kepleriana simplificada).
- **Animación temporal** con slider y botón de reproducción para observar el movimiento orbital relativo de cada planeta.
- **Anillos de Saturno** renderizados como geometría independiente.
- **Fondo estrellado** generado proceduralmente.
- **Cámara 3D libre**: rotación, zoom y paneo nativos de Plotly (clic + arrastrar, scroll para zoom).

## Stack técnico

- Python 3
- Plotly (`graph_objects`, `Surface`, `Scatter3d`, animación por `Frames`)
- NumPy (cálculo de geometría orbital y mallas esféricas)

## Cómo ejecutarlo localmente

```bash
pip install plotly numpy
python solar_system_sim.py
```

Esto genera `sistema_solar_3d.html`, que puedes abrir directamente en tu navegador.

## Autor

Johan Gonzalez Lemus — [LinkedIn](https://www.linkedin.com/in/johan-gonzalez-lemus) · [GitHub](https://github.com/Johaanart)
