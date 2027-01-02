import bpy,pickle,numpy as np,sys,os
from mats import *; from prev import reset,aim; from geo import *
from room import xf
R=pickle.load(open('room.pkl','rb')); CA=R['candles']
NAMES=['hamilton','jefferson','madison']
def parts():
    """merged list of (key,mat,who,V,F,U,U1,W,morph,...)"""
    out=[]; g={}
    for p in R['parts']:
        if p.get('held'):
            w=np.zeros((len(p['V']),10)); w[:,9]=1; out.append(dict(key='j_held'+p['mat'],mat=p['mat'],who='jefferson',V=p['V'],F=p['F'],U=p['U'],U1=None,W=w,morph={},md=M[p['mat']])); continue
        k=('rug' if p.get('lmrug') else p['mat'],bool(p.get('lm')),p['mat'])
        g.setdefault(k,[]).append(p)
    for (k,lm,mt),L in g.items():
        V=[];F=[];U=[];U1=[];n=0
        for p in L: V.append(p['V']);F+=[[i+n for i in f] for f in p['F']];U+=p['U'];U1+=p.get('U1',[]);n+=len(p['V'])
        out.append(dict(key='r_'+k,mat=mt,who=None,V=np.concatenate(V),F=F,U=U,U1=U1 if lm else None,md=M[mt]))
    for n in NAMES:
        o,m=pickle.load(open(f'd_{n}.pkl','rb')); (pos,ry)=R['place'][n]; g={}
        for x in o:
            if x['mat']=='none': continue
            g.setdefault((x['mat'],bool(x.get('morph'))),[]).append(x)
        for (mt,mo),L in g.items():
            V=[];F=[];U=[];Wt=[];mor={};c=0
            for p in L: V.append(p['V']);F+=[[int(i)+c for i in f] for f in p['F']];U+=[np.asarray(u) for u in p['U']];Wt.append(p['W']);c+=len(p['V'])
            if mo: mor={k:np.concatenate([p['morph'][k] for p in L]) for k in L[0]['morph']}; mor={k:xf(v,ry=ry) for k,v in mor.items()}
            out.append(dict(key=n[0]+'_'+mt,mat=mt,who=n,V=xf(np.concatenate(V),pos,ry=ry),F=F,U=U,U1=None,W=np.concatenate(Wt),morph=mor,md=cm(n,mt)))
    return out
def metas():
    o={}
    for n in NAMES:
        _,m=pickle.load(open(f'd_{n}.pkl','rb')); pos,ry=R['place'][n]; o[n]=dict(joints={k:xf(v,pos,ry=ry).tolist() for k,v in m['joints'].items()},eyes=[xf(v,pos,ry=ry).tolist() for v in m['eyec']],ry=ry,pos=list(pos))
    return o
_im={}
def material(name,d,bake=False):
    mt=bpy.data.materials.new(name); mt.use_nodes=True; nt=mt.node_tree; b=nt.nodes['Principled BSDF']; I=b.inputs
    c=d['c']; I['Base Color'].default_value=(*c,1); I['Roughness'].default_value=d['r']; I['Metallic'].default_value=0 if bake else d.get('m',0)
    if bake and d.get('m'): I['Base Color'].default_value=(*[.5*x for x in c],1)
    if d.get('skin'): I['Subsurface Weight'].default_value=.55; I['Subsurface Radius'].default_value=(1,.32,.14); I['Subsurface Scale'].default_value=.0065
    if d.get('sheen') and not bake: I['Sheen Weight'].default_value=.3*d['sheen']
    if d.get('glass') : 
        I['Transmission Weight'].default_value=1; I['Roughness'].default_value=0
        if name=='pane' or bake:
            t=nt.nodes.new('ShaderNodeBsdfTransparent'); nt.links.new(t.outputs[0],nt.nodes['Material Output'].inputs[0])
    if d.get('glow'): I['Subsurface Weight'].default_value=1; I['Subsurface Scale'].default_value=.012; I['Subsurface Radius'].default_value=(1,.5,.2)
    if d.get('t'):
        t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(d['t'],check_existing=True)
        if not d.get('lm') or name=='rug' or 1:
            mp=nt.nodes.new('ShaderNodeMapping'); uv=nt.nodes.new('ShaderNodeUVMap'); uv.uv_map='uv'; s=d.get('s',1) if name not in('rug',) else 1; mp.inputs['Scale'].default_value=(s,s,1); mp.inputs['Rotation'].default_value=(0,0,np.pi/2 if d.get('rot') else 0); nt.links.new(uv.outputs[0],mp.inputs[0]); nt.links.new(mp.outputs[0],t.inputs[0])
        src=t.outputs[0]
        if d.get('tint'):
            mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; nt.links.new(src,mx.inputs[6]); mx.inputs[7].default_value=(*d['tint'],1); src=mx.outputs[2]
        if not bake or d.get('alpha') or name in('rug','floor'): nt.links.new(src,I['Base Color'])
        if d.get('alpha'): nt.links.new(t.outputs[1],I['Alpha'])
        if d.get('emit'): nt.links.new(src,I['Emission Color']); I['Emission Strength'].default_value=1.0; I['Base Color'].default_value=(0,0,0,1)
    return mt
def build(P,bake=False,only=None):
    reset(); sc=bpy.context.scene; obs={}
    for p in P:
        if p['mat']=='wick': continue
        me=bpy.data.meshes.new(p['key']); V=p['V']; me.from_pydata(np.stack([V[:,0],-V[:,2],V[:,1]],1).tolist(),[],p['F']); l=me.uv_layers.new(name='uv'); l.data.foreach_set('uv',np.concatenate(p['U']).astype(np.float32).ravel())
        if p['U1']: l=me.uv_layers.new(name='lm'); l.data.foreach_set('uv',np.concatenate(p['U1']).astype(np.float32).ravel())
        me.shade_smooth(); o=bpy.data.objects.new(p['key'],me); sc.collection.objects.link(o); me.materials.append(material(p['mat'],p['md'],bake)); obs[p['key']]=o
        if p['mat'] in('glass','pane') : o.visible_shadow=False
    for i,c in enumerate(CA):
        l=bpy.data.lights.new('c','POINT'); l.energy=3.0 if i>1 else 3.4; l.color=(1,.56,.235); l.shadow_soft_size=.0075; o=bpy.data.objects.new('candle',l); o.location=(c[0],-c[2],c[1]+.004); sc.collection.objects.link(o)
    for cx in(-1.4,1.4):
        l=bpy.data.lights.new('w','AREA'); l.shape='RECTANGLE'; l.size=1.0; l.size_y=1.8; l.energy=9; l.color=(.45,.60,1); o=bpy.data.objects.new('win',l); o.location=(cx,2.72,1.6); aim(o,(cx,1.2,0)); o.visible_camera=False; o.visible_glossy=False; sc.collection.objects.link(o)
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value=(.10,.14,.25,1); bg.inputs[1].default_value=.22
    sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.max_bounces=7; sc.cycles.diffuse_bounces=4; sc.cycles.sample_clamp_indirect=4; sc.cycles.caustics_reflective=False; sc.cycles.caustics_refractive=False
    return obs
def shot(p,t,out,lens=24,res=(960,600),spp=48,ex=0):
    s=bpy.context.scene; s.cycles.samples=spp; s.cycles.use_denoising=True; s.render.resolution_x,s.render.resolution_y=res; s.render.filepath=out; s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; s.view_settings.exposure=ex
    c=bpy.data.cameras.new('c'); c.lens=lens; c.clip_start=.02; o=bpy.data.objects.new('c',c); o.location=(p[0],-p[2],p[1]); s.collection.objects.link(o); aim(o,t); s.camera=o; bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    P=parts(); print(sum(len(p['V']) for p in P),'verts',len(P),'meshes'); build(P); import time; t=time.time()
    shot((.55,1.55,2.35),(-.05,1.0,-.7),'/home/claude/work/s1.png',ex=1.0); print(time.time()-t)
    shot((-1.5,1.5,-1.3),(.5,1.0,.15),'/home/claude/work/s2.png',ex=1.0); print(time.time()-t)
