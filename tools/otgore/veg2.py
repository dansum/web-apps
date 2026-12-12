import numpy as np
from PIL import Image
from scipy import ndimage
def veg(y):
  R,G,B=np.load(f's2/raw-{y}.npy').astype(float)
  return (G>R*1.08)&(G>B*1.12)&((2*G-R-B)>16)
v18,v25=veg('2018'),veg('2025')
print(v18.mean(),v25.mean())
water=ndimage.binary_dilation(np.load('s2/scl.npy')==6,iterations=8)
loss=v18&~v25&~water; gain=v25&~v18&~water
# премахни шум: остави петна поне 6 пиксела (2,5 м) ≈ 40 м2
for n,m in [('loss',loss),('gain',gain)]:
  lab,k=ndimage.label(ndimage.binary_opening(m,iterations=1))
  sz=ndimage.sum(np.ones_like(lab),lab,range(1,k+1))
  keep=np.isin(lab,np.where(sz>=20)[0]+1)
  np.save(f's2/{n}.npy',keep); print(n,keep.mean(),k)
img=np.zeros(v25.shape+(4,),np.uint8)
img[v25]=(60,180,75,0)
np.save('s2/v18.npy',v18);np.save('s2/v25.npy',v25)
for nm,col in [('loss',(179,38,30,220)),('gain',(40,170,225,200))]:
  o=np.zeros(v25.shape+(4,),np.uint8); o[np.load(f's2/{nm}.npy')]=col; Image.fromarray(o).save(f's2/{nm}.png',optimize=True)
o=np.zeros(v25.shape+(4,),np.uint8); o[v25]=(60,180,75,150); Image.fromarray(o).save('s2/veg25.png')
# преглед
base=np.array(Image.open('s2/varna-2025.jpg').convert('RGBA'))
for nm in ['loss','veg25']:
  ov=np.array(Image.open(f's2/{nm}.png')); a=ov[...,3:4]/255
  Image.fromarray((base[...,:3]*(1-a)+ov[...,:3]*a).astype(np.uint8)).save(f'prev-{nm}.jpg')
