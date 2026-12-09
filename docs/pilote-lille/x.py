import json,re,urllib.request,urllib.parse
d=json.load(open('commons.json',encoding='utf8'))['query']['pages']
keep=[p for p in d.values() if re.search(r'Boulogne|Fontaine boulogne|Vieux centre',p['title']) and re.search(r'\.(jpe?g)$',p['title'],re.I)]
keep.sort(key=lambda p:p['title'])
for n in (1,3,10,11,22,23,24,28):
    u='https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=metadata|size&titles='+urllib.parse.quote(keep[n-1]['title'])
    j=json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'pilote-fidelite'})))
    i=list(j['query']['pages'].values())[0]['imageinfo'][0]
    m={a['name']:a['value'] for a in i.get('metadata') or []}
    print(n,i['width'],i['height'],{k:m[k] for k in ('Model','FocalLength','FocalLengthIn35mmFilm','Software') if k in m})
