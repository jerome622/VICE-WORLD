exec(open('geo.py',encoding='utf8').read())
from PIL import Image,ImageDraw
P=json.load(open('poses.json'));old=[758.9,23.2,-0.530,0.257,1036]
cols={161:'orange',521:'red',518:'cyan',516:'blue',184:'lime',196:'magenta',194:'yellow'}
for k in P:
    im=Image.open(f'F:/VICE-WORLD/docs/pilote-lille/photos/{k}.jpg').convert('RGB');d=ImageDraw.Draw(im);p=P[k]
    C,F_,*_=basis(p)
    for i,c in cols.items():
        b=S['buildings'][i];r=[(b['ring'][j]/10,b['ring'][j+1]/10) for j in range(0,len(b['ring']),2)]
        for a,e in zip(r,r[1:]+r[:1]):
            for h in (0,b['h']):
                pts=[]
                for t in range(41):
                    x,z=a[0]+(e[0]-a[0])*t/40,a[1]+(e[1]-a[1])*t/40;v=(x,hat(x,z)+h,z)
                    if dot(sub(v,C),F_)>1: pts.append(proj(p,v))
                if len(pts)>1: d.line(pts,fill=c,width=2)
            if dot(sub((a[0],C[1],a[1]),C),F_)>1: d.line([proj(p,(a[0],hat(*a),a[1])),proj(p,(a[0],hat(*a)+b['h'],a[1]))],fill=c,width=2)
    im.save(f'over{k}.jpg',quality=90)
a=Image.open('over22.jpg');b=Image.open('over04.jpg');c=Image.new('RGB',(1930,1280),'white');c.paste(a,(0,0));c.paste(b,(970,0));c.save('over.jpg',quality=88)
