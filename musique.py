"""Remonte la musique : python3 musique.py video_source.mp4  (pip install numpy soundfile ; ffmpeg requis)
120 BPM, 1 mesure = 2 s ; on enchaine des mesures dont les accords se suivent."""
import subprocess, sys, numpy as np, soundfile as sf
subprocess.run(['ffmpeg','-v','error','-y','-i',sys.argv[1],'-ac','2','-ar','44100','source.wav'],check=True)
y,sr=sf.read('source.wav')
DEBUT=.325                                   # position de la 1re mesure (s)
ORDRE=[(4,9),(18,35.5),(17.5,18),(13,35.5),(17.5,19)]  # (mesure debut, mesure fin)
AVANCE=[.022,.050,.022,.022,.022]            # le 2e raccord est anticipe pour eviter un clic
x=int(.014*sr); out=None
for k,(a,b) in enumerate(ORDRE):
    fin=AVANCE[k+1] if k+1<len(ORDRE) else .022
    i=round((DEBUT+2*a-AVANCE[k])*sr); j=round((DEBUT+2*b-fin)*sr)
    s=y[i:j+x].copy()
    if out is None: s[:x]*=np.linspace(0,1,x)[:,None]; out=s; continue
    w=np.sin(np.linspace(0,np.pi/2,x))[:,None]
    out[-x:]=out[-x:]*w[::-1]+s[:x]*w; out=np.vstack([out,s[x:]])
n=int(1.75*sr); out[-n:]*=(np.linspace(1,0,n)**1.6)[:,None]
sf.write('musique.flac',out,sr); print('duree',round(len(out)/sr,2),'s')
