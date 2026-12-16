# Texte ou image -> Tripo 3D (API REST) -> Imports_Tripo/ -> import UE5 (Nanite + collisions).
# Usage : python generer_tripo_ue5.py --prompt "caisse de poisson en bois" [--image ref.png] [--nom caisse] [--sans-import]
import os,sys,time,json,argparse,subprocess,urllib.request,urllib.error,uuid
ROOT=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
API='https://openapi.tripo3d.ai/v3'
def cle():
    k=os.environ.get('TRIPO_API_KEY')
    if not k and os.path.exists(os.path.join(ROOT,'.env')):
        for l in open(os.path.join(ROOT,'.env'),encoding='utf-8'):
            if l.startswith('TRIPO_API_KEY='): k=l.split('=',1)[1].strip()
    if not k: sys.exit('TRIPO_API_KEY absente (.env)')
    return k
K=cle()
if not K.startswith('tsk_'): sys.exit('Cle invalide : Tripo v3 exige la cle secrete tsk_... (tcli_ est un client_id)')
def req(path,data=None,raw=None,ctype=None,method=None):
    h={'Authorization':'Bearer '+K,'User-Agent':'Mozilla/5.0 tripo-ue5-pipeline'}  # sans UA, Cloudflare renvoie 403 (code 1010)
    if data is not None: raw=json.dumps(data).encode(); ctype='application/json'
    if ctype: h['Content-Type']=ctype
    r=urllib.request.Request(API+path,data=raw,headers=h,method=method or ('POST' if raw else 'GET'))
    try: j=json.load(urllib.request.urlopen(r,timeout=120))
    except urllib.error.HTTPError as e: sys.exit('Tripo HTTP %d : %s'%(e.code,e.read().decode()[:300]))
    if j.get('status')=='error' or j.get('code') not in (None,0): sys.exit('Tripo erreur : %s'%j)
    return j.get('data',j)
def upload(p):
    ext=os.path.splitext(p)[1].lower().lstrip('.').replace('jpg','jpeg'); b=uuid.uuid4().hex
    body=(('--%s\r\nContent-Disposition: form-data; name="file"; filename="%s"\r\nContent-Type: image/%s\r\n\r\n'%(b,os.path.basename(p),ext)).encode()+open(p,'rb').read()+('\r\n--%s--\r\n'%b).encode())
    return {'type':ext,'file_token':req('/upload',raw=body,ctype='multipart/form-data; boundary='+b)['image_token']}
a=argparse.ArgumentParser(); a.add_argument('--prompt'); a.add_argument('--image'); a.add_argument('--nom'); a.add_argument('--sans-import',action='store_true'); a=a.parse_args()
if not (a.prompt or a.image): sys.exit('Donne --prompt et/ou --image')
t={'type':'image_to_model','file':upload(a.image)} if a.image else {'type':'text_to_model','prompt':a.prompt}
t['pbr']=True; t['model']=os.environ.get('TRIPO_MODEL','v3.1-20260211')  # `model` obligatoire depuis la doc v3 actuelle
tid=req('/generation/'+('image-to-model' if a.image else 'text-to-model'),t)['task_id']; print('tache',tid)
while True:
    d=req('/tasks/'+tid); st=d['status']; print(st,d.get('progress',0),flush=True)
    if st=='success': break
    if st in('failed','cancelled','banned','expired'): sys.exit('echec Tripo : '+st)
    time.sleep(5)
o=d['output']; url=o.get('model_url') or o.get('pbr_model') or o.get('model')
if not url: sys.exit('aucun modele dans la reponse : %s'%o)
nom=a.nom or tid[:8]; os.makedirs(os.path.join(ROOT,'Imports_Tripo'),exist_ok=True); dest=os.path.join(ROOT,'Imports_Tripo',nom+'.glb')
urllib.request.urlretrieve(url,dest); print('telecharge',dest)
if not a.sans_import:
    ue=os.environ.get('UE_CMD','G:/Jeux/UE_5.8/Engine/Binaries/Win64/UnrealEditor-Cmd.exe')
    subprocess.run([ue,os.path.join(ROOT,'LesQuais-PC','LesQuais.uproject'),'-ExecutePythonScript='+os.path.join(ROOT,'_outils','import_tripo_ue5.py'),'-unattended','-nosplash','-nullrhi','-stdout'],check=False)
