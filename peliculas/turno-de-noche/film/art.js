// Portadas y foto de perfil: cada "segundo" es una imagen fija (0 portada parte 1, 1 perfil, 2-3 mitades del perfil doble)
import * as T from 'three';import {V} from './dir.js';import {word} from './ui.js';import {buildPark} from './world.js';import {canvasTex,sign} from '../engine/ink.js';
const PI=Math.PI;export const cast=['girl','man','lady','mom'];
const rays=(a,b,n=18)=>canvasTex(1024,1024,g=>{g.fillStyle=a;g.fillRect(0,0,1024,1024);g.translate(512,512);g.fillStyle=b;for(let i=0;i<n;i++){g.beginPath();g.moveTo(0,0);g.arc(0,0,900,i*2*PI/n,(i+.5)*2*PI/n);g.closePath();g.fill()}});
export function build(X){const{S,sc,mat}=X;sc.add(buildPark(S,mat));S.bg=[['#ffd21f','#ffb800'],['#d8323a','#c0222c'],['#2f6fd6','#235bbb']].map(c=>{const m=sign(5,5,rays(...c),{glow:0,paint:0});m.receiveShadow=false;m.visible=false;sc.add(m);return m})}
// título de portada: dos líneas grandes a lo ancho, contorno negro grueso
export const title=(g,rows,y,w=975)=>{for(const[s,c,m]of rows){let fs=m||190;g.font=`400 ${fs}px ArchivoB`;const q=g.measureText(s).width;if(q>w)fs*=w/q;y+=fs*.80;word(g,s,540,y,fs,c,{lw:fs*.27});y+=fs*.30}return y};
export const ring=(g,x,y,a,b,r=0)=>{for(const[l,c]of[[23,'#14090b'],[14,'#e8262d']]){g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.lineWidth=l;g.strokeStyle=c;g.stroke()}};
export const tag=(g,s,x,y,w=292,h=92)=>{g.fillStyle='#14090b';g.beginPath();g.roundRect(x-9,y-9,w+18,h+18,24);g.fill();g.fillStyle='#f3efe6';g.beginPath();g.roundRect(x-2,y-2,w+4,h+4,18);g.fill();g.fillStyle='#d2232b';g.beginPath();g.roundRect(x+3,y+3,w-6,h-6,14);g.fill();g.font='400 56px ArchivoB';g.textAlign='center';g.fillStyle='#fff';g.fillText(s,x+w/2,y+h/2+4)};
export function make(X){const{S,Q,C,cam}=X;const F={END:99,capEnd:0,shake:[],feeds:{},props(){},arms:[[0,0,{}]]};
  const CV=[.10,.99,3.35];
  F.cam=[[0,0,{p:CV,l:[.10,.985,0],f:55,hh:0}],[1,0,{p:[0,1.00,1.30],l:[0,.972,0],f:19.5,hh:0}],[2,0,{p:[0,1.632,1.6],l:[0,1.632,0],f:13.2,hh:0}],[3,0,{p:[0,1.549,1.5],l:[0,1.549,0],f:13.2,hh:0}]];
  const front={dir:[-10,16,34]};F.mood=[[0,0,'park'],[1,0,{...X.MOOD.park,...front}]];
  F.actors={girl:{who:'GIRL',on:t=>t<2,pose:[[0,0,{p:[.0,0,2.44],yaw:.10,look:CV,lean:.05,head:[0,.03,-.07],L:{w:[.10,.70,2.62],F:[-.5,.85,.1],N:[0,-.1,-1],pose:'fist',pole:[.6,-1,-.1]},R:{w:[-.07,.69,2.62],F:[.5,.85,.1],N:[0,-.1,-1],pose:'fist',pole:[.6,-1,-.1]}}],
      [1,0,{p:[0,0,0],yaw:0,look:[-1.6,1.25,2.2],head:[0,.02,.06],R:{w:[-.030,.842,.165],F:[.10,1,-.04],N:[0,-.05,-1],pose:'point',pole:[1,-.7,.2]},L:{r:[.15,-.95,.1]}}]],
     face:[[0,0,['terror',{mo:.30}]],[1,0,['suspicious',{ms:.1,mo:0,ol:1.15,or:1.15}]]]},
   man:{who:'MAN',on:t=>t<1||(t>=2&&t<3),pose:[[0,0,{p:[.70,0,-1.15],yaw:-.13,look:CV,lean:.10,head:[0,-.06,0],R:{r:[-.05,-.12,.86],f:[.0,.25,1],n:[0,-1,.2],pose:'claw',pole:[.8,-1,0]},L:{r:[.16,-.93,.05]}}],[2,0,{p:[0,0,0],yaw:0,look:[0,1.632,1.6]}]],face:[[0,0,['angry',{mo:0}]],[2,0,['cold',{ms:.1}]]]},
   mom:{who:'MOM',on:t=>t>=3,pose:[[0,0,{p:[0,0,0],yaw:0,look:[0,1.549,1.5]}]],face:[[0,0,['friendly',{ms:.7}]]]}};
  F.stage=t=>{const i=Math.round(t);S.zone.park.visible=i===0;S.sky.visible=i===0;S.bg.forEach((m,k)=>{m.visible=i===k+1;const c=cam.position;m.position.set(0,c.y,-1.1)})};
  F.look=(t,L)=>{if(t>=1)L.vig.value=0};
  F.ui=(t,ui)=>{if(Math.round(t)!==0||X.P.plain)return;ui.add('cov1',g=>{title(g,[['HE GOT HER','#ffffff'],['NAME WRONG','#ffe14a']],258);tag(g,'PART 1',54,596);ring(g,353,1164,78,50);title(g,[['BUT HE KNEW THIS','#ffe14a',104]],1452)})};
  return F}
