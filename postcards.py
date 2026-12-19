"""An original miniature travel set. Render from atelier.py -- --postcards."""
out=R/'prints'
out.mkdir(exist_ok=True)
setup_cycles(26)
S.render.resolution_x=1152
S.render.resolution_y=816
S.render.image_settings.file_format='JPEG'
S.render.image_settings.quality=96
S.world=bpy.data.worlds.new('Milk glass');S.world.color=(.76,.81,.91)
S.view_settings.look='AgX - Medium High Contrast'
def studioLight(name,at,w,size,rgb):
    bpy.ops.object.light_add(type='AREA',location=v(at))
    o=bpy.context.object;o.name=name
    o.rotation_euler=(v((0,.65,-.33))-o.location).to_track_quat('-Z','Y').to_euler()
    o.data.shape='DISK';o.data.size=size;o.data.energy=w;o.data.color=rgb
    return o
sun=studioLight('Morning',(-3.5,5,3.7),405,4.4,(1,.87,.74))
bounce=studioLight('Rebound',(3.3,3.9,-2.5),305,3.5,(.87,.97,1))
bpy.ops.object.camera_add(location=v((0,2.2,9)))
cam=bpy.context.object
cam.data.type='ORTHO';S.camera=cam

def spin(o,rotation):
    o.rotation_mode='QUATERNION'
    o.rotation_quaternion=rotation

def actor(key,x,z,yaw,tilt,arms,ear=0,smile=False,wink=False):
    global parent
    o=bai if key=='B_' else jin
    o.location=v((x,.004,z))
    spin(o,q(Y,yaw))
    def bone(name):return bpy.data.objects[key+name]
    spin(bone('Head'),q(Z,tilt)@q(X,-.092))
    for idx,letter in enumerate('LR'):
        sign=idx*2-1
        spin(bone('Arm'+letter),q(Z,sign*arms[idx])@q(X,-.39))
        spin(bone('Ear'+letter),q(Z,ear*sign))
        e=bone('Eye'+letter)
        close=wink and (idx==(0 if key=='B_' else 1))
        for part in e.children:part.hide_render=bool(close)
        if close:
            parent=bone('Head')
            cord([(sign*.189+.045*cos(a*pi/12),1.053+.024*sin(a*pi/12),.435-.016*sign*cos(a*pi/12)) for a in range(13)],.011,ink)
            parent=None
    if smile:
        parent=bone('Head')
        ball((0,.94,.442),(.076,.072,.014),ink,q(X,.17))
        ball((0,.919,.456),(.049,.031,.009),'ff8490',q(X,.17))
    if bone('Head') in groups:merge(bone('Head'),key+'Moment')
    parent=None
    return o

def photo(slug,aim=1.045,scale=4.23,angle=.132):
    merge(None,'Location')
    target=v((0,aim,0));cam.location=target+v((0,sin(angle)*9,cos(angle)*9))
    cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.ortho_scale=scale
    S.render.filepath=str(out/(slug+'.jpg'))
    bpy.ops.render.render(write_still=True)
    # Keep the same sculpt for every photograph. Only the set, expression and posing change.
    for part in list(S.objects):
        if part.name.startswith(('Location','J_Moment','B_Moment')):bpy.data.objects.remove(part,do_unlink=True)

def sky(c):
    box(0,1.8,-5.9,12,8,.09,c)
def cloud(x,y,z,r):
    for k in [-1,0,1]:
        ball((x+.54*r*k,y-.049*abs(k),z),(.62*r,(.44-.17*abs(k))*r,.093),chalk,n=32)
def gull(x,y,z,s):
    for k in [-1,1]:
        cord([(x+k*s*u/18,y+s*.285*sin(pi*u/26),z)for u in range(19)],s*.063,navy)
def pineTree(x,z,h,c,snow=False):
    cyl((x,h*.28,z),h*.063,h*.56,walnut)
    for j in range(3):
        r=h*(.31-j*.058)
        cyl((x,h*(.424+j*.203),z),r,h*.456,c,t=.052)
        if snow:cyl((x,h*(.482+j*.203),z),r*.92,h*.414,white,t=.07)

def tower(x,z,s=1):
    for j in range(5):
        r=.251-j*.023
        cyl((x,s*(j+.5)*.235,z),r*s,s*.236,'df4938' if j%2==0 else chalk,t=(r-.023)/r)
    disk(x,1.174*s,z,.213*s,.076*s,navy)
    disk(x,1.342*s,z,.128*s,.258*s,'ffedaa')
    for k in range(6):
        a=k*pi/3;disk(x+.141*s*cos(a),1.323*s,z+.141*s*sin(a),.014*s,.244*s,navy)
    disk(x,1.528*s,z,.205*s,.167*s,rose,.057)
    orb(x,1.641*s,z,.036*s,gold)
    for j in (0,2,4):front(x,(.123+j*.235)*s,z+s*(.239-j*.022),s*.046,s*.037,navy)

def sea():
    sky('76d7ef')
    cloud(-1.34,1.66,-4.56,.46);cloud(.614,1.61,-4.62,.272)
    front(-1.645,1.182,-5.35,.304,.032,'ffdd79')
    for x,y,s in [(-.52,1.77,.162),(-.06,1.88,.119),(1.08,1.806,.142)]:gull(x,y,-2.14,s)
    box(0,.12,-4.4,9,.24,3,'1d9eb7',.035)
    box(0,.35,-4.64,9,.65,.1,'69bbd8',.02)
    box(0,.319,-3.86,9,.49,.123,'44adc4',.02)
    box(0,.218,-2.083,9,.246,1.991,'279ebb',.01)
    for j in range(4):
        box(0,.01+.045*j,-1.101,9,.051,.03,('d1eada','a5e6d8','74d4cb','42b9c2')[j],.012)
    for j in range(47):
        x=random.uniform(-2.69,2.691);z=random.uniform(-4.53,-1.22)
        ball((x,.363,z),(random.uniform(.069,.265),.009,.018),'b4ede4',n=12)
    for j in range(11):
        ball((1.53+.549*cos(2.4*j),.258,-2.51+.337*sin(2.4*j)),(.423,.169+.13*sin(j)**2,.296),'87a5a4',n=22)
    tower(1.544,-2.49,1.179)
    box(0,-.129,1.828,7,.252,5.841,'ffe3ac')
    for j in range(18):
        ball((-2.64+.318*j,-.012,-1.044+.026*sin(j*1.29)),(.241,.046,.13),white,n=22)
    for j in range(5):
        a=2*pi*j/5+.22
        ball((-1.52+.091*cos(a),.04,.614+.091*sin(a)),(.163,.052,.061),red,q(Y,-a))
    orb(-1.52,.058,.61,.09,peach)
    for x in [1.281,1.664,-1.096]:
        for k in range(-3,4):
            a=k*.238
            ball((x+.058*sin(a),.029,.719+.054*cos(a)),(.026,.029,.08),cream if k%2 else 'fcb9a4',q(Y,a),16)
    for j in range(39):
        x=random.uniform(-2.2,2.2);z=random.uniform(.32,1.41)
        ball((x,.002,z),(.032,.008,.014),random.choice([light,'eac187',chalk]),q(Y,j),12)
    # A little yellow boat beyond the surf.
    ball((-1.49,.614,-3.469),(.26,.064,.071),red)
    rod((-1.49,.62,-3.47),(-1.49,1.16,-3.47),.012,walnut)
    def sail(b):
        verts=[b.verts.new(v(pt)) for pt in [(0,0,0),(.227,0,0),(0,.433,0)]]
        b.faces.new(verts)
    obj(mesh('sail',sail),(-1.468,.687,-3.459),(1,1,1),cream)
    actor('B_',-.562,.071,.103,-.122,(2.1,.622),.245,True,True)
    actor('J_',.584,-.024,-.084,.113,(.798,1.612),.34,True)
    photo('tide',.971,4.15,.147)

def autumn():
    sky('ffdfa8')
    for j in range(8):
        x=-2.83+.78*j
        ball((x,1.12+.216*sin(j*4),-4.1),(.892,1.251,.493),[peach,'e8853f',gold,'db5d39'][j%4])
    # Station platform, a short green carriage, painted sash windows.
    for j in range(-8,12):
        box(0,-.066,1.81-j*.302,6.71,.131,.295,'c49267' if j%3 else 'd8a674')
    box(0,.001,-1.228,6,.024,.085,cream)
    box(-1.23,1.013,-2.382,4.189,1.697,1.214,'226f68',.119)
    roundboard((-1.222,1.895,-2.362),(4.326,.128,1.426),navy,.153,.055)
    box(-1.251,.795,-1.765,4.144,.099,.061,'ffdc86')
    for x in [-2.023,-1.179,-.335,.472]:
        roundboard((x,1.312,-1.75),(.682,.078,.677),cream,.087,.029,q(X,pi/2))
        roundboard((x,1.312,-1.701),(.596,.044,.576),'79aab2',.069,.018,q(X,pi/2))
        box(x,1.459,-1.659,.585,.026,.034,cream)
    for x in [-1.68,-1.47,-1.26]:box(x,.557,-1.741,.121,.096,.048,'f7d580')
    for x in (1.429,1.827):
        rod((x,0,-1.3),(x-.102,2.394,-1.3),.079,wood)
    roundboard((1.62,1.545,-1.247),(.751,.126,.486),walnut,.074,.027,q(X,pi/2))
    roundboard((1.62,1.545,-1.176),(.689,.081,.418),cream,.053,.016,q(X,pi/2))
    for k in range(5):
        a=2*pi*k/5
        ball((1.62+.074*sin(a),1.517+.074*cos(a),-1.111),(.042,.079,.019),rose,q(Z,-a))
    for j in range(68):
        x,z=random.uniform(-2.429,2.481),random.uniform(-1.25,1.31)
        y=random.uniform(1.093,2.475) if j<14 else .02
        if y>1 and abs(x)<1.2:z=-1.193
        ball((x,y,z),(.089,.018,.037),[peach,'d15331','ffbb26',gold][j%4],q(Y,j*1.384)@q(Z,.718 if j<14 else .086),16)
    for j in range(14):
        ball((1.64+.491*sin(j*3.8),2.057+.269*cos(j*2.161),-1.195+.391*sin(j)),(.276,.189,.272),['e8853f','f9a037','dc5e35'][j%3],n=22)
    # The same ticket and satchel will be in the apartment.
    roundboard((-1.398,.328,.174),(.669,.316,.554),wood,.073,.026,q(X,pi/2))
    for k in (-1,1):box(-1.398+.195*k,.33,.353,.067,.55,.021,light)
    cord([(-1.49,.598,.186),(-1.49,.681,.186),(-1.306,.681,.186),(-1.306,.598,.186)],.02,walnut)
    actor('B_',-.34,.102,.256,-.194,(.36,.264),.421)
    actor('J_',.784,-.02,-.156,.074,(.614,.781),-.06,True,True)
    for name,d in [('B_ArmR',1),('J_ArmL',-1)]:
        spin(bpy.data.objects[name],q(Z,d*.306)@q(X,-.992))
    cube((.251,.582,.429),(.398,.217,.017),cream,.007,q(Z,.166))
    cube((.119,.56,.449),(.044,.217,.013),rose,.004,q(Z,.166))
    for j in range(3):box(.249,.534+.045*j,.446,.139,.012,.008,wood)
    photo('train',.975,4.03,.148)

def snowfall():
    sun.data.energy=231;sun.data.color=(1,.79,.637)
    bounce.data.energy=389;bounce.data.color=(.562,.755,1)
    S.world.color=(.37,.47,.688)
    sky('476195')
    front(-1.272,1.419,-4.867,.276,.021,'ffedaa')
    box(0,-.092,-.292,9,.176,10,white)
    for j in range(12):
        x=-3+j*.543
        pineTree(x,-3.621+.296*sin(j),1.143+.466*cos(j*2.61),'416684',True)
    box(1.017,.594,-2.331,1.842,1.181,1.129,'a96249')
    for s in [-1,1]:
        cube((1.013+s*.523,1.326,-2.29),(1.236,.098,1.397),navy,.047,q(Z,-s*.586))
        cube((1.013+s*.523,1.404,-2.29),(1.236,.151,1.397),white,.064,q(Z,-s*.586))
        box(1.017+.569*s,.741,-1.757,.393,.373,.059,'ffedaa')
        box(1.017+.569*s,.741,-1.716,.045,.38,.046,wood)
        box(1.017+.569*s,.741,-1.716,.39,.047,.046,wood)
    box(1.012,1.254,-2.331,1.039,.233,1.127,'a96249')
    rod((1.013,1.724,-3.003),(1.013,1.724,-1.602),.093,white,n=28)
    box(1.59,1.52,-2.28,.238,.633,.252,wood)
    box(1.59,1.864,-2.28,.276,.067,.292,white)
    pineTree(-1.943,-1.865,1.679,teal,True)
    for j in range(60):
        x,y,z=random.uniform(-2.48,2.48),random.uniform(.31,2.516),random.uniform(-3.664,.745)
        if abs(x)<1.136:z=-1.12
        orb(x,y,z,random.uniform(.008,.029),white)
    orb(-1.371,.272,.051,.296,white);orb(-1.371,.686,.051,.228,white)
    for k in [-1,1]:orb(-1.371+k*.094,.712,.262,.022,walnut)
    disk(-1.371,.517,.052,.216,.064,rose)
    rod((-1.362,.672,.251),(-1.295,.685,.415),.038,peach,.044)
    disk(-1.371,.905,.051,.177,.043,teal)
    disk(-1.371,.986,.051,.112,.164,teal)
    for j in range(6):ball((-1.78+.722*j,.011,.902+.183*sin(j)),(.424,.129,.243),white)
    actor('B_',-.35,.092,.258,-.188,(1.877,.444),-.23,True)
    actor('J_',.757,-.056,-.179,.175,(.893,.66),.07,False,True)
    # Scarf is below the chin and the eyes stay unobstructed.
    ring((-.35,.742,.092),.381,.326,.046,teal)
    cube((-.45,.55,.446),(.142,.367,.072),teal,.031,q(Z,-.21))
    for y in [.415,.47]:cube((-.45+(y-.55)*.209,y,.487),(.141,.021,.022),cream,.009,q(Z,-.21))
    photo('snow',.928,4.048,.126)

for fn in (sea,autumn,snowfall):
    fn()
print('Three prints are ready in',out)
