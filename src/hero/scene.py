"""Hero VNEXT AI, dựng trong Blender (Cycles). python scene.py <out> <width> <samples> <frame0> <frame1> <step>"""
import bpy, sys, math, os
from mathutils import Vector
S=os.path.dirname(os.path.abspath(__file__));UI=S+'/'
out,W,SPP,F0,F1,ST=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]),int(sys.argv[6]);N=240
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;C=sc.collection
def lin(h): 
    v=[int(h[i:i+2],16)/255 for i in(1,3,5)];return [c/12.92 if c<=.04045 else((c+.055)/1.055)**2.4 for c in v]+[1]
def mat(name,col='#ffffff',rough=.4,metal=0,trans=0,emit=0,ior=1.45,coat=0,alpha=1,img=None,ecol=None):
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF'];I=b.inputs
    I['Base Color'].default_value=lin(col);I['Roughness'].default_value=rough;I['Metallic'].default_value=metal;I['Transmission Weight'].default_value=trans;I['IOR'].default_value=ior;I['Coat Weight'].default_value=coat;I['Coat Roughness'].default_value=.08;I['Alpha'].default_value=alpha
    if emit: I['Emission Color'].default_value=lin(ecol or col);I['Emission Strength'].default_value=emit
    if img:
        t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(UI+img+'.png');t.interpolation='Cubic';t.extension='EXTEND';nt.links.new(t.outputs['Color'],I['Base Color'])
        if emit: nt.links.new(t.outputs['Color'],I['Emission Color'])
        if alpha<1: nt.links.new(t.outputs['Alpha'],I['Alpha'])
    return m
def outline(w,h,r,n=10):
    P=[]
    for cx,cy,a in((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for i in range(n+1): t=math.radians(a+90*i/n);P.append((cx+r*math.cos(t),cy+r*math.sin(t)))
    return P
def slab(name,w,h,d,r,m,top=None,ch=.014,parent=None,loc=(0,0,0)):
    """Tấm bo góc, mép vát để bắt sáng; mặt trên nhận ảnh giao diện"""
    ch=min(ch,d*.4);A=outline(w,h,r);B=outline(w-2*ch,h-2*ch,max(r-ch,.001));k=len(A)
    V=[(x,y,0) for x,y in B]+[(x,y,ch) for x,y in A]+[(x,y,d-ch) for x,y in A]+[(x,y,d) for x,y in B];F=[tuple(range(k-1,-1,-1)),tuple(range(3*k,4*k))]
    for q in range(3):
        for i in range(k): j=(i+1)%k;F.append((q*k+i,q*k+j,(q+1)*k+j,(q+1)*k+i))
    me=bpy.data.meshes.new(name);me.from_pydata(V,[],F);me.materials.append(m);me.materials.append(top or m);me.polygons[1].material_index=1
    uv=me.uv_layers.new();
    for l in me.loops: v=me.vertices[l.vertex_index].co;uv.data[l.index].uv=(v.x/w+.5,v.y/h+.5)
    for i,p in enumerate(me.polygons): p.use_smooth=i>1
    me.shade_auto_smooth(angle=math.radians(35)) if hasattr(me,'shade_auto_smooth') else None
    o=bpy.data.objects.new(name,me);C.objects.link(o);o.parent=parent;o.location=loc;return o
def empty(loc=(0,0,0),parent=None): o=bpy.data.objects.new('e',None);C.objects.link(o);o.location=loc;o.parent=parent;return o
def tube(pts,r,m,parent=None,loc=(0,0,0),smooth=False):
    c=bpy.data.curves.new('t','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=5;c.use_fill_caps=True;s=c.splines.new('POLY');s.points.add(len(pts)-1)
    for p,q in zip(s.points,pts): p.co=(*q,1)
    s.use_smooth=smooth;c.materials.append(m);o=bpy.data.objects.new('t',c);C.objects.link(o);o.parent=parent;o.location=loc;return o
def plane(w,h,m,parent=None,loc=(0,0,0)):
    me=bpy.data.meshes.new('p');me.from_pydata([(-w/2,-h/2,0),(w/2,-h/2,0),(w/2,h/2,0),(-w/2,h/2,0)],[],[(0,1,2,3)]);uv=me.uv_layers.new()
    for l,c in zip(uv.data,((0,0),(1,0),(1,1),(0,1))): l.uv=c
    me.materials.append(m);o=bpy.data.objects.new('p',me);C.objects.link(o);o.parent=parent;o.location=loc;return o
# --- vật liệu
porc=mat('porcelain','#eef0f4',.32,coat=.35);base=mat('base','#e9ecf2',.28,coat=.5);ink=mat('ink','#0c0f17',.22,coat=.6);edge=mat('edge','#f6f7fa',.25)
steel=mat('steel','#f3f5f8',.22,metal=.0,coat=.6);alu=mat('alu','#d9dee6',.24,metal=1);gold=mat('gold','#ff9d1c',.25,emit=1.6,ecol='#ff8a0a');glow=mat('glow','#ffa63a',.3,emit=9,ecol='#ff8f1f')
def frosted(h):
    m=mat('glass'+h,h,.16,trans=1,ior=1.36,coat=.6);nt=m.node_tree;o=nt.nodes['Material Output'];b=nt.nodes['Principled BSDF']   # bóng của kính trong, có màu
    lp=nt.nodes.new('ShaderNodeLightPath');tr=nt.nodes.new('ShaderNodeBsdfTransparent');tr.inputs[0].default_value=lin(h);mx=nt.nodes.new('ShaderNodeMixShader')
    ad=nt.nodes.new('ShaderNodeMath');ad.operation='MAXIMUM';nt.links.new(lp.outputs['Is Shadow Ray'],ad.inputs[0]);nt.links.new(lp.outputs['Is Diffuse Ray'],ad.inputs[1]);nt.links.new(ad.outputs[0],mx.inputs[0]);nt.links.new(b.outputs[0],mx.inputs[1]);nt.links.new(tr.outputs[0],mx.inputs[2]);nt.links.new(mx.outputs[0],o.inputs[0]);return m
def paper(n): return mat(n,rough=.5,img=n)
def screen(n): 
    m=mat(n,rough=.18,img=n,coat=.5,emit=.35);return m
# --- bệ duy nhất
O=2.0;slab('base',8.1,8.1,.22,1.0,base,ch=.03,loc=(0,0,-.22))
T={};tint=dict(brain='#c4d7ff',kaimei='#ffdcc2',zumen='#b4ecd6',protect='#d8ceff');pos=dict(brain=(-O,-O),kaimei=(-O,O),zumen=(O,O),protect=(O,-O))
for k,(x,y) in pos.items(): T[k]=empty((x,y,0));slab(k,3.5,3.5,.2,.34,frosted(tint[k]),ch=.03,parent=T[k],loc=(0,0,.015))
Z=.235
# --- V-Brain
b=empty((.22,-.22,0),T['brain']);a={}
for i in(1,0): slab('sheet',1.86,2.27,.022,.06,edge,parent=b,loc=(-.52-.07*i,.18+.07*i,Z+.03*(1-i)))
doc=slab('doc',1.86,2.27,.022,.06,edge,paper('doc'),ch=.006,parent=b,loc=(-.52,.18,Z+.062))
hl=mat('hl','#ffc04a',.4,emit=.25,alpha=.30,ecol='#ff9a10');a['h']=[]
for i,(yy,ww) in enumerate(((-.345+.0,1.62),(-.47,1.28))): pass
HL0=412;doch=1100;s_=2.27/doch
for y0,ww in((HL0,1.55),(HL0+82,1.55)):
    pv=empty((-.93+.135,2.27/2-(y0+41)*s_,.026),doc);q=plane(ww,.15,hl,pv,(ww/2,0,0));a['h'].append(pv)
a['ans']=slab('ans',2.0,1.143,.05,.12,edge,paper('ans'),parent=b,loc=(.62,-.98,1.05))
# --- V-Kaimei
k=empty((-.10,.10,0),T['kaimei']);slab('cob',1.72,1.574,.05,.09,ink,screen('cob'),parent=k,loc=(-.66,.28,Z));NP=dict(n1=(.98,1.14),n2=(.98,.52),n3=(.52,-.18),n4=(1.44,-.18),n5=(.98,-.84));a['n']=[];a['l']=[]
for n,(x,y) in NP.items(): a['n'].append(slab(n,.82,.293,.10,.09,edge,paper(n),parent=k,loc=(x,y,.52)))
zc=.56
for pts in([(.98,1.0,zc),(.98,.66,zc)],[(.98,.38,zc),(.98,.18,zc),(.52,.18,zc),(.52,-.04,zc)],[(.98,.18,zc),(1.44,.18,zc),(1.44,-.04,zc)],[(.52,-.32,zc),(.52,-.51,zc),(.98,-.51,zc),(.98,-.7,zc)],[(1.44,-.32,zc),(1.44,-.51,zc),(.98,-.51,zc)]): a['l'].append(tube(pts,.017,gold,k))
# --- Zumen-Agent
z=T['zumen'];slab('cad',3.0,3.0,.05,.14,ink,screen('cad'),parent=z,loc=(0,0,Z));br=a['br']=empty((0,-.12,Z+.06),z)
L=1.154;Y=lambda x:.30+.95*(1-(x/L)**2)
rail=lambda x0,x1,y,n=48:[(x0+(x1-x0)*i/n,y,Y(x0+(x1-x0)*i/n)) for i in range(n+1)]
a['arch']=[tube(rail(-L,L,y),.034,steel,br) for y in(-.24,.24)];slab('deck',2.62,.62,.05,.03,steel,parent=br,loc=(0,0,.28))
for y in(-.24,.24):
    for i in range(-5,6): x=i*.19;tube([(x,y,.30),(x,y,Y(x))],.0075,alu,br)
    tube([(-1.31,y*1.22,.42),(1.31,y*1.22,.42)],.008,alu,br)
    for i in range(-10,11): tube([(i*.13,y*1.22,.33),(i*.13,y*1.22,.42)],.005,alu,br)
for i in range(-3,4): x=i*.2;tube([(x,-.24,Y(x)),(x,.24,Y(x))],.013,steel,br)
for x in(-1.13,1.13): slab('pier',.17,.52,.28,.03,steel,parent=br,loc=(x,0,0));slab('foot',.34,.68,.04,.03,steel,parent=br,loc=(x,0,0))
a['fix']=tube(rail(.02,.72,-.24,30),.047,gold,br)
# --- V-Protect
p=empty((.26,-.26,0),T['protect']);sec=slab('sec',2.2,1.735,.05,.09,ink,screen('sec'),parent=p,loc=(.42,.56,Z));s2=1.735/820
a['bad']=empty((-1.1+.055,1.735/2-(62+34+36*2.02*5)*s2,.053),sec);plane(1.62,.30,mat('bad','#ff4a2e',.4,emit=.9,alpha=.26,ecol='#ff3a1e'),a['bad'],(.81,0,0))
a['rank']=slab('rank',1.72,1.223,.05,.12,edge,paper('rank'),parent=p,loc=(-.36,-1.02,1.0))
a['scan']=empty((0,0,.05),sec);sp=plane(2.3,.5,mat('scanp','#ffb347',.3,emit=1.2,alpha=.16,ecol='#ff9a20'),a['scan'],(0,0,.25));sp.rotation_euler=(math.pi/2,0,0);tube([(-1.15,0,0),(1.15,0,0)],.011,glow,a['scan'])
# --- lõi VNEXT AI
def disc(r,h,m,z0,ch=.03):
    o=slab('disc',2*r,2*r,h,r-.001,m,ch=ch,loc=(0,0,z0));return o
disc(1.10,.30,ink,.0);disc(1.12,.02,glow,.12,.004);disc(.93,.05,ink,.30)
az=math.radians(45);core=a['core']=empty((0,0,.36));face=empty((0,0,0),core);face.rotation_euler=(math.pi/2,0,az)
NL=14
for i in range(NL):
    top=i==NL-1;m=mat('mk%d'%i,rough=.22,img='mark',alpha=.5,emit=.55 if top else 0,coat=.7)
    nt=m.node_tree;I=nt.nodes['Principled BSDF'].inputs;tn=[x for x in nt.nodes if x.type=='TEX_IMAGE'][0];th=nt.nodes.new('ShaderNodeMath');th.operation='GREATER_THAN';th.inputs[1].default_value=.35;nt.links.new(tn.outputs['Alpha'],th.inputs[0]);nt.links.new(th.outputs[0],I['Alpha'])
    if not top:
        for l in list(I['Base Color'].links): nt.links.remove(l)
        I['Base Color'].default_value=lin('#e0720e')
    plane(1.18*1000/1056,1.18,m,face,(0,.76,-.007*(NL-1-i)+.05))
nm=mat('name','#ffffff',.4,emit=1.2,img='name',alpha=.5);t=plane(1.34,.298,nm,None,(.40,-.40,.354));t.rotation_euler=(0,0,az)
# --- đường sáng dưới kính từ lõi tới từng sản phẩm
a['w']={}
for n,(x,y) in pos.items():
    d=Vector((x,y,0)).normalized();a['w'][n]=tube([tuple(d*1.2+Vector((0,0,.225))),tuple(d*2.05+Vector((0,0,.225)))],.016,glow)
# --- ánh sáng studio
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.86,.90,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=.55
def area(loc,size,power,col=(1,1,1),sy=None):
    l=bpy.data.lights.new('a','AREA');l.energy=power;l.size=size;l.color=col
    if sy: l.shape='RECTANGLE';l.size_y=sy
    o=bpy.data.objects.new('a',l);C.objects.link(o);o.location=loc;o.rotation_euler=(Vector((0,0,0))-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
area((-9,1,9),5,1350,(1,.95,.88));area((4,11,7),7,520,(.80,.88,1));area((9,-8,6),3,170,(1,.97,.93),9)
fl=bpy.data.meshes.new('f');fl.from_pydata([(-40,-40,-.225),(40,-40,-.225),(40,40,-.225),(-40,40,-.225)],[],[(0,1,2,3)]);fo=bpy.data.objects.new('f',fl);C.objects.link(fo);fo.is_shadow_catcher=True
cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);C.objects.link(cam);sc.camera=cam;el=math.radians(40);D=40;tgt=Vector((.0,.0,.10));cam.location=tgt+Vector((math.cos(el)*math.sin(az)*D,-math.cos(el)*math.cos(az)*D,math.sin(el)*D));cam.rotation_euler=(tgt-cam.location).to_track_quat('-Z','Y').to_euler();cd.type='ORTHO';cd.ortho_scale=12.1;cd.clip_end=200
# --- nhịp
ss=lambda x:max(0,min(1,x))**2*(3-2*max(0,min(1,x)));io=lambda t,a,b:ss((t-a)/(b-a))
def pose(f):
    t=f/N*12;  # giây
    out_=lambda s,e:io(t,s,e)*(1-io(t,10.6,11.9));fl_=lambda ph:.022*math.sin(2*math.pi*(t/12*2+ph))
    for i,h in enumerate(a['h']): h.scale=(max(.0001,out_(.5+.45*i,1.2+.45*i)),1,1)
    q=out_(1.1,2.2);a['ans'].location.z=.30+.75*q+fl_(0);a['ans'].scale=(max(.001,q),)*3;a['ans'].hide_render=q<.004
    for i,o in enumerate(a['n']): q=out_(2.7+.32*i,3.5+.32*i);o.location.z=.26+.26*q+fl_(.2+i*.07)*.5*q;o.scale=(max(.001,q),max(.001,q),1);o.hide_render=q<.004
    for i,o in enumerate(a['l']): q=out_(3.1+.3*i,3.8+.3*i);o.data.bevel_factor_end=q;o.hide_render=q<.004
    q=out_(4.9,6.6);br.scale=(1,.25+.75*q,max(.004,q));q=out_(6.3,7.3);a['fix'].data.bevel_factor_end=q;a['fix'].hide_render=q<.004
    s=io(t,7.3,8.5)-.72*io(t,8.6,9.5);full=1.0-.18;a['scan'].location.y=.66-1.45*io(t,7.2,8.3)+.79*io(t,8.35,9.1);v=io(t,7.1,7.4)*(1-io(t,9.3,9.8));a['scan'].scale=(1,1,max(.001,v));a['scan'].hide_render=v<.01
    a['bad'].scale=(max(.0001,out_(8.9,9.4)),1,1);q=out_(9.0,10.0);a['rank'].location.z=.3+.7*q+fl_(.6);a['rank'].scale=(max(.001,q),)*3;a['rank'].hide_render=q<.004
    for i,n in enumerate(('brain','kaimei','zumen','protect')): q=out_(.0+2.2*i,.6+2.2*i);a['w'][n].data.bevel_factor_end=q;a['w'][n].hide_render=q<.004
    a['core'].location.z=.36+.05*math.sin(2*math.pi*t/12*3);face.rotation_euler=(math.pi/2,0,az+math.radians(13)*math.sin(2*math.pi*t/12*2))
R=sc.render;R.engine='CYCLES';R.resolution_x=W;R.resolution_y=int(W*.61)//2*2;R.film_transparent=True;R.image_settings.file_format='PNG';R.image_settings.color_mode='RGBA';cy=sc.cycles;cy.device='CPU';cy.samples=SPP;cy.use_denoising=True;cy.denoiser='OPENIMAGEDENOISE';cy.max_bounces=8;cy.transmission_bounces=6;cy.transparent_max_bounces=40;cy.caustics_reflective=False;cy.caustics_refractive=False;cy.sample_clamp_indirect=6;cy.use_adaptive_sampling=True;cy.adaptive_threshold=.03;cy.seed=7;R.use_persistent_data=True
sc.view_settings.view_transform='Khronos PBR Neutral'
for f in range(F0,F1,ST):
    if os.path.exists(f'{out}{f:03d}.png'): continue
    pose(f);R.filepath=f'{out}{f:03d}.png';bpy.ops.render.render(write_still=True)
