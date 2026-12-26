// Personajes del vídeo de la silla trampa (24-12-2026). Caricaturas inventadas: la corte danesa de 1670 (el rey es una caricatura
// simpática, sin parecido a ningún retrato), el invitado «tú», un archiduque de Austria y la gente del museo de hoy.
import { crearPersonaje, type Rasgos } from '../../motor/reparto';
import type { Personaje } from '../../motor/tipos';

const PIEL = '#f8f3ee';
/** caballero de la corte: casaca con galón, chaleco, corbata de encaje con lazo, calzones, medias y tacones rojos */
export const cab = (casaca: string, galon: string, chaleco: string, calzon: string, lazo: string, r: Partial<Rasgos>): Partial<Rasgos> => ({
  piel: PIEL, pelo: 'ninguno', chaqueta: casaca, casaca: galon, chaleco, pantalon: calzon, zapatos: '#2a1d2c', ...r, corte: { corbata: lazo, calzon, lazos: lazo, ...r.corte },
});
/** dama de la corte: vestido de gala con peto bordado, escote de encaje y perlas */
export const dama = (color: string, peto: string, adorno: string, r: Partial<Rasgos>): Partial<Rasgos> => ({
  piel: PIEL, pelo: 'ninguno', vestido: true, chaqueta: color, pantalon: '#f8f3ee', zapatos: adorno, ...r, corte: { gala: [peto, adorno], ...r.corte },
});

export const PERSONAJES: Personaje[] = [
  // el rey: corona, peluca oscura hasta el pecho, bigotito, armiño, manto carmesí y banda azul
  crearPersonaje('rey', 'King', 'persona', { piel: PIEL, robusto: true, pelo: 'ninguno', chaqueta: '#c21f3c', casaca: '#f2c14a', chaleco: '#fff1cf', pantalon: '#c21f3c', zapatos: '#2a1d2c', extra: 'capa', colorExtra: '#b01634',
    corte: { rizos: '#4a2c22', corona: true, armino: true, mostacho: '#3a2018', perilla: '#3a2018', calzon: '#c21f3c', lazos: '#f2c14a', corbata: '#c21f3c' } }),
  // el invitado eres tú: melena normal, casaca turquesa y calzones color crema (se tienen que ver mojados)
  crearPersonaje('tu', 'You', 'persona', { piel: PIEL, pelo: 'ninguno', chaqueta: '#16a3b4', casaca: '#ffe08a', chaleco: '#fff6e2', pantalon: '#f0dcae', zapatos: '#4a2f24', corte: { melena: '#d9822c', corbata: '#ff7a2a', calzon: '#f0dcae', lazos: '#16a3b4' } }),
  crearPersonaje('reina', 'Queen', 'persona', dama('#6a3fb8', '#fff3dc', '#f2b83c', { corte: { gala: ['#fff3dc', '#f2b83c'], tirabuzones: '#f2d27a', diadema: '#d2243c', lunar: 1 } })),
  // los nobles
  crearPersonaje('n1', 'Count', 'persona', cab('#2f5fd0', '#f6d98a', '#ffe9c2', '#2f5fd0', '#ffd23c', { corte: { rizos: '#f0dfb4', lunar: -1 } })),
  crearPersonaje('n2', 'Duke', 'persona', cab('#1f9a62', '#f2c14a', '#fff3d8', '#2a7a56', '#f2496a', { robusto: true, corte: { rizos: '#b5521f', mostacho: '#8a3a14' } })),
  crearPersonaje('n3', 'Marquis', 'persona', cab('#f07a1e', '#fff0c0', '#5a2f8a', '#c25a12', '#5a2f8a', { corte: { rizos: '#2f2430', plumas: ['#4a2f7a', '#ffffff'] } })),
  crearPersonaje('n4', 'Baron', 'persona', cab('#e24a86', '#ffe6a8', '#fdf3e4', '#a82c60', '#2fb0c8', { corte: { rizos: '#e9e4f2', lunar: 1 } })),
  crearPersonaje('n5', 'Admiral', 'persona', cab('#27306a', '#f2c14a', '#f6f1e6', '#f6f1e6', '#d2342c', { robusto: true, corte: { rizos: '#8a8494', banda: '#4fa4ec', mostacho: '#6a6474', perilla: '#6a6474' } })),
  crearPersonaje('n6', 'Chamberlain', 'persona', cab('#d9b32c', '#7a4a12', '#8a2a3c', '#a8841c', '#8a2a3c', { edad: 'mayor', gafas: '#2a1d2c', corte: { rizos: '#c9a06a', plumas: ['#7a2438', '#ffd23c'] } })),
  crearPersonaje('d1', 'Countess', 'persona', dama('#ef5a8c', '#fff6ea', '#3fb4d8', { corte: { gala: ['#fff6ea', '#3fb4d8'], tirabuzones: '#5a3420', lunar: -1 } })),
  crearPersonaje('d2', 'Duchess', 'persona', dama('#22a7a0', '#ffeecb', '#f07a3c', { edad: 'mayor', corte: { gala: ['#ffeecb', '#f07a3c'], tirabuzones: '#e4e0ee' } })),
  crearPersonaje('d3', 'Marquise', 'persona', dama('#f2a81e', '#fff8e8', '#c4306a', { corte: { gala: ['#fff8e8', '#c4306a'], tirabuzones: '#a8401c', lunar: 1 } })),
  crearPersonaje('d4', 'Baroness', 'persona', dama('#4a68d8', '#fdeef4', '#ff8ab0', { corte: { gala: ['#fdeef4', '#ff8ab0'], tirabuzones: '#2f2430' } })),
  // el mensajero del rey y dos alabarderos
  crearPersonaje('paje', 'Page', 'persona', cab('#c8283c', '#f2c14a', '#fff0cc', '#c8283c', '#f2c14a', { corte: { melena: '#e8c25a', plumas: ['#c8283c', '#ffffff'] } })),
  // el archiduque de la gruta: gola, sombrero negro, barba roja
  crearPersonaje('archi', 'Archduke', 'persona', { piel: PIEL, robusto: true, pelo: 'ninguno', barbaCerrada: true, colorPelo: '#b5521f', chaqueta: '#3a2350', casaca: '#f2c14a', chaleco: '#8a2a3c', pantalon: '#3a2350', zapatos: '#1f1626',
    corte: { gola: true, plumas: ['#2a1d2c', '#e23a4a'], calzon: '#7a2438', lazos: '#f2c14a', mostacho: '#a8441a' } }),
  crearPersonaje('noble_au', 'Austrian guest', 'persona', { piel: PIEL, pelo: 'ninguno', chaqueta: '#3f8a4a', casaca: '#f2d98a', chaleco: '#f6efdc', pantalon: '#8a5a2c', zapatos: '#2a1d2c', corte: { gola: true, melena: '#7a4a24', calzon: '#c28a3c', lazos: '#3f8a4a' } }),
  // hoy: historiadora, vigilante y turista
  crearPersonaje('historiadora', 'Historian', 'persona', { piel: PIEL, pelo: 'mono', colorPelo: '#8a3fb0', gafas: '#ff8a1e', chaqueta: '#3f7fd8', cuello: '#ffffff', solapas: true, pantalon: '#4a3a6a', zapatos: '#d2342c', panuelo: '#ffd23c' }),
  crearPersonaje('vigilante', 'Museum guard', 'persona', { piel: PIEL, robusto: true, sombrero: 'guardia', colorSombrero: '#2f4a8a', cintaGorra: '#ffd23c', cara: 'bigote', colorPelo: '#8a8494', pelo: 'ninguno', chaqueta: '#2f4a8a', cuello: '#ffffff', corbata: '#d2342c', pantalon: '#24345f', zapatos: '#1f1626', placa: true }),
  crearPersonaje('turista', 'Tourist', 'persona', { piel: PIEL, robusto: true, sombrero: 'gorra', colorSombrero: '#ffd23c', chaqueta: '#ff6a3c', flores: '#ffffff', pantalon: '#5aa0d8', zapatos: '#ffffff', pelo: 'ninguno' }),
];
