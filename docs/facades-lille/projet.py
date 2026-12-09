import json,math
from PIL import Image,ImageDraw
exec(open('resection.py',encoding='utf8').read().split('V3,V2=')[0])
S3=json.load(open('F:/VICE-WORLD/public/data/boulogne/1203_14141.json',encoding='utf8'));S4=S;_h=hat
def hat(x,z):
    global S
    S=S4 if x>=750 else S3
    v=_h(x,z);S=S4;return v
P=json.load(open('pose22.json'));p=[P['x'],P['z'],P['cap'],P['pente'],P['f']]
im=Image.open('../pilote-lille/photos/22.jpg').convert('RGB');d=ImageDraw.Draw(im)
for s,ids in (('1203_14141',(906,880,879,854)),('1204_14141',(194,196,184,161,157,521,193))):
    B=json.load(open(f'F:/VICE-WORLD/public/data/boulogne/{s}.json',encoding='utf8'))['buildings']
    for i in ids:
        if i>=len(B): continue
        b=B[i];r=[(b['ring'][k]/10,b['ring'][k+1]/10) for k in range(0,len(b['ring']),2)]
        A=sum(a[0]*c[1]-c[0]*a[1] for a,c in zip(r,r[1:]+r[:1]))/2
        if A<0:r=r[::-1]
        for a,c in zip(r,r[1:]+r[:1]):
            L=math.dist(a,c);nx,nz=(c[1]-a[1])/L,-(c[0]-a[0])/L
            mx,mz=(a[0]+c[0])/2,(a[1]+c[1])/2
            if L<2.5 or (p[0]-mx)*nx+(p[1]-mz)*nz<=0: continue  # face non visible
            base=hat(mx,mz)
            Q=[project(p,(a[0],hat(*a),a[1])),project(p,(c[0],hat(*c),c[1])),project(p,(c[0],base+b['h'],c[1])),project(p,(a[0],base+b['h'],a[1]))]
            if None in Q or not any(-100<q[0]<1060 for q in Q): continue
            col={906:'yellow',194:'cyan',196:'magenta',184:'lime',880:'orange'}.get(i,'white')
            d.line(Q+Q[:1],fill=col,width=3)
            print(s[:4],i,'L %.1f'%L,'x bas',[round(Q[0][0]),round(Q[1][0])],'x haut',[round(Q[2][0]),round(Q[3][0])],'h',b['h'],'ax',a,'->',c)
            m=(max(5,min(900,sum(q[0] for q in Q)/4)),max(5,min(1200,sum(q[1] for q in Q)/4)));d.rectangle((m[0]-2,m[1]-2,m[0]+26,m[1]+11),fill='black');d.text(m,str(i),fill=col)
im.save('calage22.jpg',quality=90)

print('--- cote droit')
B=json.load(open('F:/VICE-WORLD/public/data/boulogne/1204_14141.json',encoding='utf8'))['buildings']
for i in (161,521,518,516):
    r=[(B[i]['ring'][k]/10,B[i]['ring'][k+1]/10) for k in range(0,len(B[i]['ring']),2)]
    A=sum(a[0]*c[1]-c[0]*a[1] for a,c in zip(r,r[1:]+r[:1]))/2
    if A<0:r=r[::-1]
    print(i,B[i]['h'])
    for n,(a,c) in enumerate(zip(r,r[1:]+r[:1])):
        qa,qc=project(p,(a[0],hat(*a),a[1])),project(p,(c[0],hat(*c),c[1]))
        if math.dist(a,c)>1: print('  ',n,a,c,'L %.1f'%math.dist(a,c),'x',qa and round(qa[0]),qc and round(qc[0]))
