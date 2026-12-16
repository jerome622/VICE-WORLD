def earclip(pts):
    idx=list(range(len(pts))); out=[]
    def cr(a,b,c): return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
    s=sum(pts[i][0]*pts[(i+1)%len(pts)][1]-pts[(i+1)%len(pts)][0]*pts[i][1] for i in range(len(pts)))
    sg=1 if s>0 else -1; g=0
    while len(idx)>3 and g<5000:
        g+=1; ok=False
        for n,i in enumerate(idx):
            a,b,c=pts[idx[n-1]],pts[i],pts[idx[(n+1)%len(idx)]]
            if cr(a,b,c)*sg<=1e-9: continue
            if any(j not in(idx[n-1],i,idx[(n+1)%len(idx)]) and cr(a,b,pts[j])*sg>=0 and cr(b,c,pts[j])*sg>=0 and cr(c,a,pts[j])*sg>=0 for j in idx): continue
            out.append((idx[n-1],i,idx[(n+1)%len(idx)])); idx.pop(n); ok=True; break
        if not ok: break
    if len(idx)==3: out.append(tuple(idx))
    return out
