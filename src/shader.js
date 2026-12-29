export const common=`
precision highp float; precision highp int;
uniform vec3 uL,uLC,uSC,uFog,uCam; uniform float uFogD,uB,uRimA; uniform vec2 uRes; uniform sampler2D uShadow; uniform int uSet; uniform float uTrip;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.5+vn(p*2.1+3.)*.3+vn(p*4.3+7.)*.2;}
float bayer(vec2 p){ivec2 q=ivec2(p)&3;int m[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);return (float(m[q.y*4+q.x])+.5)/16.;}
vec4 oeil(vec2 e,float r,float b){float bl=fract(b*.125+r*7.);float op=bl<.06?.08:.78;float lid=(1.-e.x*e.x)*op;if(abs(e.x)>1.||abs(e.y)>lid)return vec4(0.);if(abs(e.y)>lid-.12)return vec4(.08,.04,.16,1.);vec2 l=.32*vec2(sin(b*.7854+r*6.),.5*cos(b*.3927+r*9.));float d=length(e-l);if(d<.20)return vec4(.04,.02,.1,1.);if(length(e-l-vec2(.12,.16))<.09)return vec4(1.);if(d<.46){float h=fract(r*3.+b*.03);vec3 k=abs(fract(h+vec3(1.,.6667,.3333))*6.-3.);return vec4(mix(vec3(1.),clamp(k-1.,0.,1.),.75),1.);}return vec4(1.,.97,.92,1.);}
vec3 hsv(float h,float s,float v){vec3 k=abs(fract(h+vec3(1,.6667,.3333))*6.-3.);return v*mix(vec3(1),clamp(k-1.,0.,1.),s);}
`;
export const vert=`
uniform float uBend,uB,uTrip;out vec3 vN,vW,vO;
void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vO=position;vN=mat3(modelMatrix)*normal;
 float k=clamp(w.y-2.5,0.,14.);w.x+=uBend*k*sin(uB*1.5708+w.x*.22+w.y*.28);w.z+=uBend*.5*k*cos(uB*1.5708+w.x*.4);w.y+=uBend*k*.35*cos(uB*6.2832);
 w.x+=.075*uTrip*sin(w.y*3.2-uB*3.14159)*smoothstep(.1,1.1,w.y);w.z+=.05*uTrip*cos(w.y*2.6-uB*3.14159)*smoothstep(.1,1.1,w.y);
 gl_Position=projectionMatrix*viewMatrix*w;}`;
export const vertSky=`
out vec3 vN,vW,vO;
void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vO=position;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`;
export const frag=common+`
in vec3 vN,vW,vO; layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
uniform vec3 uC,uC2; uniform float uId,uEm,uSp; uniform int uT;
void main(){
 vec3 N=normalize(vN);vec3 V=normalize(uCam-vW);if(dot(N,V)<0.&&uT!=0)N=N; vec3 c=uC;float em=uEm,sp=uSp,add=0.,sh=0.;
 float b4=bayer(gl_FragCoord.xy); vec2 sc=gl_FragCoord.xy/uRes; float dist=length(uCam-vW);
 if(uT==1){float n=fbm(vO.xy*9.+vO.zz*7.);add=(n-.5)*.28;} // tissu
 else if(uT==2){float n=vn(vec2(vO.x*70.,vO.y*9.));add=(n-.5)*.3;} // jean/bois
 else if(uT==3){ // carrelage cuisine
  vec2 p=vW.xz*1.35;vec2 i=floor(p),f=fract(p);float k=mod(i.x+i.y,2.);
  c=k<.5?vec3(.72,.33,.14):vec3(.60,.55,.52);c*=.86+.28*h2(i+3.);float n=fbm(p*5.);add=(n-.5)*.35;
  float g=min(min(f.x,1.-f.x),min(f.y,1.-f.y));if(g<.03){c=vec3(.2,.13,.16);}else if(g<.06)add+=.25;
  vec2 q=(vW.xz-vec2(1.05,.75));q.x*=.62;float r=length(q)+.10*sin(atan(q.y,q.x)*3.+1.)+.05*sin(atan(q.y,q.x)*5.);
  if(r<.62){c=mix(c,vec3(.35,.72,.76),.5);sp=.9;add+=.15+.12*sin(r*34.-uB*3.14159);if(r>.585){c=vec3(.75,.93,.95);}}
  sh=1.;}
 else if(uT==4){ // mur carrelé
  vec2 p=vW.xy*vec2(3.1,3.1);vec2 i=floor(p),f=fract(p);float r=h2(i);c=r<.16?vec3(.18,.42,.55):mix(vec3(.62,.50,.58),vec3(.76,.66,.71),h2(i+9.));
  float g=min(min(f.x,1.-f.x),min(f.y,1.-f.y));if(g<.06)c=vec3(.33,.27,.36);else if(f.y>.86||f.x<.13)add=.3; if(abs(f.x-f.y+.25)<.07&&f.x>.2&&f.x<.55)add=.45; if(r>.80-.25*uTrip&&uTrip>.25){vec4 e=oeil((f-.5)*2.25,r,uB);if(e.a>0.){c=e.rgb;em=.8;add=0.;}}}
 else if(uT==5){ // placard
  float n=vn(vec2(vW.x*60.,vW.y*5.));add=(n-.5)*.22;}
 else if(uT==6){ // paves
  vec2 p=vW.xz*vec2(3.2,3.2);p.x+=mod(floor(p.y),2.)*.5;vec2 i=floor(p),f=fract(p);float r=h2(i);
  c=mix(uC,uC2,r);add=(vn(p*4.)-.5)*.3+(f.y>.7?.12:0.);float g=min(min(f.x,1.-f.x),min(f.y,1.-f.y));if(g<.09)c*=.42;
  {float wv=vW.x*.22+.35*sin(vW.z*1.1+uB*.7854)+.2*sin(vW.x*.9)-uB*.125;vec3 rb=hsv(floor(wv*7.)/7.,.68,1.);c=mix(c,rb*(.55+.45*r),min(1.,uTrip)*.62);}
  sh=1.;}
 else if(uT==7){ // facade haussmannienne
  float X=abs(N.x)>.5?vW.z:vW.x; vec2 p=vec2(X/1.15,(vW.y-2.6)/1.75);vec2 i=floor(p),f=fract(p);
  c=uC*(.94+.1*step(.5,fract(vW.y*3.)));add=(vn(vec2(X,vW.y)*vec2(9.,14.))-.5)*.12;
  if(vW.y>2.6){ vec2 w=abs(f-vec2(.5,.47));
    if(w.x<.36&&w.y<.40){c*=1.1;add+=.12;}
    if(w.x<.27&&w.y<.35){float r=h2(i+floor(uC.xy*77.));bool lit=r<(uSet==1?.22:.55);c=lit?vec3(1.,.78,.36):mix(vec3(.23,.33,.47),vec3(.42,.55,.66),step(.5,fract((f.x+f.y)*2.)));em=lit?.85:.15; if(w.x<.02||abs(f.y-.55)<.012){c=vec3(.92,.88,.8);em=0.;}
      if(f.x>.7||f.x<.3){c=vec3(.42,.50,.55);em=0.;add=fract(f.y*18.)<.4?-.2:0.;}}
    if(uTrip>.4&&w.x<.36&&w.y<.40){vec4 e=oeil((f-vec2(.5,.50))*vec2(1.15,1.75)/.37,h2(i+3.),uB);if(e.a>0.){c=e.rgb;em=.85;add=0.;}}
    if(f.y<.24&&f.y>.05&&w.x<.42){float ir=fract(f.x*16.);if(ir<.34||f.y>.21){c=vec3(.10,.10,.16);em=0.;add=0.;}}
    if(f.y<.05){c=uC*1.12;} if(f.y>.96)c=uC*.7; }
  else if(vW.y>2.35){c=uC*1.15;}
  }
 else if(uT==8){ // vitrine
  float X=vW.x;float f=fract(X/1.15);c=uC;float y=vW.y;if(y>.55&&y<1.95&&f>.08&&f<.92){c=mix(vec3(1.,.72,.34),vec3(1.,.88,.58),step(1.2,y));em=.75;if(h2(floor(vec2(X*7.,y*5.)))<.4&&y<1.25){c=uC2;em=.35;}if(abs(f-.5)<.02){c=uC;em=0.;}}}
 else if(uT==9){ // store raye
  c=fract(vW.x*3.)<.5?uC:vec3(.93,.90,.82);}
 else if(uT==10){ // zinc
  float X=abs(N.x)>.5?vW.z:vW.x;c=uC;if(fract(X*2.6)<.09)add=.35;add+=(vn(vW.xy*6.)-.5)*.15;}
 else if(uT==11){ // tour treillis
  vec2 p=vO.xy;float a=min(abs(fract(p.x*3.+p.y*3.)-.5),abs(fract(p.x*3.-p.y*3.)-.5));if(a>.17&&uSet!=3)discard;if(a>.26)discard;
  if(uSet==3){float s=h2(floor(p*5.)+floor(uB*2.));if(s>.86){c=vec3(1.,.97,.8);em=1.;}}}
 else if(uT==12){ // piste lumineuse
  vec2 p=vW.xz*1.12;vec2 i=floor(p),f=fract(p);float bt=floor(uB);float r=h2(i+vec2(bt*.37,bt*.73));float pul=exp(-fract(uB)*2.2);
  float m=mod(i.x+i.y+bt,2.);float hue=fract(.08*(i.x-i.y)+bt*.13+r*.12);
  c=hsv(hue,.72,m<.5?1.:.42);em=m<.5?.45+.5*pul:.22;float g=min(min(f.x,1.-f.x),min(f.y,1.-f.y));
  if(g<.045){c=vec3(.10,.08,.2);em=0.;}else if(g<.10)c=min(c*1.35+.08,1.);
  if(max(abs(vW.x),abs(vW.z))>4.46){c=vec3(.85,.62,.25);em=.2;} sh=1.;}
 else if(uT==13){ // eau
  vec2 p=vec2(vW.x*1.2,vW.z*3.5);float w=vn(p+vec2(uB*.35,0.))+vn(p*2.1-vec2(uB*.2,0.));c=mix(vec3(.06,.09,.24),vec3(.16,.24,.5),smoothstep(.7,1.5,w));em=.55;
  float mx=abs(vW.x-uC2.x+(w-1.)*1.3);if(mx<1.9&&w>.86){c=vec3(1.,.93,.72);em=1.;}}
 else if(uT==14){ // herbe/ collines
  add=(vn(vW.xy*9.)-.5)*.5;}
 else if(uT==17){ // tour 3D
  float y=vO.y,x=abs(vO.x),w=vN.z>-9.?mix(mix(2.05,1.02,smoothstep(0.,2.6,y)),mix(.72,.12,smoothstep(4.,9.4,y)),smoothstep(2.6,4.,y)):0.;float gap=y<2.6?mix(1.25,.45,y/2.6):y<4.?mix(.42,.18,(y-2.6)/1.4):0.;float ar=length(vec2(vO.x,y-.35))-1.55;
  bool leg=x>gap;bool arc=y<2.4&&ar>0.&&ar<.13;bool bar=y<2.6&&y>2.2;if(!leg&&!arc&&!bar)discard;
  float a=min(abs(fract(vO.x*3.+y*3.)-.5),abs(fract(vO.x*3.-y*3.)-.5));bool edge=(leg&&x-gap<.07&&y<4.)||arc||fract(y*1.6)<.07;if(a>.15&&!edge)discard;
  c=hsv(.08+y*.07-uB*.03,.6,1.);em=.55;if(h2(floor(vO.xy*6.)+floor(uB*2.))>.9){c=vec3(1.,.98,.85);em=1.;}}
 else if(uT==16){ // fourrure hypnotique
  float an=atan(vO.x,vO.z);float w=sin(vO.y*5.+an*2.-uB*.7854*2.)+.6*sin(vO.x*7.+uB*.7854);float b=floor((w*.5+.5)*5.+b4*.5)/5.;vec3 ps=hsv(uC2.x+b*uC2.y+uB*.02,.62,1.);c=mix(uC,ps,uTrip*.85);add=(vn(vO.xy*14.+vO.z*11.)-.5)*.3;em=.12*uTrip;}
 else if(uT==15){ // globules / laine
  float n=vn(vO.xy*14.+vO.z*11.);add=(n-.5)*.35;}
 float d=dot(N,uL)*.5+.5; float shd=0.;
 if(sh>.5){shd=texture(uShadow,sc).r;d=.8;}
 float lv=clamp(d*1.15-.08+add,0.,1.); if(shd>.5)lv*=.35;
 float q=floor(lv*4.+b4*.9)/4.;q=clamp(q,0.,1.);
 vec3 lit=mix(c*uSC,c*uLC,q); lit=mix(lit,c,em*(shd>.5?.55:1.));
 vec3 H=normalize(uL+V);float s=pow(max(dot(N,H),0.),28.)*sp;if(s>.25+b4*.35)lit=mix(lit,vec3(1.,.98,.92)*uLC,.75);
 float rim=1.-max(dot(N,V),0.); if(uId>1.5&&uRimA>0.&&rim+b4*.25>.86&&dot(N,uL)>-.15)lit=mix(lit,uLC,.55*uRimA);
 float fg=clamp((dist-6.)*uFogD,0.,.9);fg=floor(fg*7.+b4)/7.; if(em<.95)lit=mix(lit,uFog,fg);
 o0=vec4(lit,1.);o1=vec4(uId,dist,0.,1.);}`;
export const skyF=common+`
in vec3 vW;layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; uniform float uMoonX;
void main(){vec3 d=normalize(vW-uCam);float b4=bayer(gl_FragCoord.xy);float y=d.y;float az=atan(d.x,-d.z);vec3 c;vec2 a=vec2(az,y);
 if(uSet==0){float q=floor(clamp(y*3.+.5,0.,1.)*6.+b4)/6.;c=mix(vec3(.98,.93,.80),vec3(.55,.80,.90),q);float n=fbm(a*vec2(5.,12.)+vec2(uB*.01,0));if(n>.56)c=vec3(1.,.98,.92);}
 else if(uSet==1){float q=floor(clamp(y*1.7+.12,0.,1.)*9.+b4)/9.;c=q<.4?mix(vec3(1.,.72,.38),vec3(.96,.45,.42),q/.4):mix(vec3(.96,.45,.42),vec3(.34,.25,.55),(q-.4)/.6);
  float n=fbm(a*vec2(3.,14.)+vec2(uB*.012,0));if(n>.55+b4*.06)c=mix(c,vec3(1.,.80,.58),.6);
  float s=length((a-vec2(1.5708,.16))*vec2(1.,1.05));if(s<.16){vec2 sm=a-vec2(1.5708,.16);float sp=sin(atan(sm.y,sm.x)*3.+s*70.-uB*1.5708);c=mix(vec3(1.,.93,.62),sp>0.?vec3(1.,.62,.55):vec3(1.,.95,.6),uTrip);}else if(s<.2+b4*.05)c=vec3(1.,.8,.45);}
 else {float q=floor(clamp(y*1.5+.15,0.,1.)*8.+b4)/8.;c=mix(uSet==3?vec3(.45,.20,.50):vec3(.20,.24,.52),vec3(.035,.04,.13),q);
  vec2 g=floor(a*190.);float r=h2(g);if(r>.993){float tw=.5+.5*sin(uB*3.14*(.3+r)+r*900.);c=mix(c,vec3(1.,.96,.85),.35+.6*tw);}
  float R=uSet==3?.17:.30;vec2 m=(a-vec2(uMoonX,uSet==3?.60:.40));float s=length(m);
  if(s<R){vec2 u=m/R;float z=sqrt(max(0.,1.-dot(u,u)));
   if(uSet==3){float lo=atan(u.x,z)+uB*.12;float la=asin(clamp(u.y,-1.,1.));vec2 cc=vec2(floor(lo*5.),floor(la*5.));vec2 cf=fract(vec2(lo,la)*5.);float rr=h2(cc+floor(uB));c=mix(vec3(.38,.42,.62),vec3(.78,.82,.95),floor(z*3.+b4)/3.);if(rr>.72)c=hsv(h2(cc+floor(uB)*3.),.35,1.);if(cf.x<.1||cf.y<.1)c=vec3(.18,.18,.36);}
   else{float cr=fbm(u*2.6+4.);float l=floor((z*.7+.3-u.x*.2)*3.+b4)/3.;c=mix(vec3(.80,.72,.62),vec3(1.,.95,.78),clamp(l,0.,1.));if(cr>.56)c*=vec3(.84,.82,.86);
     float ir=length(u);float ring=sin(ir*26.-uB*1.5708+sin(atan(u.y,u.x)*8.)*.8);vec3 ey=ring>0.?hsv(.40+.25*ir+uB*.015,.55,1.):hsv(.14+.1*ir,.5,1.);c=mix(c,ey,uTrip*.8);float pw=.16+.10*sin(uB*.7854);if(abs(u.x)<pw*(1.-u.y*u.y*1.5))c=vec3(.05,.03,.12);if(length(u-vec2(.2,.28))<.09)c=vec3(1.);}}
  else if(s<R*1.18+b4*.05)c=mix(c,vec3(.85,.78,.75),.25);
  if(uSet==3){vec2 k=m;float an=atan(k.x,-k.y);for(int i=0;i<5;i++){float ta=(float(i)-2.)*.55+.32*sin(uB*3.14159/4.+float(i)*1.7);if(abs(an-ta)<.055&&s>R&&k.y<0.)c+=hsv(float(i)*.2+floor(uB)*.07,.6,1.)*(b4<.5?.22:.10);}}
  float n=fbm(a*vec2(3.,16.)+vec2(uB*.015,3.));if(n>.62)c=mix(c,vec3(.35,.36,.62),.4);}
 if(uTrip>0.){vec2 pc=a-vec2(uSet==1?1.5708:uMoonX,uSet==1?.16:uSet==2?.40:.60);float pr=length(pc),pa=atan(pc.y,pc.x)+pr*1.4*sin(uB*.3927);float sw=.6*sin(pa*8.+3.*sin(pr*9.-uB*.7854))+.6*sin(pr*24.-uB*1.5708+cos(pa*4.));float bd=floor((sw*.5+.5)*5.+b4)/5.;bool ob=uSet==2||uSet==4?length(a-vec2(uMoonX,.40))<.30:uSet==3?length(a-vec2(uMoonX,.60))<.17:length(a-vec2(1.5708,.16))<.17;if(!ob)c=mix(c,hsv(.55+bd*.5+uB*.012,.6,uSet==4?1.:uSet>=2?.55:.95),min(1.,uTrip)*(uSet==4?.85:uSet>=2?.62:.8));}
 o0=vec4(c,1.);o1=vec4(0.,900.,0.,1.);}`;
export const postF=common+`
uniform sampler2D t0,t1;uniform float uKal,uFb,uZoom;uniform sampler2D uPrev;vec3 hrot(vec3 c,float an){vec3 k=vec3(.57735);return c*cos(an)+cross(k,c)*sin(an)+k*dot(k,c)*(1.-cos(an));}uniform float uIris;uniform vec2 uIC;uniform float uFlash;out vec4 o;
void main(){vec2 P=gl_FragCoord.xy;vec2 ce=uRes*.5;
 if(uKal>0.){vec2 q=P-ce;float a=atan(q.y,q.x)+uB*.12,rr=length(q);float sg=6.28318/6.;a=mod(a,sg);a=abs(a-sg*.5);vec2 kq=ce+vec2(0.,uKal>1.5?14.:-40.)+rr*.62*vec2(sin(a*1.6-.4),cos(a*1.6-.4));P=mix(P,kq,step(.5,uKal));}
 else if(uTrip>0.){vec2 bq=(P-ce)/uRes.y;float bz=exp(-fract(uB)*4.)*.10*uTrip;P=ce+(P-ce)*(1.-bz*smoothstep(.5,0.,length(bq)));float ed=smoothstep(.12,.62,length((P-ce)/uRes.y));P+=uTrip*ed*vec2(5.*sin(P.y*.035+uB*1.5708),4.*sin(P.x*.04+uB*.7854));}
 ivec2 p=clamp(ivec2(P),ivec2(0),ivec2(uRes)-1);ivec2 mx=ivec2(uRes)-1;vec4 c=texelFetch(t0,p,0);vec4 d=texelFetch(t1,p,0);vec3 col=c.rgb;
 if(d.r<40.&&uTrip>0.){float an=uTrip*1.5*sin(uB*.3927+float(p.y)*.006+float(p.x)*.004);vec3 k=vec3(.57735);col=col*cos(an)+cross(k,col)*sin(an)+k*dot(k,col)*(1.-cos(an));col=mix(vec3(dot(col,vec3(.33))),col,1.+.35*uTrip);}
 float best=0.;vec3 bc=vec3(0);ivec2 of[4]=ivec2[4](ivec2(1,0),ivec2(-1,0),ivec2(0,1),ivec2(0,-1));
 for(int i=0;i<4;i++){ivec2 q=clamp(p+of[i],ivec2(0),mx);vec4 e=texelFetch(t1,q,0);if(e.r>1.5&&abs(e.r-d.r)>.4&&e.g<d.g+.0){bool same=floor(e.r/40.)==floor(d.r/40.);if(!same||d.g-e.g>.012){best=1.;bc=texelFetch(t0,q,0).rgb*(same?.38:.16);}}}
 float A=0.;
 if(uFb>0.&&uKal<.5){if(d.r>=40.)A=1.;else{vec2 q=gl_FragCoord.xy-ce-vec2(0.,-20.);float ro=.012*sin(uB*.3927);q=mat2(cos(ro),-sin(ro),sin(ro),cos(ro))*q/uZoom;q+=ce+vec2(0.,-20.);if(q.x>0.&&q.y>0.&&q.x<uRes.x&&q.y<uRes.y){vec4 pv=texelFetch(uPrev,ivec2(q),0);float w=pv.a*uFb;if(w>.22+.5*bayer(gl_FragCoord.xy)){vec3 tr=hrot(pv.rgb,.16);float g=dot(tr,vec3(.33));tr=mix(tr,hsv(uB*.06+pv.a*.9,.75,.35+.75*g),.16);col=tr;A=w;best=0.;}}}}
 if(best>.5)col=bc+vec3(.02,.015,.05);
 vec2 u=(gl_FragCoord.xy-uRes*.5)/uRes.y;col*=1.-.55*dot(u,u);
 col+=uFlash*(bayer(gl_FragCoord.xy)<.6?1.:.6);
 vec2 k=gl_FragCoord.xy-uIC*uRes;float r=length(k);if(r>uIris)col=vec3(.03,.02,.07);else if(r>uIris-3.)col=vec3(1.,.85,.45);
 col=floor(clamp(col,0.,1.)*28.+.5)/28.;o=vec4(col,r>uIris-3.?0.:A);}`;
