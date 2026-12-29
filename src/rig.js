import * as T from '/node_modules/three/build/three.module.js';
import {vert,frag} from './shader.js';
export const G={uL:{value:new T.Vector3(.4,.8,.6).normalize()},uLC:{value:new T.Vector3(1,1,1)},uSC:{value:new T.Vector3(.4,.35,.55)},uFog:{value:new T.Vector3()},uCam:{value:new T.Vector3()},uFogD:{value:.02},uB:{value:0},uRimA:{value:1},uRes:{value:new T.Vector2(270,480)},uShadow:{value:null},uSet:{value:0},uTrip:{value:0},uBend:{value:0}};
const V=(x,y,z)=>new T.Vector3(x,y,z);
export function mat(c,o={}){const C=new T.Color(c).convertLinearToSRGB?new T.Color().setStyle(c,T.LinearSRGBColorSpace):0;const pv=o.pal;const C2=new T.Color().setStyle(o.c2||c,T.LinearSRGBColorSpace);
 return new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:vert,fragmentShader:frag,side:T.DoubleSide,uniforms:{...G,uC:{value:V(C.r,C.g,C.b)},uC2:{value:pv?V(pv[0],pv[1],0):V(C2.r,C2.g,C2.b)},uId:{value:o.id??1},uEm:{value:o.em||0},uSp:{value:o.sp||0},uT:{value:o.t||0}}});}
export function mesh(g,c,o={},p,s,r){const m=new T.Mesh(g,mat(c,o));if(p)m.position.set(...p);if(s)m.scale.set(...(s.length?s:[s,s,s]));if(r)m.rotation.set(...r);return m;}
export const sph=new T.SphereGeometry(1,20,14);
export function cap(l,r1,r2){const p=[];for(let i=0;i<=6;i++){const a=-Math.PI/2+i/6*Math.PI/2;p.push(new T.Vector2(Math.cos(a)*r1+1e-4,Math.sin(a)*r1));}for(let i=0;i<=6;i++){const a=i/6*Math.PI/2;p.push(new T.Vector2(Math.cos(a)*r2+1e-4,l+Math.sin(a)*r2));}return new T.LatheGeometry(p,14);}
export const lathe=(a,n=20)=>new T.LatheGeometry(a.map(q=>new T.Vector2(q[0],q[1])),n);
const UP=V(0,1,0),q1=new T.Quaternion();
function lay(o,a,b){o.position.copy(a);o.quaternion.setFromUnitVectors(UP,b.clone().sub(a).normalize());}
function ik(a,t,l1,l2,pole){const d=t.clone().sub(a);let D=d.length();const M=(l1+l2)*.9995;if(D>M){d.multiplyScalar(M/D);D=M;}const n=d.clone().normalize();const x=(l1*l1-l2*l2+D*D)/(2*D);const h=Math.sqrt(Math.max(0,l1*l1-x*x));const p=pole.clone().addScaledVector(n,-pole.dot(n)).normalize();return [a.clone().addScaledVector(n,x).addScaledVector(p,h),a.clone().add(d)];}
let NID=1;
export class Char{
 constructor(d){this.d=d;const n=NID++;this.base=n*40;let k=2;const id=()=>this.base+(k++);this.id=id;
  this.root=new T.Group();this.hips=new T.Group();this.torso=new T.Group();this.head=new T.Group();this.root.add(this.hips,this.torso,this.head);
  this.legs=[1,-1].map(s=>{const i=id(),i2=d.bare?i:id();const g={s};
   g.th=new T.Group();g.sh=new T.Group();g.ft=new T.Group();this.root.add(g.th,g.sh,g.ft);
   const o={id:i,t:d.legT||0,sp:d.legSp||0};
   g.th.add(mesh(cap(d.L1,d.rT,d.rK),d.cLeg,o));g.sh.add(mesh(cap(d.L2,d.rK,d.rA),d.cShin||d.cLeg,d.cShin?{id:i2,t:d.shT||0}:o));
   if(d.bone){g.th.add(mesh(sph,d.cLeg,o,[0,d.L1,0],.055));g.sh.add(mesh(sph,d.cLeg,o,[0,d.L2,0],.045));}
   if(d.cuff)g.sh.add(mesh(new T.CylinderGeometry(d.rA*1.25,d.rA*1.15,.12,14),d.cLeg,o,[0,d.L2-.1,0]));
   const f=d.ft||[.055,.045,.13],fi=id();g.ft.add(mesh(sph,d.cFoot,{id:fi,sp:d.shoe?.6:0},[0,-.01,f[2]*.55],f));g.ft.add(mesh(sph,d.cFoot,{id:fi},[0,.01,0],[f[0]*.85,f[1]*1.1,f[0]]));
   if(d.shoe)g.ft.add(mesh(sph,d.shoe,{id:fi},[0,-.035,f[2]*.55],[f[0]*1.08,f[1]*.5,f[2]*1.06]));
   if(d.bare)for(let j=0;j<4;j++)g.ft.add(mesh(sph,d.cFoot,{id:fi},[(-1.5+j)*f[0]*.5,-.015,f[2]*1.5-Math.abs(j-1.5)*.012],f[0]*.32));
   return g;});
  this.arms=[1,-1].map(s=>{const i=id(),g={s};g.up=new T.Group();g.fo=new T.Group();g.ha=new T.Group();this.root.add(g.up,g.fo,g.ha);
   const o={id:i,t:d.armT||0};g.up.add(mesh(cap(d.A1,d.rS,d.rE),d.cArm,o));g.fo.add(mesh(cap(d.A2,d.rE,d.rW),d.cArm,o));
   if(d.bone){g.up.add(mesh(sph,d.cArm,o,[0,d.A1,0],.042));g.fo.add(mesh(sph,d.cArm,o,[0,d.A2,0],.032));}
   if(d.sleeve)g.up.add(mesh(cap(d.A1*.5,d.rS*1.42,d.rS*1.36),d.sleeve,{id:id(),t:1},[0,-.005,0]));
   const h=d.rH||.05,hi=d.glove?id():i;const hc=d.glove||d.cArm;g.ha.add(mesh(sph,hc,{id:hi},[0,h*.75,0],[h*.62,h,h*.85]));g.ha.add(mesh(cap(h*.8,h*.3,h*.25),hc,{id:hi},[0,h*.4,h*.55],1,[.7,0,0]));
   for(let j=0;j<3;j++)g.ha.add(mesh(cap(h*.9,h*.27,h*.22),hc,{id:hi},[0,h*1.2,(-1+j)*h*.5],1,[(j-1)*.2,0,0]));
   return g;});
  d.build(this,id);
 }
 pose(p,x,z,yaw,y0=0){const d=this.d,L=d.L1+d.L2,A=d.A1+d.A2;this.root.position.set(x,y0+(p.ry||0),z);this.root.rotation.set(0,yaw+(p.yaw||0),0);
  const hp=V((p.hip[0])*L,d.ank+L*.965+p.hip[1]*L,p.hip[2]*L);
  const hE=new T.Euler(p.hp||0,p.hy||0,p.hr||0,'YXZ');this.hips.position.copy(hp);this.hips.rotation.copy(hE);
  const tE=new T.Euler(p.tp||0,p.ty||0,p.tr||0,'YXZ');this.torso.position.copy(hp);this.torso.rotation.copy(tE);const tq=this.torso.quaternion;
  for(const g of this.legs){const f=g.s>0?p.fL:p.fR;const a=V(g.s*d.hw,-d.hd||0,0).applyEuler(hE).add(hp);
   const ank=V(g.s*(d.hw+.02)+f[0]*L,d.ank+f[1]*L,f[2]*L);const pole=V(g.s*(.22+(f[4]||0)),0,1);const [kn,en]=ik(a,ank,d.L1,d.L2,pole);
   lay(g.th,a,kn);lay(g.sh,kn,en);g.ft.position.copy(en);g.ft.rotation.set(f[3]||0,g.s*(.18+(f[5]||0))+(p.fy||0),0,'YXZ');}
  for(const g of this.arms){const h=g.s>0?p.hL:p.hR;const a=V(g.s*d.sw,d.sy,0).applyQuaternion(tq).add(hp);
   const t=V(g.s*h[0]*A,h[1]*A,h[2]*A).applyQuaternion(tq).add(a);if(p.hand)t.set(g.s*p.hand[0],p.hand[1],p.hand[2]);const po=V(g.s*(h[3]??.5),h[4]??-.5,h[5]??-.8).applyQuaternion(tq);
   const [el,en]=ik(a,t,d.A1,d.A2,po);lay(g.up,a,el);lay(g.fo,el,en);lay(g.ha,en,en.clone().add(en.clone().sub(el)));}
  const np=V(0,d.ny,0).applyQuaternion(tq).add(hp);this.head.position.copy(np);this.head.quaternion.copy(tq).multiply(q1.setFromEuler(new T.Euler(p.np||0,p.nyaw||0,p.nr||0,'YXZ')));
  const bl=p.blink?0.12:1;if(this.eyes)for(const e of this.eyes)e.scale.y=e.userData.y*bl;
  if(this.mouth)this.mouth.scale.y=this.mouth.userData.y*(.5+.7*Math.min(1.2,p.mouth||0));
  const tk=G.uTrip.value,bb=p.b||0,i4=((Math.floor(bb)%4)+4)%4;this.head.scale.setScalar(1+tk*(i4==1||i4==3?.42:.12)*Math.sin(Math.PI*Math.min(1,(bb%1+1)%1*1.1)));
  if(d.tick)d.tick(this,p);
 }
}
export function face(C,id,o){ // yeux, sourcils, bouche
 C.eyes=[];const par=o.par||C.head;for(const s of[1,-1]){const e=mesh(sph,'#fff8ec',{id,em:.25},[s*o.ex,o.ey,o.ez],[o.er,o.er*1.18,o.er*.5]);e.userData.y=e.scale.y;par.add(e);C.eyes.push(e);
  const p=mesh(sph,'#1c1024',{id},[s*o.ex*.97,o.ey-.003,o.ez+o.er*.38],[o.er*.55,o.er*.72,o.er*.3]);p.userData.y=p.scale.y;par.add(p);C.eyes.push(p);
  if(o.brow)par.add(mesh(cap(o.er*1.7,o.er*.27,o.er*.2),o.brow,{id},[s*(o.ex-o.er*.8),o.ey+o.er*1.75,o.ez+.004],1,[0,0,-s*(o.bt||1.62)]));}
 const hg=new T.SphereGeometry(1,16,8,0,6.2832,Math.PI/2,Math.PI/2);const m=new T.Group();m.position.set(0,o.my+o.mw*.25,o.mz);m.add(mesh(hg,'#5a1420',{id},[0,0,0],[o.mw,o.mw*.95,o.mw*.35]));m.add(mesh(hg,'#fff8ec',{id,em:.4},[0,.001,o.mw*.05],[o.mw*.86,o.mw*.3,o.mw*.36]));m.add(mesh(sph,'#e8606a',{id,em:.2},[0,-o.mw*.62,o.mw*.1],[o.mw*.45,o.mw*.22,o.mw*.2]));m.userData.y=1;C.mouth=m;par.add(m);}
