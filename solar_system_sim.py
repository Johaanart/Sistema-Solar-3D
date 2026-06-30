"""
Simulación 3D Interactiva del Sistema Solar
Autor: Johan Gonzalez Lemus

Stack: Python + Plotly
Características:
- Posiciones orbitales calculadas a partir de datos astronómicos reales
  (distancia media al Sol, período orbital, excentricidad simplificada)
- Escala logarítmica para tamaños de planetas (escala real haría a Mercurio invisible)
- Distancias en escala semi-real (comprimida para que todo quepa en una vista navegable)
- Animación temporal con slider y botón de reproducción
- Cámara 3D libre: rotación, zoom y paneo nativos de Plotly
- Fondo estrellado generado proceduralmente
- Anillos de Saturno renderizados como geometría independiente
"""

import numpy as np
import plotly.graph_objects as go

# ----------------------------------------------------------------------
# 1. DATOS ASTRONÓMICOS REALES
# ----------------------------------------------------------------------
# distancia_ua: distancia media al Sol en Unidades Astronómicas
# radio_km: radio real del planeta en km (se usa para escala log de tamaño)
# periodo_dias: período orbital real en días terrestres
# color: color aproximado del planeta
# excentricidad: forma de la órbita (0 = círculo perfecto)

PLANETAS = [
    {"nombre": "Mercurio", "distancia_ua": 0.39, "radio_km": 2439,
     "periodo_dias": 88, "color": "#9c9c9c", "excentricidad": 0.205},
    {"nombre": "Venus", "distancia_ua": 0.72, "radio_km": 6051,
     "periodo_dias": 225, "color": "#e8cda2", "excentricidad": 0.007},
    {"nombre": "Tierra", "distancia_ua": 1.00, "radio_km": 6371,
     "periodo_dias": 365, "color": "#2a6dd1", "excentricidad": 0.017},
    {"nombre": "Marte", "distancia_ua": 1.52, "radio_km": 3389,
     "periodo_dias": 687, "color": "#c1440e", "excentricidad": 0.093},
    {"nombre": "Júpiter", "distancia_ua": 5.20, "radio_km": 69911,
     "periodo_dias": 4333, "color": "#d9a066", "excentricidad": 0.048},
    {"nombre": "Saturno", "distancia_ua": 9.58, "radio_km": 58232,
     "periodo_dias": 10759, "color": "#e3c98f", "excentricidad": 0.056,
     "tiene_anillos": True},
    {"nombre": "Urano", "distancia_ua": 19.18, "radio_km": 25362,
     "periodo_dias": 30687, "color": "#a8d8d8", "excentricidad": 0.046},
    {"nombre": "Neptuno", "distancia_ua": 30.07, "radio_km": 24622,
     "periodo_dias": 60190, "color": "#3f5bcf", "excentricidad": 0.010},
]

RADIO_SOL_KM = 696340

# ----------------------------------------------------------------------
# 2. ESCALAS (clave para que la simulación se vea bien Y sea navegable)
# ----------------------------------------------------------------------
# Si usamos distancias reales en UA, Mercurio queda pegado al Sol y
# Neptuno queda a una distancia que hace invisible todo lo demás.
# Aplicamos una compresión suave (raíz cuadrada) que conserva el orden
# y la proporción relativa, pero hace la escena navegable.

def escala_distancia(ua):
    return np.sqrt(ua) * 6.0

def escala_tamano_planeta(radio_km):
    # Escala logarítmica + offset para que Mercurio no desaparezca
    # ni Júpiter se trague la cámara
    return 2.5 + np.log10(radio_km) * 2.2

RADIO_SOL_VISUAL = 9.0  # tamaño fijo "artístico" para el Sol

# ----------------------------------------------------------------------
# 3. CÁLCULO DE ÓRBITAS (geometría elíptica simplificada)
# ----------------------------------------------------------------------
N_PUNTOS_ORBITA = 200

def calcular_orbita(distancia_visual, excentricidad):
    """Genera los puntos de la elipse orbital en el plano XY."""
    theta = np.linspace(0, 2 * np.pi, N_PUNTOS_ORBITA)
    a = distancia_visual                      # semieje mayor
    b = a * np.sqrt(1 - excentricidad ** 2)    # semieje menor
    c = a * excentricidad                       # distancia focal (Sol en el foco)
    x = a * np.cos(theta) - c
    y = b * np.sin(theta)
    z = np.zeros_like(theta)
    return x, y, z

def posicion_en_tiempo(distancia_visual, excentricidad, periodo_dias, dia):
    """Posición del planeta en su órbita para un día dado (movimiento angular uniforme simplificado)."""
    angulo = 2 * np.pi * (dia % periodo_dias) / periodo_dias
    a = distancia_visual
    b = a * np.sqrt(1 - excentricidad ** 2)
    c = a * excentricidad
    x = a * np.cos(angulo) - c
    y = b * np.sin(angulo)
    z = 0
    return x, y, z

def esfera(radio, x0, y0, z0, n=18):
    """Genera la malla de una esfera 3D para representar un cuerpo celeste."""
    u = np.linspace(0, 2 * np.pi, n)
    v = np.linspace(0, np.pi, n)
    x = radio * np.outer(np.cos(u), np.sin(v)) + x0
    y = radio * np.outer(np.sin(u), np.sin(v)) + y0
    z = radio * np.outer(np.ones_like(u), np.cos(v)) + z0
    return x, y, z

def anillo_saturno(x0, y0, z0, radio_planeta):
    """Genera un disco plano para representar los anillos de Saturno."""
    r_int = radio_planeta * 1.4
    r_ext = radio_planeta * 2.3
    theta = np.linspace(0, 2 * np.pi, 60)
    r = np.linspace(r_int, r_ext, 8)
    theta_grid, r_grid = np.meshgrid(theta, r)
    x = r_grid * np.cos(theta_grid) + x0
    y = r_grid * np.sin(theta_grid) + y0
    z = np.full_like(x, z0)
    return x, y, z

def fondo_estrellado(n_estrellas=600, radio_max=140):
    """Genera puntos aleatorios distribuidos en una esfera grande para simular estrellas de fondo."""
    rng = np.random.default_rng(42)
    phi = rng.uniform(0, 2 * np.pi, n_estrellas)
    costheta = rng.uniform(-1, 1, n_estrellas)
    theta = np.arccos(costheta)
    r = rng.uniform(radio_max * 0.6, radio_max, n_estrellas)
    x = r * np.sin(theta) * np.cos(phi)
    y = r * np.sin(theta) * np.sin(phi)
    z = r * np.cos(theta)
    brillo = rng.uniform(0.3, 1.0, n_estrellas)
    return x, y, z, brillo

# ----------------------------------------------------------------------
# 4. CONSTRUCCIÓN DE LA ESCENA BASE (frame inicial, día 0)
# ----------------------------------------------------------------------

def construir_frame(dia, primer_frame=False):
    """Construye todas las trazas (Sol, órbitas, planetas, anillos) para un día dado."""
    data = []

    # --- Estrellas de fondo (solo necesarias una vez, pero se repiten por simplicidad de Plotly) ---
    ex, ey, ez, ebrillo = fondo_estrellado()
    data.append(go.Scatter3d(
        x=ex, y=ey, z=ez, mode="markers",
        marker=dict(size=1.4, color=ebrillo, colorscale="Greys", opacity=0.8),
        hoverinfo="skip", showlegend=False, name="estrellas"
    ))

    # --- Sol ---
    sx, sy, sz = esfera(RADIO_SOL_VISUAL, 0, 0, 0, n=26)
    data.append(go.Surface(
        x=sx, y=sy, z=sz,
        colorscale=[[0, "#ffcc33"], [0.5, "#ff9900"], [1, "#ff5500"]],
        showscale=False, opacity=1.0, name="Sol",
        lighting=dict(ambient=1.0, diffuse=0.0), hoverinfo="name"
    ))

    # --- Planetas y sus órbitas ---
    for p in PLANETAS:
        dist_v = escala_distancia(p["distancia_ua"])
        tam_v = escala_tamano_planeta(p["radio_km"])

        # Línea de órbita (elipse completa, estática)
        ox, oy, oz = calcular_orbita(dist_v, p["excentricidad"])
        data.append(go.Scatter3d(
            x=ox, y=oy, z=oz, mode="lines",
            line=dict(color="rgba(255,255,255,0.25)", width=1.5),
            hoverinfo="skip", showlegend=False, name=f"orbita_{p['nombre']}"
        ))

        # Posición del planeta en el día actual
        px, py, pz = posicion_en_tiempo(dist_v, p["excentricidad"], p["periodo_dias"], dia)
        gx, gy, gz = esfera(tam_v, px, py, pz)
        data.append(go.Surface(
            x=gx, y=gy, z=gz,
            colorscale=[[0, p["color"]], [1, p["color"]]],
            showscale=False, opacity=1.0, name=p["nombre"],
            hoverinfo="name", lighting=dict(ambient=0.55, diffuse=0.8, specular=0.2)
        ))

        # Anillos de Saturno
        if p.get("tiene_anillos"):
            rx, ry, rz = anillo_saturno(px, py, pz, tam_v)
            data.append(go.Surface(
                x=rx, y=ry, z=rz,
                colorscale=[[0, "#cdb98f"], [1, "#cdb98f"]],
                showscale=False, opacity=0.55, name="Anillos de Saturno",
                hoverinfo="skip"
            ))

    return data


# ----------------------------------------------------------------------
# 5. ANIMACIÓN: generar frames a lo largo de un "año terrestre" extendido
# ----------------------------------------------------------------------
N_FRAMES = 60
DIAS_TOTALES = 700  # un poco más de un año terrestre, para ver movimiento relativo

frames = []
dias_frame = np.linspace(0, DIAS_TOTALES, N_FRAMES)

print("Generando frames de animación (puede tardar unos segundos)...")
frame_inicial_data = construir_frame(0, primer_frame=True)

for i, dia in enumerate(dias_frame):
    frame_data = construir_frame(dia)
    frames.append(go.Frame(data=frame_data, name=str(i)))

# ----------------------------------------------------------------------
# 6. FIGURA FINAL
# ----------------------------------------------------------------------
fig = go.Figure(
    data=frame_inicial_data,
    frames=frames,
    layout=go.Layout(
        title=dict(
            text="Simulación 3D del Sistema Solar — Johan Gonzalez Lemus",
            x=0.5, font=dict(size=20, color="white")
        ),
        paper_bgcolor="black",
        scene=dict(
            xaxis=dict(visible=False),
            yaxis=dict(visible=False),
            zaxis=dict(visible=False),
            bgcolor="black",
            aspectmode="data",
            camera=dict(eye=dict(x=1.4, y=1.4, z=0.9))
        ),
        margin=dict(l=0, r=0, t=60, b=0),
        updatemenus=[dict(
            type="buttons", showactive=False,
            x=0.05, y=0.02, xanchor="left", yanchor="bottom",
            bgcolor="#222", font=dict(color="white"),
            buttons=[
                dict(label="▶ Reproducir", method="animate",
                     args=[None, dict(frame=dict(duration=80, redraw=True),
                                       fromcurrent=True, transition=dict(duration=0))]),
                dict(label="⏸ Pausa", method="animate",
                     args=[[None], dict(frame=dict(duration=0, redraw=False),
                                         mode="immediate", transition=dict(duration=0))]),
            ]
        )],
        sliders=[dict(
            active=0, x=0.1, y=0, xanchor="left", yanchor="top", len=0.85,
            currentvalue=dict(prefix="Día: ", font=dict(color="white")),
            font=dict(color="white"),
            steps=[dict(method="animate", label=f"{int(d)}",
                        args=[[str(i)], dict(mode="immediate",
                                              frame=dict(duration=0, redraw=True),
                                              transition=dict(duration=0))])
                   for i, d in enumerate(dias_frame)]
        )]
    )
)

# ----------------------------------------------------------------------
# 7. EXPORTAR A HTML INTERACTIVO
# ----------------------------------------------------------------------
output_path = "/mnt/user-data/outputs/sistema_solar_3d.html"
fig.write_html(output_path, include_plotlyjs="cdn", full_html=True)
print(f"Simulación exportada en: {output_path}")
