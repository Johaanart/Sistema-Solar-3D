/* =========================================================================
   data.js — Datos astronómicos del sistema solar.
   Distancias (UA) y períodos orbitales son reales. visR / visDist son
   valores curados a propósito: a escala real Mercurio sería invisible
   junto a Júpiter, así que se prioriza una escena legible y navegable
   sobre la precisión de maqueta.
   ========================================================================= */

export const PLANETS = [
  { id:'mercurio', nombre:'Mercurio', distUA:0.39, radioKm:2439,  periodoDias:88,    color:0x9c9c9c, ecc:0.205, visR:1.0, visDist:34.5, moons:'0',   tag:'Planeta rocoso',
    fact:'Un día solar en Mercurio dura más que su año: dos vueltas al Sol equivalen a un giro completo sobre su eje.' },
  { id:'venus', nombre:'Venus', distUA:0.72, radioKm:6051, periodoDias:225, color:0xe8cda2, ecc:0.007, visR:1.7, visDist:42, moons:'0', tag:'Planeta rocoso',
    fact:'Gira en sentido retrógrado: en Venus el Sol sale por el oeste.' },
  { id:'tierra', nombre:'Tierra', distUA:1.00, radioKm:6371, periodoDias:365, color:0x2a6dd1, ecc:0.017, visR:1.8, visDist:48, moons:'1', tag:'Planeta rocoso',
    fact:'El único cuerpo conocido con placas tectónicas activas y vida confirmada.' },
  { id:'marte', nombre:'Marte', distUA:1.52, radioKm:3389, periodoDias:687, color:0xc1440e, ecc:0.093, visR:1.3, visDist:55, moons:'2', tag:'Planeta rocoso',
    fact:'Alberga el volcán más grande del sistema solar, el Monte Olimpo, casi tres veces la altura del Everest.' },
  { id:'jupiter', nombre:'Júpiter', distUA:5.20, radioKm:69911, periodoDias:4333, color:0xd9a066, ecc:0.048, visR:4.4, visDist:85, moons:'≈ 95', tag:'Gigante gaseoso',
    fact:'Su Gran Mancha Roja es una tormenta más ancha que la Tierra, activa desde hace siglos.' },
  { id:'saturno', nombre:'Saturno', distUA:9.58, radioKm:58232, periodoDias:10759, color:0xe3c98f, ecc:0.056, visR:3.8, visDist:109, moons:'≈ 146', tag:'Gigante gaseoso', anillos:true,
    fact:'Su densidad es tan baja que, en un océano suficientemente grande, flotaría.' },
  { id:'urano', nombre:'Urano', distUA:19.18, radioKm:25362, periodoDias:30687, color:0xa8d8d8, ecc:0.046, visR:2.7, visDist:148, moons:'≈ 28', tag:'Gigante de hielo',
    fact:'Gira casi de costado: su eje de rotación apunta prácticamente hacia el Sol.' },
  { id:'neptuno', nombre:'Neptuno', distUA:30.07, radioKm:24622, periodoDias:60190, color:0x3f5bcf, ecc:0.010, visR:2.6, visDist:181, moons:'≈ 16', tag:'Gigante de hielo',
    fact:'Tiene los vientos más rápidos del sistema solar: ráfagas de hasta 2100 km/h.' },
];

export const SUN_VIS_R = 6.5;

/** Posición orbital continua (no por frames discretos), Sol en el foco de la elipse. */
export function planetPosition(p, dia) {
  const a = p.visDist, ecc = p.ecc;
  const b = a * Math.sqrt(1 - ecc * ecc);
  const c = a * ecc;
  const ang = (2 * Math.PI * (dia % p.periodoDias)) / p.periodoDias;
  return { x: a * Math.cos(ang) - c, y: 0, z: b * Math.sin(ang) };
}
