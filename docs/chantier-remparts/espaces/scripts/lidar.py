# Relevé IGN LiDAR HD à 0,5 m (surface et terrain) sur l'enveloppe des remparts. Seules des coordonnées sont envoyées.
import urllib.request, urllib.parse
x0,x1,z0,z1=460,970,-220,345
W,H=(x1-x0)*2,(z1-z0)*2
for k in ('MNS','MNT'):
    p=dict(SERVICE='WMS',VERSION='1.3.0',REQUEST='GetMap',LAYERS=f'IGNF_LIDAR-HD_{k}_ELEVATION.ELEVATIONGRIDCOVERAGE.LAMB93',STYLES='',CRS='EPSG:2154',
        BBOX=f'{601250+x0},{7070750-z1},{601250+x1},{7070750-z0}',WIDTH=W,HEIGHT=H,FORMAT='image/x-bil;bits=32')
    d=urllib.request.urlopen('https://data.geopf.fr/wms-r/wms?'+urllib.parse.urlencode(p),timeout=120).read()
    print(k,len(d),W*H*4)
    open(f'docs/chantier-remparts/espaces/photos/{k}.bil','wb').write(d)
