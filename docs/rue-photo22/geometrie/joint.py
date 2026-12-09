# les deux photos calculées ensemble : même dôme (diamètre D et hauteur de pointe H inconnus)
exec(open('geo.py',encoding='utf8').read())
DW={'22':(195,88),'04':(224,138)}  # largeur de la coupole et ligne de la pointe, en pixels
def jres(q,obs,noise):
    p={'22':q[0:5],'04':q[5:10]};H,D=q[10],q[11];r=[]
    for k in p:
        o=obs[k];w,tip=DW[k];x,z,yaw,pitch,f=p[k]
        r+=res(p[k],o,noise)[:-1]
        C,Fw,*_=basis(p[k]);depth=dot(sub((DOME[0],C[1]+40,DOME[1]),C),Fw)
        r+=[(f*D/depth-(w+noise()))/6,(proj(p[k],(DOME[0],H,DOME[1]))[1]-(tip+noise()))/12,(f-1100)/600]
    return r
def jsolve(obs,noise=lambda:0,starts=None):
    best=None
    for z0,f0 in starts or ((18,900),(24,1100),(28,1300),(32,1500)):
        p=[759,z0,-0.5,0.28,f0]*2+[160,20];r=jres(p,obs,noise);c=dot(r,r);lam=1e-2
        for it in range(80):
            J=[]
            for k in range(12):
                h=1e-2 if k in(4,9,10,11) else 1e-4;q=p[:];q[k]+=h;J.append([x/h for x in sub(jres(q,obs,noise),r)])
            A=[[dot(J[i],J[j])*(1+lam if i==j else 1) for j in range(12)] for i in range(12)]
            q=add(p,lin(A,[-dot(J[i],r) for i in range(12)]));r2=jres(q,obs,noise);c2=dot(r2,r2)
            if c2<c: stop=c-c2<1e-5;p,r,c=q,r2,c2;lam/=3
            else: stop=lam>1e6;lam*=5
            if stop: break
        if best is None or c<best[0]: best=(c,p)
    return best[1]
def show(q,tag):
    m={n:meet(ray(q[0:5],*a),ray(q[5:10],*b)) for n,(a,b) in F.items()}
    print(tag,'| 22: x %.1f z %.1f f %.0f'%(q[0],q[1],q[4]),'| 04: x %.1f z %.1f f %.0f'%(q[5],q[6],q[9]),'| D %.1f'%q[11],
      '| horloge (%.1f,%.1f) apex (%.1f,%.1f)'%(m['horloge'][0][0],m['horloge'][0][2],m['apex'][0][0],m['apex'][0][2]))
best=jsolve(OBS);show(best,'tous')
r=jres(best,OBS,lambda:0);print('ecarts (unites de tolerance)',[round(v,1) for v in r])
for k in OBS:
    for i in range(len(OBS[k]['v'])):
        o=dict(OBS);o[k]=dict(o[k],v=o[k]['v'][:i]+o[k]['v'][i+1:])
        show(jsolve(o,starts=((best[1],best[4]),(28,1300))),f'sans {k}/{i}')
json.dump({'22':best[0:5],'04':best[5:10]},open('poses.json','w'))
