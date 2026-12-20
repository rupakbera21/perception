"""Bake Rupak's Tripo GLB into the shared rig format. Run with the source GLB path.
The two shader channels store silver coverage and emissive red, averaged per cell.
"""
import json, struct, sys, io
from pathlib import Path
import numpy as np
from PIL import Image

folder = Path(__file__).resolve().parents[1] / 'docs/rig'
with open(sys.argv[1], 'rb') as src:
    assert src.read(4) == b'glTF'
    src.seek(12)
    size, tag = struct.unpack('<II', src.read(8))
    g = json.loads(src.read(size))
    src.read(8)
    base = src.tell()
    def array(i, width, dtype='<f4'):
        a = g['accessors'][i]
        buf = g['bufferViews'][a['bufferView']]
        offset = base + buf.get('byteOffset',0) + a.get('byteOffset',0)
        return np.memmap(src,dtype,'r',offset=offset,shape=(a['count'],width))
    p, normals, uv = array(0,3), array(1,3), array(3,2)
    ix = array(4,1,'<u4')
    jpg = g['bufferViews'][0]
    src.seek(base + jpg.get("byteOffset", 0))
    rgb = np.asarray(Image.open(io.BytesIO(src.read(jpg['byteLength']))))
    r, green, b = rgb[(uv[:,1]*(len(rgb)-1)).astype(int),
                      (uv[:,0]*(rgb.shape[1]-1)).astype(int)].astype(float).T / 255
    cell = np.floor(p*125).astype(np.int32)
    ids, inv = np.unique(cell@[1,512,262144],return_inverse=True)
    n = len(ids)
    assert n < 65536
    f = inv[ix.ravel()].reshape(-1,3)
    f = f[(f[:,0]!=f[:,1])&(f[:,0]!=f[:,2])&(f[:,1]!=f[:,2])]
    _, keep = np.unique(np.sort(f,axis=1),axis=0,return_index=True)
    count = np.bincount(inv)
    def avg(v):
        return np.stack([np.bincount(inv,c)/count for c in v],axis=1)
    points = avg(p.T)*[.113,.121,.111]+[.001,.902,.0135]
    norm = avg(normals.T)/[.113,.121,.111]
    norm /= np.maximum(1e-6,np.linalg.norm(norm,axis=1,keepdims=True))
    tag = avg([np.clip((green-.23)*4,0,1), np.clip((r-green-.05)*4,0,1)])
    joint = np.zeros((n,4)); joint[:,0]=6
    with (folder/'visor.bin').open('wb') as dst:
        for v,mul,dtype in [(points,30000,'<i2'),(norm,32767,'<i2'),(tag,65535,'<u2'),
                            (joint,1,'u1'),(joint/6,255,'u1'),(points,30000,'<i2'),(f[keep],1,'<u2')]:
            dst.write(np.rint(v*mul).astype(dtype).tobytes())
    print(n,len(keep),tag.max(0))
    data = json.loads((folder/'bones.json').read_text())
    data['files']['visor'] = n
    (folder/'bones.json').write_text(json.dumps(data))
