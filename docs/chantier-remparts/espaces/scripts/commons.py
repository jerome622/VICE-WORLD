import json,sys,urllib.request,urllib.parse,re,os
sys.stdout.reconfigure(encoding='utf-8')
UA={'User-Agent':'vice-world-references/1.0'}
def api(p):
    import time; time.sleep(4)
    return json.load(urllib.request.urlopen(urllib.request.Request('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(p|{'format':'json'}),headers=UA),timeout=40))
if sys.argv[1]=='find':
    for q in sys.argv[2:]:
        r=api({'action':'query','list':'search','srsearch':q,'srnamespace':6,'srlimit':14})
        print('##',q); [print('  ',x['title']) for x in r['query']['search']]
else:
    for name,title in (a.split('=',1) for a in sys.argv[2:]):
        r=api({'action':'query','titles':title,'prop':'imageinfo','iiprop':'url|extmetadata','iiurlwidth':900})
        i=list(r['query']['pages'].values())[0]['imageinfo'][0]
        import time; time.sleep(3); open(f'photos/{name}.jpg','wb').write(urllib.request.urlopen(urllib.request.Request(i['thumburl'],headers=UA),timeout=60).read())
        m=i['extmetadata']; line=f"{name}.jpg | {title} | {re.sub('<[^>]+>','',m.get('Artist',{}).get('value','?')).strip()} | {m.get('LicenseShortName',{}).get('value','?')} | {i['descriptionurl']}"
        open('photos/SOURCES.txt','a',encoding='utf-8').write(line+'\n'); print(line)
