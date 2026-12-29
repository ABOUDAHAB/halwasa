import * as T from '/node_modules/three/build/three.module.js';
import {G,mesh,mat,sph,cap,lathe} from './rig.js';import {vert,vertSky,skyF,postF} from './shader.js';
import * as K from './cast.js';import {M,play,blend,ss} from './moves.js';
const W=270,H=480;const r=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});r.setSize(W,H,false);document.body.appendChild(r.domElement);r.outputColorSpace=T.LinearSRGBColorSpace;r.autoClear=false;
const rt=new T.WebGLRenderTarget(W,H,{count:2,type:T.HalfFloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter});
const srt=new T.WebGLRenderTarget(W,H,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});G.uShadow.value=srt.texture;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(40,W/H,.05,900);
const shM=new T.ShaderMaterial({glslVersion:T.GLSL3,side:T.DoubleSide,uniforms:{uL:G.uL},vertexShader:`uniform vec3 uL;void main(){vec4 w=modelMatrix*vec4(position,1.);w.xyz-=uL*(w.y/uL.y);w.y=.004;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`out vec4 o;void main(){o=vec4(1.);}`});
const sky=new T.Mesh(new T.SphereGeometry(600,24,16),new T.ShaderMaterial({glslVersion:T.GLSL3,side:T.BackSide,depthWrite:false,vertexShader:vertSky,fragmentShader:skyF,uniforms:{...G,uMoonX:{value:0}}}));sky.renderOrder=-1;scene.add(sky);
const pq=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({glslVersion:T.GLSL3,depthTest:false,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:postF,uniforms:{...G,t0:{value:rt.textures[0]},t1:{value:rt.textures[1]},uIris:{value:999},uIC:{value:new T.Vector2(.5,.5)},uFlash:{value:0},uKal:{value:0},uFb:{value:0},uZoom:{value:1.02},uPrev:{value:null}}}));const ps=new T.Scene();ps.add(pq);const pc=new T.OrthographicCamera(-1,1,1,-1,0,1);
const fb=[0,1].map(()=>new T.WebGLRenderTarget(W,H,{minFilter:T.NearestFilter,magFilter:T.NearestFilter}));let fi=0,lastShot=-1;const bl=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({glslVersion:T.GLSL3,depthTest:false,uniforms:{t:{value:null}},vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D t;out vec4 o;void main(){o=vec4(texelFetch(t,ivec2(gl_FragCoord.xy),0).rgb,1.);}'}));const bs=new T.Scene();bs.add(bl);
// particules
const NP=2600,pg=new T.BufferGeometry(),pp=new Float32Array(NP*3),pcol=new Float32Array(NP*3),psz=new Float32Array(NP);pg.setAttribute('position',new T.BufferAttribute(pp,3));pg.setAttribute('col',new T.BufferAttribute(pcol,3));pg.setAttribute('sz',new T.BufferAttribute(psz,1));
const pts=new T.Points(pg,new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:'in vec3 col;in float sz;out vec3 c;out float d;void main(){c=col;vec4 v=modelViewMatrix*vec4(position,1.);d=-v.z;gl_Position=projectionMatrix*v;gl_PointSize=sz;}',fragmentShader:'in vec3 c;in float d;layout(location=0) out vec4 a;layout(location=1) out vec4 b;void main(){a=vec4(c,1.);b=vec4(1.,d,0.,1.);}'}));pts.frustumCulled=false;scene.add(pts);
const rnd=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const box=(g,c,o,x,y,z,sx,sy,sz)=>{const m=mesh(new T.BoxGeometry(sx,sy,sz),c,o,[x,y,z]);g.add(m);return m;};
const plane=(g,c,o,x,z,sx,sz,y=0)=>{const m=mesh(new T.PlaneGeometry(sx,sz),c,o,[x,y,z],1,[-Math.PI/2,0,0]);g.add(m);return m;};
const sets=[0,1,2,3,4].map(()=>{const g=new T.Group();scene.add(g);return g;});
function tower(g,x,z,h,ry,c){const s=new T.Shape();const f=h/10;const L=[[2.05,0],[1.45,1.3],[1.02,2.6],[.72,4.0],[.42,6],[.22,8.2],[.12,9.4],[0,10]];s.moveTo(-2.05*f,0);for(const p of L.slice().map(p=>[-p[0],p[1]]))s.lineTo(p[0]*f,p[1]*f);for(const p of L.slice().reverse())s.lineTo(p[0]*f,p[1]*f);s.lineTo(1.35*f,0);s.absarc(0,.35*f,1.15*f,0,Math.PI,false);s.lineTo(-1.35*f,0);
 const o={t:11,id:1};const gg=new T.Group();const m=mesh(new T.ShapeGeometry(s,20),c,o);m.scale.setScalar(1);gg.add(m);for(const[y,w]of[[2.6,1.2],[4.0,.85],[9.35,.2]])gg.add(mesh(new T.BoxGeometry(w*2*f,.16*f,.1),c,{id:1},[0,y*f,.1]));
 for(const sd of[1,-1]){const p=[[2.05,0],[1.45,1.3],[1.02,2.6],[.72,4.0],[.42,6],[.12,9.4]];for(let i=0;i<5;i++){const a=new T.Vector3(sd*p[i][0]*f,p[i][1]*f,.05),b=new T.Vector3(sd*p[i+1][0]*f,p[i+1][1]*f,.05);const q=mesh(cap(a.distanceTo(b),.07*f*(1-i*.12),.06*f*(1-i*.12)),c,{id:1});q.position.copy(a);q.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize());gg.add(q);}}
 gg.position.set(x,0,z);gg.rotation.y=ry;g.add(gg);return gg;}
{// ---- cuisine
 const g=sets[0];plane(g,'#b8562a',{t:3},0,1,14,12);box(g,'#c9a0a8',{t:4},0,2.2,-2.0,9,4.4,.1);
 for(let i=-4;i<5;i++){const x=i*.92;box(g,'#1f7a74',{t:5,id:2},x,.52,-1.62,.9,.86,.62);box(g,'#2b948c',{t:5,id:3},x,.54,-1.29,.68,.64,.04);box(g,'#f3cf4e',{sp:.8,id:4},x+.27,.62,-1.24,.035,.2,.035);}
 box(g,'#1d1a3a',{},0,.05,-1.55,8.4,.12,.6);box(g,'#dfe3d2',{t:15,id:5},0,.99,-1.6,8.4,.08,.74);
 for(const x of[-2.0,2.55])for(let k=0;k<2;k++)box(g,'#1f7a74',{t:5,id:2},x+k*.0,2.95,-1.78,1.5,1.2,.4);
 // fenetre
 const wx=.35;const s2=mesh(new T.PlaneGeometry(2.1,1.6),'#a5dcea',{em:1},[wx,2.35,-1.93]);g.add(s2);for(let i=0;i<7;i++)g.add(mesh(sph,i%2?'#4f9a3f':'#3b8238',{t:14,em:.2},[wx-1+i*.33,1.62,-1.93],[.34,.30+.18*rnd(i),.01]));g.add(mesh(sph,'#fff6d8',{em:1},[wx-.5,2.8,-1.93],[.34,.10,.005]));g.add(mesh(sph,'#fff6d8',{em:1},[wx+.45,2.62,-1.93],[.26,.07,.005]));
 for(const[x,y,a,b]of[[0,.82,2.3,.1],[0,-.82,2.3,.1],[-1.1,0,.1,1.7],[1.1,0,.1,1.7],[0,0,.07,1.6],[0,.1,2.1,.06]])box(g,'#f7f3e6',{id:6},wx+x,2.35+y,-1.88,a,b,.1);
 const pt=new T.Group();pt.position.set(1.95,1.03,-1.5);g.add(pt);pt.add(mesh(lathe([[.001,0],[.1,0],[.14,.24],[.16,.24],[.16,.29],[.001,.29]]),'#cf6338',{id:7}));for(let i=0;i<15;i++){const a=i*2.4;pt.add(mesh(sph,i%2?'#3f9a4c':'#2f7d42',{id:7+(i%2)*.0,t:14},[Math.cos(a)*.15,.42+.05*(i%4),Math.sin(a)*.12],[.13,.05,.08],[0,-a,.6]));}
 [['#e9a93a',.34],['#5cb84a',.42],['#dfe5ee',.5]].forEach(([c,h],i)=>{g.add(mesh(new T.CylinderGeometry(.075,.075,h,14),c,{id:8+i,sp:.8},[-1.75+i*.21,1.03+h/2,-1.5]));g.add(mesh(new T.CylinderGeometry(.03,.045,.12,10),'#4d5f4a',{id:8+i},[-1.75+i*.21,1.07+h,-1.5]));});}
function hauss(g,x,z,w,h,c,shop,s){box(g,c,{t:7},x,h/2,z,w,h,4);box(g,'#efe3c8',{id:1.2},x,h-.05,z+2.06,w+.06,.18,.3);box(g,'#efe3c8',{id:1.2},x,2.5,z+2.05,w+.04,.16,.24);
 const mz=mesh(new T.CylinderGeometry(w*.5*1.18,w*.5*1.4142,1.5,4,1),'#5b6c8c',{t:10},[x,h+.75,z],[1,1,3.7/w],[0,Math.PI/4,0]);g.add(mz);for(let i=0;i<3;i++){box(g,'#efe3c8',{id:1.3},x-w*.3+i*w*.3,h+.65,z+1.75,.6,.9,.5);box(g,'#ffc85e',{em:.9},x-w*.3+i*w*.3,h+.62,z+2.01,.36,.58,.03);}
 for(const k of[-.32,.3]){box(g,'#b8694a',{},x+k*w,h+1.95,z,.55,1.2,.5);for(let j=0;j<3;j++)g.add(mesh(new T.CylinderGeometry(.06,.075,.3,8),'#d9804f',{},[x+k*w-.16+j*.16,h+2.7,z]));}
 if(shop){box(g,shop[0],{t:8,c2:shop[1]},x,1.18,z+2.03,w*.9,2.36,.08);const a=mesh(new T.PlaneGeometry(w*.9,1.05),shop[1],{t:9},[x,2.18,z+2.5],1,[-1.05,0,0]);g.add(a);}}
{// ---- rue
 const g=sets[1];plane(g,'#8d7f95',{t:6,c2:'#b59d95'},35,1,130,14);box(g,'#c9b7a6',{},35,.05,-2.45,130,.12,1.6);box(g,'#8f8290',{},35,.05,-1.62,130,.14,.1);
 const cols=['#ecd3a4','#e8c594','#f0dcb4','#e4bc92'],sh=[['#1f6f68','#e8483c'],['#8a2b3d','#f3b23c'],['#2d3f7a','#38b8a8'],['#6a3a86','#ff8a5c']];let x=-14;for(let i=0;i<17;i++){const w=4.6+Math.round(rnd(i)*2)*.57;hauss(g,x+w/2,-5.2,w-.02,6.1+1.75*(i%3==1?1:0),cols[i%4],sh[(i*3+1)%4],i);x+=w;}
 let x3=-14;for(let i=0;i<17;i++){const w=5;hauss(g,x3+w/2,13,w-.02,7.8,cols[(i+2)%4],sh[i%4],i);x3+=w;} sets[1].userData.far=1;
 for(let i=0;i<14;i++){const X=-9+i*6.1;g.add(mesh(cap(3.1,.055,.035),'#1f3a3a',{id:9},[X,.1,-1.95]));g.add(mesh(new T.CylinderGeometry(.17,.10,.36,6),'#ffe08a',{em:1,id:10},[X,3.4,-1.95]));g.add(mesh(new T.ConeGeometry(.2,.16,6),'#1f3a3a',{id:9},[X,3.66,-1.95]));
  const tx=X+3.05;g.add(mesh(cap(1.7,.09,.06),'#6a4436',{id:11},[tx,.1,-1.95]));for(let k=0;k<26;k++){const y=1-2*(k+.5)/26,q=Math.sqrt(1-y*y);g.add(mesh(sph,['#e8903c','#d9702f','#c4552f'][k%3],{id:12,t:14},[tx+Math.cos(k*2.4)*q*.55,2.4+y*.55,-1.95+Math.sin(k*2.4)*q*.45],.2+.09*rnd(k*3+i)));}
  if(i%2){for(const q of[0,1]){const cx=X+1.2+q*1.0;g.add(mesh(new T.CylinderGeometry(.27,.27,.035,16),'#f3efe4',{id:14},[cx,.78,-2.4]));g.add(mesh(cap(.65,.02,.02),'#1f3a3a',{id:14},[cx,.12,-2.4]));}}}
 for(let k=0;k<3;k++)for(let i=0;i<26;i++){const X=-13+k*28+i*1.05,sg=(i/25)*2-1;g.add(mesh(sph,['#ffd75a','#ff6b5c','#6fe0d0'][i%3],{em:1},[X,3.9+.8*sg*sg,-1.1],.065));}
 tower(g,150,-2,75,-Math.PI/2,'#7a4a6a');}
{// ---- quai
 const g=sets[2];box(g,'#3a3a66',{id:3,t:15},0,-3.01,0,60,6,2.4);plane(g,'#4a4a7c',{t:6,c2:'#565890'},0,0,60,2.4,.005);const wa=plane(g,'#223',{t:13,c2:'#000'},0,-40,160,77,-.7);wa.material.uniforms.uC2.value.set(0,0,0);
 for(let i=0;i<60;i++){const X=-60+i*2.05,h=2+rnd(i)*3.2;box(g,'#1a1c44',{},X,h/2-.7,-60,2.0,h,1);box(g,'#141637',{},X+.5,h-.4,-60,.4,.7,.8);for(let k=0;k<4;k++)if(rnd(i*7+k)>.55)box(g,'#ffcf6a',{em:1},X-.6+k*.4,h*.35+rnd(i+k*5)*h*.4-.7,-59.4,.16,.28,.05);}
 for(let b=0;b<3;b++)for(let k=0;k<1;k++){const m=mesh(new T.TorusGeometry(3.6,.5,8,26,Math.PI),'#23264f',{},[-19+b*7.9,-2.1,-44],[1,.8,1]);g.add(m);}box(g,'#23264f',{},-12,1.35,-44,28,.7,1);
 tower(g,8.2,-62,22,0,'#1c1e48');
 for(const X of[-3.4,3.4]){g.add(mesh(cap(2.7,.06,.04),'#14142e',{id:9},[X,0,-.95]));g.add(mesh(new T.CylinderGeometry(.17,.10,.36,6),'#ffe08a',{em:1,id:10},[X,2.95,-.95]));g.add(mesh(new T.ConeGeometry(.2,.16,6),'#14142e',{id:9},[X,3.2,-.95]));}}
{// ---- toit
 const g=sets[3];plane(g,'#fff',{t:12},0,0,9.2,9.2);box(g,'#4f5b86',{t:10},0,-.55,0,13,1.05,13);
 for(const[x,z,a,b]of[[0,-6,13,.3],[-6.2,0,.3,13],[6.2,0,.3,13]])box(g,'#8a7fa8',{id:3},x,.25,z,a,.7,b);
 for(const[x,z]of[[-5,-5.2],[5,-5.2],[-5.3,1.5],[5.3,1.5]]){box(g,'#a85a5a',{id:4},x,.95,z,1.1,1.9,.7);for(let j=0;j<4;j++)g.add(mesh(new T.CylinderGeometry(.09,.11,.42,9),'#e07a50',{id:5},[x-.38+j*.25,2.1,z]));}
 for(const[x,z]of[[-4.2,-4.3],[4.2,-4.3]]){box(g,'#241c44',{id:6},x,.75,z,1.1,1.5,.8);for(const[y,q]of[[.45,.36],[1.1,.24]]){g.add(mesh(new T.CylinderGeometry(q,q*.6,.1,20),'#6b5fa8',{id:7},[x,y,z+.42],1,[1.57,0,0]));const c=mesh(sph,'#ffd75a',{id:7,em:.6},[x,y,z+.48],q*.35);c.userData.sp=q*.35;g.add(c);(g.userData.sp=g.userData.sp||[]).push(c);}}
 for(let i=0;i<70;i++){const a=rnd(i)*6.283,R=17+rnd(i+50)*38,x=Math.cos(a)*R,z=Math.sin(a)*R,h=2+rnd(i+9)*4;const w=5+rnd(i+3)*3;box(g,['#4a4076','#54487e','#3f3868'][i%3],{t:7},x,h/2-7,z,w,h+9,w*.8);const c=mesh(new T.CylinderGeometry(w*.38,w*.62,1.4,4),'#36406e',{t:10},[x,h-1.8,z],1,[0,.785,0]);g.add(c);for(let j=0;j<2;j++)box(g,'#7a4658',{},x+(j-.5)*w*.5,h-.8,z,.5,1.4,.5);}
 for(let s=0;s<2;s++)for(let i=0;i<22;i++){const u=i/21;g.add(mesh(sph,['#ffd75a','#ff6b9c','#6fe0ff'][i%3],{em:1},[(s?1:-1)*(5.2-.6*Math.sin(u*3.14)),3.2-1.1*Math.sin(u*3.14),-5+u*9],.07));}
 const tw=tower(g,-5,-44,30,0,'#e0953f');tw.position.y=-7;}
for(const x of[-.62,.66]){box(sets[3],'#5a3fa0',{id:8},x,.36,-1.38,1.12,.72,1.0);box(sets[3],'#ffd75a',{id:8,em:.7},x,.68,-.875,1.12,.06,.02);}
{// ---- vol autour de la tour
 const g=sets[4];plane(g,'#5a4a90',{t:6,c2:'#7a5aa8'},0,0,260,260);const f=2.6,P=[[0,2.05],[.65,1.72],[1.3,1.45],[2.6,1.02],[4,.72],[6,.42],[8.2,.22],[9.4,.12],[10,.02]];
 const pos=[],ix=[];P.forEach(([y,w],i)=>{pos.push(-w,y,w,w,y,w);if(i){const k=i*2;ix.push(k-2,k-1,k,k-1,k+1,k);}});const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(pos,3));ge.setIndex(ix);ge.computeVertexNormals();
 for(let k=0;k<4;k++){const m=mesh(ge,'#e0953f',{t:17});m.scale.setScalar(f);m.rotation.y=k*Math.PI/2;g.add(m);}
 for(const[y,w]of[[2.6,1.16],[4,.82],[9.35,.17]])box(g,'#ffcf6a',{id:3,em:.35},0,y*f,0,w*2*f,.42,w*2*f);
 g.userData.ch=[];for(let i=0;i<120;i++){const a=rnd(i)*6.283,R=30+rnd(i+50)*50,x=Math.cos(a)*R,z=Math.sin(a)*R;
  if(i%4==0){const q=new T.Group(),h=3+rnd(i+4)*6;q.position.set(x,0,z);q.add(mesh(cap(h,.2,.2),'#fff6ea',{id:5,em:.3}));q.add(mesh(sph,'#ff3f8a',{id:6,t:16,pal:[(i*.13)%1,.5],sp:.8,em:.2},[0,h+1.6,0],[2.0,2.0,.6],[0,Math.atan2(-x,-z),0]));q.add(mesh(new T.TorusGeometry(2.0,.16,8,28),'#fff8dc',{id:7,em:.5},[0,h+1.6,0],1,[0,Math.atan2(-x,-z),0]));g.add(q);g.userData.ch.push(q);}
  else{const h=1.8+rnd(i+9)*2;box(g,['#e8b48c','#d89a90','#c890a8'][i%3],{t:7},x,h,z,3+rnd(i)*2,h*2,3);const c=mesh(new T.CylinderGeometry(1.5,2.6,1.1,4),'#5b6c9c',{t:10},[x,h*2+.5,z],1,[0,.785,0]);g.add(c);}}
 g.userData.nu=[];for(let i=0;i<14;i++){const q=new T.Group();for(let j=0;j<6;j++)q.add(mesh(sph,['#ffd9f2','#c9e8ff','#fff0c0'][i%3],{id:8,em:.45},[(j-2.5)*.75,.3*Math.sin(j*2.1),.3*Math.cos(j*3)],[.75,.5+.2*(j%2),.6]));g.add(q);g.userData.nu.push(q);}}
{const g=sets[0];} box(sets[3],'#7a3fc0',{id:9},0,.65,-2.45,1.3,1.3,1.0);
// ---- distribution
const names=['guy','frog','dog','cat','woman','skel','macro','cell','croco','baguette','poulpe','flam'];const C={};for(const n of names){C[n]=K[n]();scene.add(C[n].root);}
const GI={dog:K.dog(),cat:K.cat()};for(const k in GI)scene.add(GI[k].root);
const FL=[0,1,2,3,4,5].map(i=>{const c=i%2?K.cat():K.dog();scene.add(c.root);return c;});
function volants(B,set){FL.forEach((c,i)=>{c.root.visible=set==1&&B>40||set==3&&i<4;if(!c.root.visible)return;const b=B+i*.5,a=i*1.047+B*.196*(set==1?1:-1);let x,y,z;if(set==1){x=px(B)-.4+Math.cos(a)*3.4;z=-.4+Math.sin(a)*1.2;y=2.75+.45*Math.sin(b*.7854+i)+(i%3)*.35;}else{x=Math.cos(a)*3.0;z=-2.2+Math.sin(a)*2.0;y=2.9+.55*Math.sin(b*.7854+i*2)+(i%3)*.45;}
 const p=play([[0,i%3==0?'wave':i%3==1?'cancan':'jump']],b,{ph:i*.2});p.ry=0;p.neck=1.6;c.pose(p,x,z,(set==1?1.2:0)+.6*Math.sin(b*.39),y);c.root.scale.setScalar(.62);c.root.rotation.z=.5*Math.sin(b*.7854)+(i%2?1:-1)*2*Math.PI*ss(0,3,(b+i*3)%16);});}
function geants(B,set){const b=Math.max(0,B);for(const k in GI){const g=GI[k],s=k=='dog'?-1:1;g.root.visible=set>0&&set<4;if(!g.root.visible)continue;let x,y,z,sc,ya=0,sq;
 if(set==1){sc=6.5;x=px(B)-(s<0?9:16);z=-11.5;y=0;ya=Math.PI/2-.5;sq=[[0,'wave']];}
 else if(set==2){sc=17;x=s<0?-13:-1;z=-70;y=-6+6*ss(92,95,B);sq=[[0,'wave'],[98,'disco']];}
 else{sc=7.5;x=s*4.1;z=-19;y=-5.6+2.6*ss(104,110,B)+.5*Math.sin(B*Math.PI/4);sq=[[0,'wave'],[112,'disco'],[128,'twist'],[144,'wave'],[168,'disco']];}
 const p=play(sq,b,{ph:.3});p.ry=0;p.neck=1.5;g.pose(p,x,z,ya,y);g.root.scale.setScalar(sc);}}
const LL=Object.fromEntries(names.map(n=>[n,C[n].d.L1+C[n].d.L2]));
const Vw=.66,rate={guy:1,woman:1,skel:1,dog:2,cat:2,flam:1,macro:2,cell:2,croco:2,frog:2,baguette:2,poulpe:2};
const slot={guy:[0,.25,20],flam:[1.75,-.9,20],dog:[-.95,.8,20],cat:[-1.8,.75,20],woman:[.85,-.35,37.5],skel:[-2.9,.2,49],macro:[-3.75,-.2,57],cell:[.75,.95,65],croco:[-2.75,.95,20],frog:[-1.4,-.4,20],baguette:[-.45,-.95,57],poulpe:[-1.3,-.6,57]};
const wv={guy:[[0,'walk'],[16,'strut'],[32,'waveWalk'],[40,'walk'],[52,'strut'],[62,'waveWalk']],woman:[[0,'strut'],[36,'waveWalk'],[48,'strut'],[62,'waveWalk']],skel:[[0,'waveWalk'],[44,'strut'],[62,'waveWalk']],dog:[[0,'walk']],cat:[[0,'walk']],macro:[[0,'walk']],cell:[[0,'walk']]};
const px=B=>Vw*(B-20);
function street(B){for(const n of names){if(n=='flam'){const f=C.flam,on=B>=55&&B<62||B>=66;f.root.visible=on;if(!on)continue;if(B<62){const d=(B-55)*1.6;K.rouler(f,B,d,px(55)-3.6+d,1.55,Math.PI/2);}else K.rouler(f,B,(B-66)*Vw,px(B)+1.6+.35*Math.sin(B*.39),-.85+.15*Math.sin(B*.785),Math.PI/2);continue;}const[sx,sz,tj]=slot[n];const w=B<tj;const x=(w?px(tj):px(B))+sx,b=B-20,k=rate[n];let pw;const st=Vw/(LL[n]*k);
  if(k==1)pw=play(wv[n],b,{step:st});else{pw=M.walk(b*k,{step:st,lift:.3});pw.b=b;pw.sq=.1*Math.cos(b*6.283);pw.mouth=.5;pw.splash=1;pw.flop=1;if(['frog','macro','cell','dog','croco','poulpe'].includes(n)){pw.hL=[.5+.2*Math.sin(b*3.14),.7,.1,1,.1,-.3];pw.hR=[.5-.2*Math.sin(b*3.14),.7,.1,1,.1,-.3];pw.tr=.12*Math.sin(b*3.14);}}
  const pi=play([[0,n=='skel'?'disco':n=='macro'?'jump':'wave']],b);const u=ss(tj-.7,tj+.5,B);const p=tj>20?blend(pi,pw,u):pw;p.b=b;C[n].pose(p,x,sz,(tj>20?ss(tj-1,tj+.3,B):1)*Math.PI/2+(n=='guy'||n=='woman'?-.12:0));if(n=='dog'){const h=ss(40,42,B)*(.22-.22*Math.cos((B-40)*Math.PI/4));C[n].root.position.y+=h;C[n].root.rotation.z=h*.3;}if(n=='poulpe')C[n].root.position.y+=1.75+.25*Math.sin(b*.785);C[n].root.visible=n=='cell'?B>=65.98:n=='poulpe'?B>=57:B>tj-14;}}
function kitchen(B){for(const n of names)C[n].root.visible=n=='guy'||n=='frog'||n=='dog'||n=='cat';
 C.guy.pose(play([[0,'nod'],[7,'step'],[14,'disco'],[18,'jump']],B),-.35,0,.12);
 // le seau: d'abord objet, puis se leve
 const u=ss(8.1,9.4,B);let p=blend((()=>{const q=M.nod(0);q.hip[1]=-.93;q.fL=[.1,0,.3,-.3,.6];q.fR=[-.1,0,.3,-.3,.6];q.hL=[.1,-.9,-.2];q.hR=[.1,-.9,-.2];return q;})(),play([[0,'jump'],[14,'twist'],[18,'jump']],B-8<0?0:B),u);p.b=B;p.blink=B<7;p.splash=B>8;C.frog.pose(p,.95,.35,-.3,-1.15*(1-u));C.frog.root.visible=B>8;
 const v=ss(11,12.3,B);const q0=M.nod(0);q0.hip[1]=-.55;q0.fL[4]=q0.fR[4]=1.2;q0.hL=q0.hR=[0,-.9,-.1];q0.tr=.16;let q=blend(q0,play([[0,'wave'],[16,'jump']],B),v);q.b=B;q.flop=v;q.blink=B<11;q.vy=0;C.dog.pose(q,-1.2,-.55,.3);C.dog.root.visible=B>10.9;
 const w=ss(12.3,13.4,B);let c=blend(q0,play([[0,'wave'],[14,'disco'],[18,'jump']],B),w);c.b=B;c.neck=w;c.ry*=.4;C.cat.pose(c,-.62,-1.52,.1,1.03);C.cat.root.visible=B>12.2;
 const cu=ss(14,15.2,B);C.croco.pose(play([[0,'twist'],[18,'jump']],B),1.28,-1.5,-.2,1.03);C.croco.root.scale.setScalar(Math.max(.01,cu*(1+.25*Math.sin(cu*Math.PI))));C.croco.root.visible=B>13.9;}
function quai(B){const b=B-92;const ord={guy:[1.0,.1],woman:[2.1,-.25],skel:[-.1,-.2],flam:[0,0],dog:[-1.75,.2],cat:[1.55,.3],macro:[-2.7,-.1],cell:[.45,.55],croco:[3.0,-.1],frog:[-.6,.5],baguette:[-3.5,-.2],poulpe:[.3,-.6]};const up=b<6?0:.11*(b-6)*(b-6);for(const n of names){C[n].root.visible=true;if(n=='flam'){const d=b*.75;K.rouler(C.flam,b,d,-4.2+d,.75,Math.PI/2,up*.9+.03*b*ss(3,6,b));C.flam.root.rotation.x=0;continue;}const k=1;const p=play([[0,'moon'],[8,'wave']],b);const m=Math.min(b,8);const e=ss(7.6,8.5,b);C[n].pose(p,ord[n][0]-.48*LL.guy*m+1.2,ord[n][1],Math.PI/2*(1-e)+Math.PI*e,(n=='poulpe'?1.7:0)+up*(1+.35*Math.sin(ord[n][0]*3)));C[n].root.rotation.z=.10*up*Math.sin(b*1.5+ord[n][0]);}}
const form={guy:[0,.55],woman:[-1.15,-.15],skel:[1.15,-.15],flam:[1.6,.45],cell:[.02,2.15],dog:[-.82,1.45],cat:[.84,1.45],macro:[.66,-1.4],frog:[0,-2.45],croco:[-1.55,.7],baguette:[-.62,-1.35],poulpe:[0,-.75]};
const cho=[[0,'jump'],[8,'disco'],[16,'step'],[24,'run'],[32,'twist'],[40,'cancan'],[48,'wave'],[56,'robot'],[64,'disco'],[72,'spin'],[76,'jump'],[79.9,'pose']];
function toit(B){const b=B-104;names.forEach((n,i)=>{C[n].root.visible=true;if(n=='flam'){const tr=[[28,32,1],[48,54,-1],[60,68,1]].find(q=>b>=q[0]&&b<q[1]);if(tr){const u=(b-tr[0])/(tr[1]-tr[0]),d=8.4*u;K.rouler(C.flam,b,d*1.0,tr[2]*(-4.2+d),2.95,tr[2]*Math.PI/2);if(tr[0]>28)C.flam.root.position.y+=.55*Math.max(0,Math.sin(u*Math.PI*3));}else K.rouler(C.flam,b,b*.6,1.6,.45,-.55);C.flam.root.scale.setScalar(1);return;}let c=b;if(b>48&&b<56)c=b+form[n][0]*.35;const p=play(cho,c,{ph:i*.17});p.b=b;const k=b>32&&b<40?.35*Math.sin(b*.8):0;const f=form[n];const a=b>=16&&b<24?0:0;let sp=1+.12*ss(8,10,b)*0;C[n].pose(p,f[0]*sp,f[1]*sp,k+(b>79.5?-f[0]*.15:0),n=='baguette'||n=='macro'?.72:n=='frog'?1.3:n=='poulpe'?2.45+.2*Math.sin(b*.785):0);C[n].root.scale.setScalar(1);});
 for(const c of sets[3].userData.sp)c.scale.setScalar(c.userData.sp*(1+.7*Math.exp(-((b%1)+1)%1*5)));}
const apos=(i,B)=>{const b=B-104,n=names.length;const a=b*.36+i*6.283/n;const R=6.6+1.1*Math.sin(b*.39+i*2)-1.6*ss(0,1,0);const y=7.5+3.2*Math.sin(a*.5+i*1.9+b*.1)+4.5*((i*.618)%1)+.5*Math.sin(b*.785+i);return[a,Math.cos(a)*R,y,Math.sin(a)*R];};
function vol(B){const b=B-104;names.forEach((n,i)=>{const c=C[n];c.root.visible=true;const[a,x,y,z]=apos(i,B);if(n=='flam'){K.rouler(c,b,b*1.1,x,z,-a,y);c.root.rotation.order='YXZ';c.root.rotation.x=-.18+.2*Math.sin(b*.785);c.root.rotation.z=.35*Math.sin(b*.785)+2*Math.PI*ss(0,3,(b+5)%12);c.root.scale.setScalar(1.9);return;}const p=play([[0,i%4==3?'jump':'fly']],b+i*.4,{ph:i*.13});p.ry=0;p.neck=1.5;c.pose(p,x,z,-a,y);c.root.rotation.order='YXZ';c.root.rotation.x=n=='poulpe'?.5:i%4==3?.25:.8;c.root.rotation.z=.35*Math.sin(b*.785+i)+2*Math.PI*ss(0,3,(b+i*2.6+4)%12);c.root.scale.setScalar(({cell:2.4,frog:2.1,croco:2.1,macro:1.9,poulpe:2.2,dog:1.9,cat:1.9})[n]||1.75);});
 sets[4].userData.ch.forEach((q,i)=>{const k=.12*Math.sin(B*Math.PI+i*1.7);q.scale.set(1-k*.6,1+k,1-k*.6);});sets[4].userData.nu.forEach((q,i)=>{const a=i*.45+B*.05,R=27+(i%4)*3.5;q.position.set(Math.cos(a)*R,6+((i*.618)%1)*20,Math.sin(a)*R);q.rotation.y=-a+1.57;});}
const chase=(i,B,da,dr,dy,f)=>{const[a,x,y,z]=apos(i,B),R=Math.hypot(x,z);return o3([Math.cos(a+da)*(R+dr),y+1.5+dy,Math.sin(a+da)*(R+dr)],(()=>{const c=C[names[i]];c.root.updateMatrixWorld(true);const h=c.head.getWorldPosition(new T.Vector3());return[x*.3+h.x*.7,(y+.4)*.3+h.y*.7,z*.3+h.z*.7];})(),f);};
// ---- plans : [barDebut, fn(B,u)->{p,t,f}]
const o3=(p,t,f)=>({p,t,f});const L=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
const shots=[
 [0,(B,u)=>o3(L([.35,.32,2.1],[.05,.42,2.3],u),[-.3,.16,0],36)],
 [1,(B,u)=>o3(L([.55,1.15,3.6],[.35,1.25,3.3],u),[-.25,1.05,0],40)],
 [2,(B,u)=>o3(L([.95,.75,2.9],[.8,.8,3.2],u),[.88,.48,.3],38)],
 [2.75,(B,u)=>o3(L([-1.25,1.3,2.7],[-1.2,1.45,3.0],u),[-1.1,1.3,-.7],44)],
 [3.5,(B,u)=>o3(L([0,1.0,6.1],[0,1.15,5.5],u),[-.05,1.05,-.3],42)],
 [5,(B,u)=>{const x=px(B);return o3([x-.4,1.15,7.0],[x-.55,1.55,0],40);}],
 [7,(B,u)=>{const x=px(B);return o3(L([x+3.6,.75,2.2],[x+3.0,1.0,1.5],u),[x-.5,1.0,.2],40);}],
 [8.5,(B,u)=>{const x=px(Math.max(B,37.5))+.55;return o3([x+.2,1.2,5.6],[x-.05,1.35,-.3],42);}],
 [10,(B,u)=>{const x=px(B);return o3([x-.75,.6,4.6],[x-1.35,.85,.6],42);}],
 [11.25,(B,u)=>{const x=px(Math.max(B,49))-2.9;return o3([x+1.6,.8,4.6],[x+.35,1.2,.2],42);}],
 [12.25,(B,u)=>{const x=px(B)-2.75;return o3([x+2.3-u*.5,.75,4.6],[x+.25,.85,.9],38);}],
 [13,(B,u)=>{const x=px(B);return o3([x+3.9-u*.5,1.9,2.4],[x-.9,.9,.1],42);}],
 [14.25,(B,u)=>{const x=px(55)-3.6+(B-55)*1.6;return o3([x+1.5+u*.6,.75,5.4],[x+.1,.95,1.2],40);}],
 [15.5,(B,u)=>{const x=px(B);return o3([x+3.7,.5,1.5],[x+.3,1.3,-.1],46);}],
 [16.5,(B,u)=>{const x=px(B)+.75;return o3([x+1.5,.5,3.5],[x-.15,.75,.6],42);}],
 [17.75,(B,u)=>{const x=px(B);return o3([x+5.6-u*.4,1.05,1.5],[x-1.0,1.05,.2],36);}],
 [20,(B,u)=>{const x=px(B);return o3(L([x-7.0,1.7,1.7],[x-9.5,3.0,1.6],u),[x+6,2.6-u*.0,.0],50);}],
 [21.5,(B,u)=>{const x=px(B);return o3([x+5.4+u*1.2,1.2+u*1.2,2.2],[x-.8,1.0+u*.6,.1],44);}],
 [23,(B,u)=>o3([0,1.5,9.0-u*.8],[0,2.35,0],44)],
 [25,(B,u)=>o3([-.3,1.1,6.4+u*.5],[-.3,1.9+u*.35,-1],46)],
 [26,(B,u)=>{const a=1.2+u*.9;return o3([Math.sin(a)*(20-3*u),3.5+u*5,Math.cos(a)*(20-3*u)],[0,11.8,0],66);}],
 [27.5,(B,u)=>chase(2,B,.46-u*.06,2.3,.9-u*.6,50)],
 [28.5,(B,u)=>{const a=u*1.8;return o3([Math.sin(a)*3,28.5-u*3,Math.cos(a)*3],[0,6,0],80);}],
 [29.1,(B,u)=>chase(11,B,.55-u*.1,3.2,-.2+u*.6,52)],
 [29.8,(B,u)=>chase(3,B,.48,3.4,.2+u*.8,54)],
 [30.4,(B,u)=>chase(8,B,.66,4.0,-.3+u*.8,56)],
 [31,(B,u)=>{const a=2.6-u*1.6;return o3([Math.sin(a)*19,2.0+u*8,Math.cos(a)*19],[0,11.5-u,0],64);}],
 [32,(B,u)=>o3(L([-1.1,.55,4.0],[-.8,.7,3.8],u),[-.72,.8,1.3],38)],
 [33,(B,u)=>o3([.2-u*.4,.95,7.3],[0,1.6,0],43)],
 [34,(B,u)=>o3(L([-2.2,1.35,2.6],[-1.8,1.25,2.7],u),[-1.1,1.1,-.15],40)],
 [35,(B,u)=>{const a=.5-u*.8;return o3([Math.sin(a)*6.6,3.6,Math.cos(a)*6.6],[0,.8,.2],42);}],
 [36,(B,u)=>o3([0,.55,6.6-u*.5],[0,1.75,0],46)],
 [38,(B,u)=>o3([0,1.3+u*.8,7.2],[0,1.6+u*.3,0],46)],
 [40,(B,u)=>o3(L([.7,.7,4.0],[1.2,.8,3.9],u),[.84,.95,1.3],40)],
 [41,(B,u)=>o3([0,1.5,6.6],[0,1.2,0],44)],
 [42,(B,u)=>{const a=-1.0+u*1.0;return o3([Math.sin(a)*7.3,1.2+u*.3,Math.cos(a)*7.3],[0,1.4,0],44);}],
 [43,(B,u)=>o3([.84,1.0,3.9],[.84,1.0,1.3],40)],
 [44,(B,u)=>o3([0,3.4-u*1.9,8.2-u*.6],[0,1.35+u*.1,0],43)],
 [45.93,(B,u)=>o3([0,.95,6.9-Math.min(u,1)*.4],[0,1.6,.3],44)],[99]];
const LG=[[[.55,.75,.62],[1.05,1.0,.92],[.42,.34,.55],[.9,.85,.85],.0,.6],[[.62,.55,.72],[1.12,.95,.74],[.46,.30,.56],[.98,.62,.45],.014,.9],[[-.35,.6,-.15],[.80,.84,1.12],[.27,.27,.52],[.1,.12,.3],.004,1.2],[[-.35,.8,.62],[1.08,.95,1.0],[.42,.26,.62],[.22,.14,.40],.016,1],[[.45,.75,.5],[1.15,1.05,1.05],[.52,.36,.72],[.62,.35,.75],.007,1]];
function fx(B,set){let n=0;const put=(x,y,z,c,s)=>{if(n>=NP)return;pp[n*3]=x;pp[n*3+1]=y;pp[n*3+2]=z;pcol[n*3]=c[0];pcol[n*3+1]=c[1];pcol[n*3+2]=c[2];psz[n++]=s;};
 const col=[[1,.42,.36],[1,.84,.35],[.44,.88,.82],[.85,.5,1],[.5,.72,1],[1,1,.9]];
 if(set>=3){const b=B-104;for(let k=0;k<44;k++){const t0=k*2,a=(b-t0)*.5;if(a<-.8||a>2.1)continue;const X=-12+24*rnd(k*3.3+1),Y=13+9*rnd(k+7.7),c=col[k%6];
   if(a<0){const v=(a+.8)/.8;for(let j=0;j<5;j++)put(X,-2+(Y+2)*(1-(1-v)*(1-v))-j*.4,-34,[1,.9,.6],2);continue;}
   for(let i=0;i<110;i++){const y=1-2*(i+.5)/110,rr=Math.sqrt(1-y*y),an=i*2.39996,R=5.2*(1-Math.exp(-a*2.6))*(i%2?1:.62);if(a>1.1&&rnd(i+k)<(a-1.1))continue;for(let q=0;q<2;q++){const R2=R*(1-q*.09);put(X+Math.cos(an)*rr*R2,Y+y*R2-1.3*a*a,-34+Math.sin(an)*rr*R2,a<.12?[1,1,1]:(i%2?c:col[(k+2)%6]),a<.9?2:1);}}}
  for(const t0 of[0,24,40,80]){const a=(b-t0)*.5;if(a<0||a>5)continue;for(let i=0;i<170;i++){const x=-4+8*rnd(i+t0),z=-2.5+6*rnd(i*2.3+t0),v=.75+.7*rnd(i*5.1);const y=.2+4.6*(1-Math.exp(-a*5))+1.5*rnd(i*3.7)-v*a;if(y<0.02)continue;put(x+.25*Math.sin(a*3+i),y,z,col[i%6],Math.sin(a*9+i)>0?3:2);}}}
 if(set==1){for(let i=0;i<120;i++){const a=(B*.18+rnd(i)*9);const x=px(B)-6+((rnd(i*3.1)*14+a*.6)%14),y=4.2-((a*.9+rnd(i*7))%4.2),z=-3+6*rnd(i*1.7);put(x+.3*Math.sin(a*2+i),y,z,i%2?[.92,.48,.2]:[.85,.34,.22],2);}}
 for(let i=n;i<Math.min(NP,(pts.last||0)+1);i++){pp[i*3+1]=-9999;psz[i]=0;}pts.last=n;pg.setDrawRange(0,n);for(const k of['position','col','sz'])pg.attributes[k].needsUpdate=true;}
window.draw=t=>{const B0=(t-.022)*2,tease=B0<4,B=tease?160+Math.max(0,B0):B0,bar=B/4;const set=bar<5?0:bar<23?1:bar<26?2:bar<32?4:3;sets.forEach((s,i)=>s.visible=i==set);
 const u0=pq.material.uniforms;const lg=LG[set];G.uL.value.set(...lg[0]).normalize();G.uLC.value.set(...lg[1]);G.uSC.value.set(...lg[2]);G.uFog.value.set(...lg[3]);G.uFogD.value=lg[4];G.uRimA.value=lg[5];G.uB.value=Math.max(B,0);G.uSet.value=set;
 const Bp=Math.max(B,0);const trip=set==0?.15+1.0*ss(6,17,B):set==1?.9+.4*ss(20,80,B):set==4?1.15:1.2;G.uTrip.value=trip;G.uBend.value=[.04*ss(8,18,B),.08+.08*ss(20,70,B),.09,.10,.085][set];for(const n of names){C[n].root.scale.setScalar(1);C[n].root.rotation.order='XYZ';}[kitchen,street,quai,toit,vol][set](Bp);geants(Bp,set);volants(Bp,set);
 let i=0;while(bar>=shots[i+1][0])i++;const s=shots[i],e=shots[i+1][0]==99?47:shots[i+1][0];const c=s[1](Bp,Math.min(1,Math.max(0,(bar-s[0])/(e-s[0]))));
 u0.uFb.value=i==lastShot?[.92,.92,.90,.885,.91][set]:0.0001;u0.uZoom.value=[1.012,1.014,1.018,1.022,1.012][set];lastShot=i;const f=((B%1)+1)%1,kick=Math.exp(-f*6);cam.fov=c.f-(set==3?1.3:.5)*kick;cam.updateProjectionMatrix();cam.position.set(...c.p);cam.lookAt(...c.t);cam.rotateZ(.10*Math.sin(B*Math.PI/8)*Math.min(1,trip)+2*Math.PI*((set==1?ss(72,79.5,B):0)-(set==4?ss(124,128,B):0)+(set==3?ss(168,171.5,B):0)));cam.updateMatrixWorld();G.uCam.value.copy(cam.position);sky.position.copy(cam.position);
 fx(B,set);pq.material.uniforms.uKal.value=(bar>=35&&bar<36)||(bar>=39&&bar<40)||(bar>=43&&bar<44)?(bar>42?2:1):0;
 const u=pq.material.uniforms;const hits=[20,92,104,184];let ir=999;const ed=(a,b,v)=>620*ss(a,b,v);if(B>=4&&B<5.4)ir=ed(4,5.4,B);if(B>19&&B<20)ir=620*(1-ss(19,20,B))+1;if(B>=20&&B<21.2)ir=ed(20,21.2,B);if(B>91&&B<92)ir=620*(1-ss(91,92,B));if(B>=92&&B<93.4)ir=ed(92,93.4,B);if(B>185.4)ir=520*(1-ss(185.4,187.4,B));u.uIris.value=ir;u.uIC.value.set(.5,B<6?.35:.5);
 u.uFlash.value=(B>=104&&B<105)?.8*(1-(B-104))**3:(B>=184&&B<185)?.5*(1-(B-184))**3:0;
 const vis=[...sets.map(s=>s.visible)];sets.forEach(s=>s.visible=false);sky.visible=pts.visible=false;const gv=GI.dog.root.visible,fv=FL[0].root.visible;FL.forEach(c=>c.root.visible=false);GI.dog.root.visible=GI.cat.root.visible=false;scene.overrideMaterial=shM;r.setRenderTarget(srt);r.setClearColor(0,1);r.clear();r.render(scene,cam);scene.overrideMaterial=null;sets.forEach((s,i)=>s.visible=vis[i]);sky.visible=pts.visible=true;GI.dog.root.visible=GI.cat.root.visible=gv;FL.forEach(c=>c.root.visible=fv);
 r.setRenderTarget(rt);r.clear();r.render(scene,cam);u.uPrev.value=fb[1-fi].texture;r.setRenderTarget(fb[fi]);r.render(ps,pc);bl.material.uniforms.t.value=fb[fi].texture;r.setRenderTarget(null);r.render(bs,pc);fi=1-fi;};
const gl=r.getContext(),buf=new Uint8Array(W*H*4);
window.grab=()=>{gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,buf);return buf;};
window.run=async(a,b,url)=>{for(let n=Math.max(0,a-40);n<a;n++)draw(n/30);for(let n=a;n<b;n+=15){const m=Math.min(15,b-n),o=new Uint8Array(m*W*H*4);for(let k=0;k<m;k++){draw((n+k)/30);o.set(grab(),k*W*H*4);}await fetch(url,{method:'POST',body:o});}};
window.ready=1;
