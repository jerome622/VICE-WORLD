import json,struct,numpy as np
def write_glb(path,prims):
    """prims: list of (name, positions Nx3 float32 (metres, glTF axes), indices Mx3)"""
    bin_=b''; views=[]; acc=[]; meshprims=[]; mats=[]
    for k,(name,P,I) in enumerate(prims):
        P=np.asarray(P,np.float32); I=np.asarray(I,np.uint32).reshape(-1)
        # flat normals
        T=P[I.reshape(-1,3)]; n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]); l=np.linalg.norm(n,axis=1,keepdims=True); n=n/np.maximum(l,1e-9)
        Pn=T.reshape(-1,3); Nn=np.repeat(n,3,axis=0).astype(np.float32); Ii=np.arange(len(Pn),dtype=np.uint32)
        for arr,target,ctype,typ in ((Pn,34962,5126,'VEC3'),(Nn,34962,5126,'VEC3'),(Ii,34963,5125,'SCALAR')):
            off=len(bin_); b=arr.tobytes(); bin_+=b+b'\0'*((4-len(b)%4)%4)
            views.append({"buffer":0,"byteOffset":off,"byteLength":len(b),"target":target})
            a={"bufferView":len(views)-1,"componentType":ctype,"count":len(arr),"type":typ}
            if typ=='VEC3' and arr is Pn: a["min"]=Pn.min(0).tolist(); a["max"]=Pn.max(0).tolist()
            acc.append(a)
        base=len(acc)-3
        meshprims.append({"attributes":{"POSITION":base,"NORMAL":base+1},"indices":base+2,"material":k})
        mats.append({"name":name,"pbrMetallicRoughness":{"baseColorFactor":[.7,.7,.7,1],"metallicFactor":0,"roughnessFactor":.9}})
    j={"asset":{"version":"2.0"},"scene":0,"scenes":[{"nodes":[0]}],"nodes":[{"mesh":0}],"meshes":[{"primitives":meshprims}],
       "materials":mats,"accessors":acc,"bufferViews":views,"buffers":[{"byteLength":len(bin_)}]}
    js=json.dumps(j).encode(); js+=b' '*((4-len(js)%4)%4)
    out=struct.pack('<III',0x46546C67,2,12+8+len(js)+8+len(bin_))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(bin_),0x004E4942)+bin_
    open(path,'wb').write(out)
def box(c,s):
    x,y,z=c;a,b,d=[v/2 for v in s]
    V=np.array([[x+i*a,y+j*b,z+k*d] for i in(-1,1) for j in(-1,1) for k in(-1,1)])
    F=[0,1,3,0,3,2, 4,6,7,4,7,5, 0,4,5,0,5,1, 2,3,7,2,7,6, 0,2,6,0,6,4, 1,5,7,1,7,3]
    return V,np.array(F).reshape(-1,3)

def write_glb2(path,prims):
    """prims: (name, P Nx3, N Nx3, UV Nx2, I Mx3) indexes partages ; normales et UV fournies."""
    bin_=b''; views=[]; acc=[]; meshprims=[]; mats=[]
    def add(arr,target,ctype,typ,mm=False):
        nonlocal bin_
        off=len(bin_); b=arr.tobytes(); bin_+=b+b'\0'*((4-len(b)%4)%4)
        views.append({"buffer":0,"byteOffset":off,"byteLength":len(b),"target":target})
        a={"bufferView":len(views)-1,"componentType":ctype,"count":len(arr),"type":typ}
        if mm: a["min"]=arr.min(0).tolist(); a["max"]=arr.max(0).tolist()
        acc.append(a); return len(acc)-1
    for k,(name,P,N,UV,I) in enumerate(prims):
        P=np.asarray(P,np.float32); N=np.asarray(N,np.float32); UV=np.asarray(UV,np.float32); I=np.asarray(I,np.uint32).reshape(-1)
        ip=add(P,34962,5126,'VEC3',True); inn=add(N,34962,5126,'VEC3'); iu=add(UV,34962,5126,'VEC2'); ii=add(I,34963,5125,'SCALAR')
        meshprims.append({"attributes":{"POSITION":ip,"NORMAL":inn,"TEXCOORD_0":iu},"indices":ii,"material":k})
        mats.append({"name":name,"doubleSided":True,"pbrMetallicRoughness":{"baseColorFactor":[.7,.7,.7,1],"metallicFactor":0,"roughnessFactor":.9}})
    j={"asset":{"version":"2.0"},"scene":0,"scenes":[{"nodes":[0]}],"nodes":[{"mesh":0}],"meshes":[{"primitives":meshprims}],
       "materials":mats,"accessors":acc,"bufferViews":views,"buffers":[{"byteLength":len(bin_)}]}
    js=json.dumps(j).encode(); js+=b' '*((4-len(js)%4)%4)
    out=struct.pack('<III',0x46546C67,2,12+8+len(js)+8+len(bin_))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(bin_),0x004E4942)+bin_
    open(path,'wb').write(out)
