# pixel de la photo 22 -> (u le long de la façade depuis son début, hauteur au-dessus du sol)
import json,math
exec(open('projet.py',encoding='utf8').read().split("im=Image.open")[0])
def un(face,px,py):
    a,c=face;L=math.dist(a,c);dx,dz=(c[0]-a[0])/L,(c[1]-a[1])/L
    x,z,yaw,pt,f=p
    F=(-math.sin(yaw)*math.cos(pt),math.sin(pt),-math.cos(yaw)*math.cos(pt));R=(math.cos(yaw),0,-math.sin(yaw))
    U=(R[1]*F[2]-R[2]*F[1],R[2]*F[0]-R[0]*F[2],R[0]*F[1]-R[1]*F[0])
    ray=[F[i]+R[i]*(px-480)/f-U[i]*(py-640)/f for i in range(3)]
    nx,nz=dz,-dx
    t=((a[0]-x)*nx+(a[1]-z)*nz)/(ray[0]*nx+ray[2]*nz)
    hx,hz=x+ray[0]*t,z+ray[2]*t;hy=hat(x,z)+1.65+ray[1]*t
    u=(hx-a[0])*dx+(hz-a[1])*dz
    g=hat(a[0]+dx*max(0,min(L,u)),a[1]+dz*max(0,min(L,u)))
    return round(u,2),round(hy-g,2)
F={'196':((765.5,6.1),(761.4,11.4)),'194':((761.4,11.4),(758.5,15.2)),'161':((760.6,22.9),(766.1,15.4)),'521':((769.7,13.1),(769.9,11.0))}
M={'196':{'fen2g':(255,350,282,478),'fen2d':(297,405,320,515),'fen1g':(240,535,276,695),'fen1d':(290,580,317,722),'lucarne':(272,222,318,298),'corniche':(215,200,325,420),'bandeau':(180,690,335,762),'store':(255,800,318,845),'lanterne':(345,675,415,745)},
   '194':{'fen2g':(45,105,95,285),'fen2d':(137,228,170,378),'fen1g':(16,395,72,555),'fen1d':(112,472,150,615),'jard_g':(8,560,80,600),'jard_d':(112,630,155,665),'store':(10,665,180,760),'devant':(0,700,180,1040)},
   '161':{'store':(720,520,955,800),'pain':(780,540,832,675),'vitrine':(835,820,880,970),'porte':(870,760,915,1090),'fen':(855,330,905,500)}}
for k,v in M.items():
    for n,(x1,y1,x2,y2) in v.items():
        a=un(F[k],x1,(y1+y2)/2);b=un(F[k],x2,(y1+y2)/2);h=un(F[k],(x1+x2)/2,y1);l=un(F[k],(x1+x2)/2,y2)
        print(k,n,'u',a[0],b[0],'haut',h[1],'bas',l[1])
