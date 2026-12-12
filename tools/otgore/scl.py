import rasterio, numpy as np, os
from rasterio.warp import reproject, Resampling, transform_bounds
from rasterio.transform import from_bounds as tfb
os.environ['CURL_CA_BUNDLE']='/root/.ccr/ca-bundle.crt'
B=(27.896,43.198,27.930,43.214); mb=transform_bounds('EPSG:4326','EPSG:3857',*B)
W,H=1513,977; t=tfb(*mb,W,H)
with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR'):
  with rasterio.open('/vsicurl/https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/35/T/NH/2025/8/S2A_35TNH_20250821_0_L2A/SCL.tif') as d:
    o=np.zeros((H,W),np.uint8); reproject(rasterio.band(d,1),o,dst_transform=t,dst_crs='EPSG:3857',resampling=Resampling.nearest)
np.save('s2/scl.npy',o); print(np.unique(o,return_counts=True))
