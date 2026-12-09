exec(open('geo.py',encoding='utf8').read())
P={}
for k,o in OBS.items():
    s=solve(o);P[k]=s.x
    print(k,'x %.1f z %.1f cap %.3f pente %.3f focale %.0f'%tuple(s.x))
    print('  ecarts colonnes px',[round(r*6) for r in res(s.x,o,lambda:0)[:len(o['v'])]],'sol px',[round(r*15) for r in res(s.x,o,lambda:0)[len(o['v']):-1]])
rng=random.Random(1);runs=[]
for t in range(60):
    q={k:solve(o,lambda:rng.gauss(0,5),starts=((P[k][0],P[k][1]),)).x for k,o in OBS.items()}
    runs.append({n:meet(ray(q['22'],a[0]+rng.gauss(0,4),a[1]+rng.gauss(0,4)),ray(q['04'],b[0]+rng.gauss(0,4),b[1]+rng.gauss(0,4)))[0] for n,(a,b) in F.items()})
for n,(a,b) in F.items():
    m,gap=meet(ray(P['22'],*a),ray(P['04'],*b));sd=[(sum((r[n][i]-sum(q[n][i] for q in runs)/len(runs))**2 for r in runs)/len(runs))**.5 for i in range(3)]
    print(n,'x %.1f z %.1f hauteur/sol %.1f'%(m[0],m[2],m[1]-hat(m[0],m[2])),'ecart rayons %.1f m'%gap,'incertitude x %.1f z %.1f y %.1f'%(sd[0],sd[2],sd[1]))
json.dump({k:list(v) for k,v in P.items()},open('poses.json','w'))
