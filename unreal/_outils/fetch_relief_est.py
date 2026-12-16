import urllib.request,json,math,concurrent.futures as cf
lon0,lat0=1.60103559,50.73006517; x0,z0=495.446,-118.468; k=111320.0; kx=k*math.cos(math.radians(lat0))
XA,XB,ZA,ZB,SP=520,1900,-150,800,5.0
NX=int((XB-XA)/SP)+1; NZ=int((ZB-ZA)/SP)+1
pts=[(XA+i*SP,ZA+j*SP) for j in range(NZ) for i in range(NX)]
def ll(p): return (lon0+(p[0]-x0)/kx, lat0-(p[1]-z0)/k)
def get(ch):
    lon='|'.join('%.6f'%ll(p)[0] for p in ch); lat='|'.join('%.6f'%ll(p)[1] for p in ch)
    u='https://data.geopf.fr/altimetrie/1.0/calcul/alti/rest/elevation.json?lon=%s&lat=%s&resource=ign_rge_alti_wld&delimiter=|&zonly=true'%(lon,lat)
    import time
    for t in range(12):
        try:
            time.sleep(0.35); return [round(v['z']*100) if isinstance(v,dict) else round(v*100) for v in json.loads(urllib.request.urlopen(u,timeout=90).read())['elevations']]
        except Exception as e: err=e; time.sleep(3+2*t)
    raise err
CH=[pts[i:i+150] for i in range(0,len(pts),150)]
with cf.ThreadPoolExecutor(2) as ex: R=list(ex.map(get,CH))
A=[v for r in R for v in r]; assert len(A)==len(pts)
json.dump({'origin':[XA,ZA],'spacingM':SP,'shape':[NX,NZ],'altitudeCm':A,'source':'IGN RGE ALTI via data.geopf.fr/altimetrie'},open('_outils/ign/relief_est.json','w'))
print('ok',NX,NZ,min(A),max(A))
