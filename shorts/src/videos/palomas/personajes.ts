// Personajes del vídeo de las palomas del tren bala (30-12-2026). Caricaturas inventadas: el dueño tramposo de la camisa de flores, las
// cuatro palomas, los dueños rivales que echan las cuentas, el árbitro de la carrera y el juez.
import { crearPersonaje, type Rasgos } from '../../motor/reparto';
import type { Personaje } from '../../motor/tipos';

const PIEL = '#f8f3ee';
const p = (id: string, nombre: string, r: Partial<Rasgos>): Personaje => crearPersonaje(id, nombre, 'persona', { piel: PIEL, ...r });

export const PERSONAJES: Personaje[] = [
  // el protagonista: canotier de paja, bigotito y camisa de flores
  p('dueno', 'Pigeon owner', { robusto: true, pelo: 'corto', colorPelo: '#2a1c22', cara: 'bigote', chaqueta: '#12a0a8', flores: '#ffd23c', pantalon: '#4a3450', zapatos: '#e8502c', feria: { canotier: ['#f6dc92', '#e2342e'] } }),
  // las cuatro palomas: la estrella (gris azulada), la blanca, la canela y la oscura
  p('p1', 'Pigeon', { especie: 'paloma', piel: '#8fa2cc', chaqueta: '#ff3d3d' }),
  p('p2', 'Pigeon', { especie: 'paloma', piel: '#f0f2fa', chaqueta: '#2c8cff' }),
  p('p3', 'Pigeon', { especie: 'paloma', piel: '#d09a74', chaqueta: '#2cc05a' }),
  p('p4', 'Pigeon', { especie: 'paloma', piel: '#6474a4', chaqueta: '#ffc21e' }),
  p('p5', 'Pigeon', { especie: 'paloma', piel: '#e8c27a', chaqueta: '#2cc05a' }), // una de las honradas: la de la tormenta
  // los dueños rivales
  p('rival1', 'Rival owner', { edad: 'mayor', pelo: 'mono', colorPelo: '#e6e0ee', cara: 'gafas', chaqueta: '#c23a6a', vestido: true, delantal: '#fff0d8', zapatos: '#6a2a5a' }),
  p('rival2', 'Rival owner', { pelo: 'corto', colorPelo: '#6a3a1c', sombrero: 'gorra', colorSombrero: '#2a7ae0', barbaCerrada: true, chaqueta: '#e8842a', cuello: '#ffffff', pantalon: '#3a3458', zapatos: '#ffffff' }),
  p('rival3', 'Rival owner', { pelo: 'coleta', colorPelo: '#241a26', chaqueta: '#6a44c8', capucha: 'abajo', pantalon: '#34304a', zapatos: '#ffd23c' }),
  // el árbitro de la carrera, con su gorra, su corbata y su silbato
  p('arbitro', 'Race judge', { pelo: 'corto', colorPelo: '#8a8494', cara: 'bigote', sombrero: 'gorra', colorSombrero: '#e2342e', chaqueta: '#fff6e8', cuello: '#ffffff', corbata: '#e2342e', pantalon: '#2c2c4a', zapatos: '#1a1424' }),
  // el juez
  p('juez', 'Court judge', { edad: 'mayor', robusto: true, pelo: 'corto', colorPelo: '#d8d4e0', gafas: '#2a2038', chaqueta: '#2a2236', cuello: '#ffffff', corbata: '#d82c3c', pantalon: '#241c30', zapatos: '#17121e' }),
];
