"""Listening corner, hand-built string instrument, field glasses and the toy basket."""
# The guitar returns to its stand after the little concert.
def guitar():
    # A smoothly waisted hollow body around the sound board.
    def shape(g):
        end=None
        for j in range(35):
            u=j/34
            if not j or j==34:w=.0002
            else:w=(sin(pi*u)**.427)*(.311+.051*cos(u*3*pi-1.55)-.074*u)
            y=.084+.839*u
            row=[]
            for k in range(32):
                a=2*pi*k/32
                def compressed(t):return math.copysign(abs(t)**.372,t)
                row.append(g.verts.new(v((w*compressed(cos(a)),y,.084*compressed(sin(a))))))
            if end:
                for k in range(32):
                    g.faces.new((end[k-1],row[k-1],row[k],end[k])).smooth=True
            else:g.faces.new(row)
            end=row
        g.faces.new(tuple(reversed(end)))
        bmesh.ops.recalc_face_normals(g,faces=g.faces[:])
    obj(mesh('waist',shape),(0,0,0),(1,1,1),'d99450')
    front(0,.561,.084,.132,.019,'f3c287')
    front(0,.561,.096,.108,.018,ink)
    ring((0,.561,.107),.122,.122,.006,wood,True)
    box(0,.329,.083,.267,.06,.049,walnut)
    cube((0,1.091,.064),(.117,.796,.073),walnut,.019)
    roundboard((0,1.556,.042),(.153,.078,.252),wood,.043,.019,q(X,pi/2))
    for k in (-1,1):
        for i in range(3):
            rod((0,1.469+.077*i,.041),(.105*k,1.469+.077*i,.041),.014,'aa7b54')
            orb(.129*k,1.469+.077*i,.041,.027,cream)
    for j in range(14):
        box(0,.799+.05*j,.107,.112,.006,.008,light,.002)
    for k in range(4):
        x=(k-1.5)*.023
        cord([(x,.34,.118),(x,1.426,.118),(.05*(1 if k>1 else -1),1.513+.067*(k%2),.089)],.0033,cream,sides=5)
    for j in range(2):front(0,.911+.236*j,.111,.01,.004,cream)
    # Tiny heart pick tucked under the strings.
    ball((.042,.397,.126),(.035,.04,.006),red,q(Z,.394),n=16)
guitar()
stage('Cut_Guitar',(-9.436,.082,-1.876),q(Y,.269)@q(Z,-.063)@q(X,-.098))
for k in (-1,1):
    rod((-9.54,0,-1.944+k*.211),(-9.421,.711,-2.068),.023,navy)
    rod((-9.458,0,-2.018),(-9.473+.266*k,.105,-1.674),.02,navy)
    ball((-9.413+k*.213,.195,-1.771),(.041,.037,.119),navy,n=16)
section('Cut_Stand')

# A vinyl rack with open compartments, an amplifier, turntable and a little speaker.
for k in (-1,1):
    for j in (-1,1):rod((-9.568+k*.259,.018,.226+j*1.057),(-9.568+k*.218,.241,.226+j*1.031),.056,walnut)
roundboard((-9.549,.194,.226),(.747,.121,2.476),wood,.092)
roundboard((-9.552,.904,.226),(.832,.122,2.53),light,.088,.039)
for zz in [-.963,-.017,.638,1.412]:box(-9.543,.538,zz,.719,.664,.068,oak)
box(-9.887,.556,.226,.055,.608,2.476,wood)
for j in range(10):
    zz=-.86+.083*j
    cube((-9.485,.534,zz),(.651,.54,.069),[navy,teal,rose,cream,peach,gold][j%6],.009,q(X,.11*(j>6)))
    for yy in (.371,.686):box(-9.156,yy,zz,.021,.019,.053,cream,.004)
box(-9.506,.463,.279,.659,.391,.544,'34434b')
for j in (-1,1):
    cyl((-9.161,.511,.273+j*.128),.062,.053,light,q(Z,-pi/2))
for j in range(5):box(-9.164,.391,.132+j*.081,.029,.018,.044,cream)
for j in range(3):
    box(-9.53,.315+.127*j,1.037,.661,.11,.6,[rose,teal,cream][j])
    box(-9.192,.322+.127*j,1.032,.02,.076,.467,light)
# A compartmented speaker with gold-dust cloth grille.
roundboard((-9.549,1.296,-.642),(.503,.661,.418),'774538',.071,.034)
for yy,r in [(1.209,.162),(1.478,.084)]:
    for j,c in enumerate([light,ink,'40505b',walnut]):
        cyl((-9.28+j*.011,yy,-.642),r*(1-.22*j),.024,c,q(Z,-pi/2))
# Two records waiting to be played.
for j in range(3):
    z=-.262+.06*j
    cube((-9.512,1.256,z),(.566,.578,.041),[teal,cream,rose][j],.016,q(X,-.101-.047*j))
front(-9.514,1.25,-.033,.181,.056,'ffdc8b')
front(-9.511,1.25,.004,.057,.018,white)
box(-9.507,1.066,.604,.655,.204,.807,walnut)
box(-9.507,1.136,.604,.632,.093,.797,'d2915d')
for j in (-1,1):disk(-9.263,1.208,.613+j*.303,.032,.042,cream)
section('Cut_Music')
# The platter has its own origin for the rotation in the runtime.
disk(0,0,0,.29,.039,'37404a')
for j in range(4):ring((0,.023,0),.15+.034*j,.15+.034*j,.0028,'616268')
disk(0,.023,0,.102,.014,rose);disk(0,.031,0,.031,.016,cream)
box(.061,.037,0,.016,.009,.052,cream,.003)
stage('Cut_Vinyl',MARKS['vinyl'])
disk(-9.721,1.224,.924,.067,.064,'3f5158')
cord([(-9.721,1.218,.924),(-9.721,1.296,.924),(-9.683,1.296,.778),(-9.578,1.27,.611)],.016,cream)
box(-9.584,1.256,.601,.058,.045,.086,ink)
section('Cut_Needle')

# In the window niche, reference field guides stand next to a brass telescope.
roundboard((9.479,.188,3.597),(.712,.124,2.111),oak,.092)
roundboard((9.462,.961,3.594),(.816,.095,2.181),light,.081)
for z in (2.589,3.859,4.614):box(9.495,.539,z,.736,.816,.056,oak)
box(9.814,.561,3.604,.049,.694,1.989,wood)
for j in range(9):
    z=2.711+j*.128
    h=.42+.211*abs(sin(j*9.74))
    box(9.426,.243+h/2,z,.489,h,.114,[teal,rose,peach,gold,cream,navy,sage][j%7])
    for yy in (.351,.136+h):box(9.176,yy,z,.019,.024,.096,cream,.006)
for j in range(3):
    cube((9.432,.329+.126*j,4.231),(.561,.118,.596),[peach,navy,cream][j],.014,q(Y,.051*j))
plant(9.412,1.021,3.96,.936,'d9986d',True)
for j in range(3):
    cube((9.401,1.057+j*.089,3.103),(.466,.081,.613),[rose,cream,teal][j],.016,q(Y,.124*j))
# A small globe for planning.
disk(9.39,1.309,3.118,.133,.048,wood)
rod((9.38,1.312,3.11),(9.409,1.762,3.11),.017,'b18959')
orb(9.405,1.557,3.109,.211,'7abbbd')
for j in range(8):
    a=j*2.4
    ball((9.405+.176*cos(a),1.557+.066*sin(j*5.31),3.11+.177*sin(a)),(.045,.085,.073),'cfce78',q(Y,-a)@q(Z,.33),n=14)
section('Cut_Shelf')
# Their brass refractor. Pivot, detachable focus wheel and draw tube use the
# same optical axis as the runtime. The feet stop before the reading cushion.
x,h,z=MARKS['telescope']
for k in range(3):
    a=.147+k*2*pi/3
    p=(x+.438*cos(a),.060,z+.442*sin(a))
    neck=(x+.068*cos(a),1.011,z+.068*sin(a))
    rod(p,neck,.037,wood,1.49,20)
    for u in (.12,.63,.892):
        low=Vector(p).lerp(Vector(neck),u)
        rod(low,low+(Vector(neck)-Vector(p))*.039,.058,'d5a153',n=20)
    ball(p,(.065,.034,.065),navy)
    rod((x,.522,z),(x+.273*cos(a),.481,z+.279*sin(a)),.015,'bb7941')
    orb(x+.273*cos(a),.481,z+.279*sin(a),.026,gold)
disk(x,1.007,z,.153,.104,navy)
disk(x,1.054,z,.156,.039,'dfab5f')
disk(x,.879,z,.071,.416,navy)
disk(x,.877,z,.084,.065,gold)
disk(x,.508,z,.137,.027,wood)
ring((x,.532,z),.122,.122,.013,oak)
section('Cut_Scope')['use']='telescope'
# Vertical fork. Its stem slides through the central sleeve.
yaw=-.813;tilt=.279
pivot=(x,h,z)
disk(0,-.297,0,.058,.529,'d79e55')
disk(0,-.176,0,.142,.051,'356778')
for s in [-1,1]:
    box(.143*s,-.089,0,.046,.229,.105,'356778')
    rod((.12*s,0,0),(.199*s,0,0),.059,navy,n=28)
    rod((.198*s,0,0),(.21*s,0,0),.032,gold,n=22)
stage('Scope_Yoke',pivot,q(Y,yaw))['use']='telescope'
def optical(a,b,r,c,t=1):
    rod((0,0,a),(0,0,b),r,c,t,n=40)
# Matte dark eyecup, extending focuser, polished tube, dew shield, lens.
optical(-.77,-.69,.073,'323a4e',.864)
optical(-.762,-.756,.075,'607383')
optical(-.69,-.461,.058,'b8793d')
optical(-.661,-.632,.069,gold)
optical(-.528,-.47,.079,'775047')
optical(-.479,-.183,.09,'c57a38',1.219)
optical(-.191,.344,.129,'efb763')
for n in (-.462,-.362,-.192,-.039,.294,.333):
    optical(n,n+.022,.114 if n<-.2 else .144,'805236' if n<-.2 else 'a96934')
optical(.355,.518,.168,'294c65')
optical(.492,.522,.175,'54818a')
optical(.507,.524,.138,'1c3853')
optical(.523,.526,.118,'528ca4')
for s in (-1,1):
    ball((.041*s,.034*s,.529),(.041,.013,.006),'bde8ec',q(Z,-.544),12)
# A short rack-and-pinion slow-motion rod and paired thumb wheels in reach
# of a short paw. The optical axis passes through the leather eyecup.
for s in (-1,1):
    rod((s*.078,-.048,-.431),(s*.196,-.26,-.677),.019,'8e5538',n=16)
    rod((s*.196,-.26,-.677),(s*.222,-.26,-.677),.04,navy,n=20)
scope=stage('Scope_Tube',pivot,q(Y,yaw)@q(X,-tilt))
scope['ocular']=-.77;scope['objective']=.526;scope['use']='telescope'
for sign in (-1,1):
    for k in range(12):
        a=k*pi/6
        rod((sign*.219,-.26+.055*cos(a),-.677+.055*sin(a)),(sign*.263,-.26+.055*cos(a),-.677+.055*sin(a)),.011,wood,n=8)
    rod((sign*.22,-.26,-.677),(sign*.264,-.26,-.677),.058,'e0a554',n=24)
    rod((sign*.262,-.26,-.677),(sign*.271,-.26,-.677),.038,'344e60',n=24)
    rod((sign*.271,-.26,-.648),(sign*.275,-.26,-.648),.008,cream,n=8)
stage('Scope_Focus',pivot,q(Y,yaw)@q(X,-tilt))['use']='telescope'

# Handmade basket with a cloth bone. Toy_Ball is its own object in toy.py.
x,z=2.597,6.239
rev((x,.01,z),[(.371,0),(.412,.058),(.468,.431),(.487,.481),(.432,.477),(.374,.073)],'c08759')
for j in range(6):ring((x,.068+.078*j,z),.412+.012*j,.412+.012*j,.015,'deb37c')
for k in range(16):
    a=k*2*pi/16
    rod((x+.409*cos(a),.079,z+.409*sin(a)),(x+.477*cos(a),.481,z+.477*sin(a)),.014,wood)
for k in (-1,1):
    ring((x+.407*k,.478,z),.096,.105,.017,walnut,True)
# A striped cloth bone and the other end of the repaired fabric.
for k in [-1,1]:
    for t in [-1,1]:orb(x-.17+.107*t,.564+.191*k,z-.085,.088,cream)
rod((x-.181,.39,z-.085),(x-.142,.742,z-.085),.104,cream)
for j in range(2):disk(x-.163,.531+.051*j,z-.086,.112,.036,rose)
plushpad((x+.166,.428,z+.138),(.393,.246,.33),'f7ae86',.092)
section('Cut_Basket')
