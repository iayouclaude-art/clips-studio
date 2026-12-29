// módulo de horneado: cielos pintados (JPG) y mallas SDF del reparto
import {skyTex} from './film/ext.js';import {dumpCache} from './engine/sdf.js';import * as C from './film/cast.js';
export const gl=()=>null;export async function init(){};export const sky=k=>skyTex(k).userData.c.toDataURL('image/jpeg',.95);
export const sdf=async()=>{for(const k of['man','mom','girl','lady','boy','pov0'])C[k]();await fetch('/f',{method:'POST',body:dumpCache()})};
