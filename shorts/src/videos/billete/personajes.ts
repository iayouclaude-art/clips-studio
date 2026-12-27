// Personajes del vídeo del billete chivato (28-12-2026). Caricaturas inventadas: el ladrón de la hamburguesería, la cajera despistada, la
// abuela que solo quería el cambio, el chaval de las patatas y los dos policías que no hacen más que venir para nada.
import { crearPersonaje, type Rasgos } from '../../motor/reparto';
import type { Personaje } from '../../motor/tipos';

const PIEL = '#f8f3ee';
const p = (id: string, nombre: string, r: Partial<Rasgos>): Personaje => crearPersonaje(id, nombre, 'persona', { piel: PIEL, ...r });

export const PERSONAJES: Personaje[] = [
  // el protagonista: antifaz, gorro de lana morado, camiseta de rayas y barba de tres días
  p('ladron', 'Robber', { pelo: 'corto', colorPelo: '#3a2430', barbaDias: true, chaqueta: '#fff4ea', pantalon: '#2f2a4a', zapatos: '#d8323c', atraco: { antifaz: '#241a34', lana: ['#6a3ac2', '#ffb21e'], rayasH: '#4a2c8c' } }),
  // la cajera: visera, micrófono, peto con la hamburguesa y unas ojeras que se la llevan
  p('cajera', 'Cashier', { pelo: 'largo', colorPelo: '#e0702a', chaqueta: '#ffd23c', pantalon: '#3a2c40', zapatos: '#ffffff', atraco: { visera: ['#d8283a', '#ffd23c'], micro: '#2a2038', peto: ['#d8283a', '#ffd23c'] } }),
  // la abuela
  p('abuela', 'Grandma', { edad: 'mayor', pelo: 'mono', colorPelo: '#e6e0ee', cara: 'gafas', chaqueta: '#b04a9a', vestido: true, panuelo: '#5ad0c8', zapatos: '#6a2a5a' }),
  // el chaval de la sudadera
  p('chaval', 'Kid', { edad: 'nino', pelo: 'pincho', colorPelo: '#3a2618', chaqueta: '#1fa8a0', capucha: 'abajo', pantalon: '#4a3a8a', zapatos: '#ffffff' }),
  // los policías: la jefa y el grandullón del bigote
  p('poli1', 'Police officer', { robusto: true, pelo: 'corto', colorPelo: '#8a3a1c', feria: { manillar: '#8a3a1c' }, chaqueta: '#2a4a9a', cuello: '#ffffff', corbata: '#1a2450', pantalon: '#1f2a54', zapatos: '#1a1424', atraco: { plato: ['#24408a', '#ffe03a'], chalecop: ['#e8ff3a', '#dfe8f4'] } }),
  p('poli2', 'Police officer', { pelo: 'largo', colorPelo: '#f2c23c', chaqueta: '#2a4a9a', cuello: '#ffffff', corbata: '#1a2450', pantalon: '#1f2a54', zapatos: '#1a1424', atraco: { plato: ['#24408a', '#ffe03a'], chalecop: ['#e8ff3a', '#dfe8f4'] } }),
];
