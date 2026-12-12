import pyarrow.dataset as ds, pyarrow.fs as fs, pyarrow.compute as pc, os, sys, urllib.parse as up, json
p=up.urlparse(os.environ['HTTPS_PROXY'])
s3=fs.S3FileSystem(anonymous=True,region='us-west-2',proxy_options=f'{p.scheme}://{p.hostname}:{p.port}', tls_ca_file_path='/root/.ccr/ca-bundle.crt')
B=(27.896,43.198,27.930,43.214)
typ=sys.argv[1]; theme=sys.argv[2]
d=ds.dataset(f'overturemaps-us-west-2/release/2026-11-18.0/theme={theme}/type={typ}/',filesystem=s3,format='parquet')
f=(pc.field('bbox','xmin')<B[2])&(pc.field('bbox','xmax')>B[0])&(pc.field('bbox','ymin')<B[3])&(pc.field('bbox','ymax')>B[1])
cols=sys.argv[3].split(',')
t=d.to_table(filter=f,columns=cols)
import pyarrow.parquet as pq
pq.write_table(t,f'ov-{typ}.parquet'); print(typ,t.num_rows)
