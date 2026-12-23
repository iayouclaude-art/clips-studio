// Personajes del vídeo del sumo (24-12-2026). Los dos luchadores se dibujan con skill/sumo.ts; los demás, con toon.ts.
import { crearPersonaje } from '../../motor/reparto';
import type { Personaje } from '../../motor/tipos';

const luchador = (id: string, nombre: string, sumo: Personaje['sumo']): Personaje => ({ ...crearPersonaje(id, nombre, 'persona', { robusto: true, piel: '#f8f3ee' }), papel: 'luchador', sumo });

const ROJO = { faja: '#d6293a', flecos: '#f0a23a', cejas: true, tirita: true, cabeza: 3 };
const AZUL = { faja: '#2456c9', flecos: '#7fb4ff', barriga: 1.1, lunar: true, cabeza: 5 };
const kimono = { edad: 'mayor', vestido: true, chaqueta: '#3f3a6e', cruzado: '#fbf7ec', pantalon: '#3f3a6e', zapatos: '#f2efe6', colorPelo: '#e4e1e6', piel: '#f8f3ee' } as const;
const traje = { chaqueta: '#2b2d3d', pantalon: '#242634', solapas: true, cuello: '#ffffff', zapatos: '#17151d', piel: '#f8f3ee' } as const;

export const PERSONAJES: Personaje[] = [
  luchador('rojo', 'Red', ROJO),
  luchador('azul', 'Blue', AZUL),
  // los otros expulsados del montón
  luchador('verde', 'Green', { faja: '#1fa05a', flecos: '#c8f0a0', bigote: true, cabeza: 8, barriga: 1.05 }),
  luchador('morado', 'Purple', { faja: '#8a3ad0', flecos: '#f3c33f', cejas: true, cabeza: 12 }),
  luchador('rosa', 'Pink', { faja: '#ff5fa2', flecos: '#fff1a8', cejas: true, bigote: true, cabeza: 21 }),
  luchador('negro', 'Black', { faja: '#2b2640', flecos: '#e8c35a', tirita: true, cabeza: 27, barriga: 1.1 }),
  luchador('naranja', 'Orange', { faja: '#f07a1e', flecos: '#fff4d8', cabeza: 15, barriga: 1.15 }),
  // el campeón es el rojo con el delantal bordado de los desfiles; el del baño, con la toalla de lavar
  luchador('campeon', 'Champion', { ...ROJO, tirita: false, gala: '#6d2bb0' }),
  luchador('lavado', 'Loser', { ...ROJO, toalla: '#ffffff' }),
  luchador('estrella', 'Star', { ...AZUL, toalla: '#ffffff' }),
  crearPersonaje('alto', 'Tall nerd', 'persona', { pelo: 'rizado', colorPelo: '#3a2418', gafas: '#1c1a24', chaqueta: '#b98a4e', pantalon: '#4a4436', solapas: true, cuello: '#ffffff', corbata: '#d6293a', piel: '#f8f3ee' }),
  crearPersonaje('bajo', 'Short nerd', 'persona', { robusto: true, pelo: 'corto', colorPelo: '#c8562a', barbaCerrada: true, gafas: '#1c1a24', chaqueta: '#2f8a5c', pantalon: '#3a3550', cuello: '#ffffff', pajarita: '#f5c23a', piel: '#f8f3ee' }),
  crearPersonaje('juez1', 'Judge', 'persona', { ...kimono, robusto: true, cara: 'bigote', pelo: 'corto', colorPelo: '#8a8592' }),
  crearPersonaje('juez2', 'Judge 2', 'persona', { ...kimono, pelo: 'ninguno', chaqueta: '#2f5a7c' }),
  crearPersonaje('juez3', 'Judge 3', 'persona', { ...kimono, robusto: true, pelo: 'corto', chaqueta: '#5a3a6a', colorPelo: '#8f8a98' }),
  crearPersonaje('arbitro', 'Referee', 'persona', { sombrero: 'eboshi', colorSombrero: '#8a4ae0', pelo: 'ninguno', vestido: true, chaqueta: '#1fa08c', cruzado: '#ffffff', faja: '#f3c33f', cenefa: '#f3c33f', estampado: 'medallones', colorEstampado: '#f7dd8a', pantalon: '#1fa08c', zapatos: '#f2efe6', piel: '#f8f3ee' }),
  crearPersonaje('fan', 'Fan', 'persona', { robusto: true, pelo: 'pincho', colorPelo: '#2a2230', cinta: '#ffffff', chaqueta: '#f0722c', pantalon: '#2f3a5a', piel: '#f8f3ee' }),
  crearPersonaje('fan2', 'Fan 2', 'persona', { pelo: 'coleta', colorPelo: '#4a2a1c', chaqueta: '#e84a8a', pantalon: '#3a3550', piel: '#f8f3ee' }),
  crearPersonaje('jefe1', 'Boss 1', 'persona', { ...traje, edad: 'mayor', robusto: true, cara: 'bigote', pelo: 'corto', colorPelo: '#8f8b96', corbata: '#b8303a' }),
  crearPersonaje('jefe2', 'Boss 2', 'persona', { ...traje, robusto: true, pelo: 'ninguno', chaqueta: '#3a3148', corbata: '#e0a92e' }),
  crearPersonaje('jefe3', 'Boss 3', 'persona', { ...traje, edad: 'mayor', pelo: 'corto', colorPelo: '#6a6572', gafas: '#1c1a24', chaqueta: '#27384a', corbata: '#3f86c9' }),
  crearPersonaje('detective', 'Detective', 'persona', { sombrero: 'fedora', colorSombrero: '#6b5236', chaqueta: '#c79a5c', pantalon: '#4a4030', solapas: true, cuello: '#ffffff', corbata: '#2a3a5a', cinturon: '#7a5630', cara: 'bigote', colorPelo: '#3a2418', piel: '#f8f3ee' }),
  crearPersonaje('poli', 'Officer', 'policia', { piel: '#f8f3ee', corbata: '#1f2a44', cuello: '#dfe9ff' }),
  crearPersonaje('profe', 'Teacher', 'persona', { pelo: 'mono', colorPelo: '#5a3a28', gafas: '#b8303a', chaqueta: '#a8487a', vestido: true, cuello: '#ffffff', piel: '#f8f3ee' }),
  crearPersonaje('criado', 'Servant', 'persona', { pelo: 'mono', colorPelo: '#2a2230', vestido: true, chaqueta: '#e8edf8', estampado: 'nubes', colorEstampado: '#3f6fd0', cruzado: '#3f6fd0', faja: '#2a3f8a', pantalon: '#e8edf8', piel: '#f8f3ee' }),
  crearPersonaje('criado2', 'Servant 2', 'persona', { robusto: true, pelo: 'corto', colorPelo: '#2a2230', vestido: true, chaqueta: '#e8edf8', estampado: 'nubes', colorEstampado: '#3f6fd0', cruzado: '#3f6fd0', faja: '#2a3f8a', pantalon: '#e8edf8', piel: '#f8f3ee' }),
  crearPersonaje('foto1', 'Photographer 1', 'persona', { sombrero: 'gorra', colorSombrero: '#3a3d47', chaqueta: '#7a8a4a', pantalon: '#4a4436', piel: '#f8f3ee' }),
  crearPersonaje('foto2', 'Photographer 2', 'persona', { pelo: 'largo', colorPelo: '#3a2418', chaqueta: '#d6457a', pantalon: '#2a2a3a', piel: '#f8f3ee' }),
  crearPersonaje('foto3', 'Photographer 3', 'persona', { robusto: true, sombrero: 'boina', colorSombrero: '#8a2433', chaqueta: '#4a78c0', pantalon: '#3a3550', piel: '#f8f3ee' }),
];
