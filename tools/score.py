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
def mercury():
    out=np.zeros((round(6.92*sr),2))
    t=clock(2.17)
    # Along the stream's camera path, far left through the lens into B.
    pan=np.interp(t,[0,.78,1.22,1.77,2.17],[-.92,-.5,.15,.77,.68])
    rush=np.sin(pi*t/t[-1])**2.1
    add(out,0,rush*(air(t,67,365)*.24+air(t,600,3800)*.039+osc(145-87*t/2.17)*.31),pan)
    for n in [1,1.43,2.63,4.71]:
        add(out,0,rush*osc(n*(260-165*t/2.17+11*sin(t*6)))*.088/n,pan)
    # Contact, transfer between letters and the final glint.
    for at,f,gain,pan in [(1.77,220,.66,.69),(3.31,293.66,.27,0),(3.54,329.63,.35,-.25),(5.59,146.83,.55,-.49)]:
        bowl(out,at,f,gain,pan,1.32,True)
        gulp(out,at,174,.78,pan,.31,1.7)
    for k in range(113):
        u=(k+rand(0,.85))/113;at=1.75+3.8*u
        pan=np.interp(u,[0,.31,.427,.78,1],[.71,.36,-.12,-.67,-.35])
        strength=(.25+.75*sin(pi*u)**.6)*(.71+.29*sin(32*u))
        f=rand(148,485)
        gulp(out,at,f,rand(.12,.46)*strength,pan,rand(.04,.116),rand(.15,.61))
        if k%3==0:bowl(out,at,f*2.12,.145*strength,pan,.33,True)
        t=clock(.079)
        add(out,at,osc(rand(655,1830)*(1+.23*(1-np.exp(-50*t))))*np.exp(-74*t)*np.minimum(1,t*560)*.13*strength,pan)
    t=clock(3.86);u=t/3.86
    add(out,1.77,(air(t,200,730)*.094+air(t,1200,4000)*.023)*sin(pi*u)**.5*(.8+.2*sin(27*t)),.7-1.4*u)
    room(out,1.45,.31)
    save('mercury',out,.076,.35)
if __name__=='__main__':
    jelly();mercury();night()
