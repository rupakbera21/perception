"""Render stereo stems for the second act using the opening's 283 ms pulse."""
from score import *
def journey():
    bar=.283*8
    size=round(sr*bar*8)
    pad=np.zeros((size,2))
    for i,(root,chord) in enumerate([(73.416,[1,2,3,4,6,9]),(55,[1,2,3,4,6,8]),(65.406,[1,2,3,4,6,9]),(48.999,[1,2,3,4,6,9])]):
        t=clock(3.8*bar)
        env=np.sin(pi*t/t[-1])**2
        for j,h in enumerate(chord):
            for k in [-1,1]:
                f=root*h
                add(pad,i*2*bar-bar*.62,env*osc(f*(1+k*.0017+.0013*sin(t*3+j)))*(.88+.12*sin(1.7*t+j))/(1+j*.58),.72*k)
        for j in range(4):
            bowl(pad,(2*i+j*.5)*bar,root*chord[(j+i)%3+3],.51 if j==0 else .22,(-1)**j*.42,3.9)
    room(pad,3.2,.4,True)
    save('orbit',pad,.103,.39)
    attack=np.zeros_like(pad)
    for i in range(8):
        for beat in [0,1,3.5,6]:
            t=clock(.8)
            add(attack,(i*8+beat)*.283,osc(49+85*np.exp(-t*27))*np.exp(-t*9)*(1 if beat==0 else .4))
        for j in range(8):
            bowl(attack,(i*8+j+.5)*.283,[293.66,440,587.32,659.25,880,523.25,392,440][(j+i*2)%8],.12 if j%2 else .19,.66*sin(j*1.75),1.5,True)
    room(attack,2.1,.36,True)
    save('flight',attack,.078,.36)
    wind=np.zeros((sr*8,2));t=clock(8)
    for j in [-1,1]:
        for f in [105,270,900,1900]:
            add(wind,0,air(t,f,f*1.95)*(.69+.26*sin(2*pi*t*(f%4+1)/8+j))*(125/f)**.55,j*.74)
    save('air',wind,.115,.37)
    seal=np.zeros((sr*3,2))
    t=clock(1.25)
    add(seal,0,air(t,70,1200)*np.exp(-((t-.31)/.139)**2)*.52)
    add(seal,.27,osc(44+130*np.exp(-19*t))*np.exp(-6*t))
    for j,f in enumerate([146.83,293.66,440,881]):
        bowl(seal,.30+j*.014,f,.55/(1+j*.5),(-1)**j*.38,1.7,True)
    room(seal,1.9,.42)
    save('seal',seal,.078,.45)
if __name__=='__main__':journey()

def crossings():
    # Accelerating stereo pressure wave, sub drop, then a decaying glass layer.
    t=clock(3.1)
    launch=np.zeros((len(t),2))
    z=t-.93
    rush=np.exp(-np.abs(z)*np.where(z<0,3.5,2.1))
    for side in [-1,1]:
        sweep=air(t,80,420)*.65+air(t,480,3200)*.19+air(t,3800,8100)*.045
        add(launch,0,sweep*rush*(1+side*np.tanh(z*6)*.67),.91*side)
        for h in [1,2,3,7]:
            add(launch,0,osc((67+63*np.exp(-(z+.13)**2/.18)-25*np.tanh(z*21))*h+side*.68)*rush**.72*.38/h,side*.67)
        bowl(launch,.93,.5*(587.32+side*3),.24,side*.8,1.9,True)
    add(launch,0,osc(41+66*np.exp(-z**2/.035))*np.exp(-(z-.11)**2/.113)*.9)
    room(launch,1.6,.22)
    save('plunge',launch,.119,.52)
    # A page bowing, its edges fluttering briefly after passing the microphone.
    t=clock(1.13)
    leaf=np.zeros((len(t),2))
    for side in [-1,1]:
        env=np.exp(-((t-.42-side*.031)/.172)**2)
        add(leaf,0,env*(air(t,150,820)+.22*air(t,950,3900)),side*.62)
        for k in range(9):
            z=t-.32-.041*k
            add(leaf,0,air(t,1500,6700)*np.exp(-(z/.014)**2)*(.21+.24*sin(k*1.6)),side*.77)
    save('leaf',leaf,.095,.39)
if __name__=='__main__':crossings()
