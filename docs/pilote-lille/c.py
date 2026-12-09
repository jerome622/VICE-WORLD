import json,re
d=json.load(open('commons.json',encoding='utf8')).get('query',{}).get('pages',{})
for p in d.values():
    i=p['imageinfo'][0];m=i['extmetadata'];c=p.get('coordinates')
    g=lambda k:re.sub('<[^>]+>','',m.get(k,{}).get('value',''))[:80].replace('\n',' ')
    print(p['title'][5:70],'|',g('LicenseShortName'),'|',g('Artist')[:30],'|',g('DateTimeOriginal')[:10],'|',c and (c[0]['lat'],c[0]['lon']),'|',i['width'])
