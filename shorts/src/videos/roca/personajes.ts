// Personajes del vídeo de la roca de Treen (24-12-2026). Caricaturas inventadas: Cornualles hacia 1824 (la abuela, el forzudo, el
// erudito, los turistas, el pueblo, el oficial y sus marineros, el almirante) y la gente de hoy. El toro va en animales.ts.
import { crearPersonaje, type Rasgos } from '../../motor/reparto';
import type { Personaje } from '../../motor/tipos';

const PIEL = '#f8f3ee';
const p = (id: string, nombre: string, r: Partial<Rasgos>): Personaje => crearPersonaje(id, nombre, 'persona', { piel: PIEL, ...r });

export const PERSONAJES: Personaje[] = [
  // la abuela: moño blanco, gafas redondas, toquilla morada y delantal
  p('abuela', 'Grandma', { edad: 'mayor', pelo: 'mono', colorPelo: '#ece6f2', gafas: '#d2342c', chaqueta: '#8a3fc0', vestido: true, delantal: '#fff3dc', panuelo: '#ff7ab0', zapatos: '#4a2f24' }),
  // la misma, hoy: chándal rosa y gafas de sol
  p('abuelahoy', 'Grandma today', { edad: 'mayor', pelo: 'mono', colorPelo: '#ece6f2', cara: 'gafas_sol', chaqueta: '#ff4f8b', pantalon: '#ff4f8b', cuello: '#ffffff', zapatos: '#ffffff' }),
  p('forzudo', 'Strongman', { robusto: true, pelo: 'corto', colorPelo: '#2a1d2c', cara: 'bigote', chaqueta: '#d2342c', pantalon: '#3a4aa0', cinturon: '#f2c14a', zapatos: '#2a1d2c' }),
  p('erudito', 'Scholar', { edad: 'mayor', pelo: 'ninguno', peluca: 'caballero', colorPeluca: '#f2ede4', gafas: '#c9902c', chaqueta: '#2a2438', pantalon: '#2a2438', chorrera: '#ffffff', zapatos: '#2a1d2c' }),
  crearPersonaje('toro', 'Bull', 'toro'),
  // turistas de 1824
  p('t1', 'Tourist', { sombrero: 'chistera', colorSombrero: '#4a2f7a', chaqueta: '#f28a1e', solapas: true, corbata: '#ffffff', pantalon: '#f2e2b8', zapatos: '#2a1d2c', cara: 'bigote', colorPelo: '#8a4a20' }),
  p('t2', 'Tourist', { sombrero: 'cofia', colorSombrero: '#ffe08a', pelo: 'largo', colorPelo: '#b5521f', chaqueta: '#e2457a', vestido: true, zapatos: '#8a2442' }),
  p('t3', 'Tourist', { edad: 'nino', sombrero: 'gorra', colorSombrero: '#d2342c', chaqueta: '#2fa8d8', pantalon: '#5a3a2a', pelo: 'corto', colorPelo: '#e0a840' }),
  p('t4', 'Tourist', { robusto: true, sombrero: 'chistera', colorSombrero: '#2a2438', chaqueta: '#2f8a5a', solapas: true, pajarita: '#ffd23c', pantalon: '#e8d8b8', cara: 'barba', colorPelo: '#d9d6e2', zapatos: '#2a1d2c' }),
  // el pueblo
  p('tendera', 'Shopkeeper', { robusto: true, sombrero: 'cofia', colorSombrero: '#ffffff', pelo: 'rizado', colorPelo: '#c9502a', chaqueta: '#2f7ad8', vestido: true, delantal: '#fff3dc', zapatos: '#4a2f24' }),
  p('pescador', 'Fisherman', { sombrero: 'gorro', colorSombrero: '#2a4a8a', chaqueta: '#f2b21e', pantalon: '#4a5a7a', cara: 'barba', colorPelo: '#a8441a', zapatos: '#2a1d2c' }),
  p('molinero', 'Miller', { robusto: true, pelo: 'corto', colorPelo: '#6a4028', chaqueta: '#3f9a4a', delantal: '#f2e2c8', pantalon: '#6a4a3a', cara: 'bigote', zapatos: '#2a1d2c' }),
  p('viuda', 'Villager', { edad: 'mayor', pelo: 'mono', colorPelo: '#8a8494', chaqueta: '#c23a5a', vestido: true, delantal: '#ffe9c0', panuelo: '#2fb0a0', zapatos: '#2a1d2c' }),
  // la marina
  p('oficial', 'Navy officer', { sombrero: 'bicornio', colorSombrero: '#1c2350', chaqueta: '#2440a8', casaca: '#f2c14a', chaleco: '#ffffff', botones: '#f2c14a', pantalon: '#ffffff', pelo: 'corto', colorPelo: '#d9822c', zapatos: '#1f1a24' }),
  p('m1', 'Sailor', { chaqueta: '#ffffff', panuelo: '#d2342c', pantalon: '#3a62b8', sombrero: 'gorro', colorSombrero: '#d2342c', pelo: 'corto', colorPelo: '#3a2a22', cara: 'barba', robusto: true, zapatos: '#2a1d2c' }),
  p('m2', 'Sailor', { chaqueta: '#6ac0e8', panuelo: '#f2c14a', pantalon: '#f2ead8', pelo: 'coleta', colorPelo: '#c9702a', zapatos: '#2a1d2c' }),
  p('m3', 'Sailor', { chaqueta: '#f28a4a', panuelo: '#2440a8', pantalon: '#4a4a7a', sombrero: 'boina', colorSombrero: '#2a2438', pelo: 'corto', colorPelo: '#2a1d2c', cara: 'bigote', zapatos: '#2a1d2c' }),
  p('almirante', 'Admiral', { edad: 'mayor', robusto: true, sombrero: 'bicornio', colorSombrero: '#1c2350', chaqueta: '#1f2f86', casaca: '#ffd23c', chaleco: '#ffffff', botones: '#ffd23c', pantalon: '#ffffff', pelo: 'corto', colorPelo: '#f2ede4', cara: 'bigote', zapatos: '#1f1a24' }),
  // hoy
  p('tabernera', 'Landlady', { pelo: 'rizado', colorPelo: '#e2572a', chaqueta: '#2fa87a', delantal: '#2a2438', pantalon: '#3a4a7a', zapatos: '#2a1d2c' }),
  p('guarda', 'Warden', { sombrero: 'guardia', colorSombrero: '#3f7a3a', chaqueta: '#4f9a3a', placa: true, corbata: '#2a4a2a', pantalon: '#6a5a3a', cara: 'bigote', colorPelo: '#8a5a2b', zapatos: '#3a2a20' }),
];
