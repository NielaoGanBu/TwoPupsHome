"""Personal papers, shelf objects and snapshots. No external library or model."""
PRINTS={}
def photo_paper(slug,name,p,w,owner,rot=None):
    if slug not in PRINTS:
        source=R/'prints'/(slug+'.jpg')
        if not source.is_file():raise RuntimeError('First render the travel set with --postcards')
        im=bpy.data.images.load(str(source))
        im.pack()
        im.filepath='//prints/'+source.name
        m=bpy.data.materials.new('Print_'+slug)
        shader=m.node_tree.nodes.get('Principled BSDF')
        tex=m.node_tree.nodes.new('ShaderNodeTexImage')
        tex.image=im
        tex.location=(-530,320)
        m.node_tree.links.new(tex.outputs['Color'],shader.inputs['Base Color'])
        shader.inputs['Roughness'].default_value=.87
        shader.inputs['Specular IOR Level'].default_value=.114
        PRINTS[slug]=m
    h=w*17/24
    data=bpy.data.meshes.new(name+' paper')
    data.from_pydata([v((u*w,k*h,0)) for u,k in [(-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5)]],[],[(0,1,2,3)])
    data.materials.append(PRINTS[slug])
    uv=data.uv_layers.new()
    for j,uvs in enumerate(((0,0),(1,0),(1,1),(0,1))):uv.data[j].uv=uvs
    obj=link('Print_'+name,data,p,None)
    obj['owner']=owner;obj['negative']=slug
    if rot:
        obj.rotation_mode='QUATERNION';obj.rotation_quaternion=rot
    return obj

def photo_frame(slug,name,x,y,z,w,owner,finish=wood):
    h=w*17/24
    outer=.184*w
    # Slim bevel, ecru mount and an inner gilt fillet. Back lies against the wall.
    roundboard((x,y,z+.043),(w+outer,.093,h+outer),finish,.048,.018,q(X,pi/2))
    roundboard((x,y,z+.087),(w+outer*.675,.019,h+outer*.675),'fff5da',.023,.005,q(X,pi/2))
    box(x,y,z+.099,w+.019,.019+h,.009,'b98a52')
    photo_paper(slug,name,(x,y,z+.106),w,owner)
    for sx in [-1,1]:
        for sy in [-1,1]:front(x+sx*(w*.5+outer*.412),y+sy*(h*.5+outer*.414),z+.089,.011,.008,'efbd73')

def ticket(p,c,angle=0,floor=False,s=1):
    rot=(q(X,-pi/2) if floor else q(Y,0))@q(Z,angle)
    def at(x,y,z):
        vec=rot@v((s*x,s*y,s*z))
        return (p[0]+vec.x,p[1]+vec.z,p[2]-vec.y)
    cube(p,(.411*s,.213*s,.012),cream,.005,rot)
    cube(at(-.13,0,.009),(.043*s,.214*s,.007),c,.002,rot)
    for j in range(4):cube(at(-.164,.087-.057*j,.009),(.009*s,.031*s,.007),wood,.001,rot)
    for j in range(3):cube(at(.016,.043-.047*j,.008),((.138-j*.022)*s,.012*s,.007),wood,.001,rot)
    cyl(at(.13,-.024,.013),.035*s,.008,'e88b61',rot@q(X,pi/2))
    cyl(at(.13,-.024,.017),.023*s,.006,cream,rot@q(X,pi/2))

def small_camera(x,y,z,s=1):
    def plate(dx,dy,dz,a,b,d,c):
        cube((x+dx*s,y+dy*s,z+dz*s),(a*s,b*s,d*s),c,.029*s)
    plate(0,.168,0,.558,.378,.283,'293e45')
    plate(0,.319,0,.56,.116,.286,'e1c99d')
    plate(0,.039,0,.549,.055,.282,'c5ae87')
    plate(0,.381,0,.191,.061,.169,'48423b')
    for k in [-1,1]:
        disk(x+k*.178*s,y+.393*s,z,.057*s,.051*s,walnut)
    for j,(r,c) in enumerate([(.149,walnut),(.135,cream),(.119,ink),(.085,'34526a'),(.059,'162940')]):
        front(x+.012*s,y+.194*s,z+(.128+j*.027)*s,r*s,.045*s,c)
    front(x-.016*s,y+.228*s,z+.259*s,.022*s,.006*s,white)
    front(x+.199*s,y+.276*s,z+.149*s,.022*s,.016*s,rose)
    # Looped cotton wrist strap laid beside it.
    cord([(x+s*(.248+.078*sin(t*pi)+t*.23),y+s*(.293*(1-t)**2+.012),z+s*(.043+.29*sin(t*2*pi))) for t in [k/24 for k in range(25)]],.014*s,wood)
def shell_token(p,s,c=cream,tilt=0):
    x,y,z=p
    for k in range(-4,5):
        a=k*.221
        ball((x+s*.072*sin(a),y+s*.07*cos(a)*sin(tilt),z+s*.076*cos(a)*cos(tilt)),(s*.022,s*.027,s*(.092-.006*abs(k))),c if k%2==0 else 'f7cea7',q(X,-tilt)@q(Y,a),16)
def souvenir(x,y,z,s=1):
    disk(x,y+.03*s,z,.196*s,.066*s,navy)
    for j in range(5):
        r=.14-j*.013
        cyl((x,y+s*(.066+(j+.5)*.121),z),r*s,s*.123,red if j%2==0 else chalk,t=(r-.013)/r)
    disk(x,y+.678*s,z,.116*s,.041*s,navy)
    disk(x,y+.762*s,z,.071*s,.132*s,'ffedaa')
    for k in range(6):
        a=k*pi/3;disk(x+.073*s*cos(a),y+.762*s,z+.073*s*sin(a),.009*s,.144*s,navy)
    disk(x,y+.879*s,z,.105*s,.104*s,rose,.057)
    orb(x,y+.943*s,z,.021*s,gold)
    for j in (0,2,4):front(x,y+(.129+j*.121)*s,z+s*(.133-j*.013),s*.023,s*.021,navy)

def suitcase(x,y,z,s,turned=0):
    # Local transform applied at the end, wholly separable for cutaways.
    roundboard((0,.321,0),(.865,.378,.628),'af6440',.083,.031,q(X,pi/2))
    for k in (-1,1):
        box(k*.26,.322,0,.063,.646,.393,light,.029)
        box(k*.26,.442,.202,.095,.069,.026,'d8a057')
        box(k*.26,.442,.219,.054,.031,.016,walnut)
        for zz in (-1,1):
            for yy in (.069,.578):ball((k*.379,yy,.159*zz),(.065,.062,.041),walnut,n=16)
    cord([(-.113,.624,0),(-.113,.704,0),(-.084,.731,0),(.081,.731,0),(.113,.704,0),(.113,.621,0)],.022,walnut)
    front(-.073,.325,.192,.105,.012,'5d9aa6')
    front(-.091,.352,.201,.036,.01,cream)
    cube((.119,.247,.198),(.153,.096,.011),cream,.003,q(Z,.234))
    for k in range(3):box(.115,.223+k*.016,.207,.083,.006,.004,wood,.001)
    stage('Cut_Suitcase',(x,y,z),q(Y,turned)).scale=(s,s,s)

def daisy(x,y,z,s=1,c=chalk):
    for j in range(9):
        a=j*2*pi/9
        ball((x+.111*s*cos(a),y+.111*s*sin(a),z),(.077*s,.037*s,.024*s),c,q(Z,a),14)
    front(x,y,z+.024*s,.059*s,.033*s,gold)
def small_paw(x,y,z,s,c,a=0):
    for u,w,r in [(0,.024,.079),(-.083,-.047,.028),(0,-.089,.033),(.083,-.047,.028)]:
        ball((x+s*(u*cos(a)+w*sin(a)),y,z+s*(w*cos(a)-u*sin(a))),(r*s,.003,r*.82*s),c,q(Y,a),16)

def travel_wall():
    # Bedroom partition seen from the lounge.
    x1,x2=7.182,8.996
    for xx in [6.519+i*.314 for i in range(11)]:
        box(xx,.662,-1.242,.034,1.248,.051,'e9b887')
    box(8.178,1.311,-1.235,3.598,.066,.074,light)
    photo_frame('tide','Coast',x1,2.302,-1.252,1.342,'Cut_Gallery',walnut)
    photo_frame('train','Rail',x2,2.608,-1.252,1.043,'Cut_Gallery','a05e3b')
    photo_frame('snow','Hill',x2,1.708,-1.252,.901,'Cut_Gallery','478583')
    ticket((6.873,1.519,-1.196),rose,.146)
    ticket((7.154,1.553,-1.165),teal,-.131)
    front(7.081,1.628,-1.132,.037,.052,rose)
    # Dried wildflower pinned under a strip of paper tape.
    for j in range(3):
        dx=.085*(j-1)
        cord([(8.09,1.56,-1.199),(8.129+dx*.68,1.89,-1.166),(8.153+dx,2.069-.073*(j%2),-1.154)],.009,'8b8857')
        daisy(8.153+dx,2.069-.073*(j%2),-1.153,.307,'f6c269' if j%2 else chalk)
    cube((8.129,1.797,-1.127),(.259,.078,.018),'df9965',.005,q(Z,-.253))
    # Tiny warm bulbs on a curved cotton cord.
    def wire(u):return 6.246+3.645*u,3.312-.203*sin(u*pi),-1.144
    cord([wire(j/36) for j in range(37)],.009,walnut)
    for j in range(11):
        x,y,z=wire((j+.5)/11)
        rod((x,y,z),(x,y-.074,z),.013,wood)
        orb(x,y-.09,z,.046,'ffedaa')
    stage('Cut_Gallery',(0,0,0))
    # The front of the console is half open to the room, with correspondence tucked below.
    legs(8.48,0,-.767,1.183,.281,.241,.046,walnut)
    roundboard((8.48,.213,-.767),(2.713,.113,.801),oak,.076)
    roundboard((8.48,.939,-.767),(2.821,.106,.884),light,.075,.034)
    for x in [7.16,7.983,8.912,9.796]:
        box(x,.554,-.771,.066,.719,.783,oak)
    box(8.483,.564,-1.123,2.63,.677,.044,wood)
    for n,xx in enumerate([7.567,9.348]):
        for j in range(3):
            box(xx,.326+j*.128,-.746,.611,.099,.465,[sage,navy,peach][j])
            box(xx,.326+j*.128,-.508,.289,.041,.013,cream)
        d=2*n-1
        with fitting('Door_Console'+str(n),(xx+d*.383,.558,-.389),'Cut_Console','hinge',d*1.26,'纪念品柜'):
            box(xx,.558,-.389,.762,.564,.073,'ebaf77')
            for i in range(9):box(xx+(i-4)*.075,.555,-.343,.018,.469,.023,'dda16d')
            front(xx-.29*d,.611,-.32,.056,.073,walnut)
    for j in range(3):
        roundboard((8.439,.328+.127*j,-.719),(.735-.061*j,.119,.476),[navy,rose,sage][j],.035)
        box(8.442,.33+.127*j,-.472,.383,.044,.022,cream)
    small_camera(8.535,1.006,-.685,.91)
    souvenir(9.428,.997,-.729,.845)
    shell_token((9.093,1.027,-.557),.839)
    shell_token((9.281,1.029,-.612),.535)
    for j in range(2):
        box(7.538,1.044+j*.091,-.708,.57,.081,.401,[navy,'c37550'][j])
    shell_token((7.51,1.224,-.718),1.217,cream,.235)
    stage('Cut_Console',(0,0,0))
