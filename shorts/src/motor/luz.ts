// Luces de la skill (lights.ts: día y atardecer) y las que la skill no trae, afinadas con el mismo método:
// sol fijo por toma y relativo a la cámara, luz y sombra de dos tonos, sombras frías (nunca cafés).
import * as THREE from 'three';
import { LIGHTS, LOOK, type LightPreset, type WorldLook } from './skill/lights';
import type { Clima, Hora, Lugar, Toma } from './tipos';
import { camAt } from './camara';

export type Luz = 'day' | 'jungle' | 'golden' | 'night' | 'interior' | 'interior_golden' | 'interior_night' | 'workshop' | 'museum_night' | 'storm' | 'space' | 'arena' | 'selvanoche' | 'ocaso' | 'alba' | 'palacio' | 'gruta' | 'galeria' | 'costa' | 'salac' | 'feria';

const NIGHT: LightPreset = {
  ...LIGHTS.day,
  az: 60, el: 38,
  // noche azul violeta (19-12-2026, medida contra las noches de la referencia: el suelo queda azul oscuro, no verde
  // claro; las caras siguen claras con charTint). Antes lit 0.98/1.04/1.42 y la hierba se veía de día.
  lit: [0.4, 0.47, 0.9], shade: [0.12, 0.13, 0.32], lift: [0.04, 0.05, 0.12], lambert: 0.35, sideK: 0.84, term: 0.18,
  charTint: [0.88, 0.92, 1.06], charShade: 0.84, charGrad: 0.09, bodyGrad: 0.22, sideTint: [0.86, 0.88, 1.0],
  blob: [0.55, 0.55, 0.7], actorShadow: false,
  top: '#152352', hor: '#3a55a8', fog: '#2e4288', fogNear: 30, fogFar: 260, sunCol: '#b4c4ff', sunI: 1.5,
};
// selva de día (21-12-2026): con la sombra fría del día, la sombra de las copas sobre la hojarasca salía azul y parecía
// agua; bajo el follaje la sombra es verde y templada
const JUNGLE: LightPreset = {
  ...LIGHTS.day,
  shade: [0.27, 0.33, 0.24], lift: [0.05, 0.07, 0.05],
};
const INTERIOR: LightPreset = {
  ...LIGHTS.day,
  az: 120, el: 40,
  // luz de salón con velas, como los interiores de la referencia (brillo medio 0.31-0.43): más cálida, menos fuerte
  // y con la sombra más abierta (menos contraste)
  lit: [1.24, 1.1, 0.9], shade: [0.5, 0.43, 0.46], lift: [0.06, 0.05, 0.07], term: 0.25,
  charTint: [1.0, 0.95, 0.88], charShade: 0.9,
  fog: '#d8cfc4', fogNear: 30, fogFar: 160,
};
const INTERIOR_GOLDEN: LightPreset = {
  ...LIGHTS.golden,
  az: 110, el: 18,
  lit: [1.4, 0.92, 0.55], shade: [0.3, 0.26, 0.4], lift: [0.05, 0.05, 0.1], term: 0.12,
  charTint: [1.0, 0.86, 0.72], charShade: 0.88, actorShadow: false,
  fog: '#d9a888', fogNear: 30, fogFar: 160,
};
const INTERIOR_NIGHT: LightPreset = {
  ...LIGHTS.golden,
  az: 120, el: 50,
  lit: [1.15, 0.9, 0.62], shade: [0.16, 0.15, 0.28], lift: [0.04, 0.04, 0.1], term: 0.2,
  charTint: [1.0, 0.85, 0.7], charShade: 0.82, actorShadow: false,
  fog: '#2a2230', fogNear: 20, fogFar: 120,
};
// taller de madera a la luz de los faroles (21-12-2026): con la sombra violeta de arriba, las sombras de los engranajes en
// la pared de tablas parecían manchas de pintura azul; aquí son ciruela cálido y se leen como sombras
const WORKSHOP: LightPreset = {
  ...INTERIOR_NIGHT,
  shade: [0.27, 0.19, 0.2], lift: [0.035, 0.02, 0.035],
};
// el museo cerrado de noche (19-12-2026): con la luna azul de los exteriores el Louvre salía todo azul y al usuario no
// le gustó; pidió «oscuro, sin luz»: oscuridad neutra (ni azul ni naranja), sin focos, y los personajes legibles
const MUSEUM_NIGHT: LightPreset = {
  ...LIGHTS.day,
  az: 100, el: 55,
  lit: [0.6, 0.58, 0.57], shade: [0.11, 0.11, 0.12], lift: [0.03, 0.03, 0.03], term: 0.2,
  charTint: [0.94, 0.93, 0.92], charShade: 0.82, actorShadow: false,
  fog: '#2a2628', fogNear: 20, fogFar: 120,
};
const STORM: LightPreset = {
  ...LIGHTS.day,
  az: 70, el: 50,
  lit: [0.95, 0.98, 1.05], shade: [0.3, 0.32, 0.42], lift: [0.04, 0.05, 0.09],
  charTint: [0.9, 0.92, 0.98], charShade: 0.9,
  fog: '#7d8794', fogNear: 15, fogFar: 160, sunI: 1.6,
};
const SPACE: LightPreset = {
  ...LIGHTS.day,
  az: 80, el: 30,
  lit: [1.55, 1.5, 1.42], shade: [0.1, 0.1, 0.2], lift: [0.02, 0.02, 0.06], term: 0.1,
  charTint: [1.0, 0.97, 0.95], charShade: 0.8,
  fog: '#000000', fogNear: 400, fogFar: 1200,
};
// el estadio de sumo (23-12-2026): el sol de la escena cae casi a plomo, como el foco del techo colgante; la luz de verdad la
// ponen los charcos de cada combate (Mundo.focos) y fuera de ellos todo se queda en penumbra violeta
const ARENA: LightPreset = {
  ...LIGHTS.day,
  az: 40, el: 74,
  lit: [1.42, 1.34, 1.26], shade: [0.32, 0.27, 0.42], lift: [0.05, 0.04, 0.09], term: 0.24,
  charTint: [1.0, 0.98, 0.98], charShade: 0.86, actorShadow: true,
  fog: '#1c1438', fogNear: 16, fogFar: 78,
};
// --- vídeo del árbol de la selva (23-12-2026). La selva de noche no es azul: luna verde agua entre las copas y, encima, la luz
// cálida de cada escena (el árbol encendido, la alarma, las linternas), que ponen los charcos de Mundo.focos
const SELVANOCHE: LightPreset = {
  ...LIGHTS.day,
  az: 55, el: 46,
  lit: [0.5, 0.74, 0.68], shade: [0.1, 0.17, 0.19], lift: [0.018, 0.04, 0.045], lambert: 0.35, sideK: 0.84, term: 0.2,
  charTint: [0.95, 0.98, 0.98], charShade: 0.84, charGrad: 0.09, bodyGrad: 0.22, sideTint: [0.88, 0.92, 0.96],
  blob: [0.5, 0.56, 0.58], actorShadow: false,
  top: '#0a2233', hor: '#2f7f78', fog: '#10393c', fogNear: 14, fogFar: 90, sunCol: '#c8ffe8', sunI: 1.5,
};
// el río al anochecer: cielo rosa y violeta para que las bolas doradas brillen
const OCASO: LightPreset = {
  ...LIGHTS.golden,
  az: 40, el: 16,
  lit: [1.12, 0.74, 0.86], shade: [0.24, 0.17, 0.38], lift: [0.05, 0.03, 0.1], term: 0.14,
  charTint: [1.0, 0.9, 0.95], charShade: 0.84, actorShadow: false,
  fog: '#9a5fa6', fogNear: 30, fogFar: 260,
};
// amanecer melocotón, con bruma y sol bajo: la salida de la selva
const ALBA: LightPreset = {
  ...LIGHTS.golden,
  az: 35, el: 20,
  lit: [1.52, 1.2, 0.86], shade: [0.42, 0.36, 0.44], lift: [0.06, 0.045, 0.05], term: 0.16,
  charTint: [1.0, 0.95, 0.88], charShade: 0.88, actorShadow: true,
  fog: '#ffd2a4', fogNear: 16, fogFar: 150,
};
// --- vídeo de la silla trampa (24-12-2026): el salón a la luz de las velas (oro en lo claro, violeta en la sombra), la gruta del
// vino (naranja de fuego y sombras ciruela) y el museo de hoy (focos blancos sobre muro verde)
const PALACIO: LightPreset = {
  ...INTERIOR,
  az: 130, el: 46,
  lit: [1.42, 1.2, 0.92], shade: [0.4, 0.3, 0.46], lift: [0.05, 0.035, 0.07], term: 0.24,
  charTint: [1.0, 0.965, 0.92], charShade: 0.88,
  fog: '#5a3a5c', fogNear: 14, fogFar: 60,
};
const GRUTA: LightPreset = {
  ...INTERIOR_NIGHT,
  lit: [1.3, 0.94, 0.58], shade: [0.26, 0.15, 0.2], lift: [0.04, 0.02, 0.03], term: 0.22,
  charTint: [1.0, 0.92, 0.82], charShade: 0.84,
  fog: '#2a1420', fogNear: 8, fogFar: 40,
};
const GALERIA: LightPreset = {
  ...INTERIOR,
  az: 110, el: 56,
  lit: [1.3, 1.24, 1.14], shade: [0.34, 0.33, 0.42], lift: [0.045, 0.045, 0.06], term: 0.24,
  charTint: [1.0, 0.985, 0.965], charShade: 0.88,
  fog: '#20302c', fogNear: 20, fogFar: 80,
};
// --- vídeo de la roca (25-12-2026): la tarde dorada del acantilado, con el sol bajo pero de lado. Con el de la skill (a contraluz) la
// roca salía color ladrillo y la hierba, casi negra
const COSTA: LightPreset = {
  ...LIGHTS.golden,
  az: 122, el: 26,
  lit: [1.52, 1.14, 0.76], shade: [0.42, 0.34, 0.48], lift: [0.06, 0.045, 0.065], term: 0.16,
  charTint: [1.0, 0.955, 0.89], charShade: 0.88, actorShadow: true,
  fog: '#f6b78c', fogNear: 130, fogFar: 1500,
};
// --- vídeo del columpio (27-12-2026): la sala que da vueltas, a la luz de su lámpara. El sol viene casi de cara para que la góndola no
// haga sombra en las caras cuando la cámara se pone boca abajo; la feria de noche es morada con luz de bombillas, no azul
const SALAC: LightPreset = {
  ...PALACIO,
  az: 32, el: 34,
  lit: [1.40, 1.19, 0.94], shade: [0.42, 0.31, 0.42], lift: [0.055, 0.035, 0.06], term: 0.24,
  charTint: [1.0, 0.97, 0.93], charShade: 0.88, actorShadow: true,
  fog: '#3a2434', fogNear: 20, fogFar: 74,
};
const FERIA: LightPreset = {
  ...NIGHT,
  az: 52, el: 44,
  lit: [0.86, 0.64, 0.92], shade: [0.22, 0.14, 0.36], lift: [0.05, 0.03, 0.09], lambert: 0.35, term: 0.2,
  charTint: [1.0, 0.955, 0.965], charShade: 0.85, sideTint: [0.95, 0.88, 0.98],
  blob: [0.6, 0.5, 0.68], actorShadow: false,
  fog: '#6a3488', fogNear: 34, fogFar: 330, sunCol: '#ffd8f0', sunI: 1.7,
};
export const PRESETS: Record<Luz, LightPreset> = {
  day: LIGHTS.day,
  jungle: JUNGLE,
  golden: LIGHTS.golden,
  night: NIGHT,
  interior: INTERIOR,
  interior_golden: INTERIOR_GOLDEN,
  interior_night: INTERIOR_NIGHT,
  workshop: WORKSHOP,
  museum_night: MUSEUM_NIGHT,
  storm: STORM,
  space: SPACE,
  arena: ARENA,
  selvanoche: SELVANOCHE,
  ocaso: OCASO,
  alba: ALBA,
  palacio: PALACIO,
  gruta: GRUTA,
  galeria: GALERIA,
  costa: COSTA,
  salac: SALAC,
  feria: FERIA,
};

/** cielo pintado por elevación (5 paradas) para cada luz; las de noche y tormenta no están en la skill */
export const SKIES: Record<Luz, WorldLook['sky']> = {
  day: LOOK.day.sky,
  jungle: LOOK.day.sky,
  golden: LOOK.golden.sky,
  night: { c: ['#4a68c0', '#3a55a8', '#2c4290', '#1f3170', '#152352'], e: [0, 4, 10, 22, 45] },
  interior: LOOK.day.sky,
  interior_golden: LOOK.golden.sky,
  interior_night: { c: ['#4a68c0', '#3a55a8', '#2c4290', '#1f3170', '#152352'], e: [0, 4, 10, 22, 45] },
  workshop: { c: ['#4a68c0', '#3a55a8', '#2c4290', '#1f3170', '#152352'], e: [0, 4, 10, 22, 45] },
  museum_night: { c: ['#4a68c0', '#3a55a8', '#2c4290', '#1f3170', '#152352'], e: [0, 4, 10, 22, 45] },
  storm: { c: ['#9aa3ae', '#8a939f', '#77808d', '#656d7b', '#4f5664'], e: [0, 4, 10, 20, 40] },
  space: { c: ['#05060c', '#04050a', '#030409', '#020307', '#010205'], e: [0, 4, 10, 20, 40] },
  arena: { c: ['#1c1438', '#171030', '#120c28', '#0d0920', '#080618'], e: [0, 4, 10, 20, 40] },
  selvanoche: { c: ['#3a8f80', '#24706e', '#17525a', '#0f3846', '#0a2233'], e: [0, 6, 16, 30, 55] },
  ocaso: { c: ['#ffb68c', '#f57f9a', '#b05fbe', '#5f41a4', '#2b2368'], e: [0, 5, 13, 27, 52] },
  alba: { c: ['#fff2cc', '#ffdca4', '#ffb99a', '#cda6cc', '#8fb0e4'], e: [0, 5, 13, 26, 50] },
  palacio: LOOK.golden.sky,
  gruta: LOOK.golden.sky,
  galeria: LOOK.day.sky,
  salac: LOOK.golden.sky,
  feria: { c: ['#ff9a6a', '#e0588e', '#8c3aa8', '#43237f', '#1d1355'], e: [0, 5, 14, 30, 56] },
  costa: { c: ['#ffd48c', '#ffae7e', '#f08c98', '#a77cc4', '#5a5cb4'], e: [0, 5, 13, 28, 54] },
};
export const CLOUDS: Record<Luz, { lit: string; mid: string; shade: string } | null> = {
  day: LOOK.day.cloud,
  jungle: LOOK.day.cloud,
  golden: LOOK.golden.cloud,
  night: { lit: '#7086c8', mid: '#54689f', shade: '#3c4c84' },
  interior: LOOK.day.cloud,
  interior_golden: LOOK.golden.cloud,
  interior_night: null,
  workshop: null,
  museum_night: null,
  storm: { lit: '#b9bec7', mid: '#9aa0ab', shade: '#727986' },
  space: null,
  arena: null,
  selvanoche: null,
  ocaso: { lit: '#ffb09a', mid: '#d0709e', shade: '#7a4a9c' },
  alba: { lit: '#fff1d6', mid: '#ffd0a8', shade: '#d9a0b0' },
  palacio: null,
  gruta: null,
  galeria: null,
  salac: null,
  feria: { lit: '#d070b0', mid: '#8a489c', shade: '#4a2a78' },
  costa: { lit: '#ffe0b0', mid: '#f8a48c', shade: '#b07ab8' },
};

/** Etalonaje de la skill (grade.ts solo trae día y atardecer) y cuánto se aplica */
export const GRADE_OF: Record<Luz, { light: 'day' | 'golden'; amount: number }> = {
  day: { light: 'day', amount: 1 },
  jungle: { light: 'day', amount: 1 },
  golden: { light: 'golden', amount: 1 },
  night: { light: 'day', amount: 0.8 },
  interior: { light: 'day', amount: 0.85 },
  interior_golden: { light: 'golden', amount: 0.85 },
  interior_night: { light: 'golden', amount: 0.6 },
  workshop: { light: 'golden', amount: 0.6 },
  museum_night: { light: 'day', amount: 0.7 },
  storm: { light: 'day', amount: 0.6 },
  space: { light: 'day', amount: 0.5 },
  arena: { light: 'day', amount: 0.55 },
  selvanoche: { light: 'day', amount: 0.6 },
  ocaso: { light: 'golden', amount: 0.45 },
  alba: { light: 'golden', amount: 0.6 },
  palacio: { light: 'day', amount: 0.7 },
  gruta: { light: 'golden', amount: 0.55 },
  galeria: { light: 'day', amount: 0.7 },
  costa: { light: 'golden', amount: 0.45 },
  salac: { light: 'day', amount: 0.7 },
  feria: { light: 'golden', amount: 0.4 },
};

export const INTERIORES: Lugar[] = ['casa', 'salon', 'carcel', 'sala', 'turco', 'ceca', 'pizza', 'hoy', 'mapas', 'museo', 'buhardilla', 'metro', 'portal', 'libreria', 'corte', 'taller', 'tubo', 'vestibulo', 'despacho', 'escalera', 'viena', 'fiesta', 'estadio', 'sento', 'mates', 'vestuario', 'aula', 'prensa', 'comisaria', 'movil', 'guerra', 'agencia', 'salonrey', 'rayosx', 'gruta', 'museosilla', 'almirantazgo', 'pubtreen', 'columpio', 'trenesc', 'burgerh', 'poli19', 'bano19', 'codigo19', 'tren20', 'juzgado20', 'avion21', 'hotel21', 'pelu21', 'terminal21', 'aduana21', 'dinero21', 'celda21'];

export function luzDe(lugar: Lugar, hora: Hora, clima: Clima): Luz {
  if (lugar === 'espacio') return 'space';
  if (lugar === 'jungla' && hora === 'noche') return 'selvanoche';
  if (lugar === 'jungla' && hora === 'dia') return 'jungle';
  if (lugar === 'selvaire' && hora === 'noche') return 'selvanoche';
  if (lugar === 'rio') return 'ocaso';
  if (lugar === 'salida') return 'alba';
  if (lugar === 'estadio') return 'arena';
  if (lugar === 'salonrey' || lugar === 'rayosx' || lugar === 'dinero21') return 'palacio';
  if (lugar === 'castillorey') return 'ocaso';
  if (lugar === 'gruta') return 'gruta';
  if (lugar === 'museosilla') return 'galeria';
  if (lugar === 'treen' && hora === 'atardecer') return 'costa';
  if (lugar === 'columpio') return 'salac';
  if (lugar === 'paseomar') return hora === 'atardecer' ? 'ocaso' : 'day';
  if (lugar === 'oktober' || lugar === 'rotterdam') return 'feria';
  if (lugar === 'azotea20' || lugar === 'cielo21') return 'ocaso';
  if (lugar === 'parque21') return 'costa'; // tarde dorada con el sol de lado: a contraluz, las sombras largas de los pájaros manchaban la pista
  if (lugar === 'callejon21' || lugar === 'celda21') return 'feria'; // de noche, morado y con lámparas cálidas (azul entero quedaba sin luz)
  if (lugar === 'cielo20' && clima === 'lluvia') return 'feria'; // la tormenta, morada con el horizonte encendido (gris salía sosa)
  if (lugar === 'anden20' && hora === 'noche') return 'feria';
  // el museo de noche, cerrado y en penumbra (antes luz de luna azul: todo salía azul)
  if (lugar === 'museo' && hora === 'noche') return 'museum_night';
  if (lugar === 'taller' && hora === 'noche') return 'workshop';
  if (INTERIORES.includes(lugar)) return hora === 'noche' ? 'interior_night' : hora === 'atardecer' ? 'interior_golden' : 'interior';
  if (hora === 'noche') return 'night';
  if (clima === 'lluvia') return 'storm';
  if (lugar === 'selva' && hora !== 'atardecer') return 'jungle';
  return hora === 'atardecer' ? 'golden' : 'day';
}

/** Sol relativo a la cámara y fijo en toda la toma (shotSun de la skill): az desde la dirección media de la cámara */
export function solDeToma(t: Toma, L: LightPreset): THREE.Vector3 {
  let fx = 0;
  let fz = 0;
  for (let f = t.a; f < t.b; f += 3) {
    const c = camAt(t, f);
    const x = c.look[0] - c.pos[0];
    const z = c.look[2] - c.pos[2];
    const n = Math.hypot(x, z) || 1;
    fx += x / n;
    fz += z / n;
  }
  const n = Math.hypot(fx, fz) || 1;
  fx /= n;
  fz /= n;
  const sign = t.variante % 2 === 0 ? 1 : -1;
  const az = THREE.MathUtils.degToRad(L.az * sign);
  const el = THREE.MathUtils.degToRad(L.el);
  const hx = fx * Math.cos(az) - fz * Math.sin(az);
  const hz = fz * Math.cos(az) + fx * Math.sin(az);
  return new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
}
