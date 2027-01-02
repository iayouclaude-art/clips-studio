// Personajes del vídeo de los 35 pájaros en un traje (31-12-2026). Caricaturas inventadas: quien lleva el traje que pía, los pinzones,
// quien ofrece el trato, la abuela de los rulos, los dos jueces del Gran Premio, la agente de aduanas con su perro y el jefe.
import { crearPersonaje, type Rasgos } from '../../motor/reparto';
import type { Personaje } from '../../motor/tipos';

const PIEL = '#f8f3ee';
const p = (id: string, nombre: string, r: Partial<Rasgos>): Personaje => crearPersonaje(id, nombre, 'persona', { piel: PIEL, ...r });
/** el traje de cuadros marrones con la raya crema: el objeto protagonista */
export const TRAJE21: [string, string] = ['#a4501c', '#fff0c8'];
/** la tela del traje, sin los cuadros: también la del labio de las ranuras */
export const TELA21 = '#e8a838';
const finch = (id: string) => p(id, 'Finch', { especie: 'pinzon', piel: '#ffd23f', chaqueta: '#ff6fb2' });

export const PERSONAJES: Personaje[] = [
  // quien lleva el traje: robusto, bigote, pajarita roja y chaleco amarillo
  p('viajero', 'Traveler', { robusto: true, pelo: 'corto', colorPelo: '#3a2430', cara: 'bigote', chaqueta: TELA21, pajarita: '#d2242c', pantalon: '#7a4a2a', zapatos: '#2a1c24', pajarera: { traje: TRAJE21 } }),
  // los pinzones con papel propio (el resto son el coro)
  ...['a1', 'a2', 'a3', 'a4', 'a5', 'a6'].map(finch),
  // quien ofrece el trato en el callejón
  p('extrano', 'Stranger', { pelo: 'corto', colorPelo: '#241a34', chaqueta: '#c8a46a', pantalon: '#2a2038', zapatos: '#1a1424', sombrero: 'fedora', colorSombrero: '#8a5a34', cara: 'gafas_sol', pajarera: { gabardina: '#dcbc84' } }),
  // la abuela, con la cabeza llena de rulos (y dos huecos)
  p('abuela', 'Grandma', { edad: 'mayor', pelo: 'mono', colorPelo: '#e6e0ee', cara: 'gafas', chaqueta: '#e0609a', vestido: true, zapatos: '#6a2a5a', panuelo: '#5ad0c8', pajarera: { rulos: ['#ff6fb2', '10110'] } }),
  // los jueces del concurso
  p('juez1', 'Judge', { edad: 'mayor', pelo: 'corto', colorPelo: '#8d86a0', cara: 'bigote', chaqueta: '#2fa58e', pantalon: '#2a2038', zapatos: '#1a1424', feria: { canotier: ['#e8f0ff', '#2c8cff'] } }),
  p('juez2', 'Judge', { pelo: 'coleta', colorPelo: '#2a1a20', cara: 'gafas', chaqueta: '#e2532e', cuello: '#ffffff', pantalon: '#34304a', zapatos: '#1a1424' }),
  // quien viaja al lado en el avión
  p('vecino', 'Neighbour', { pelo: 'corto', colorPelo: '#c8743a', gafas: '#2a2038', chaqueta: '#3aa07a', capucha: 'abajo', pantalon: '#3a3a5a', zapatos: '#ffffff' }),
  // aduanas
  p('agente', 'Customs officer', { robusto: true, pelo: 'corto', colorPelo: '#6a4a2a', cara: 'bigote', chaqueta: '#4a86d8', cuello: '#ffffff', corbata: '#1a2450', pantalon: '#1f2a54', zapatos: '#1a1424', atraco: { plato: ['#24408a', '#ffe03a'] }, pajarera: { aduana: ['#1a2450', '#ffd23c'] } }),
  p('perro', 'Dog', { especie: 'perro', piel: '#c98a4a', chaqueta: '#24408a' }),
  // el jefe que pagaba el viaje: primero con sus rayas y sus gafas; luego, de presidiario
  p('jefe', 'Boss', { robusto: true, pelo: 'corto', colorPelo: '#1a1424', cara: 'gafas_sol', chaqueta: '#3a2a6a', pantalon: '#2a2048', zapatos: '#1a1424', pajarera: { raya: '#b9a4ff' } }),
  // pasajeros de la terminal
  p('paso1', 'Passenger', { pelo: 'coleta', colorPelo: '#7a4a2a', chaqueta: '#f2b83a', pantalon: '#3a5a9a', zapatos: '#ffffff' }),
  p('paso2', 'Passenger', { pelo: 'corto', colorPelo: '#241a26', sombrero: 'gorra', colorSombrero: '#d8303a', chaqueta: '#5a8ae0', pantalon: '#4a4a5a', zapatos: '#1a1424' }),
];
