"""Own miniature game sets. Models are authored around the mount origin,
kept as hidden editable groups in the .blend and activated on receipt in WebGL."""
def blossom(x,y,z,s,c):
    rod((x,y,z),(x+.033*s,y+.215*s,z),.009*s,pine,n=6)
    ball((x-.032*s,y+.11*s,z),(.071*s,.028*s,.04*s),sage,q(Z,-.536),n=8)
    for j in range(5):
        a=j*pi*.4
        ball((x+.036*s+.048*s*cos(a),y+.231*s+.012*s*sin(a),z+.048*s*sin(a)),(.043*s,.027*s,.038*s),c,n=8)
    ball((x+.036*s,y+.257*s,z),(.033*s,.028*s,.033*s),gold,n=8)

def lawn_set():
    # Local origin is the west threshold. Front opening at the mudroom.
    cx=-3.266
    roundboard((cx,-.274,0),(6.566,.399,6.605),'ad6643',.506,.058)
    roundboard((cx,-.109,0),(6.547,.182,6.578),'b1b26d',.482,.05)
    roundboard((cx,-.048,0),(6.541,.096,6.558),'9ccc7c',.475,.041)
    for j in range(97):
        x=-6.095+random.random()*5.711;z=random.random()*5.871-2.935
        if (x+3.3)**2+z*z<1.2:continue
        for s in [-1,1]:
            ball((x+s*.032,.006,z+.027*s),(.058,.005,.019),['9ac171','cee384','8abb63'][j%3],q(Y,.52*s),8)
    for s in (-1,1):
        for j in range(15):
            x=-6.177+j*.412;z=3.088*s
            box(x,.362,z,.303,.654,.073,'fff0c9',.025)
            ball((x,.692,z),(.15,.077,.037),'fff0c9',n=12)
        for y in (.162,.547):box(-3.243,y,3.114*s,5.951,.067,.083,oak)
        # Stop the two returns at the jambs. The south rail starts beyond
        # the arc of the outward opening door and its exterior handle.
        start=1.456 if s>0 else 1.183
        for j in range(5):
            box(-.211,.398,s*(start+(2.95-start)*j/4),.093,.798,.135,light)
        for y in (.256,.778):box(-.211,y,s*(start+2.95)/2,.079,.073,3.04-start,wood)
    for j in range(15):
        z=-2.848+j*.406
        box(-6.361,.386,z,.101,.708,.305,'fff0c9',.019)
        ball((-6.36,.743,z),(.054,.076,.147),'fff0c9',n=12)
    for y in (.172,.519):box(-6.409,y,0,.109,.072,5.844,oak)
    for j in range(4):
        xx=-.377-j*.391
        o=cyl((xx,.006,.045*sin(3.71*j)),.32,.019,'fce4b1' if j%2 else 'f8e1b9',q(Y,j*.13))
        o.scale.x*=.633
    # A leaning apricot tree, tree swing, orchard ladder, berries and leaves.
    x,z=-5.749,-2.371
    rod((x,0,z),(x+.14,1.421,z),.155,wood,.716)
    for j in range(4):
        t=j*1.769
        rod((x+.04,.858,z),(x+.634*cos(t),1.639,z+.54*sin(t)),.074,walnut,.54)
    for j in range(6):
        t=j*2.399
        ball((x+.446*cos(t),1.778+j*.082,z+.418*sin(t)),(.644,.56,.587),['629457','84b363','b0cd62'][j%3],n=20)
    ball((x,2.481,z),(.705,.518,.684),'99be64',n=20)
    for j in range(11):
        t=j*2.39
        orb(x+.893*cos(t),1.762+.139*(j%4),z+.894*sin(t),.094,red if j%3 else gold)
    for j in range(45):
        if j<16:x=-4.666+j*.211;z=-2.71+.136*sin(j*3.71)
        elif j<34:x=-6.079+.076*cos(j*2.39);z=-1.479+(j-16)*.207
        else:x=-4.86+(j-34)*.169;z=2.777+.085*sin(4.27*j)
        blossom(x,.013,z,.813+.461*random.random(),[cream,peach,'fff6c8','ee879c'][j%4])
    # A folded checked picnic cloth on the front edge, apple basket and two cups.
    roundboard((-2.411,.022,2.571),(1.537,.04,.83),'e18467',.082)
    for j in range(9):
        box(-3.097+j*.171,.043,2.574,.059,.006,.791,'f09177',.002)
    for j in range(5):
        box(-2.411,.046,2.22+j*.161,1.482,.006,.035,'ffc4a0',.002)
    rev((-2.555,.038,2.622),[(.199,.016),(.244,.197),(.205,.198),(.182,.058)],oak)
    ring((-2.555,.192,2.621),.208,.232,.02,wood,True)
    for j in range(4):
        ball((-2.555+.088*cos(j*1.57),.247,2.622+.088*sin(j*1.57)),(.084,.08,.082),[rose,gold,pine,peach][j],n=12)
    mug(-2.041,.047,2.53,cream,.637);mug(-2.209,.047,2.76,teal,.611)
    prop_asset('Add_Lawn')
    # Soft frisbee, radial sun graphic and a tiny moth.
    rev((0,0,0),[(.059,0),(.192,.002),(.237,.022),(.239,.052),(.212,.072),(.051,.089)],rose)
    ring((0,.077,0),.161,.161,.011,cream);disk(0,.089,0,.052,.011,gold)
    prop_asset('Add_Disc')
    for k in [-1,1]:
        for j in [-1,1]:ball((k*.061,0,.061*j),(.073,.019,.074),gold if j==1 else peach,q(Z,k*.387),n=16)
    ball((0,0,0),(.018,.018,.101),wood,n=12)
    prop_asset('Add_Moth')

def games_set():
    # Bright blue inlaid floor, low side rails, second entrance, blocks and
    # a brass channel pinball machine with independently moving paddles.
    roundboard((0,-.238,2.551),(6.398,.406,5.138),'9e6752',.219)
    roundboard((0,-.044,2.551),(6.319,.088,5.038),'75a4af',.191)
    for i in range(12):
        for j in range(10):
            box(-2.853+i*.518,.004,.332+j*.49,.508,.009,.48,['adc9c1','e1e4c2'][(i+j)%2],.004)
    for side in [-1,1]:
        box(side*2.036,1.378,.253,1.948,2.758,.146,'8bbcb3')
        box(side*1.082,1.385,.182,.106,2.786,.137,light)
        box(side*3.074,.713,2.553,.126,1.424,4.877,navy)
        box(side*3.074,1.433,2.549,.167,.106,4.944,light)
        for j in range(10):
            z=.41+j*.47
            x=side*2.924
            box(x,.671,z,.188,1.293,.402,['c17657','e6bb76','4f8c82','8eacba'][j%4],.045)
            orb(x,1.161,z,.088,cream)
        # Tiny model train on loop shelves, a toy crane and blocks.
        for j in range(4):
            z=1.279+j*.623
            x=2.571*side
            box(x,.282,z,.483,.291,.51,[peach,rose,navy,gold][(j+side)%4],.073)
            for s in [-1,1]:
                cyl((x-side*.25,.171,z+.135*s),.092,.062,walnut,q(Z,pi/2))
                cyl((x-side*.289,.171,z+.135*s),.036,.022,cream,q(Z,pi/2))
            for k in [-1,1]:disk(x,.46,z+.11*k,.066,.058,cream)
            if j==0:disk(x,.559,z,.093,.286,rose)
            if side==1 and j>1:box(x,.686,z,.397,.406,.462,teal,.084)
    box(0,2.774,.122,6.163,.245,.218,oak)
    for j in range(13):
        x=(j-6)*.414
        rod((x,2.816,.288),(x,2.647,.29),.011,wood)
        orb(x,2.634,.288,.089,[cream,gold,peach,'ffedaa'][j%4])
    # Back wall star mosaic set into the panel, low train shelf.
    for s in [-1,1]:
        front(s*2.086,1.597,.368,.572,.05,cream)
        front(s*2.086,1.597,.406,.499,.041,navy)
        for j in range(5):
            a=j*2*pi/5
            ball((s*2.086+.17*cos(a),1.597+.17*sin(a),.449),(.211,.09,.021),gold,q(Z,a),14)
    for j in range(7):
        color=[rose,teal,peach,gold,navy][j%5]
        xx=(j-3)*.561
        box(xx,.207,4.727,.521,.386,.429,color,.072)
        for d in [-1,1]:disk(xx+d*.124,.425,4.727,.064,.091,color)
    prop_asset('Add_Games')
    # Table centre (0, 0, 2.934). Panel face points at the dogs.
    z=2.974
    legs(0,.011,z,1.216,.459,.517,.059,wood)
    roundboard((0,.497,z),(2.841,.27,1.363),navy,.184,.045)
    roundboard((0,.627,z),(2.874,.125,1.397),gold,.169,.038)
    roundboard((0,.689,z),(2.679,.037,1.231),'347c80',.136)
    for d in (-1,1):
        box(d*1.337,.801,z,.073,.181,1.149,rose)
        box(0,.76,z+d*.588,2.498,.108,.06,cream)
        for j in range(3):
            x=d*(.251+j*.286)
            disk(x,.773,z+.239+.072*cos(j*3.499),.108,.125,[gold,peach,rose][j])
            disk(x,.843,z+.239+.072*cos(j*3.499),.076,.024,cream)
        disk(d*1.043,.746,z-.427,.118,.075,rose)
        disk(d*1.043,.793,z-.427,.069,.031,cream)
    ring((0,.713,z+.052),.249,.249,.01,cream)
    prop_asset('Add_Table')
    for i in [-1,1]:
        roundboard((i*.192,.024,0),(.481,.081,.11),[rose,peach][int(i>0)],.057)
        disk(0,.064,0,.032,.015,cream)
        prop_asset('Add_Bat'+str(int(i>0)))

def loft_set():
    # South-facing stair starts at (9.15,9.51), climbs north by .235/step;
    # the landing is an actual upper floor over the sitting room.
    x=9.142;first=9.536;count=12
    for j in range(count):
        y=(j+1)*.27;z=first-.235*(j+.5)
        roundboard((x,y-.054,z),(1.326,.108,.246),'dd9c63' if j%2 else 'eaae72',.033)
        box(x,y-.175,z-.103,1.206,.178,.052,'b7734a')
        box(x,y+.004,z+.098,1.257,.008,.021,cream,.002)
        if j%2==0:
            for k in [-1,1]:
                rod((x+k*.624,y,z),(x+k*.624,y+.61,z),.024,wood)
                orb(x+k*.624,y+.616,z,.042,gold)
    for k in [-1,1]:
        rod((x+k*.624,.89,first-.11),(x+k*.624,3.966,first-2.792),.043,wood)
        rod((x+k*.557,0,first-.064),(x+k*.557,3.116,first-2.767),.078,walnut)
    prop_asset('Add_Stairs')
    # Slatted gable, scalloped trim and star-catching ceiling. No roof over
    # the cutaway side. Removable on both deliverables.
    cx=7.032
    roundboard((cx,3.119,4.071),(5.908,.209,5.291),wood,.107)
    for j in range(14):
        box(cx,3.22,1.642+j*.374,5.876,.04,.368,'d79868' if j%2 else 'e3ab79',.01)
    box(cx,4.406,1.536,5.857,2.335,.141,'465474')
    for j in range(22):
        n=(j-10.5)/11
        h=1.254*(1-abs(n))
        if h>.001:box(cx+n*2.817,5.553+h*.5,1.533,.268,h,.136,'465474',.009)
    for k in [-1,1]:
        xx=cx+2.843*k
        box(xx,3.861,3.466,.145,1.235,3.825,'60718e')
        box(xx,4.517,3.462,.219,.113,3.874,oak)
        for j in range(3):
            zz=1.622+j*1.627
            rod((xx,3.233,zz),(xx,5.578,zz),.091,wood)
            rod((xx,5.578,zz),(cx,6.842,zz),.096,light)
        rod((xx,5.585,1.585),(xx,5.585,4.849),.09,oak)
    rod((cx,6.837,1.55),(cx,6.837,4.854),.116,wood)
    front(cx,5.103,1.632,.859,.146,light);front(cx,5.103,1.711,.729,.046,navy)
    front(cx,5.103,1.741,.666,.018,'83a2c6')
    for s in [-1,1]:
        box(cx+s*.274,5.103,1.763,.045,1.24,.043,cream)
    box(cx,5.103,1.777,1.401,.046,.031,cream)
    front(cx+.12,5.242,1.774,.158,.021,'ffedaa')
    front(cx+.181,5.286,1.791,.143,.021,'83a2c6')
    for j in range(16):
        xx=cx+(j-7.5)*.322;yy=5.231+1.165*abs(cos((j-7.5)*.177))
        rod((xx,yy,1.877),(xx,yy-.177,1.877),.011,walnut)
        orb(xx,yy-.206,1.876,.054,'ffedaa' if j%2 else gold)
    for k in (-1,1):
        xx=cx+k*1.961
        box(xx,3.586,2.107,1.435,.674,.842,oak,.072)
        for j in range(2):box(xx,3.431+.308*j,2.535,1.272,.233,.029,'f3c383')
        for j in range(2):front(xx,3.433+.308*j,2.59,.043,.061,wood)
        if k>0:books(xx-.573,3.94,2.033,8)
        else:lamp(xx,3.941,2.077,.926)
    for j in range(3):
        o=cyl((6.859,3.245+.006*j,4.232),1,.01,[gold,cream,'607497'][j])
        o.scale=(2.089-j*.071,1.713-j*.079,.009)
    for j in range(11):
        a=j*pi*2/11
        ball((6.86+1.668*cos(a),3.266,4.224+1.382*sin(a)),(.048,.004,.045),cream,n=8)
    for j in range(10):
        x=4.246+j*.443
        rod((x,3.238,6.527),(x,3.906,6.527),.028,wood)
    box(6.213,3.912,6.527,4.168,.074,.103,light)
    prop_asset('Add_Loft')

lawn_set();games_set();loft_set()

def phone_set():
    for k in [-1,1]:
        box(k*.311,.292,0,.068,.566,.532,wood)
    roundboard((0,.079,0),(.671,.05,.442),light,.031)
    for j in range(3):roundboard((0,.165+j*.078,0),(.469,.069,.357),[rose,navy,cream][j],.053)
    roundboard((0,.597,0),(.817,.097,.604),oak,.063)
    roundboard((0,.697,0),(.687,.116,.476),'b2493e',.127)
    roundboard((0,.774,-.044),(.582,.112,.38),'d55843',.126)
    disk(0,.848,.018,.176,.056,cream);disk(0,.888,.018,.085,.03,rose)
    for j in range(10):
        a=j*pi*.2;disk(.128*cos(a),.88,.018+.128*sin(a),.027,.014,wood)
    for k in [-1,1]:box(k*.159,.847,-.171,.078,.189,.077,walnut)
    prop_asset('Add_Phone')
    cord([(-.244,-.03,0),(-.204,.016,0),(0,.048,0),(.204,.016,0),(.244,-.03,0)],.054,'b54137')
    for k in [-1,1]:
        cyl((k*.227,-.029,0),.078,.089,'c74e42',q(Z,k*.223),t=1.141)
        cyl((k*.219,-.079,0),.094,.027,walnut,q(Z,k*.223))
    prop_asset('Add_Receiver')

def outdoor_prizes():
    roundboard((0,.148,0),(.601,.297,.467),wood,.062)
    for j in range(6):box(-.25+j*.097,.161,.223,.082,.308,.047,light)
    box(0,.315,0,.627,.066,.446,oak)
    for j in [-1,0,1]:blossom(.201*j,.348,.084,.696,[peach,cream,rose][j+1])
    disk(0,.878,-.054,.028,1.071,walnut)
    front(0,1.309,0,.076,.145,cream)
    prop_asset('Add_Wind')
    for j in range(4):
        a=j*pi/2
        ball((.187*cos(a),.187*sin(a),0),(.192,.084,.038),[rose,gold,sage,blue][j],q(Z,a+.327),n=16)
    orb(0,0,.061,.065,cream)
    prop_asset('Add_Fan')
    rev((0,.008,0),[(.233,0),(.274,.041),(.141,.116),(.087,.398),(.17,.493),(.327,.524),(.338,.623),(.32,.638),(.264,.581),(.044,.572)],'6d9f9c')
    ring((0,.626,0),.332,.332,.019,cream)
    disk(0,.61,0,.311,.029,'88cfd7')
    orb(0,.673,0,.095,cream)
    prop_asset('Add_Fountain')
    cyl((0,.201,0),.163,.381,'cb7860',t=1.194)
    disk(0,.371,0,.206,.059,cream)
    disk(0,.402,0,.19,.026,walnut)
    for i in range(6):
        a=i*2.45;xx=.161*cos(a);zz=.146*sin(a);h=.647+i*.071
        rod((0,.41,0),(xx,h,zz),.013,pine)
        ball((xx,.613,zz),(.051,.153,.046),sage,q(Z,.537*cos(a)),14)
        for j in range(3):
            angle=j*2.094
            ball((xx+.039*cos(angle),h,zz+.039*sin(angle)),(.057,.091,.057),[peach,rose,'ff8b77'][i%3],q(Z,.194*cos(angle)),14)
    prop_asset('Add_Tulips')
    disk(0,.093,0,.264,.167,wood,.779)
    disk(0,.216,0,.129,.146,gold,.632)
    ball((0,.441,0),(.206,.206,.206),'ffedaa')
    o=cord([(.312*cos(k*pi/24),.441,.312*sin(k*pi/24)) for k in range(48)],.031,'8e80aa',True)
    p=o.location.copy()
    o.rotation_mode='QUATERNION';o.rotation_quaternion=q(Z,.307)
    o.location+=o.rotation_quaternion@(p-v((0,.441,0)))-(p-v((0,.441,0)))
    orb(.211,.368,.13,.06,rose)
    prop_asset('Add_Planet')
phone_set();outdoor_prizes()

def forest_friends():
    for i in (0,1):
        limbs=[]
        def attachment(key,p,begin):
            pending=groups[None][:begin]
            groups[None]=groups[None][begin:]
            o=pivot_mesh('Add_Friend'+str(i)+'_'+key,p)
            o['visitorJoint']=key
            limbs.append(o)
            groups[None]=pending
        fur='e8bc96' if i==0 else 'd88658'
        # Bibi is a tan lop-eared rabbit; Pippin is a squirrel.
        ball((0,.367,0),(.232,.286,.213),fur,n=36)
        ball((0,.359,.12),(.169,.236,.115),'fff4db')
        ball((0,.699,.041),(.329,.289,.298),fur,n=36)
        if i:
            start=len(groups[None])
            for j in range(2):
                ball((0,.441+.163*j,-.284-.121*j),(.214,.336,.219),[wood,fur][j],q(X,-.517),n=32)
            ball((.011,.797,-.483),(.168,.209,.132),cream)
            attachment('Tail',(0,.321,-.19),start)
        for s in (-1,1):
            start=len(groups[None])
            suf='L' if s<0 else 'R'
            if i:
                ball((s*.21,.902,.019),(.089,.119,.083),fur,q(Z,-.428*s))
                ball((s*.21,.907,.076),(.059,.073,.039),pink,q(Z,-.428*s))
            else:
                ball((s*.144,1.062,.021),(.084,.257,.086),fur,q(Z,-.163*s))
                ball((s*.144,1.066,.079),(.038,.179,.046),pink,q(Z,-.163*s))
            attachment('Ear'+suf,(s*(.193 if i else .126),.901,.02),start)
            ball((s*.115,.704,.327),(.023,.027,.014),ink,n=22)
            ball((s*.109,.711,.341),(.006,.007,.004),white,n=10)
            ball((s*.173,.651,.286),(.049,.022,.025),pink,n=16)
            ball((s*.042,.632,.327),(.061,.041,.023),cream)
            start=len(groups[None])
            ball((s*.214,.414,.143),(.072,.129,.081),fur,q(Z,-s*.511))
            attachment('Arm'+suf,(s*.234,.48,.11),start)
            start=len(groups[None])
            ball((s*.117,.072,.086),(.103,.072,.127),fur,n=20)
            attachment('Foot'+suf,(s*.117,.081,.057),start)
        ball((0,.663,.357),(.031,.023,.018),ink,n=18)
        for s in [-1,1]:
            ball((s*.055,.498,.253),(.068,.039,.026),teal if i else rose,q(Z,s*.271),n=14)
        orb(0,.494,.267,.034,gold)
        guest=prop_asset('Add_Guest'+str(i))
        for limb in limbs:limb.parent=guest
forest_friends()

