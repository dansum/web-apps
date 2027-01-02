import numpy as np, oidn
def denoise(a):
    a=np.ascontiguousarray(a.astype(np.float32)); h,w=a.shape[:2]; out=np.zeros_like(a)
    d=oidn.NewDevice(); oidn.CommitDevice(d); f=oidn.NewFilter(d,'RTLightmap'); oidn.SetSharedFilterImage(f,'color',a,oidn.FORMAT_FLOAT3,w,h); oidn.SetSharedFilterImage(f,'output',out,oidn.FORMAT_FLOAT3,w,h); oidn.CommitFilter(f); oidn.ExecuteFilter(f); 
    try: print('oidn',oidn.GetDeviceError(d))
    except Exception as e: print(e)
    return out
if __name__=='__main__':
    from PIL import Image
    a=np.load('lm_shell.npy'); b=denoise(a); print(a.mean(),b.mean()); np.save('dn_shell.npy',b)
    f=lambda x:(np.sqrt(np.clip(x[::-1]/1.0,0,1))*255).astype(np.uint8); Image.fromarray(np.hstack([f(a),f(b)])).resize((1600,800)).save('dn.png')
