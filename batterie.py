"""Ajoute kick et percussions hard groove (120 BPM) par-dessus une instru.
python3 batterie.py musique.flac musique-groove.flac [dosage]   dosage : 0.48 leger, 0.8 fort, 1.05 tres fort (defaut)
Prerequis : pip install numpy scipy soundfile ; ffmpeg."""
import os, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import butter,sosfilt,sosfiltfilt
y,SR=sf.read(sys.argv[1]);N=len(y);rng=np.random.default_rng(3)
F=lambda x,k,fc,o=2:sosfilt(butter(o,fc,k,fs=SR,output='sos'),x,axis=0)
# phase exacte des temps (attaques, bande large)
m=y.mean(1);hop=44;e=np.add.reduceat(m**2,np.arange(0,N,hop));d=np.maximum(np.diff(np.log(e+1e-5)),0);T=np.arange(len(d))*hop/SR
best=max(np.arange(-.03,.08,.001),key=lambda o:sum(d[np.abs(((T-o+.25)%.5)-.25)<.003]));print('phase temps',round(best,3))
O=best;S=.125
def tt(s):return np.arange(int(s*SR))/SR
t=tt(.34);kick=np.tanh(2.6*np.sin(2*np.pi*(49*t+(210-49)*.021*(1-np.exp(-t/.021))))*np.exp(-t/.14))*np.minimum(1,(.34-t)/.04)+.35*F(rng.normal(size=len(t)),'high',2500)*np.exp(-t/.002)
t=tt(.22);rum=np.sin(2*np.pi*49*t+.6*np.sin(2*np.pi*98*t))*np.minimum(t/.02,1)*np.exp(-t/.08)
t=tt(.05);hat=F(rng.normal(size=len(t)),'high',8000)*np.exp(-t/.011)
t=tt(.2);oh=F(rng.normal(size=len(t)),'high',6500)*np.exp(-t/.06)
t=tt(.2);n=F(rng.normal(size=len(t)),'band',[1000,4500]);clap=sum(np.concatenate([np.zeros(int(k*.010*SR)),n*np.exp(-t/(.006 if k<2 else .06))])[:len(t)] for k in range(3))
def tom(f,dc=.09):
    t=tt(.3);return (np.sin(2*np.pi*(f*t+f*.5*.02*(1-np.exp(-t/.02))))+.18*F(rng.normal(size=len(t)),'band',[600,3000])*np.exp(-t/.012))*np.exp(-t/dc)*np.minimum(1,(.3-t)/.03)
t=tt(.09);rim=(np.sin(2*np.pi*820*t)+.6*np.sin(2*np.pi*1240*t))*np.exp(-t/.012)
t=tt(1.8);cr=F(rng.normal(size=len(t)),'high',4000)*np.exp(-t/.5)
def make(g):
    out=np.zeros((N,2));kk=np.zeros(N)
    def put(bar,s,x,v,pan=0):
        sw=.016 if s%2==1 else 0   # leger shuffle
        i=int((bar*2+s*S+sw+O)*SR)
        if i<0 or i>=N:return
        z=x[:N-i]*v*g;out[i:i+len(z),0]+=z*np.sqrt((1-pan)/2)*1.414;out[i:i+len(z),1]+=z*np.sqrt((1+pan)/2)*1.414
        if x is kick:kk[i:i+int(.24*SR)]=np.maximum(kk[i:i+int(.24*SR)],np.linspace(1,0,int(.24*SR))[:N-i]**1.5)
    for b in range(46):
        calm=23<=b<26;intro=1<=b<5;fill=b in(4,8,12,16,22,31,37,45)
        if calm:
            for s in range(2,16,4):put(b,s,hat,.10,.3)
            if b==25:
                for s in range(16):put(b,s,tom(110+s*9,.05),.06+.022*s,-.4+.05*s)
            continue
        for q in range(4):
            if fill and q==3 and b in(22,45):continue
            put(b,q*4,kick,.62)
            if not intro or b>=3:
                put(b,q*4+2,oh,.13,.15);put(b,q*4+2,rum,.20);put(b,q*4+3,rum,.13)
            if q%2 and not intro:put(b,q*4,clap,.20)
        for s in range(16):put(b,s,hat,(.09 if s%4 else .05)*(1+.35*((s*5+b)%3==0)),-.3)
        if not intro:   # percus tribales, sur 2 mesures
            P=[(3,150,.17,-.45),(6,118,.20,.4),(9,150,.13,-.45),(11,178,.15,-.2),(14,118,.20,.4)] if b%2==0 else [(1,178,.12,-.2),(3,150,.17,-.45),(6,118,.18,.4),(10,150,.15,-.45),(13,98,.20,.5),(15,118,.15,.4)]
            for s,f,v,p in P:put(b,s,tom(f),v,p)
            for s in(5,12) if b%2 else(7,13):put(b,s,rim,.07,.55)
        if fill:
            for k,s in enumerate(range(12,16)):put(b,s,tom([178,150,118,98][k]),.24,.4-.25*k)
        if b in(5,13,26,32,40):put(b,0,cr,.10)
    put(46,0,kick,.62);put(46,0,cr,.12)
    duck=1-(.30*min(1,g))*kk[:,None]
    low=sosfiltfilt(butter(2,110,'low',fs=SR,output='sos'),y,axis=0)
    mus=(y-low)*(1-(1-duck)*.45)+low*(1-(.75*kk[:,None]))
    x=mus*.92+out;x=np.where(np.abs(x)>.7,np.sign(x)*(.7+.27*np.tanh((np.abs(x)-.7)/.27)),x)
    n=int(1.75*SR);env=np.ones(N);env[-n:]=np.linspace(1,0,n)**.5
    r=lambda a:20*np.log10(np.sqrt((a**2).mean()));print('g',g,'instru',round(r(mus*.92),1),'drums',round(r(out),1),'pic',round(np.abs(x).max(),2),'part ecretee %',round((np.abs(mus*.92+out)>.97).mean()*100,3));return x*env[:,None]
g=float(sys.argv[3]) if len(sys.argv)>3 else 1.05
sf.write('groove_tmp.wav',make(g),SR)
subprocess.run(['ffmpeg','-v','error','-y','-i','groove_tmp.wav','-af',f'volume={-2.6 if g>.6 else -.5}dB,alimiter=limit=0.74:level=false:attack=1:release=40','-ar','44100','-sample_fmt','s16',sys.argv[2]],check=True)
os.remove('groove_tmp.wav')
