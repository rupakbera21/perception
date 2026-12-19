"""Bake the two Tripo humanoids into the compact rig used by the browser.
Run from repo root with python tools/takeover.py person.glb transformed.glb.
Inputs are Y-up, unit-height T poses. No original uploads are distributed.
"""
import sys, struct, json, io
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
from scipy.interpolate import CubicSpline

out=Path("docs/rig")
def load(path):
    b=Path(path).read_bytes()
    n=struct.unpack_from("<I",b,12)[0]
    doc=json.loads(b[20:20+n])
    def view(i):
        v=doc['bufferViews'][i]
        start=28+n+v.get('byteOffset',0)
        return b[start:start+v['byteLength']]
    def array(i):
        v=doc['accessors'][i]
        return np.frombuffer(view(v['bufferView']),{5121:'u1',5123:'u2',5125:'u4',5126:'f4'}[v['componentType']],offset=v.get('byteOffset',0)).reshape(v['count'],-1)
    mesh=doc['meshes'][0]['primitives'][0]
    parts=[array(mesh['attributes'][k]) for k in ['POSITION','NORMAL','TEXCOORD_0','JOINTS_0','WEIGHTS_0']]
    skin=doc['skins'][0]
    base=np.linalg.inv(array(skin['inverseBindMatrices']).reshape(-1,4,4))[:,3,:3]
    ids=skin['joints']
    parents=[next((i for i,k in enumerate(ids) if j in doc['nodes'][k].get('children',[])),-1) for j in ids]
    return parts,array(mesh['indices']),Image.open(io.BytesIO(view(doc['images'][0]['bufferView']))),base,parents,[doc['nodes'][j]['name'] for j in ids]

human,faces,skin,xyz,parents,names=load(sys.argv[1])
shell,tri,chrome,bind,tree,ids=load(sys.argv[2])
assert names==ids and tree==parents
files={}
def export(name,ar):
    assert len(ar[0])<65536
    raw=bytearray()
    for z,sz,fac in zip(ar,['i2','i2','u2','u1','u1','i2','u2'],[30000,32767,65535,1,255,30000,1]):
        raw+=np.rint(z*fac).astype(sz).tobytes()
    (out/(name+'.bin')).write_bytes(raw)
    files[name]=len(ar[0])

# Retarget each vertex to the same bind frame. Collapse the garment toward
# the new silhouette inside the moving meniscus before retiring its triangles.
p,n,uv,j,w=shell
p=p+((xyz-bind)[j]*w[:,:,None]).sum(1)
shell[0]=p
dist,close=cKDTree(p).query(human[0],k=10)
alpha=1/(.00006+dist**2)
goal=((p[close]-.009*n[close])*alpha[:,:,None]).sum(1)/alpha.sum(1)[:,None]
export("person",human+[goal,faces])
export("alloy",shell+[p,tri])
skin.save(out/'skin.webp',quality=96)
chrome.save(out/'veins.webp',quality=93)
# Branches are tubes, skinned to the same 55 bones. Their second position
# attribute stores the centreline so the shader can grow each cross section.
tubes=[]
def unit(u):
    return u/np.maximum(1e-8,np.linalg.norm(u,axis=-1,keepdims=True))
grid=np.linspace(0,1,58)
ring=np.arange(9)*(2*np.pi/9)
def tendril(path,radius,seed):
    center=CubicSpline(np.linspace(0,1,len(path)),path)(grid)
    tangent=unit(np.gradient(center,axis=0))
    frames=[]
    a=np.eye(3)[np.argmin(abs(tangent[0]))]
    for t in tangent:
        a=unit(a-np.dot(t,a)*t)
        frames.append(a)
    b=np.cross(tangent,frames)
    normal=np.array(frames)[:,None,:]*np.cos(ring)[None,:,None]+b[:,None,:]*np.sin(ring)[None,:,None]
    thick=(radius*np.sin(np.pi*grid)**.58*(.88+.18*np.sin(grid*14+seed)+.11*np.cos(grid*27)))
    surface=center[:,None,:]+normal*thick[:,None,None]
    sample=center.copy()
    if seed<24:
        sample[:,0]=s*(.084-.05*center[:,1])
        sample[:,2]=-.014
    _,near=cKDTree(p).query(sample,k=6)
    weights=np.zeros((len(grid),55))
    for l,group in enumerate(near):
        np.add.at(weights[l],j[group].ravel(),w[group].ravel())
    from scipy.ndimage import gaussian_filter1d
    weights=gaussian_filter1d(weights,3,axis=0)
    bone=np.argsort(-weights,axis=1)[:,:4]
    weight=np.take_along_axis(weights,bone,1)
    attr=np.column_stack([grid,grid*0+seed*.013])
    v=np.arange((len(grid)-1)*9)
    u=v+1-9*(v%9==8)
    indices=np.column_stack([v,u,u+9,v,u+9,v+9])+len(tubes)*len(grid)*9
    tubes.append([surface.reshape(-1,3),normal.reshape(-1,3)]+[z.repeat(9,0) for z in (attr,bone,weight/weight.sum(1)[:,None],center)]+[indices])

for s in [-1,1]:
    # Coils originate beside each ankle. Use the leg centreline to assign
    # joints, so even the inward loops never bind to the opposite shin.
    for k in range(7):
        v=np.linspace(0,1,38)
        h=.021+.595*v
        angle=2*np.pi*k/7+(11.6+.64*k)*v+.52*np.sin(8*v+k)
        r=.046+.019*np.sin(10*v)**2+.018*np.sin(v*6+k)**4
        r*=.69+.31*np.minimum(1,v*12)
        r*=1-.57*np.clip((v-.74)/.26,0,1)
        axis=.084-.05*h
        x=s*(axis+r*np.cos(angle))
        z=-.014+r*np.sin(angle)+.03*np.exp(-v*20)
        tendril(np.column_stack([x,h,z]),[.014,.008,.009,.017,.011,.005,.007][k],k+(10 if s>0 else 17))
    for k in range(8):
        a=np.linspace(0,1,17)
        angle=k*1.08+a*8
        width=.051+.035*np.sin(a*4+k)**4-.027*a
        h=.6+.2*np.minimum(a*3.3,1)-.033*a+width*np.cos(angle)
        x=s*(.013+.434*a)
        z=width*np.sin(angle)-.006
        tendril(np.column_stack([x,h,z]),.004+k*.001,26+k+s)
    for k in range(5):
        a=np.linspace(0,1,12)
        x=s*(.087*(1-a)+.037*a+.021*np.sin(8*a+k))
        z=.065-.017*np.sin(5*a+k)
        tendril(np.column_stack([x,.708+.255*a,z]),.004+.001*k,36+k+s)
    for k in range(4):
        q=.03*k
        tendril([[.02*s,.64,.045],[.10*s,.73,.073],[(.18+q)*s,.76+q,.03],[(.24+q)*s,.84+q,-.04],[(.28+q)*s,.80,-.02]],.009-.001*k,52+k+s)
export("strands",[np.concatenate(v) for v in zip(*tubes)])
(out/'bones.json').write_text(json.dumps(dict(parent=parents,joints=xyz.astype('f8').round(6).tolist(),files=files)))
print(files)
