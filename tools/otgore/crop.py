import rasterio, numpy as np, os
from rasterio.warp import reproject, Resampling, transform_bounds
from rasterio.transform import from_bounds as tfb
from PIL import Image
os.environ['CURL_CA_BUNDLE']='/root/.ccr/ca-bundle.crt'
B=(27.896,43.198,27.930,43.214)
mb=transform_bounds('EPSG:4326','EPSG:3857',*B)
W=int((mb[2]-mb[0])/2.5); H=int((mb[3]-mb[1])/2.5)   # 2,5 м пиксел за показване
dst_t=tfb(*mb,W,H)
for y,s in [('2018','2018/8/S2A_35TNH_20180826_0_L2A'),('2025','2025/8/S2A_35TNH_20250821_0_L2A')]:
  with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR'):
    with rasterio.open('/vsicurl/https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/35/T/NH/'+s+'/TCI.tif') as d:
      out=np.zeros((3,H,W),np.uint8)
      for i in range(3):
        reproject(rasterio.band(d,i+1),out[i],dst_transform=dst_t,dst_crs='EPSG:3857',resampling=Resampling.bilinear)
  a=out.transpose(1,2,0).astype(float)
  # леко изсветляване за екран
  a=np.clip((a/255)**0.8*255*1.15,0,255).astype(np.uint8)
  Image.fromarray(a).save(f's2/varna-{y}.jpg',quality=86)
  np.save(f's2/raw-{y}.npy',out)
print(W,H)
