"""Сваля улиците и сградите в центъра на Варна от Overture Maps (ODbL): python3 -I tools/moto/overture.py <папка>. Иска pyarrow и shapely."""
# чете само парчетата (row groups), чиито граници засичат областта
import sys,time,json,re,urllib.request,concurrent.futures as cf,pyarrow.parquet as pq,pyarrow as pa,shapely
H='https://overturemaps-us-west-2.s3.amazonaws.com/'
class F:
    def __init__(s,k,n): s.u=H+k;s.n=n;s.p=0;s.closed=False;s.c={}
    def seek(s,o,w=0): s.p=o if w==0 else s.p+o if w==1 else s.n+o; return s.p
    def tell(s): return s.p
    def readable(s): return True
    def seekable(s): return True
    def writable(s): return False
    def close(s): pass
    def flush(s): pass
    def read(s,k=-1):
        if k<0:k=s.n-s.p
        if k==0:return b''
        a,b=s.p,min(s.n,s.p+k)
        for t in range(4):
            try:
                d=urllib.request.urlopen(urllib.request.Request(s.u,headers={'Range':f'bytes={a}-{b-1}'}),timeout=60).read();break
            except Exception:
                if t==3:raise
        s.p=b;return d
BB={'var':(27.895,43.190,27.935,43.215)}
def run(name,t,area,cols):
    x0,y0,x1,y1=BB[area];s=time.time();x=urllib.request.urlopen(H+f'?list-type=2&prefix=release/2026-12-16.0/theme={t}/').read().decode()
    K=[(a,int(b)) for a,b in re.findall(r'<Key>([^<]*parquet)</Key>.*?<Size>(\d+)',x)]
    def one(kn):
        f=pq.ParquetFile(F(*kn),pre_buffer=False);m=f.metadata;out=[]
        ix={m.schema.column(i).path:i for i in range(m.num_columns)}
        for g in range(m.num_row_groups):
            r=m.row_group(g);S=lambda c:r.column(ix['bbox.'+c]).statistics
            if S('xmin').min>x1 or S('xmax').max<x0 or S('ymin').min>y1 or S('ymax').max<y0:continue
            T=f.read_row_group(g,columns=cols+['bbox','geometry']).to_pylist()
            for q in T:
                b=q.pop('bbox')
                if b['xmin']<x1 and b['xmax']>x0 and b['ymin']<y1 and b['ymax']>y0:
                    q['g']=shapely.to_wkt(shapely.from_wkb(q.pop('geometry')),rounding_precision=7);out.append(q)
        return out
    with cf.ThreadPoolExecutor(24) as ex:R=[q for o in ex.map(one,K) for q in o]
    json.dump(R,open(f'{sys.argv[1]}/{name}.json','w'),ensure_ascii=False,default=str);print(name,len(R),round(time.time()-s),'s',flush=True)
run('var_seg','transportation/type=segment','var',['names','subtype','class'])
run('var_b','buildings/type=building','var',['names','height','num_floors','class'])
