"""Musique originale : electro / chiptune psychedelique, 120 BPM, mi dorien. Tout est synthetise ici."""
import numpy as np, soundfile as sf
from scipy.signal import butter,sosfilt,fftconvolve
SR=44100;B=.5;N=int(94*SR);rng=np.random.default_rng(7)
f=lambda m:440*2**((m-69)/12)
bus={k:np.zeros((N,2)) for k in('dr','bass','arp','lead','pad','fx')}
def put(b,t,x,g=1,pan=0):
    i=int((t*B+.022)*SR)
    if i>=N or i<0:return
    x=x[:N-i];l,r=np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4);bus[b][i:i+len(x),0]+=x*g*l*1.3;bus[b][i:i+len(x),1]+=x*g*r*1.3
def filt(x,k,fc,o=2):return sosfilt(butter(o,fc,k,fs=SR,output='sos'),x)
def osc(fr,n,duty=None,cut=9000,vib=0,ph0=0):
    t=np.arange(n)/SR;ph=2*np.pi*fr*t+vib*np.sin(2*np.pi*5.5*t)*np.clip(t*4-.5,0,1)+ph0;y=np.zeros(n)
    for h in range(1,int(min(cut,16000)/fr)+1):
        if h>40:break
        a=(1/h) if duty is None else 2*np.sin(np.pi*h*duty)/(np.pi*h)
        y+=a*np.cos(h*ph)/(1+(h*fr/cut)**4)
    return y
def env(n,a,d,s,r):
    t=np.arange(n)/SR;e=np.minimum(t/a,1)*(s+(1-s)*np.exp(-t/d));k=int(r*SR);e[-k:]*=np.linspace(1,0,k);return e
def note(m,beats,duty,cut,a=.004,d=.12,s=.5,r=.02,vib=0):
    n=int(beats*B*SR);return osc(f(m),n,duty,cut,vib)*env(n,a,d,s,min(r,beats*B*.4))
# batterie
t=np.arange(int(.32*SR))/SR;kick=np.sin(2*np.pi*(46*t+ (170-46)*.028*(1-np.exp(-t/.028))))*np.exp(-t/.13)+.25*rng.normal(size=len(t))*np.exp(-t/.003)
t=np.arange(int(.22*SR))/SR;snare=filt(rng.normal(size=len(t)),'high',1400)*np.exp(-t/.06)*.55+np.sin(2*np.pi*190*t)*np.exp(-t/.05)*.6
clap=sum(np.roll(filt(rng.normal(size=len(t)),'band',[900,3800])*np.exp(-t/.045),int(k*.011*SR)) for k in range(3))*.35
t=np.arange(int(.09*SR))/SR;hat=filt(rng.normal(size=len(t)),'high',7500)*np.exp(-t/.018);t=np.arange(int(.3*SR))/SR;ohat=filt(rng.normal(size=len(t)),'high',6500)*np.exp(-t/.09)
t=np.arange(int(2.2*SR))/SR;crash=filt(rng.normal(size=len(t)),'high',3500)*np.exp(-t/.6)
E_,G_,D_,A_,C_,Bm,Am=(40,[64,67,71,74]),(43,[62,67,71,74]),(38,[62,66,69,74]),(45,[61,64,69,73]),(36,[60,64,67,71]),(47,[62,66,71,74]),(45,[60,64,69,72])
# accords par mesure
CH={0:E_}
for b,c in zip(range(1,5),[E_,E_,A_,A_]):CH[b]=c
for b in range(5,23):CH[b]=[E_,G_,D_,A_][(b-5)%4]
CH[21],CH[22]=C_,D_
for b,c in zip(range(23,26),[C_,Am,Bm]):CH[b]=c
for b,c in zip(range(26,32),[C_,D_,E_,G_,C_,D_]):CH[b]=c
for b in range(32,46):CH[b]=([E_,G_,D_,A_] if (b-32)//4%2==0 else [C_,D_,E_,A_])[(b-32)%4]
CH[44],CH[45]=C_,D_;CH[46]=E_
_=None
A1=[71,_,76,_,74,71,_,69, 67,_,71,_,74,_,71,_, 69,_,74,_,78,76,74,_, 73,_,76,_,69,_,71,73]
A2=[76,_,_,79,_,78,76,_, 74,_,71,_,67,_,69,71, 78,_,_,76,_,74,69,_, 76,_,73,_,69,71,73,_]
F1=[79,_,_,_,76,_,72,_, 78,_,_,_,74,_,69,_, 71,_,76,_,79,_,83,_, 81,_,79,_,74,_,_,_, 76,_,79,_,84,_,83,79, 81,_,78,_,74,_,78,81]
R1=[76,76,_,74,76,_,79,_, 74,74,_,71,74,_,79,_, 78,78,_,76,78,_,81,_, 76,_,73,_,76,_,81,_]
R2=[79,_,76,72,_,76,79,_, 81,_,78,74,_,78,81,_, 83,_,79,_,76,_,79,_, 81,_,_,79,76,_,73,_]
def mel(bar,seq,duty,g,oc=0,cut=7000):
    i=0
    while i<len(seq):
        if seq[i] is not None:
            j=i+1
            while j<len(seq) and seq[j] is None and j-i<4:j+=1
            put('lead',bar*4+i*.5,note(seq[i]+oc,(j-i)*.5*.94,duty,cut,vib=.10,s=.6,d=.18),g,.12)
        i+=1
mel(3,[_,_,76,_,73,_,69,_,71,_,73,_,76,78,79,81],.25,.20)
for k in range(4):mel(5+4*k,[A1,A2,A1,A2][k],[.25,.25,.5,.25][k],.25)
mel(21,[79,_,76,_,72,_,76,79,81,_,78,_,81,83,86,_],.25,.25)
mel(26,F1,.25,.25);mel(26,F1,.5,.09,12)
for k,s in enumerate([R1,R2,R1]):mel(32+4*k,s,[.25,.125,.25][k],.25);k and mel(32+4*k,s,.5,.08,12)
mel(44,[79,_,76,_,72,_,76,79,81,_,83,_,86,_,90,_],.25,.25)
# theremine glissant dans le passage calme
n=int(12*B*SR);tt=np.arange(n)/SR;pts=np.interp(tt/B,[0,2,2.4,4,4.4,6,6.4,8,8.5,10,12],[76,76,79,79,84,84,81,81,78,78,90])
ph=2*np.pi*np.cumsum(f(pts+.25*np.sin(2*np.pi*5*tt)))/SR;put('fx',92,(np.sin(ph)+.25*np.sin(2*ph))*np.minimum(tt/.4,1)*np.clip((6-tt)/.1,0,1),.17,-.2)
for b in range(47):
    root,ch=CH[b];full=5<=b<23 or 26<=b<46;brk=23<=b<26;end=b==46;T=b*4
    if end:
        for m in[28,40,52,64,67,71,76]:put('pad',T,osc(f(m),int(2*SR),.35,3500)*np.exp(-np.arange(int(2*SR))/SR/.7),.12,(m%5-2)/3)
        put('dr',T,kick,.9);put('dr',T,crash,.35);continue
    # basse
    if not brk:
        pat=[0,12,0,12,0,12,7,12] if b<26 else [0,0,12,0,0,12,0,7]
        for i,o in enumerate(pat):
            r=root+(12 if root<38 else 0);put('bass',T+i*.5,filt(note(r+o,.46,.35,1500,d=.1,s=.55),'low',900 if full else 480),.42)
    else:put('bass',T,note(root+(12 if root<38 else 0),3.9,.5,350,a=.05,d=1,s=.8,r=.2),.35)
    # arpeges
    if b!=0 or 1:
        for i in range(16):
            m=ch[[0,1,2,3,2,1,3,2][i%8]]+(12 if (i//4)%2 else 0)+(0 if b<26 or b%2 else 0)
            g=(.05 if b<5 else .085 if full else .06)*(1 if i%4 else 1.3);x=note(m,.23,.5 if i%2 else .125,2600+(2200*np.sin(b*.6+i*.2)**2),d=.05,s=.25)
            put('arp',T+i*.25,x,g,.65*np.sin(i*.8+b))
    # nappe
    n=int(4*B*SR+.15*SR)
    for m in ch:
        x=sum(osc(f(m-12)*d,n,None,1400 if not brk else 2200,ph0=q) for d,q in((.996,0),(1.004,2)))*env(n,.12,2,.8,.2);w=1+.35*np.sin(2*np.pi*(.5 if not brk else 1)*np.arange(n)/SR+m);put('pad',T,x*w,.032 if not brk else .05,(m%7-3)/4)
    # batterie
    if b in(0,) or full or 1<=b<5:
        for q in range(4):
            if b>=1 or 1:put('dr',T+q,kick,.95 if full or b==0 else .7)
            if q%2 and(full or b in(0,3,4)):put('dr',T+q,snare,.55);b>=26 and put('dr',T+q,clap,.6,.1)
            if full or b in(0,2,3,4):
                put('dr',T+q+.5,ohat,.16,.25)
            if full:
                for z in(0,.25,.75):put('dr',T+q+z,hat,.13+.05*(z==0),-.3)
        if b in(8,12,16,20,31,35,39,43):
            for z in(3,3.25,3.5,3.75):put('dr',T+z,snare,.25+.3*(z-3))
    if b in(5,26,32,40,13):put('dr',T,crash,.28)
    if b==25:
        for i in range(16):put('dr',T+i*.25,snare,.08+.03*i)
def riser(t0,beats,g):
    n=int(beats*B*SR);u=np.linspace(0,1,n);x=rng.normal(size=n);out=np.zeros(n);k=n//40
    for i in range(40):
        a,b2=i*k,min(n,(i+2)*k);s=filt(x[max(0,a-500):b2],'band',[300+i*110,900+i*230])[a-max(0,a-500):];out[a:b2]+=s*np.hanning(2*k)[:len(s)] if len(s)<=2*k else 0
    ph=2*np.pi*np.cumsum(180*2**(u*3))/SR;put('fx',t0,(out*1.4+.35*np.sin(ph+3*np.sin(2*np.pi*8*u*beats*B)))*u**2,g)
riser(100,4,.5);riser(16,4,.25);riser(124,4,.35);riser(180,4,.35)
# espace
def delay(x,d,fb,mix):
    y=x.copy();k=int(d*SR);w=x[:,::-1].copy()
    for i in range(1,6):
        w=w[:,::-1]*fb;y[k*i:]+=w[:N-k*i]*mix
    return y
ir=rng.normal(size=(int(1.6*SR),2))*np.exp(-np.arange(int(1.6*SR))/SR/.35)[:,None];ir=np.stack([filt(ir[:,c],'high',400) for c in(0,1)],1);ir/=np.sqrt((ir**2).sum(0))
rev=lambda x:np.stack([fftconvolve(x[:,c],ir[:,c])[:N] for c in(0,1)],1)
bus['lead']=delay(bus['lead'],.375,.5,.55);bus['arp']=delay(bus['arp'],.375,.45,.5);bus['fx']=delay(bus['fx'],.25,.5,.5)
tt=(np.arange(N)/SR-.022)/B;bar=tt/4;duck=1-.55*np.exp(-(tt%1)*5)*((bar<23)|((bar>=26)&(bar<46)));duck=duck[:,None]
mus=(bus['bass']*(1-(1-duck)*.7)+(bus['arp']*3.0+bus['pad']*1.2)*duck+bus['lead']*1.35*(1-(1-duck)*.25)+bus['fx'])
wet=rev(bus['lead']+2*bus['arp']+bus['pad']+bus['fx']+.06*bus['dr'])
m=bus['dr']*.62+mus+wet*.16;m=np.stack([filt(m[:,c],'high',28) for c in(0,1)],1)
m/=np.percentile(np.abs(m),99.7);m=np.tanh(m*.95)*.84
k=int(1.2*SR);m[-k:]*=(np.linspace(1,0,k)**1.3)[:,None];m[:200]*=np.linspace(0,1,200)[:,None]
sf.write('composition.flac',m,SR)
for k,v in bus.items():print(k,round(float(np.sqrt((v**2).mean())),4))
