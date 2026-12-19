exec((R/'windows.py').read_text(encoding='utf-8-sig'))
exec((R/'keepsake_models.py').read_text(encoding='utf-8-sig'))
exec((R/'joinery.py').read_text(encoding='utf-8-sig'))
# Garden cottage. Wall segments are separate objects for view cutaways.
def section(name,x=0,z=0):
    a=merge(None,name)
    a.location=v((x,0,z));return a
def side(name,x,z):
    a=section(name,x,z);a.rotation_euler.z=pi/2
def span(l,r,y,h,z,c,w=.179):
    if r-l>.001:box((l+r)*.5,y,z,r-l,h,w,c,.013)
def wall(l,r,z,c='ffedce',h=3.48):
    span(l,r,h/2,h,z,c)
    span(l,r,h,.086,z,light,.22)
    span(l,r,.108,.221,z,oak,.217)
    span(l,r,.233,.033,z,light,.234)
def bay(l,r,x,w,z,c='ffedce',bottom=.91):
    a=x-w/2;b=x+w/2
    wall(l,a,z,c);wall(b,r,z,c)
    span(a,b,bottom/2,bottom,z,c)
    span(a,b,3.258,.446,z,c)
    span(a,b,3.48,.086,z,light,.22)
    span(a,b,.106,.22,z,oak,.218)
    span(a,b,bottom,.126,z+.067,light,.432)
    span(a,b,3.014,.102,z,oak,.262)
    mid=(bottom+3)/2
    scene_kind=0 if c in (tile,'d7ede0') else int(abs(x*10+bottom)+.5)%6+1
    view_beyond(a,b,bottom,z,scene_kind)
    span(a,b,mid,3-bottom,z+.018,gl,.019)
    for k in range(5):
        box(a+k*w/4,mid,z+.058,.083 if k%2==0 else .044,3.02-bottom,.104,white)
    span(a,b,2.472,.059,z+.074,white,.11)
    if z==0 and abs(x-4.01)<.001 and c=='ffebcb':
        # Slim Roman shade above the pastry trolley. Nothing projects into
        # the pantry leaf, even when viewed from the far end of the kitchen.
        for j in range(4):
            box(x,2.973-j*.106,z+.163,w+.12,.112,.086,['f7dbb7','fff1cf'][j%2],.027)
        rod((x-w*.5+.031,2.947,z+.163),(x-w*.5+.031,2.079,z+.172),.01,oak)
        orb(x-w*.5+.031,2.053,z+.172,.029,wood)
    else:drapes(x,w,bottom,z,'fff2d6' if c!='ffe2ca' else 'fff0cc')
def passage(l,r,x,w,z,c):
    a=x-w*.5;b=x+w*.5
    wall(l,a,z,c);wall(b,r,z,c)
    span(a,b,3.186,.584,z,c)
    span(a,b,3.475,.087,z,light,.22)
    span(a-.123,b+.123,2.879,.153,z,oak,.25)
    for xx in [a,b]:
        box(xx,1.414,z,.128,2.837,.26,light)
        box(xx,.204,z,.164,.401,.281,oak)
def entrance():
    # The west façade stays in the house. Pivot the original wreath panel on
    # the exterior brass knuckle so the slab clears the moulding on opening.
    socket=layout['sockets']['door']
    x,_,z=socket['at']
    passage(-1.62,1.62,0,socket['width'],0,'ffe4bd')
    box(0,.01,0,1.75,.032,.334,oak,.012)
    box(0,.024,-.119,1.709,.008,.047,gold,.003)
    for y in (.319,1.406,2.48):
        box(-.922,y,-.136,.164,.147,.024,wood,.007)
        cyl((-.868,y,-.148),.031,.198,gold)
    side('Cut_Door',x,z)
    # Two low sandstone courses form a stoop even before the lawn arrives.
    # Its flat, clear centre lines up with the exterior stepping stones.
    roundboard((x-.507,-.088,z),(1.153,.182,2.142),'a06548',.092,.023)
    roundboard((x-.516,.008,z),(1.117,.028,2.105),'efd0a2',.079,.009)
    for s in (-1,1):
        box(x-.581,.024,z+s*.924,.911,.005,.037,'cc9260',.002)
    section('EntrySill')
    box(0,1.406,0,1.716,2.728,.113,teal,.037)
    for xx in [-.369,.369]:
        box(xx,.557,.065,.644,.843,.078,'387c73')
        box(xx,.557,.111,.56,.75,.047,'70b198')
    box(0,1.89,.089,1.418,1.353,.068,cream)
    for i in [-1,1]:
        for j in [-1,1]:box(i*.334,1.885+j*.311,.134,.591,.541,.037,gl)
    box(.684,1.127,.123,.101,.314,.063,wood)
    orb(.68,1.13,.206,.087,gold)
    ring((0,1.921,.19),.367,.367,.058,pine,True)
    for i in range(16):
        a=2*pi*i/16
        ball((.369*cos(a),1.92+.369*sin(a),.22),(.081,.136,.056),[sage,pine][i%2],q(Z,a+.51))
        if i%3==0:orb(.368*cos(a),1.92+.368*sin(a),.285,.049,rose)
    for k in (-1,1):ball((k*.109,1.572,.304),(.14,.087,.049),red,q(Z,k*.359))
    orb(0,1.58,.342,.061,rose)
    # Garden face, including the matching handle, mail slot and four lights.
    for xx in (-.37,.37):
        box(xx,.519,-.065,.645,.751,.048,'397e72')
        box(xx,.519,-.093,.549,.668,.035,'73b99e')
    box(0,1.89,-.067,1.418,1.353,.055,cream)
    for i in (-1,1):
        for j in (-1,1):
            box(i*.334,1.885+j*.311,-.11,.591,.541,.035,'92c6c4',.012)
            rod((i*.334-.152,1.885+j*.311-.106,-.132),
                (i*.334+.052,1.885+j*.311+.112,-.132),.012,'cdf1df')
    box(0,1.04,-.073,.684,.151,.069,gold,.025)
    box(0,1.053,-.108,.586,.049,.014,walnut,.007)
    box(.684,1.127,-.096,.101,.314,.063,wood)
    orb(.68,1.13,-.182,.087,gold)
    hinge=(-.868,0,-.148)
    panel=pivot_mesh('Door_Entry',hinge)
    panel.data.transform(Matrix.Rotation(pi/2,4,'Z'))
    panel.location=v((x+hinge[2],0,z-hinge[0]))
    panel['entryLeaf']=True
    panel['owner']='Cut_Door'
    panel['travel']=1.687
    panel['caption']='入户门'
# Larger square footprint. The south wing has its own foundation, glazing
# and a sheltered gallery. Plank pitch is unchanged across every door.
PLAN=layout['plan']
box(0,-.323,1.8,20.59,.367,18.212,'965638',.158)
roundboard((0,-.183,1.8),(20.593,.084,18.215),oak,.188,.026)
roundboard((0,-.139,1.8),(20.522,.038,18.155),'f1c082',.151,.015)
box(0,-.094,1.8,20.418,.126,18.025,light,.055)
for row in range(32):
    x=-10
    while x<9.999:
        b=min(10,x+(random.uniform(1,3.7) if x==-10 else 4.13))
        box((x+b)/2,-.043,-6.725+row*.55,b-x-.006,.083,.545,random.choice(['eed3b2','f4d9bb','f5dbbc','f3d4b0','eecdad']),.004)
        x=b
parquet=section('Parquet')
parquet['layoutVersion']=layout['version']
parquet['layoutHash']=layout_digest()
# Persist the shared layout for external tools and directly inspectable GLB builds.
parquet['layoutData']=json.dumps(layout,ensure_ascii=True,separators=(',',':'))
bay(-10.12,-.36,-4.24,2.174,-7.077,'fff0d2',1.131)
section('Cut_BackKitchen')
bay(-.36,3.05,.602,1.205,-7.077,'d7ede0',2.061)
section('Cut_BackBath')
bay(3.05,10.12,6.31,3.157,-7.077,'ffe2ca',1.23)
section('Cut_BackBed')
for j,(a,b,x,w) in enumerate([(-7,-2.5,-4.01,1.529),(-2.5,1.144,-.69,1.976),(4.384,4.84,0,0),(4.84,10.6,7.791,3.419)]):
    if not w:wall(-b,-a,0,'ffe5c5')
    else:bay(-b,-a,-x,w,0,'ffebcb' if j!=3 else 'd7ede0',1.129 if j!=3 else 1.017)
    side('Cut_Left'+str(j),-10.08,0)
entrance()
for j,(a,b) in enumerate([(-7,-.458),(-.458,2.69),(2.69,7.324),(7.324,10.6)]):
    if j==0:wall(a,b,0,'ffdfc8')
    else:bay(a,b,(a+b)*.5,(b-a)*.696,0,'ffe5ca',1.068 if j<3 else .443)
    o=section('Cut_Right'+str(j),10.08,0);o.rotation_euler.z=-pi/2
for j,(l,r) in enumerate([(-10,-3.18),(-3.18,.619),(.619,4.495),(4.495,7.816),(7.816,10)]):
    x=(l+r)*.5
    if j in (2,3):continue
    bay(l,r,x,(r-l)*.777,0,'ffedcf',1.173 if j==0 else .531)
    o=pivot_mesh('Cut_Front'+str(j),(x,0,0));o.location=v((x,0,10.68));o.rotation_euler.z=pi
observatory_bay()
for x,n,z1 in [(-.36,-6,-2.5),(3.052,3,-.458)]:
    wall(-z1,7,0,'d9eddf' if x<0 else 'ffdfc8')
    side('Cut_Partition'+str(n),x,0)
passage(-.36,3.05,1.677,1.814,-2.48,'d8e9db')
section('Cut_BathEntry')
passage(2.971,6.29,4.864,2.55,-.491,'ffe0c5')
section('Cut_BedEntry')
wall(6.29,10,-.491,'ffe0c5')
section('Cut_BedWall')
travel_wall()
# Overhead rails and folded sliding doors remain on the outside of the openings.
for x,z,offset,w,colour,key in [(1.677,-2.48,-1.321,2.87,teal,'Bath'),(4.864,-.491,1.567,3.62,oak,'Bed')]:
    box(x,3.063,z-.146,w,.071,.087,wood)
    for i in (0,1):
        xx=x+offset+(-1 if offset>0 else 1)*.058*i
        zz=z-.184-.074*i
        box(xx,1.467,zz,.563,2.875,.069,colour if key=='Bath' else oak)
        for j in range(5):box(xx,1.076+j*.375,zz+.036,.478,.317,.015,mint if key=='Bath' else cream)
        box(xx,1.038,zz-.054,.04,.294,.061,walnut)
    section('Cut_'+key+'Slider')
# Available in all views with a higher wall removed.
exec((R/'corners.py').read_text(encoding='utf-8-sig'))
# The bay lounge and side table are drawn in upholstery.py
# bedding storage
wardrobe()
# Two tiny framed views beside the bedroom curtains.
photo_frame('snow','Bedside',3.782,2.177,-6.983,.758,'Cut_Prints',wood)
for k in (-1,1):
    cord([(3.782,2.989,-6.931),(3.782+k*.335,2.546,-6.933)],.012,wood)
front(3.782,2.99,-6.926,.039,.03,walnut)
section('Cut_Prints')


# Full-height pantry, oven, clock and working surfaces live in kitchen.py now.
