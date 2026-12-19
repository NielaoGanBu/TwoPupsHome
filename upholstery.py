"""Tables, upholstery, rugs. Actual small objects, not decals for the flat view."""
# Dining area. Chairs, plates, walking gates and the dining rug share a table origin.
tx,tz=DINING['table'];sz=tz+DINING['seatOffset']
place=DINING['places']
roundboard((tx,.007,tz+.152),(3.831,.02,3.36),'bf8163',.411,.007)
roundboard((tx,.019,tz+.152),(3.734,.008,3.267),'e8b784',.366,.004)
roundboard((tx,.024,tz+.152),(3.511,.009,3.071),'f3d2a6',.357,.004)
for j in range(31):
    z=tz-1.187+j*.089
    for k in (-1,1):
        box(tx+1.772*k,.027,z,.192,.005,.034,'fff0ce',.002)
        rod((tx+1.877*k,.012,z),(tx+1.969*k,.009,z+.026*cos(j)),.009,cream)
section('DiningRug')
legs(tx,.023,tz,1.013,.584,.773,.063,wood)
roundboard((tx,DINING['worktop']-.066,tz),(2.468,.129,1.489),'edbb85',.25,.04)
roundboard((tx,.738,tz),(2.234,.088,1.348),'bd7652',.228,.022)
for j,x in enumerate([tx-place,tx+place]):
    legs(x,.025,sz,.349,.332,.379,.043,wood)
    roundboard((x,.377,sz),(.879,.121,.813),oak,.173,.034)
    plushpad((x,.478,sz-.015),(.853,.151,.79),'f6a176' if j==0 else '9fc6b0',.144,cream,dent=.02)
    for i in range(-2,3):
        rod((x+i*.162,.391,sz+.327),(x+i*.178,.923,sz+.411-.011*i*i),.035 if abs(i)==2 else .023,wood)
    roundboard((x,.927,sz+.399),(.862,.096,.171),light,.078,.026,q(X,1.384))
    for k in (-1,1):rod((x-.309,.224,sz+.286*k),(x+.309,.224,sz+.286*k),.029,wood)
# Rings left by the two breakfast cups. Unequal centres are intentional.
for x,z in [(tx-.934,tz-.094),(tx+.992,tz+.031),(tx+.998,tz+.014)]:
    cord([(x+.105*cos(j*.115),.882,z+.106*sin(j*.115))for j in range(38)],.0032,'d79d6c',sides=6)
box(tx,.887,tz+.002,.329,.012,1.463,'82aba0',.005)
for k in (-1,1):
    x=tx+k*.109
    box(x,.895,tz+.003,.023,.007,1.464,cream,.003)
    box(tx,.824,tz-.001+k*.749,.335,.141,.017,'82aba0',.004)
    for j in range(6):
        xx=tx-.117+.048*j
        rod((xx,.771,tz-.002+.754*k),(xx+.012,.723+.016*sin(j),tz-.003+.754*k),.008,cream)
# A small, refilled vase. Stem and flowers are removable in the game.
rev((tx,.894,tz-.515),[(.091,0),(.114,.014),(.141,.092),(.107,.169),(.066,.197),(.06,.253),(.079,.274),(.05,.282),(.046,.185)],'faf4cf')
section('Cut_Dining')
for i in (-1,0,1):
    x=tx+i*.116;y=1.349-.06*abs(i)
    rod((tx-.002,1.07,tz-.516),(x,y,tz-.495),.009,pine)
    daisy(x,y,tz-.495,.522 if i==0 else .389,white if i==0 else peach)
section('TableBlossom')

# The sofa faces the tea table and the wide glazing, away from the cooking lane.
legs(6.15,.013,1.043,1.487,.517,.218,.074,walnut)
roundboard((6.15,.239,1.046),(3.548,.218,1.443),'427e79',.196,.059)
plushpad((6.15,.816,.471),(3.487,.357,1.235),'5c9b89',.247,'9cc7a4',q(X,1.445))
for k in (-1,1):
    x=6.15+k*.694
    plushpad((x,.402,1.164),(1.442,.213,1.117),'99c9ae',.192,'d5e9c8',dent=.022)
    plushpad((x,.941,.677),(1.441,.329,.874),'88bfa5',.191,'aed2b3',q(X,1.417),.018)
    for u in (-1,1):
        front(x+u*.269,1.104,.827,.038,.032,'70a590')
    plushpad((6.15+k*1.573,.647,1.087),(.382,.816,1.396),'599b8d',.18,'9ccdae')
    # Lean the cushions into the armrests and keep centre seats clear.
    cx=6.15+k*1.22;cy=.786;cz=1.111
    plushpad((cx,cy,cz),(.534,.237,.552),cream if k==1 else 'eb926d',.134,white,q(Z,-k*.296)@q(X,1.298),.022)
    if k==1:
        daisy(cx,cy,cz+.121,.714,'f5bc52')
    else:
        for j in (-1,0,1):
            ball((cx+j*.067,cy-(.017 if j else -.017),cz+.105),(.071,.054+.027*(j==0),.024),cream,n=16)
section('Cut_Sofa')

# A mended throw follows a rounded armrest down to loose tassels.
def overarm(t):
    if t<.42:return 7.531+t*.719,1.056+.022*sin(t*7.47)
    if t<.57:return 7.833+.098*sin((t-.42)*pi/.298),.958+.098*cos((t-.42)*pi/.298)
    return 7.934+.033*sin((t-.57)*8.101),.958-(t-.57)*1.531
def wrap_point(s,t):
    x,y=overarm(t)
    return (x+.018*sin(31*s)*min(1,.3+t),y+.015*cos(31*s)*(1-.314*t),.976+s*.712)
def wrap_mesh(bm):
    prev=[]
    for k in range(34):
        row=[bm.verts.new(v(wrap_point(i/30,k/33))) for i in range(31)]
        if prev:
            for j in range(30):bm.faces.new((prev[j],prev[j+1],row[j+1],row[j])).smooth=True
        prev=row
obj(mesh('throw',wrap_mesh),(0,0,0),(1,1,1),'f3bf6a')
for t in [.117,.207,.825,.876,.927]:
    cord([(x+.007,y+.004,z) for x,y,z in (wrap_point(j/34,t) for j in range(35))],.012,cream)
for j in range(15):
    x,y,z=wrap_point((j+.5)/15,1)
    rod((x,y,z),(x+.03*sin(j),y-.113+.017*sin(5*j),z+.009),.012,cream)
box(7.975,.716,1.191,.015,.178,.197,teal,.006)
for j in range(5):
    xx=7.988;z=1.105+j*.044
    for k in (-1,1):
        rod((xx,.716+k*.064,z),(xx,.716+k*.099,z+.019),.005,cream)
section('Cut_Throw')
# Reading light above the far arm and a low wooden tray for a glass of water.
x,_,z=MARKS['lamp']
disk(x,.067,z,.276,.117,wood)
disk(x,.987,z,.033,1.779,walnut)
disk(x,.734,z,.311,.061,light)
mug(x-.06,.779,z+.122,cream,.683)
rev((x,1.742,z),[(.374,0),(.38,.042),(.261,.398),(.259,.424),(.235,.432)],'ffedaa')
for y,r in [(1.766,.379),(2.155,.249)]:ring((x,y,z),r,r,.018,oak)
for j in range(22):
    t=j*pi/11
    rod((x+.366*cos(t),1.784,z+.366*sin(t)),(x+.253*cos(t),2.142,z+.253*sin(t)),.006,'e4b574')
rod((x+.197,1.804,z+.014),(x+.197,1.512,z+.014),.01,wood)
orb(x+.197,1.498,z+.014,.036,gold)
section('Cut_FloorLamp')

# A small rug tucked under the couch and a well used oval tea table.
for j,c in enumerate(('659e98','c6dfc7','6bb0a7','bcd4b8','efe3c0')):
    roundboard((6.633,.003+j*.006,3.344),(4.67-.124*j,.009,4.282-.127*j),c,.817-.067*j,.003)
for j in range(17):
    for k in (-1,1):
        x=6.64+(j-8)*.193
        cube((x,.031,3.343+k*1.907),(.077,.007,.084),'75a99a',.003,q(Y,.784))
section('TeaRug')
x,_,z=MARKS['tea']
legs(x,.029,z,.681,.412,.423,.057,walnut)
roundboard((x,.504,z),(2.04,.166,1.177),oak,.528,.061)
roundboard((x,.592,z),(2.066,.075,1.198),'efb982',.541,.028)
roundboard((x,.645,z),(1.727,.033,.883),'ce8352',.343,.013)
roundboard((x,.662,z),(1.64,.024,.789),'eeb578',.316,.01)
for k in (-1,1):
    xc=x+.503*k
    disk(xc,.685,z+.131,.186,.021,teal if k==-1 else rose)
    mug(xc,.699,z+.131,'ffefc8' if k==-1 else 'c1e2d5',.927 if k==-1 else 1.143)
# The handle of the repaired teapot and its lid.
rev((x-.11,.674,z-.068),[(.121,0),(.184,.035),(.22,.141),(.171,.265),(.099,.292)],'fff0cd')
disk(x-.11,.973,z-.063,.146,.036,teal)
orb(x-.11,1.017,z-.064,.038,wood)
ring((x-.29,.845,z-.106),.116,.119,.026,teal,True)
rod((x+.033,.774,z-.085),(x+.223,.998,z-.084),.074,cream,.641)
cord([(x-.134,.707,z+.088),(x-.078,.754,z+.134),(x-.071,.809,z+.155),(x-.035,.854,z+.139),(x-.076,.926,z+.101)],.008,'c78937')
for j in range(3):
    xx=x+.222-.035*j;zz=z+.186
    disk(xx,.705+j*.046,zz,.108,.046,'d28a45')
    for u in range(4):orb(xx+.065*cos(u*1.57),.734+j*.046,zz+.067*sin(u*1.57),.012,walnut)
section('Cut_Tea')
# The two poufs can flank the table without blocking a path to the sofa.
for x,z,r,c in [(7.975,3.614,.524,'d58d68'),(5.052,4.732,.496,'75a99f')]:
    ball((x,.239,z),(r,.213,r),c,n=42)
    ring((x,.239,z),r,r,.014,cream)
    orb(x,.444,z,.049,wood)
section('Cut_Poufs')
# The play rug has an even walking surface. All the little inlaid shapes sit
# within 2 mm of the yarn, including the centre of the flower.
for j,c in enumerate(['bd694c','ffb477','ffeed1','ec9465','ffdda2']):
    o=disk(1.377,.005+j*.007,2.799,1,.01,c);o.scale=(3.18-j*.097,2.227-j*.077,.01)
for j in range(75):
    a=2*pi*j/75
    cube((1.377+2.994*cos(a),.026,2.799+2.081*sin(a)),(.058,.006,.025),white,.003,q(Y,-a-pi/2))
for j in range(12):
    a=j*2*pi/12
    for d in (-1,1):
        ball((1.377+2.45*cos(a)+.084*d*sin(a),.038,2.799+1.596*sin(a)-.063*d*cos(a)),(.135,.0014,.051),'f7bd83',q(Y,-a+d*.53),n=14)
for j in range(10):
    a=j*2*pi/10
    ball((1.377+.374*cos(a),.038,2.799+.374*sin(a)),(.307,.0017,.139),chalk,q(Y,-a),n=24)
disk(1.377,.04,2.799,.255,.002,'faae4d')
section('Carpet')
# A star-shaped repair disguised as a flower patch. Unequal prints along the catch line.
for j in range(6):
    a=j*pi/3
    ball((3.002+.127*cos(a),.039,3.782+.127*sin(a)),(.151,.0013,.079),'ec9674',q(Y,-a),n=16)
    for k in (-1,1):
        b=a+k*.177
        cube((3.002+.184*cos(b),.041,3.782+.184*sin(b)),(.039,.003,.011),white,.0015,q(Y,-a-.72*k))
disk(3.002,.041,3.782,.082,.003,cream)
for j in range(4):small_paw(-.83+.166*j,.038,2.363+.237*j,.81+.056*(j%2),'f6c28a',.796+(j%2)*.41)
section('Patch')
