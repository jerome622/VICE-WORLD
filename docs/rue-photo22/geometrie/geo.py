import json,math,random
dot=lambda a,b:sum(i*j for i,j in zip(a,b))
sub=lambda a,b:[i-j for i,j in zip(a,b)]
add=lambda a,b,k=1:[i+k*j for i,j in zip(a,b)]
def lin(A,b):
    n=len(b);M=[A[i]+[b[i]] for i in range(n)]
    for c in range(n):
        p=max(range(c,n),key=lambda r:abs(M[r][c]));M[c],M[p]=M[p],M[c]
        for r in range(n):
            if r!=c: k=M[r][c]/M[c][c];M[r]=add(M[r],M[c],-k)
    return [M[i][n]/M[i][i] for i in range(n)]
class Sol:pass
def least_squares(fun,p,args):
    p=list(p);r=fun(p,*args);c=dot(r,r);lam=1e-2
    for it in range(60):
        J=[]
        for k,h in enumerate((1e-3,1e-3,1e-5,1e-5,1e-2)):
            q=p[:];q[k]+=h;J.append([x/h for x in sub(fun(q,*args),r)])
        A=[[dot(J[i],J[j])*(1+lam if i==j else 1) for j in range(5)] for i in range(5)]
        q=add(p,lin(A,[-dot(J[i],r) for i in range(5)]))
        r2=fun(q,*args);c2=dot(r2,r2)
        if c2<c: stop=c-c2<1e-6;p,r,c=q,r2,c2;lam/=3
        else: stop=lam>1e6;lam*=5
        if stop:break
    s=Sol();s.x=p;s.cost=c;return s
S=json.load(open('F:/VICE-WORLD/public/data/boulogne/1204_14141.json',encoding='utf8'))
def hat(x,z):
    n=int(S['size']/S['step'])+1;fx=(x*10-S['x'])/S['step'];fz=(z*10-S['z'])/S['step'];i,j=int(fx),int(fz);u,v=fx-i,fz-j
    g=lambda a,b:S['heights'][min(n-1,b)*n+min(n-1,a)]/10
    return g(i,j)*(1-u)*(1-v)+g(i+1,j)*u*(1-v)+g(i,j+1)*(1-u)*v+g(i+1,j+1)*u*v
def basis(p):
    x,z,yaw,pitch,f=p
    F=(-math.sin(yaw)*math.cos(pitch),math.sin(pitch),-math.cos(yaw)*math.cos(pitch));R=(math.cos(yaw),0,-math.sin(yaw))
    U=(R[1]*F[2]-R[2]*F[1],R[2]*F[0]-R[0]*F[2],R[0]*F[1]-R[1]*F[0])
    return (x,hat(x,z)+1.65,z),F,R,U,f
def proj(p,pt):
    C,F,R,U,f=basis(p);v=sub(pt,C);k=max(dot(v,F),0.5)
    return (480+f*dot(v,R)/k,640-f*dot(v,U)/k)
V1,V2,V3,E=(772.6,-9.8),(776.6,-9.4),(783.6,-15.4),(765.5,6.1);J=(761.4,11.4);DOME=(807.3,-72.1)
# lignes verticales : (point du plan, colonne x, ligne y relevées sur la photo)
OBS={'22':{'v':[(V2,445,700),(V3,521,850),(E,364,430),(J,200,235),(DOME,424,280),(DOME,426,95)],'g':[(V2,942),(V3,940)]},
     '04':{'v':[(V1,369,800),(V2,534,850),(V3,639,920),(E,391,495),(J,166,245),(DOME,515,360),(DOME,506,142)],'g':[(V1,1130),(V2,1130),(V3,1117)]}}
def column(p,xz,row):
    a=proj(p,(xz[0],50,xz[1]));b=proj(p,(xz[0],90 if xz!=DOME else 150,xz[1]))
    return a[0]+(row-a[1])*(b[0]-a[0])/(b[1]-a[1])
def res(p,o,noise):
    r=[(column(p,xz,y)-(x+noise()))/6 for xz,x,y in o['v']]
    r+=[(proj(p,(xz[0],hat(*xz),xz[1]))[1]-(y+noise()))/15 for xz,y in o['g']]
    r+=[(p[4]-1000)/200]
    return r
def solve(o,noise=lambda:0,starts=((758.9,23.2),(756,28),(762,18),(754,24))):
    return min((least_squares(res,[x,z,-0.5,0.25,1000],(o,noise)) for x,z in starts),key=lambda s:s.cost)
def ray(p,u,v):
    C,F,R,U,f=basis(p);d=add(add(F,R,(u-480)/f),U,-(v-640)/f);n=math.hypot(*d)
    return C,[i/n for i in d]
def meet(a,b):
    (C1,d1),(C2,d2)=a,b;w=sub(C2,C1);k=dot(d1,d2)
    t1,t2=lin([[1,-k],[k,-1]],[dot(w,d1),dot(w,d2)]);P,Q=add(C1,d1,t1),add(C2,d2,t2)
    return [(i+j)/2 for i,j in zip(P,Q)],math.dist(P,Q)
# memes details du pignon gris sur les deux photos
F={'apex':((700,540),(818,608)),'horloge':((695,840),(826,985)),'plaque':((696,900),(836,1060)),'bord gauche':((668,950),(789,1045)),'bord droit':((727,950),(866,1045))}
