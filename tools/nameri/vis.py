"""От кадъра с плоски цветове: център, размер и видима площ на всеки предмет. python vis.py ids.png изход.json"""
import sys,json
from PIL import Image
im=Image.open(sys.argv[1]).convert('RGB'); w,h=im.size; names=json.load(open(sys.argv[1]+'.json')); px=im.load(); D={}
for y in range(h):
    for x in range(w):
        r,g,b=px[x,y]
        if b>200: k=round(r/25.5)-1+8*(round(g/25.5)-1); D.setdefault(k,[]).append((x,y))
out={}
for i,n in enumerate(names):
    p=D.get(i,[])
    if not p: out[n]=None; continue
    xs=sorted(a for a,_ in p); ys=sorted(b for _,b in p); q=lambda v,t:v[int((len(v)-1)*t)]
    cx,cy=q(xs,.5),q(ys,.5); cx,cy=min(p,key=lambda a:(a[0]-cx)**2+(a[1]-cy)**2)
    bx=[q(xs,.01),q(ys,.01),q(xs,.99),q(ys,.99)]
    out[n]=dict(a=round(len(p)/(w*h)*1e5),c=[round(cx/w,4),round(cy/h,4)],b=[round(bx[0]/w,4),round(bx[1]/h,4),round(bx[2]/w,4),round(bx[3]/h,4)])
json.dump(out,open(sys.argv[2],'w'))
print(sorted((v['a'] if v else 0,n) for n,v in out.items())[:22])
