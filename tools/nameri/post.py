"""Довършване: сияние около лампите, леко затъмняване в ъглите, WebP. python post.py вход.png изход.webp [гама] (таван 0.84, остров 1, космос 0.95)"""
import sys
from PIL import Image,ImageFilter,ImageChops,ImageEnhance
G=float(sys.argv[3]) if len(sys.argv)>3 else 1
a=Image.open(sys.argv[1]).convert('RGB').point(lambda v:round(255*(v/255)**G)); w,h=a.size
b=a.point(lambda v:max(0,v-215)*5)
g=ImageChops.add(b.filter(ImageFilter.GaussianBlur(w/320)),b.filter(ImageFilter.GaussianBlur(w/70)),1.6)
o=ImageChops.screen(a,g.point(lambda v:int(v*.6)))
m=Image.radial_gradient('L').resize((w,h)).point(lambda v:255-int(max(0,v-120)*(.45 if G<.9 else .2))); o=ImageChops.multiply(o,Image.merge('RGB',(m,m,m)))
ImageEnhance.Color(o).enhance(1.08 if G<.9 else 1.14).filter(ImageFilter.UnsharpMask(1.2,45,2)).save(sys.argv[2],quality=85,method=6)
