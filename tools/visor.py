"""Build the curved visor for the existing metre-high character and head joint."""
from pathlib import Path
import numpy as np
import json

folder=Path(__file__).resolve().parent.parent/'docs/rig'
data=json.loads((folder/'bones.json').read_text())
# A continuous shield, with a nose cut and tapered returns over the ears.
u,v=np.meshgrid(np.linspace(-1,1,117),np.linspace(0,1,25))
a=u*1.99
side=np.abs(u)
bow=np.clip((side-.48)/.47,0,1)
bow=bow*bow*(3-2*bow)
top=931+1.7*np.sin(side*5)-9*bow
bottom=903+7*np.exp(-((u/.112)**2))+5*bow+4*np.sin(side*2.55)**3
rim=np.maximum(0,1-np.minimum(v,1-v)*10)**2
x=1.1+(49.8-1.5*rim)*np.sin(a)
y=bottom+v*(top-bottom)
z=(64-2*rim+2*np.sin(v*np.pi))*np.cos(a)-3+3*np.exp(-(u/.145)**2)
points=np.stack((x,y,z),axis=2)*.001
dv,du=np.gradient(points,axis=(0,1))
normals=np.cross(du,dv)
normals/=np.linalg.norm(normals,axis=2,keepdims=True)
uv=np.stack((.5+.5*u,v),axis=2)
n=u.size
joint=np.zeros((n,4));joint[:,0]=6
weights=np.zeros((n,4));weights[:,0]=1
w=u.shape[1]
i=np.arange(n).reshape(u.shape)[:-1,:-1].ravel()
ix=np.column_stack((i,i+1,i+w,i+w,i+1,i+w+1))
with (folder/'visor.bin').open('wb') as f:
    for field,mul,dtype in [(points,30000,'<i2'),(normals,32767,'<i2'),(uv,65535,'<u2'),
                            (joint,1,'u1'),(weights,255,'u1'),(points,30000,'<i2'),(ix,1,'<u2')]:
        f.write(np.rint(field*mul).astype(dtype).tobytes())
data['files']['visor']=n
(folder/'bones.json').write_text(json.dumps(data))
