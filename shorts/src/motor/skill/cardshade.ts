// Character card shading (lighting.md 9.2 / 9.5). Replaces the flat emissive "pasted-on" look: the card takes the
// scene light colour as a tint, keeps a bright floor where a cast shadow falls on it (charShade ~.86), and gets a soft
// side gradient toward the real sun (head ~charGrad, torso ~bodyGrad) with a lavender far side.
// Contract with WORLD: LFB (sun shadow visibility inside three's light loop) and CHAR (uniforms world.ts updates from
// LIGHTS every frame) come from shade.ts; the sun direction is three's own directional light 0.
// The drawing already carries a painted crescent (toon.ts shadedFill / gradFill), so the shader adds GRAD_K of the
// preset gradient, and the preset tint (measured on WHITE heads) is applied at TINT_K so peach skin stays clean
// (lighting.md 9.1 note: golden ~[1, .88, .76], day ~[1, .97, .96] for peach skin).
import * as THREE from "three";
import { LFB, CHAR, FOCOS, FOCOS_DECL } from "./shade";

export const GRAD_K = 5.5;   // head: preset charGrad x5.5, capped at .4 linear: ~14 % on screen after the grade /
                             // tone-map highlight roll-off (faces sit at ~.96 there; review round 2)
export const GRAD_KB = 1.6;  // torso: preset bodyGrad x1.6 -> ~10-15 % form shade on screen (review round 3)
export const TINT_K = 0.55;

/** [generador] margen del lienzo alrededor del dibujo de 600 x 1000 (a cada lado y por arriba): lo que sobresale (una pluma,
 *  un mazo, los brazos abiertos al bailar) salía cortado en línea recta por el borde (22-12-2026) */
export const PADX = 140, PADY = 120;
export const CARD_W = 600 + 2 * PADX, CARD_H = 1000 + PADY;
/** [generador] tarjeta ancha: dos luchadores agarrados o dándose la mano en un solo dibujo (los brazos se cruzan bien) */
export const PADW = 520, CARD_WW = 600 + 2 * PADW;

// Card zones in UV (v = 1 at the top of the 600 x 1000 design card): adult chin at y ~420 -> v .58, head centre
// y ~309 -> v .69, head half height ~111 -> .11. Head half width ~118 units -> .2 of the card, torso ~89 -> .15.
const CARD = /* glsl */ `
vec2 cUv = vec2( ( vMapUv.x * ${CARD_W.toFixed(1)} - ${PADX.toFixed(1)} ) / 600.0, vMapUv.y * ${CARD_H.toFixed(1)} / 1000.0 ); // zona dentro del dibujo de 600 x 1000, sin el margen
vec3 tintK = mix( vec3( 1.0 ), uCharTint, uTintK );
tintK /= pow( max( dot( tintK, vec3( 0.2126, 0.7152, 0.0722 ) ), 0.2 ), uNorm );             // same face value day and golden
vec3 outgoingLight = diffuseColor.rgb * tintK;
#if NUM_DIR_LIGHTS > 0
{
  vec3 sunV = directionalLights[ 0 ].direction;                                          // view space, towards the sun
  vec3 upV = normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz );
  float side = sign( sunV.x ) * smoothstep( 0.0, 0.35, abs( sunV.x ) );                     // saturates: even a near-frontal sun shades one side                                          // + = sun on screen right
  float head = smoothstep( 0.565, 0.6, cUv.y );                                        // head zone vs body
  float hw = mix( 0.15, 0.2, head );
  float uu = clamp( ( cUv.x - 0.5 ) / hw, -1.0, 1.0 ) * sign( dFdx( cUv.x ) + 1e-7 ); // -1..1 screen left..right
  float t = uu * side;                                                                     // +1 = edge facing the sun
  float g = mix( uBodyGrad * uGradKB, min( uGrad * uGradK, 0.4 ), head );
  float dark = smoothstep( -0.15, 0.9, -t );                                                 // far side
  vec3 sideK = mix( vec3( 1.0 ), uSideTint, dark * clamp( g / max( min( uGrad * uGradK, 0.4 ), 1e-3 ), 0.0, 1.5 ) * 0.5 );
  float top = 1.0 + 0.05 * clamp( ( cUv.y - 0.69 ) / 0.11, -1.0, 1.0 ) * clamp( dot( sunV, upV ) * 2.0, 0.0, 1.0 ) * head;
  float lift = 1.0 + 0.04 * smoothstep( 0.0, 0.9, t );
  outgoingLight *= mix( uCharShade, 1.0, sunVis ) * ( 1.0 - g * dark ) * sideK * top * lift * uGain;
  // charcos de luz: fuera de ellos la figura baja a uCharBase y dentro sube hasta su color, teñida por el foco
  outgoingLight *= min( vec3( uCharBase ) + focosEn( cameraPosition - aMundo( vViewPosition ), vec3( 0.0, 1.0, 0.0 ), 1.0 ), vec3( 1.12 ) );
  { // [28-12-2026] justo debajo de una lámpara lo blanco pasaba el umbral del brillo (0,95): se encendía un ojo y la pupila salía gris
    float lum = dot( outgoingLight, vec3( 0.2126, 0.7152, 0.0722 ) );
    if ( lum > 0.88 ) outgoingLight *= ( 0.88 + ( lum - 0.88 ) * 0.22 ) / lum;
  }
  if ( uNeon > 0.0 ) { // luz morada (vídeo 19): los colores muy vivos entre el amarillo y el verde agua brillan solos
    vec3 cn = sqrt( max( diffuseColor.rgb, vec3( 0.0 ) ) );
    float mx = max( cn.r, max( cn.g, cn.b ) ), mn = min( cn.r, min( cn.g, cn.b ) );
    outgoingLight = mix( outgoingLight, diffuseColor.rgb * 1.5, uNeon * smoothstep( 0.55, 0.74, mx - mn ) * smoothstep( 0.78, 0.93, mx ) * step( 0.82 * cn.r, cn.g ) * step( cn.b, cn.g ) );
  }
  #ifdef USE_MAP
  {
    // INNER warm rim, golden only: the outermost ~2 px (at 1080 wide) of the HEAD skin / TORSO silhouette on the
    // sun-facing edge. No offset copy: we only test whether the next pixels toward the sun are outside the card.
    // Hats, legs, rifles and other thin parts are skipped (inner sample must be skin, or torso at least ~40 units thick).
    float warm = smoothstep( 0.2, 0.4, 1.0 - uCharTint.b );
    float sl = length( sunV.xy );
    vec2 d2 = sunV.xy / max( sl, 1e-4 );
    vec2 duv = 2.0 * uPx * ( d2.x * dFdx( vMapUv ) + d2.y * dFdy( vMapUv ) );
    float edge = step( texture2D( map, vMapUv + duv ).a, 0.5 );
    vec2 dirU = normalize( 2.0 * uPx * ( d2.x * dFdx( cUv ) + d2.y * dFdy( cUv ) ) + vec2( 1e-9 ) );
    vec2 aUv = vec2( ${(600 / CARD_W).toFixed(6)}, ${(1000 / CARD_H).toFixed(6)} );
    vec4 c1 = texture2D( map, vMapUv - dirU * vec2( 0.027, 0.016 ) * aUv );   // ~16 design units inward (past the ink line)
    vec4 c2 = texture2D( map, vMapUv - dirU * vec2( 0.067, 0.04 ) * aUv );    // ~40 units inward: thick parts only
    float skin = step( 0.5, c1.a ) * step( 0.3, c1.r ) * step( c1.b + 0.12, c1.r ) * step( c1.g, c1.r + 0.02 );
    float torso = step( 0.27, cUv.y ) * step( cUv.y, 0.57 ) * step( 0.5, c1.a ) * step( 0.5, c2.a ) * step( 0.04, max( c1.r, max( c1.g, c1.b ) ) );
    float rim = warm * smoothstep( 0.1, 0.4, sl ) * edge * max( skin * head, torso ) * mix( 0.6, 1.0, sunVis );
    outgoingLight += vec3( 0.95, 0.52, 0.16 ) * rim;
  }
  #endif
}
#endif
`;

// en la tarjeta ancha el degradado lateral no vale (hay dos cuerpos): se queda en el centro, sin lado oscuro
const ANCHA = CARD.replace("float t = uu * side;", "float t = 0.0 * uu * side;").replace(`${CARD_W.toFixed(1)} - ${PADX.toFixed(1)}`, `${CARD_WW.toFixed(1)} - ${PADW.toFixed(1)}`);
if (ANCHA === CARD) throw new Error("cardshade.ts: la tarjeta ancha no encuentra su línea");

const DECL = "#include <common>\nuniform vec3 uCharTint; uniform float uCharShade; uniform float uGrad; uniform float uBodyGrad; uniform vec3 uSideTint;"
  + " uniform float uGradK; uniform float uGradKB; uniform float uTintK; uniform float uNorm; uniform float uGain; uniform float uPx;\n" + FOCOS_DECL;
/** card-only constants (not per light): gradient share, tint share, overall gain (calibrated: faces ~.93 V) */
export const CARD_K = { uGradK: { value: GRAD_K }, uGradKB: { value: GRAD_KB }, uTintK: { value: TINT_K }, uNorm: { value: 0.7 }, uGain: { value: 1.03 }, uPx: { value: 0.5 } }; // uPx = render height / 1920 (set per draw in cast.ts)

/** MeshLambertMaterial -> lit card: no emissive, scene tint, bright floor, side gradient toward the sun. */
export function cardShade(m: THREE.MeshLambertMaterial, ancha = false) {
  m.emissive.set(0x000000); m.emissiveIntensity = 0; m.emissiveMap = null;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, CHAR, CARD_K, FOCOS);
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", DECL)
      .replace("#include <lights_fragment_begin>", "float sunVis = 1.0;\n" + LFB)
      .replace("vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;", ancha ? ANCHA : CARD);
  };
  m.customProgramCacheKey = () => (ancha ? "card11w" : "card11");
  return m;
}

/** ground contact blob: multiplies what is already drawn (the ground); drawn after the ground and before the cards */
export const blobMaterial = (map: THREE.Texture) => new THREE.MeshBasicMaterial({
  map, transparent: false, depthWrite: false, fog: false, toneMapped: false,
  blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor,
  polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: THREE.DoubleSide,
});
