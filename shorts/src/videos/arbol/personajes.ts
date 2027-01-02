// Personajes del vídeo del árbol de Navidad en la selva (24-12-2026). Todos inventados: ni caras reales ni insignias.
import { crearPersonaje, type Rasgos } from '../../motor/reparto';
import type { Personaje } from '../../motor/tipos';

const PIEL = '#f8f3ee';
const CAMU: [string, string, string] = ['#3f5a30', '#7a5c38', '#a8a86a'];
const CAMU_OSC: [string, string, string] = ['#2f4a2c', '#5c4a30', '#8a9a58'];
/** ropa de guerrillero: verde gastado, remiendos, pañuelo y botas de goma */
const monte = (r: Partial<Rasgos>): Partial<Rasgos> => ({ piel: PIEL, pelo: 'ninguno', zapatos: '#24222c', pantalon: '#5a6238', ...r });
const comando = (r: Partial<Rasgos>): Partial<Rasgos> => ({ piel: PIEL, pelo: 'ninguno', chaqueta: '#6f8450', pantalon: '#56663e', zapatos: '#2a2622', guantes: '#3a3e36', ...r });
const MECHON = '#b5562a';

export const PERSONAJES: Personaje[] = [
  // el protagonista: mechón, orejas de soplillo y lunar; con sombrero de hojas, sin él, y tras muchos años en la selva
  crearPersonaje('rebelde', 'Rebel', 'persona', monte({ chaqueta: '#8c9448', bufanda: '#e9a82c', lunar: true, selva: { chambergo: '#7f8a45', hojas: true, mechon: MECHON, orejas: true, parches: '#c8683a' } })),
  crearPersonaje('rebelde_sin', 'Rebel', 'persona', monte({ chaqueta: '#8c9448', bufanda: '#e9a82c', lunar: true, selva: { mechon: MECHON, orejas: true, parches: '#c8683a' } })),
  crearPersonaje('rebelde_barba', 'Rebel, years later', 'persona', monte({ chaqueta: '#8c9448', bufanda: '#e9a82c', lunar: true, selva: { chambergo: '#7f8a45', hojas: true, mechon: MECHON, orejas: true, parches: '#c8683a', barba: MECHON, largo: 0.28 } })),
  crearPersonaje('rebelde_viejo', 'Rebel, forty years later', 'persona', monte({ chaqueta: '#8c9448', bufanda: '#e9a82c', lunar: true, selva: { chambergo: '#7f8a45', hojas: true, orejas: true, parches: '#c8683a', barba: '#d9d2c4', largo: 0.95, musgo: true, nido: true } })),
  crearPersonaje('reb2', 'Rebel 2', 'persona', monte({ pelo: 'coleta', colorPelo: '#3a2418', chaqueta: '#b0763a', pantalon: '#4c5a3a', bufanda: '#3fa6a0', selva: { parches: '#7f8a45' } })),
  crearPersonaje('reb3', 'Rebel 3', 'persona', monte({ robusto: true, cara: 'bigote', colorPelo: '#2f2420', chaqueta: '#6f8a4e', bufanda: '#d0552e', selva: { paja: 'rota', parches: '#d8a04a' } })),
  crearPersonaje('reb4', 'Rebel 4', 'persona', monte({ sombrero: 'gorro', colorSombrero: '#8a4a6a', gafas: '#1c1a24', chaqueta: '#5f7a6a', pantalon: '#5c5236', selva: { parches: '#c8683a' } })),
  // los comandos
  crearPersonaje('cmd1', 'Commando 1', 'persona', comando({ selva: { casco: '#6f8450', camu: CAMU, arnes: '#4c5a38', pintura: 1, gafasNoche: 'arriba' } })),
  crearPersonaje('cmd2', 'Commando 2', 'persona', comando({ robusto: true, cara: 'bigote', colorPelo: '#5a3422', selva: { casco: '#6f8450', camu: CAMU, arnes: '#54503a', pintura: 3, gafasNoche: 'arriba' } })),
  crearPersonaje('cmd3', 'Commando 3', 'persona', comando({ selva: { casco: '#6f8450', camu: CAMU, arnes: '#46563c', gafasNoche: 'puestas' } })),
  crearPersonaje('cmd4', 'Commando 4', 'persona', comando({ barbaDias: true, selva: { chambergo: '#6f8450', camu: CAMU, arnes: '#4c5a38', pintura: 2 } })),
  // el mando
  crearPersonaje('general', 'General', 'persona', { piel: PIEL, robusto: true, sombrero: 'guardia', colorSombrero: '#5c7040', cintaGorra: '#b8303a', cara: 'bigote', colorPelo: '#e6e2e4', pelo: 'ninguno', chaqueta: '#5c7040', pantalon: '#46552f', zapatos: '#201c22', cuello: '#e8e2c8', corbata: '#2f3a24', selva: { medallas: true, charreteras: '#f2bf3a' } }),
  crearPersonaje('coronel', 'Colonel', 'persona', { piel: PIEL, sombrero: 'boina', colorSombrero: '#a8283a', cara: 'gafas_sol', pelo: 'ninguno', chaqueta: '#6a7a48', pantalon: '#46552f', zapatos: '#201c22', cuello: '#e8e2c8', corbata: '#2f3a24', selva: { charreteras: '#d9dee6' } }),
  crearPersonaje('oficial', 'Officer', 'persona', { piel: PIEL, robusto: true, sombrero: 'guardia', colorSombrero: '#4c6a5a', cintaGorra: '#24382f', pelo: 'ninguno', chaqueta: '#4c6a5a', pantalon: '#34483c', zapatos: '#201c22', cuello: '#e8e2c8', corbata: '#24382f', selva: { charreteras: '#f2bf3a' } }),
  // el publicista (inventado)
  crearPersonaje('creativo', 'Ad man', 'persona', { piel: PIEL, pelo: 'rizado', colorPelo: '#4a2c6a', gafas: '#ff7a1a', chaqueta: '#ffd02e', pantalon: '#d6457a', zapatos: '#ffffff', solapas: true, cuello: '#ffffff', bufanda: '#1fb6b0' }),
  // la mamá y las familias
  crearPersonaje('mama', 'Mum', 'persona', { piel: PIEL, edad: 'mayor', robusto: true, vestido: true, pelo: 'mono', colorPelo: '#dcd8de', chaqueta: '#7a4ac0', pantalon: '#f8f3ee', zapatos: '#ff7a9a', selva: { flores: ['#ffffff', '#ff8ac0', '#ffd0e4'], peto: '#fff3d8' } }),
  crearPersonaje('mama2', 'Mum 2', 'persona', { piel: PIEL, edad: 'mayor', vestido: true, pelo: 'mono', colorPelo: '#8f8a98', gafas: '#b8303a', chaqueta: '#e2533c', zapatos: '#3a2a4a', pantalon: '#f8f3ee', selva: { flores: ['#ffe08a', '#ffffff', '#ffb0a0'], peto: '#d6f0f4' } }),
  crearPersonaje('papa', 'Dad', 'persona', { piel: PIEL, edad: 'mayor', robusto: true, pelo: 'ninguno', cara: 'bigote', colorPelo: '#e4e0e2', chaqueta: '#fbf7ec', pantalon: '#4a5a8a', zapatos: '#5a3b2a', bufanda: '#d6293a', selva: { paja: 'vueltiao' } }),
  crearPersonaje('hija', 'Daughter', 'persona', { piel: PIEL, edad: 'nino', vestido: true, pelo: 'coleta', colorPelo: '#3a2418', chaqueta: '#ff7a2a', pantalon: '#f8f3ee', zapatos: '#ffffff', selva: { flores: ['#ffffff', '#ffd84a', '#ffe8c0'] } }),
  crearPersonaje('hijo', 'Son', 'persona', { piel: PIEL, edad: 'nino', pelo: 'pincho', colorPelo: '#4a2c1c', chaqueta: '#2f9ad0', pantalon: '#e0a92e', zapatos: '#d6293a' }),
  crearPersonaje('hermana', 'Sister', 'persona', { piel: PIEL, pelo: 'largo', colorPelo: '#4a2418', chaqueta: '#2fae7a', vestido: true, pantalon: '#f8f3ee', zapatos: '#ffd02e', selva: { flores: ['#ffffff', '#ffe08a', '#c8ffe0'] } }),
  crearPersonaje('vecino', 'Neighbour', 'persona', { piel: PIEL, pelo: 'corto', colorPelo: '#2a2230', chaqueta: '#e8c23a', flores: '#e2453c', pantalon: '#3a4a6a', zapatos: '#6a4a30' }),
];
void CAMU_OSC;
