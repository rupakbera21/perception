"""Render the original PERCEPTION sound layers. Run from the checkout root with
Python, NumPy, SciPy and ffmpeg. The site serves only the three encoded files."""
import numpy as np
import subprocess
from scipy import signal
from pathlib import Path
sr=32000
pi=np.pi
rng=np.random.default_rng(7001)
rand=rng.uniform
sin=np.sin
def clock(duration):
    return np.arange(round(sr*duration))/sr
def osc(f):
    return np.sin((2*pi/sr)*np.cumsum(f))
def filt(data,lo,hi):
    return signal.sosfilt(signal.butter(2,[lo,hi],btype='bandpass',fs=sr,output='sos'),data)
def air(t,a,b):
    wave=filt(rng.normal(size=len(t)),a,b)
    return wave/np.std(wave)
def add(out,at,wave,pan=0):
    pan=np.clip(pan,-1,1)
    data=np.column_stack([wave*np.sqrt(.5-.48*pan),wave*np.sqrt(.5+.48*pan)])
    offset=round(at*sr)%len(out)
    n=min(len(data),len(out)-offset)
    out[offset:offset+n]+=data[:n]
    if n<len(data):out[:len(data)-n]+=data[n:]
def room(out,tail,mix,loop=False):
    t=clock(tail)
    for i in range(2):
        response=air(t,180,3600)*np.exp(-t*5/tail)*(1-np.exp(-t*65))
        response[:round(.026*sr)]=0
        response/=np.linalg.norm(response)
        wet=signal.fftconvolve(out[:,i]*.75+out[:,1-i]*.25,response)
        out[:,i]+=wet[:len(out)]*mix
        if loop:out[:len(wet)-len(out),i]+=wet[len(out):]*mix
def save(name,out,rms,peak):
    out=filt(out.T,34,10700).T
    out=peak*np.tanh(out*rms/(peak*np.std(out)))
    k=round(.012*sr)
    out[:k]*=np.linspace(0,1,k)[:,None]
    out[-k:]*=np.linspace(1,0,k)[:,None]
    print(name, 'rms',round(np.std(out),3),'peak',round(np.max(np.abs(out)),3))
    path=Path('docs/audio');path.mkdir(exist_ok=True)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(sr),'-ac','2','-i','-',
       '-codec:a','libmp3lame','-b:a','128k',str(path/(name+'.mp3'))],input=out.astype('<f4').tobytes(),check=True)
def bowl(out,at,f,gain,pan,len_s,metal=False):
    t=clock(len_s)
    parts=[1,2.007,3.016,4.11] if not metal else [1,1.472,2.634,3.932,5.426,6.912]
    for j,r in enumerate(parts):
        env=np.exp(-t*(5+j*1.35)/len_s)*(1-np.exp(-t*(480 if metal else 74)))
        note=osc(f*r*(1+.048*np.exp(-t*23)+.0016*sin(t*17+j)))
        add(out,at,note*gain*env/(1+j*.67),pan+rand(-.14,.14))
def night():
    # 32 bars of half-time, bowed bass, drifting dissonant upper harmonics.
    span=.283*8
    out=np.zeros((round(span*16*sr),2))
    for k,f in enumerate([73.416,73.416,77.782,65.406,55,58.27,55,69.296]):
        t=clock(span*4)
        env=np.sin(pi*t/t[-1])**2
        for h,amp in [(1,.64),(2,.51),(3,.27),(4,.15),(6,.083),(7,.047),(11,.026)]:
            for side in [-1,1]:
                rate=f*h*(1+.0016*side+.0021*sin(t*1.13+k+h)+.00084*sin(28*t))
                add(out,(2*k-2)*span,osc(rate)*amp*env*(.79+.21*sin(2*t+h+side)),side*.54)
        for side in [-1,1]:
            add(out,(2*k-2)*span,air(t,130,570)*env*.087,side*.84)
            add(out,(2*k-2)*span,air(t,760,1340)*env**2*.021,side*.91)
    # Distant choral tones with slow bends, separated by silence.
    for k,f in [(0,293.665),(1.6,277.18),(4,233.08),(6,220),(8.5,155.56),(10.1,146.83),(12,220),(14.6,207.65)]:
        t=clock(6.9)
        for j in range(5):
            freq=f*(1+.003*(j-2)+.002*sin(t*22+j*.46)-.054*np.exp(-t*2))
            env=np.sin(pi*t/t[-1])**2
            note=osc(freq)+.42*osc(freq*2)+.19*osc(freq*3)+.09*osc(freq*5)
            add(out,k*span-.94,.072*env*note,rand(-.8,.8))
    for k,f in [(1.8,587.33),(2.55,554.37),(6.4,440),(9.5,622.25),(10,587.33),(14,293.66)]:
        bowl(out,k*span,f,.134,rand(-.8,.8),4.5)
    room(out,4.9,.7,True)
    save('undertow',out,.057,.215)
def gulp(out,at,f,gain,pan,duration,up):
    t=clock(duration);u=t/duration
    bend=f*(1-.35*sin(pi*u)+up*u*u+.06*sin(12*u))
    # Closed air cavities, with a short low resonance and a quieter overtone.
    g=osc(bend)+.23*osc(bend*2.04)+.09*osc(bend*3.01)
    add(out,at,gain*g*(1-np.exp(-u*31))*np.exp(-u*3.9)*(1-u**4),pan)
def jelly():
    out=np.zeros((5*sr,2))
    for k in range(20):
        a=k*.25+rand(-.08,.08)
        base=rand(239,435)
        gulp(out,a,base,rand(.23,.68),0,rand(.14,.27),rand(.5,1.4))
        for j in range(4):
            gulp(out,a+.058*j+rand(.016,.052),base*rand(.72,1.85),rand(.15,.41),rand(-.2,.2),rand(.06,.15),rand(.2,1.8))
        for _ in range(6):
            start=a+rand(0,.24);t=clock(rand(.022,.074))
            v=osc(rand(399,1256)*(1+.51*(1-np.exp(-46*t))))
            add(out,start,v*np.exp(-80*t)*np.minimum(1,t*890)*rand(.08,.38))
        t=clock(.37)
        add(out,a-.05,air(t,125,520)*np.sin(pi*t/t[-1])**2*.052)
    room(out,.29,.14,True)
    save('gel',out,.125,.44)
def impact(out,at,level,pan):
    # Short damped membrane and two independent pressure transients.
    t=clock(.42)
    env=(1-np.exp(-340*t))*np.exp(-15*t)
    add(out,at,level*env*(osc(48+96*np.exp(-38*t))+.51*air(t,63,205)),pan)
    add(out,at+.022,level*.28*air(t,320,1510)*env**2,pan)

def drift(out,at,duration,level,pan,bright=.08):
    t=clock(duration)
    env=sin(pi*t/duration)**1.7
    for side in (-1,1):
        color=air(t,66,230)*.63+air(t,300,820)*.30+air(t,1220,7100)*bright*env
        add(out,at,color*level*env*(.69+side*.31*sin(5*t)),pan+side*.28)

def mercury():
    out=np.zeros((round(6.65*sr),2))
    # The fly-by lands on B at 1.77. The stream slows as it moves left.
    t=clock(2.06)
    drift(out,0,2.06,.77,np.interp(t,[0,.72,1.34,2],[-.8,-.58,.52,.73]))
    for at,p in [(1.77,.65),(3.39,-.08),(5.54,-.46)]:
        impact(out,at,.61,p)
        drift(out,at-.26,.68,.38,p,.18)
    for i in range(340):
        u=(i+rand(0,1))/340
        t=clock(rand(.032,.19))
        p=np.interp(u,[0,.34,.50,.88,1],[.69,.43,-.23,-.65,-.33])
        env=sin(pi*t/len(t)*sr)**1.3*np.exp(-16*t)
        f=rand(110,570)
        splash=.53*air(t,f,2*f)+.22*air(t,1150,4000)
        if i%5==0:splash+=osc(f*(1.21-.56*np.exp(-60*t)))*.66
        add(out,1.72+u*3.83,env*splash*rand(.16,.57)*(.67+.33*sin(u*28)),p+rand(-.18,.18))
    room(out,.64,.18)
    save('mercury',out,.082,.38)

def crossings():
    t=clock(2.64)
    out=np.zeros((len(t),2))
    z=t-.78
    for side in (-1,1):
        rush=np.exp(-np.abs(z)*np.where(z<0,4.8,2.38))
        wind=air(t,37,181)+.37*air(t,190,620)+.1*air(t,710,6900)*rush
        add(out,0,wind*rush*(1+.58*side*np.tanh(z*8)),.81*side)
    for i in range(6):
        drift(out,.32+.17*i,.43,.57,(-1)**i*.73,.29)
    impact(out,.74,1.8,0)
    room(out,.85,.23)
    save('plunge',out,.115,.52)
    out=np.zeros((round(1.5*sr),2))
    drift(out,0,.48,.53,0,.23)
    for i in range(29):
        t=clock(rand(.015,.073))
        add(out,.08+.38*rand()**.65,air(t,550,5000)*np.exp(-92*t)*rand(.10,.49),rand(-.8,.8))
    impact(out,.38,1.18,0)
    room(out,.86,.25)
    save('seal',out,.095,.40)
    out=np.zeros((round(1.85*sr),2))
    for j in range(65):
        t=clock(rand(.025,.14))
        d=j/65
        a=air(t,440,1700)+air(t,2500,8400)*.44
        add(out,.17+1.1*d**2,a*sin(pi*t/len(t)*sr)**2*rand(.15,.52)*(1-d),.89*sin(d*14))
    room(out,.56,.24)
    save('scatter',out,.069,.29)

if __name__=='__main__':
    jelly();mercury();night()
