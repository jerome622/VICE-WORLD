exec(open('geo.py',encoding='utf8').read())
P=json.load(open('poses.json'))
V={'521 coin gauche (769.9,11)':(769.9,11.0),'521 (769.7,13.1)':(769.7,13.1),'521/518 (773.5,6)':(773.5,6.0),'518 (772.4,5.5)':(772.4,5.5),'516 (775.4,2)':(775.4,2.0),'161 bout (766.1,15.4)':(766.1,15.4),'161 (766.7,15.4)':(766.7,15.4),'521 (775.7,21)':(775.7,21)}
for k in P:
    for n,v in V.items(): print(k,n,'colonne',round(column(P[k],v,900 if k=='22' else 1000)))
sets={}
for k,o in OBS.items():
    sets[k]=[P[k]]+[solve(dict(o,v=o['v'][:i]+o['v'][i+1:]),starts=((P[k][0],P[k][1]),)).x for i in range(len(o['v']))]
for n,(a,b) in F.items():
    M=[meet(ray(p,*a),ray(q,*b)) for p in sets['22'] for q in sets['04']]
    M=[m for m,g in M if g<1.5]
    for i,lab in ((0,'x'),(2,'z')):
        v=sorted(m[i] for m in M);print(n,lab,'10%%=%.1f median=%.1f 90%%=%.1f'%(v[len(v)//10],v[len(v)//2],v[len(v)*9//10]),end=' | ')
    h=sorted(m[1]-hat(m[0],m[2]) for m in M);print('h median %.1f'%h[len(h)//2],len(M))
