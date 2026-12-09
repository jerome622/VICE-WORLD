exec(open('geo.py',encoding='utf8').read())
p=json.load(open('poses.json'))['22']
# crête du mur en ruine relevée sur la photo 22
for u,v in ((724,545),(750,505),(776,478),(800,440),(828,415)):
    C,d=ray(p,u,v);hits={}
    for i,b in enumerate(S['buildings']):
        r=[(b['ring'][k]/10,b['ring'][k+1]/10) for k in range(0,len(b['ring']),2)]
        for a,e in zip(r,r[1:]+r[:1]):
            ex,ez=e[0]-a[0],e[1]-a[1];den=d[0]*ez-d[2]*ex
            if abs(den)<1e-9: continue
            k=((a[0]-C[0])*ez-(a[1]-C[2])*ex)/den;s=((a[0]-C[0])*d[2]-(a[1]-C[2])*d[0])/den
            if k>1 and 0<=s<=1:
                P=add(C,d,k);h=P[1]-hat(P[0],P[2])
                if i not in hits or k<hits[i][0]: hits[i]=(k,h,b['h'],round(P[0],1),round(P[2],1))
    print((u,v),' | '.join('%d d=%.0f visee=%.1f haut=%s (%s,%s)'%(i,k,h,bh,x,z) for i,(k,h,bh,x,z) in sorted(hits.items(),key=lambda t:t[1][0])[:6]))
