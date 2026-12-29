// Película: carga la parte, monta decorado y reparto, y pinta el fotograma t (determinista).
import * as T from 'three';import {Ink,U,inkMat,overMat,canvasTex,sign,Build} from '../engine/ink.js';import {preload,sky} from './world.js';import * as CAST from './cast.js';
import {MOOD,Lights,track,lerp,setCam,act,facial,pov,V} from './dir.js';import {UI,groups,captions} from './ui.js';import {loadCache} from '../engine/sdf.js';
let X,F;export const gl=()=>X.K.r.getContext(),ctx=()=>X;const MK={...CAST,pov:CAST.pov0};const img=u=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src='./film/data/img/'+u});
export async function init(c,p){const W=+p.W,H=+p.H,part=p.part||'p1';await Promise.all([preload(),loadCache()]);const[TL,M]=await Promise.all([fetch(`./film/data/${part}.json`).then(r=>r.json()),import(`./${part}.js`)]);const K=new Ink(c,W,H,+(p.ss||1)),sc=new T.Scene(),cam=new T.PerspectiveCamera(60,W/H,.045,260),mat=inkMat({paint:.10,psc:.5,cel:.12,edge:.10,flt:.34});
  const S={zone:{}},Q={},C={},IMG={};S.sky=sky();sc.add(S.sky);const LT=new Lights(sc);X={T,K,U,sc,cam,S,LT,Q,C,TL,IMG,P:p,mat,eye:V(0,1.6,0),MOOD,ui:new UI(W,H),part,lib:{overMat,canvasTex,sign,Build,inkMat,T}};X.G=groups(TL);await Promise.all(Object.entries(M.images||{}).map(async([k,u])=>{IMG[k]=await img(u)}));M.build(X);
  for(const k of[...M.cast,'pov']){C[k]=MK[k.replace(/\d$/,'')]();sc.add(C[k].g);C[k].show(false)}F=M.make(X)}
export function frame(t){const{K,cam,S,LT,Q,C,TL,ui,P}=X;const fd=P.feed&&F.feeds[P.feed];for(const k in Q)Q[k].visible=false;
  setCam(cam,fd?[[0,0,{hh:0,...fd.cam}]]:F.cam,t,fd?[]:F.shake);X.eye.copy(cam.position);X.t=t;(fd&&fd.stage||F.stage)(t);
  for(const[k,a]of Object.entries(fd?fd.actors:F.actors)){const v=a.on?a.on(t):true;C[k].show(v);if(v){act(C[k],a.pose,t);if(a.face)facial(C[k],TL,a.who,a.face,t);C[k].lod(cam.position)}}
  C.pov.show(!fd);if(!fd){pov(C.pov,cam,F.arms,t);C.pov.lod(cam.position);F.props(t)}
  LT.set(track(F.mood,t,lerp,x=>typeof x==='string'?MOOD[x]:x),S,K,cam,F.light?F.light(t):{});if(F.look)F.look(t,K.look);
  ui.begin();if(!fd&&!P.noui){F.ui(t,ui);if(t<(F.capEnd??1e9))captions(ui,X.G,t)}ui.end(K);K.render(X.sc,cam,t)}
