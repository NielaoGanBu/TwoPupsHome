"""两只的家 | parametric art atelier. Design space is Y up, +Z towards the viewer."""
import bpy, bmesh, math, random, os, sys, json, hashlib
from math import sin,cos,pi,sqrt
from mathutils import Vector, Matrix, Quaternion
from pathlib import Path
R=Path.cwd()
layout=json.loads((R/'layout.json').read_text('utf-8-sig'))
KITCHEN=layout['kitchen']; DINING=layout['dining']; MARKS=layout['anchors']
def layout_digest():
    raw=json.dumps(layout,ensure_ascii=True,sort_keys=True,separators=(',',':')).encode()
    return hashlib.sha256(raw).hexdigest()
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
S=bpy.context.scene
random.seed(83)
mats={}; geo={}; groups={}; parent=None
def v(p): return Vector((p[0],-p[2],p[1]))
def q(axis,a):return Quaternion(v(axis),a)
X=(1,0,0); Y=(0,1,0); Z=(0,0,1)
def mat(c):
    if c not in mats:
        m=bpy.data.materials.new('Glass' if c=='bce4ed' else 'Ink_'+c)
        bs=m.node_tree.nodes.get('Principled BSDF')
        col=[((int(c[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4)]+[1.]
        bs.inputs['Base Color'].default_value=col
        bs.inputs['Roughness'].default_value=.78
        m.diffuse_color=col
        if c in ('bce4ed','ffedaa'):
            bs.inputs['Emission Color'].default_value=col
            bs.inputs['Emission Strength'].default_value=.32
        if c=='bce4ed':
            bs.inputs['Alpha'].default_value=.147
            m.diffuse_color=(col[0],col[1],col[2],.147)
        if c in ('92cfe1','ffe7a2'):
            bs.inputs['Emission Color'].default_value=col
            bs.inputs['Emission Strength'].default_value=.51
        mats[c]=m
    return mats[c]
def link(name,data,p,par):
    o=bpy.data.objects.new(name,data);S.collection.objects.link(o)
    o.location=v(p)
    if par:
        o.parent=par
        o.location-=Vector(par['origin'])
    return o
def joint(name,p,par=None):
    a=link(name,None,p,par);a['origin']=v(p);a.empty_display_size=.08
    return a
def mesh(key,builder):
    if key not in geo:
        m=bpy.data.meshes.new(str(key)[:55]);bm=bmesh.new()
        builder(bm)
        bm.normal_update()
        bm.to_mesh(m);bm.free();geo[key]=m
    return geo[key]
def obj(g,p,d,c,rot=None):
    o=link('part',g,p,parent)
    o.scale=(d[0],d[2],d[1])
    if rot:
        o.rotation_mode='QUATERNION';o.rotation_quaternion=rot
    if len(g.materials)==0:g.materials.append(mat(c))
    o.material_slots[0].link='OBJECT';o.material_slots[0].material=mat(c)
    groups.setdefault(parent,[]).append(o)
    return o
def cube(p,d,c,r=.02,rot=None):
    r=min(r,min(d)*.49)
    def make(b):
        bmesh.ops.create_cube(b,size=1)
        bmesh.ops.scale(b,vec=(d[0],d[2],d[1]),verts=b.verts[:])
        if r:
            bmesh.ops.bevel(b,geom=b.edges[:],offset=r,segments=7 if r>.06 else 4 if r>.019 else 2,affect='EDGES')
            b.normal_update()
            for f in b.faces:f.smooth=max(abs(k) for k in f.normal)<.9999
    return obj(mesh(('box',tuple(d),r),make),p,(1,1,1),c,rot)
def ball(p,d,c,rot=None,n=28):
    if n>8 and max(d)<.12:n=min(n,16)
    elif n>8:n=max(n,20)
    def make(b):
        bmesh.ops.create_uvsphere(b,u_segments=n,v_segments=n//2+2,radius=1)
        for f in b.faces:f.smooth=True
    return obj(mesh(('ball',n),make),p,d,c,rot)
def cyl(p,r,h,c,rot=None,t=1,n=24):
    if n>=20:n=max(n,96 if r>.55 else 40 if r>.16 else 24)
    def make(b):
        bmesh.ops.create_cone(b,cap_ends=True,segments=n,radius1=1,radius2=t,depth=1)
        for f in b.faces:f.smooth=len(f.verts)==4
    return obj(mesh(('cyl',n,t),make),p,(r,h,r),c,rot)
def rod(a,b,r,c,t=1,n=12):
    return cyl((Vector(a)+Vector(b))/2,r,(v(a)-v(b)).length,c,v(Y).rotation_difference(v(b)-v(a)),t,n)
def line(pts,r,c,round=True):
    for a,b in zip(pts,pts[1:]):rod(a,b,r,c,n=8)
    for a in pts if round else pts[1:-1]:ball(a,(r,r,r),c,n=8)
def ring(p,a,b,r,c,vertical=False):
    cord([(p[0]+a*cos(i*pi/20),p[1]+(b*sin(i*pi/20) if vertical else 0),p[2]+(0 if vertical else b*sin(i*pi/20))) for i in range(40)],r,c,closed=True)
def merge(par,name):
    parts=groups.pop(par,[])
    if not parts:return
    # bake local transforms into a single editable mesh per part
    bm=bmesh.new(); mm=[]; idx={}
    center=Vector(par['origin']) if par else Vector()
    for o in parts:
        m=o.material_slots[0].material
        if m not in idx:idx[m]=len(mm);mm.append(m)
        g=o.data
        transform=Matrix.LocRotScale(o.location,o.rotation_quaternion,o.scale)
        vs=[bm.verts.new(transform@a.co) for a in g.vertices]
        for poly in g.polygons:
            face=bm.faces.new([vs[k] for k in poly.vertices]);face.material_index=idx[m];face.smooth=poly.use_smooth
        bpy.data.objects.remove(o,do_unlink=True)
    g=bpy.data.meshes.new(name);bm.to_mesh(g);bm.free()
    for m in mm:g.materials.append(m)
    a=link(name,g,(0,0,0),par);a.location=(0,0,0)

    return a

ink='302125'; chalk='fffaf0'; white='fffdf7'; blush='fb9987'; red='ed574e'; honey='f1bd75'
exec((R/'craft.py').read_text(encoding='utf-8-sig'))
exec((R/'plush.py').read_text(encoding='utf-8-sig'))
bai=dog(False);jin=dog(True)
print('Characters ready',flush=True)


# Architecture and housewares
oak='cf8752'; wood='a76040'; light='efbc82'; walnut='754434';cream='fff1cd';peach='f69c76';gold='ffbd48'; teal='4e9d96';sage='91b99a';pine='356d59';mint='bddfc6';blue='79b6ce'; navy='395673';rose='d85d5b';pink='ffb7a9'; tile='d9eddd';gl='bce4ed'
def box(x,y,z,w,h,d,c,r=.02):return cube((x,y,z),(w,h,d),c,r)
def disk(x,y,z,r,h,c,t=1):return cyl((x,y,z),r,h,c,t=t)
def orb(x,y,z,r,c):return ball((x,y,z),(r,)*3,c)
def front(x,y,z,r,d,c):return cyl((x,y,z),r,d,c,q(X,pi/2))
def legs(x,y,z,w,d,h,r,c):
    for i in [-1,1]:
        for j in [-1,1]:
            rod((x+i*w,y,z+j*d),(x+i*(w-.06),y+h,z+j*(d-.06)),r,c,1.26)
def plant(x,y,z,s,c=peach,flowers=False):
    disk(x,y+.17*s,z,.185*s,.34*s,c,1.29)
    disk(x,y+.311*s,z,.252*s,.072*s,c)
    disk(x,y+.351*s,z,.207*s,.012*s,walnut)
    for i in range(8):
        a=i*2.4
        vec=Vector((cos(a)*.32,.31+(i%4)*.148,sin(a)*.32))*s
        p=Vector((x,y+.33*s,z))
        rod(p,p+vec,.014*s,pine,n=6)
        ball(p+vec*.86,(.115*s,vec.length*.45,.067*s),[pine,sage,'69a059','87bd68'][i%4],v(Y).rotation_difference(v(vec)),12)
        if flowers and i%2:
            for j in range(5):
                orb(*(p+vec*1.23+Vector((.071*cos(j*1.257),.071*sin(j*1.257),0))*s),.058*s,white if i%3 else pink)
            orb(*(p+vec*1.23+Vector((0,0,.04))*s),.047*s,gold)
def books(x,y,z,n):
    for i in range(n):
        h=random.uniform(.34,.52);w=random.uniform(.068,.132)
        box(x+w/2,y+h/2,z,w,h,.289,random.choice([rose,cream,sage,navy,blue,peach,gold]),.009)
        box(x+w/2,y+h*.76,z+.148,w*.8,.024,.008,cream)
        x+=w+.012
def printart(x,y,z,s,theme=0):
    box(x,y,z,s,.98*s,.082,wood)
    box(x,y,z+.041,.91*s,.89*s,.02,white)
    box(x,y,z+.054,.78*s,.765*s,.01,[mint,'ffdfae',blue][theme])
    front(x+.13*s,y+.168*s,z+.066,.111*s,.01,[peach,rose,cream][theme])
    for k in [-1,1]:
        ball((x+.138*s*k,y-.184*s+k*.022*s,z+.077+.009*k),(.243*s,.144*s,.014),[teal,pine,sage][theme+k-1],q(Z,-k*.29))
def lamp(x,y,z,s):
    disk(x,y+.035*s,z,.227*s,.07*s,wood)
    disk(x,y+.27*s,z,.038*s,.47*s,oak)
    orb(x,y+.48*s,z,.106*s,'ffedaa')
    disk(x,y+.57*s,z,.305*s,.29*s,'ffedaa',.62)
    disk(x,y+.43*s,z,.312*s,.029*s,light)
def mug(x,y,z,c,s=1):
    disk(x,y+.116*s,z,.111*s,.232*s,c)
    disk(x,y+.233*s,z,.093*s,.006*s,walnut)
    ring((x+.12*s,y+.131*s,z),.069*s,.072*s,.017*s,c,True)
if '--postcards' in sys.argv:
    exec((R/'postcards.py').read_text(encoding='utf-8-sig'))
    sys.exit(0)
exec((R/'house.py').read_text(encoding='utf-8-sig'))
# Bedroom, built-in headboard, pillows and bedside library
box(4.55,.294,-2.65,3.37,.31,3.81,oak,.108)
legs(4.55,0,-2.65,1.49,1.75,.274,.094,wood)
box(4.55,.53,-2.65,3.25,.30,3.70,white,.14)
box(4.55,.731,-4.52,3.39,1.17,.147,wood,.073)
box(4.55,.883,-4.416,3.18,.723,.148,'e49866',.072)
for x in [3.76,5.34]:
    plushpad((x,.784,-3.856),(1.356,.252,.857),white,.231,'f6be9e',dent=.027)
    for k in [-1,1]:
        cord([(x+.526*k,.822+.049*cos(j*.152),-3.86+.379*sin(j*.152))for j in range(-10,11)],.009,pink if x<4 else sage)
for x in [2.508,6.533]:
    box(x,.36,-4.07,.695,.64,.712,light,.047)
    box(x,.69,-4.07,.721,.09,.763,oak)
    box(x,.492,-3.713,.594,.243,.042,cream)
    orb(x,.498,-3.662,.043,wood)
lamp(2.508,.74,-4.07,.92);plant(6.533,.74,-4.07,.81,teal,True)

box(3.73,1.56,-4.476,.611,.12,.46,light)
for i in [-1,1]:
    box(3.73+i*.213,1.413,-4.474,.054,.23,.129,wood)
# round alarm clock
front(3.73,1.82,-4.39,.19,.122,rose);front(3.73,1.82,-4.322,.16,.02,cream)
line([(3.63,1.86,-4.3),(3.73,1.82,-4.3),(3.77,1.911,-4.3)],.013,walnut)
for i in [-1,1]:orb(3.73+.133*i,1.978,-4.39,.074,rose)
# braided oval bedside rug
for i,c in enumerate([peach,cream,pink,cream]):
    cyl((4.52,.008+i*.006,-.286),1,.012,c,n=56).scale=(1.556-.097*i,.442-.048*i,.012)
section('Cut_Bed',2,-2)

exec((R/'kitchen.py').read_text(encoding='utf-8-sig'))
# Washroom tiled wet area
for i in range(8):
    for j in range(8):
        x=-6.792+.416*i
        box(x,.00,-4.799+.405*j,.409,.026,.399,['b8d7cf','cee6d8'][(i+j)%2],.006)
section('BathTile',-3,-2)
for i in range(8):
    for j in range(5):
        # Stop the tiled splashback at the sill of the high bathroom window.
        x=-6.792+.416*i
        if j==4 and x< -5.477:continue
        box(x,.202+.405*j,-4.972,.409,.399,.064,'cbebdf' if j<4 else 'e8f5ea',.006)
section('Cut_BathTile',-3,-2)
box(-6.024,.045,-3.71,1.77,.059,2.267,white)
disk(-6.575,.084,-4.596,.091,.013,navy)
section('Tray',-3,-2)
cord([(-6.182,.673,-4.812),(-6.182,2.41,-4.812),(-6.182,2.52,-4.702),(-6.182,2.52,-4.062),(-6.182,2.396,-4.062)],.039,teal)
disk(-6.182,2.385,-4.062,.271,.104,teal,1)
disk(-6.182,2.328,-4.062,.242,.023,cream)
for k in [-1,1]:front(-6.182+k*.169,.912,-4.83,.079,.148,[blue,peach][(k+1)//2])
section('Cut_Spray',-3,-2)
# Washstand doors use their world hinges, aligned with the offset bathroom.
front_case(-4.436,.043,-4.05,1.223,.862,.88,light)
for i in [-1,1]:
    for n in (0,1):
        roundboard((-4.436+i*.292,.177+n*.162,-4.354),(.476,.145,.44),[mint,white][n],.102,.046)
    with fitting('Door_Bath'+str((i+1)//2),(-7.436+i*.571,.486,-6.018),'Cut_Bath','hinge',i*1.409,'盥洗柜'):
        box(-7.436+i*.292,.486,-6.018,.553,.745,.076,cream)
        orb(-7.436+i*.094,.663,-5.956,.038,wood)
box(-4.436,.951,-4.49,1.319,.124,.999,white,.061)
disk(-4.436,1.072,-4.385,.321,.156,white,1.25)
disk(-4.436,1.152,-4.385,.346,.009,'acd6dc')
tap(-4.436,1.007,-4.796)
section('Cut_Bath',-3,-2)
front(-4.436,2.014,-4.893,.566,.11,wood);front(-4.436,2.014,-4.824,.504,.035,'c1e2df')
section('Cut_Mirror',-3,-2)
for i in range(3):
    x=-5.701+i*.207
    disk(x,.237,-4.613,.083,.323,[gold,peach,sage][i]);disk(x,.421,-4.613,.045,.073,cream)
box(-6.954,1.563,-2.236,.179,.063,.985,wood)
box(-6.844,1.239,-2.249,.098,.697,.662,peach)
box(-6.781,1.011,-2.249,.029,.049,.652,white)
section('Cut_Hooks',-3,-2)
roundboard((-4.506,.026,-2.453),(1.234,.027,.749),teal,.113)
section('BathMat',-3,-2)
exec((R/'upholstery.py').read_text(encoding='utf-8-sig'))
exec((R/'harmonies.py').read_text(encoding='utf-8-sig'))
# tall ficus at front left
plant(*MARKS['plant'],1.494,peach,True)
section('Cut_Ficus')

exec((R/'details.py').read_text(encoding='utf-8-sig'))
# The same small stitched toy appears in Blender, GLB and the game.
exec((R/'toy.py').read_text(encoding='utf-8-sig'))
exec((R/'workroom.py').read_text(encoding='utf-8-sig'))
exec((R/'trails'/'props.py').read_text(encoding='utf-8-sig'))
exec((R/'floorplan.py').read_text(encoding='utf-8-sig'))
exec((R/'neighborhood.py').read_text(encoding='utf-8-sig'))
# game runtime contains its own action mixer
exec((R/'pocket_light.py').read_text(encoding='utf-8-sig'))
print('Exporting...',flush=True)
exec((R/'export_home.py').read_text(encoding='utf-8-sig'))
exec((R/'studio.py').read_text(encoding='utf-8-sig'))



