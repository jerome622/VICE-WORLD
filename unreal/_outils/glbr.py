import json,struct,numpy as np
def read_glb(p):
    b=open(p,'rb').read(); jl,_=struct.unpack_from('<II',b,12); j=json.loads(b[20:20+jl]); off=20+jl+8; bin_=b[off:]
    def acc(i):
        a=j['accessors'][i]; bv=j['bufferViews'][a['bufferView']]; n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
        dt={5126:np.float32,5125:np.uint32,5123:np.uint16,5121:np.uint8}[a['componentType']]
        o=bv.get('byteOffset',0)+a.get('byteOffset',0); return np.frombuffer(bin_,dt,a['count']*n,o).reshape(-1,n)
    prims=[]
    for m in j['meshes']:
        for pr in m['primitives']:
            at=pr['attributes']; prims.append(dict(mat=j['materials'][pr['material']]['name'] if 'material' in pr else None,P=acc(at['POSITION']),N=acc(at['NORMAL']) if 'NORMAL' in at else None,UV=acc(at['TEXCOORD_0']) if 'TEXCOORD_0' in at else None,I=acc(pr['indices']).reshape(-1,3) if 'indices' in pr else None))
    return j,prims
