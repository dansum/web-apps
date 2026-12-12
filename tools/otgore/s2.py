import rasterio, numpy as np, sys, json
from rasterio.windows import from_bounds
from rasterio.warp import transform_bounds
import os
os.environ['CURL_CA_BUNDLE']='/root/.ccr/ca-bundle.crt'
B=(27.896,43.198,27.930,43.214)
scenes=[l.strip() for l in open('scenes.txt')]
res=[]
with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', CPL_VSIL_CURL_ALLOWED_EXTENSIONS='.tif'):
  for s in scenes:
    url='/vsicurl/https://sentinel-cogs.s3.us-west-2.amazonaws.com/'+s+'TCI.tif'
    try:
      with rasterio.open(url) as d:
        b=transform_bounds('EPSG:4326',d.crs,*B)
        a=d.read(window=from_bounds(*b,d.transform))
    except Exception as e:
      print('ERR',s,e,file=sys.stderr);continue
    a=a.astype(float); br=a.mean(0)
    nodata=(a.sum(0)==0).mean(); cloud=((br>170)&(a.std(0)<18)).mean()
    res.append((s,round(cloud,3),round(nodata,3),a.shape))
    print(s.split('/')[-2],round(cloud,3),round(nodata,3),a.shape,flush=True)
json.dump(res,open('s2res.json','w'))
