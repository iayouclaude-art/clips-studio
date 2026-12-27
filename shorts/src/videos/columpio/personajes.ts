// Personajes del vídeo del columpio que no se mueve (27-12-2026). Caricaturas inventadas: Atlantic City hacia 1894 (el señor del
// canotier, el grandullón del bombín, la dama del frutero, el pregonero, los dos obreros de la rueda, la niña del helado y el físico)
// y la gente de hoy (el viajero del tren, el bávaro del mismo bigote y la camarera de la Oktoberfest).
import { crearPersonaje, type Rasgos } from '../../motor/reparto';
import type { Personaje } from '../../motor/tipos';

const PIEL = '#f8f3ee';
const p = (id: string, nombre: string, r: Partial<Rasgos>): Personaje => crearPersonaje(id, nombre, 'persona', { piel: PIEL, ...r });

export const PERSONAJES: Personaje[] = [
  // el protagonista: canotier, chaqueta de rayas rojas, pajarita y bigote de manillar
  p('hero', 'Gentleman', { pelo: 'corto', colorPelo: '#6a2f16', chaqueta: '#fff6e6', cuello: '#ffffff', pajarita: '#1f8a8a', pantalon: '#f0dcb4', zapatos: '#4a2418', feria: { canotier: ['#ffd98c', '#d2242c'], rayas: '#e0323a', manillar: '#6a2f16' } }),
  // el grandullón: bombín, barba negra y traje de cuadros
  p('oso', 'Big man', { robusto: true, pelo: 'corto', colorPelo: '#241a2c', barbaCerrada: true, chaqueta: '#8a5a34', cuello: '#ffffff', pajarita: '#f2b21e', pantalon: '#6a4428', zapatos: '#2a1d2c', feria: { bombin: ['#3a3048', '#c8323c'], cuadros: ['#f2c27a', '#4a2a1c'] } }),
  // la dama del sombrero con un frutero entero y su pájaro
  p('dama', 'Lady', { pelo: 'largo', colorPelo: '#d9742c', chaqueta: '#8a44d0', vestido: true, zapatos: '#4a2068', feria: { frutas: ['#a45ae8', '#ffd23c'], farol: '#a45ae8' } }),
  // el pregonero: chistera, levita roja con oro y bigote rizado
  p('pregonero', 'Barker', { sombrero: 'chistera', colorSombrero: '#2a2050', pelo: 'corto', colorPelo: '#241a2c', chaqueta: '#d8242c', casaca: '#ffd23c', chaleco: '#ffffff', botones: '#ffd23c', pantalon: '#f6ead2', zapatos: '#241a2c', corte: { mostacho: '#241a2c' } }),
  // los que hacen girar la sala
  p('obrero1', 'Worker', { pelo: 'corto', colorPelo: '#c9642a', chaqueta: '#f6ecd8', pantalon: '#5a4a3c', zapatos: '#2a1d1c', feria: { gorra: '#8a6a44', tirantes: '#c8323c' } }),
  p('obrero2', 'Worker', { robusto: true, pelo: 'corto', colorPelo: '#3a2a22', chaqueta: '#7ab8e0', pantalon: '#4a3c5c', zapatos: '#2a1d1c', barbaDias: true, feria: { gorra: '#4a6a4c', tirantes: '#f2a21e' } }),
  // la niña del lazo: a ella no le pasa nada
  p('nina', 'Little girl', { edad: 'nino', pelo: 'corto', colorPelo: '#f2b23c', chaqueta: '#ffffff', vestido: true, zapatos: '#d2342c', feria: { lazo: '#ff5a8c', trenzas: '#f2b23c', marinera: ['#2a62c8', '#e4324a'] } }),
  // el físico que se sabía el truco
  p('sabio', 'Physicist', { edad: 'mayor', pelo: 'rizado', colorPelo: '#e4dff0', gafas: '#c9902c', cara: 'bigote', chaqueta: '#3f7a5a', cuello: '#ffffff', pajarita: '#d2342c', pantalon: '#4a4a3c', zapatos: '#3a2418', feria: { cuadros: ['#8ac49a', '#2a5a44'], lapiz: true } }),
  // hoy
  p('viajero', 'Passenger', { pelo: 'pincho', colorPelo: '#3a2618', chaqueta: '#ffb21e', capucha: 'abajo', pantalon: '#3a5aa8', zapatos: '#f4f1ea', feria: { cascos: '#e4323c' } }),
  p('bavaro', 'Man today', { pelo: 'corto', colorPelo: '#6a2f16', chaqueta: '#ffffff', pantalon: '#8a5a2c', zapatos: '#4a2a1c', cuello: '#ffffff', feria: { tiroles: ['#2f7a4a', '#ffd23c'], cuero: '#8a5a2c', manillar: '#6a2f16' } }),
  p('camarera', 'Waitress', { pelo: 'corto', colorPelo: '#e8a83c', chaqueta: '#ffffff', vestido: true, zapatos: '#3a2a4a', feria: { trenzas: '#e8a83c', dirndl: ['#c8283c', '#7ad0f0', '#ffd23c'], farol: '#ffffff' } }),
];
