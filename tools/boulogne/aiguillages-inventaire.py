# python tools/boulogne/aiguillages-inventaire.py — écrit docs/rails-aiguillages.csv et met à jour la colonne « jeu » des aiguillages dans docs/rails-elements.csv.
# Entrée : F:/VICE-WORLD-tests/aig-inventaire.json = window.__aiguillages() lu dans le jeu (rails-aig-test.mjs inventaire, puis rails-aig-tour.mjs).
import csv,json,collections
inv=json.load(open('F:/VICE-WORLD-tests/aig-inventaire.json',encoding='utf-8'))
B='F:/VICE-WORLD/public/data/boulogne/'
heur={h['id'] for h in json.load(open(B+'rails-actuel.json',encoding='utf-8'))['heur']}
sw={a['id'] for a in inv}
r=list(csv.reader(open('F:/VICE-WORLD/docs/rails-elements.csv',encoding='utf-8-sig'),delimiter=';'))
commune={x[1]:x[2] for x in r[1:] if x[0]=='point:switch'}
m=json.load(open(B+'manifest.json',encoding='utf-8')); S={(t['x'],t['z']) for t in m['tiles']}
tile=lambda x,z:(int((x+3250)//500)*500-3250,int((z+3250)//500)*500-3250)
def usage(a):
    a={'nfin':0,'ldev':0,**a}
    if not a['genre'].startswith('aiguillage'): return ''
    if a['nfin'] in sw and a['ldev']<300: return 'liaison entre voies (la voie déviée rejoint un autre appareil à %d m)'%a['ldev']
    if a['nfin'] in heur: return 'garage ou voie en impasse (heurtoir à %d m)'%a['ldev']
    if a['ldev']>=300: return 'bifurcation (la voie déviée continue sur %d m)'%a['ldev']
    return 'embranchement court (%d m, usage indéterminé)'%a['ldev']
lignes=[]; jeu={}
for a in sorted(inv,key=lambda a:(a['z'],a['x'])):
    dansjeu=tile(a['x'],a['z']) in S
    simple=a['genre'].startswith('aiguillage')
    if a['etat'].startswith('Reconstruit'):
        if a['fait']: etat='Reconstruit et visible dans le jeu'
        else: etat='Modélisé mais secteur absent du jeu : non visible'
    else: etat='Non reconstruit'
    cote={1:'à droite',-1:'à gauche',0:''}[a['cote']] if simple and a['rf'] else ''
    det=a['etat'] if etat=='Non reconstruit' else ('Lames effilées, cœur en V avec ailes, contre-rails, traverses longues, ballast continu ; lames en position directe par convention ; mécanisme non documenté' if simple else '')
    lignes.append([a['id'],commune.get(str(a['id']),''),round(a['x']),round(a['z']),a['genre'],cote,a['angle'] if simple else '',a['rf'] if a['rf'] else '',a['branches'],a.get('entree') or '',a.get('droite') or '',a.get('devie') or '',usage(a),etat,det])
    jeu[str(a['id'])]=('Mission 9 : '+(('aiguillage simple '+cote+', angle '+str(a['angle'])+' °, cœur à '+str(a['rf'])+' m de la pointe ; '+etat.lower()+' ; lames en position directe par convention, mécanisme non documenté') if etat!='Non reconstruit' else a['etat']))
with open('F:/VICE-WORLD/docs/rails-aiguillages.csv','w',encoding='utf-8-sig',newline='') as f:
    w=csv.writer(f,delimiter=';',quoting=csv.QUOTE_ALL)
    w.writerow(['noeud OSM','commune','x_jeu','z_jeu','type déduit de la géométrie','côté de la déviation','angle de divergence (°)','pointe → cœur (m)','branches','voie d\'entrée','voie directe','voie déviée','usage déduit (non documenté)','état de reconstruction','détail / raison'])
    w.writerows(lignes)
n=0
for x in r[1:]:
    if x[0]=='point:switch':
        x[-1]=jeu.get(x[1],'Mission 9 : hors de la zone du jeu, non reconstruit'); n+=1
csv.writer(open('F:/VICE-WORLD/docs/rails-elements.csv','w',encoding='utf-8-sig',newline=''),delimiter=';',quoting=csv.QUOTE_ALL).writerows(r)
print(n,'lignes aiguillage mises à jour')
print(collections.Counter(l[13] for l in lignes)); print(collections.Counter(l[12].split(' (')[0] for l in lignes))
print(collections.Counter(l[14][:60] for l in lignes if l[13]=='Non reconstruit'))
