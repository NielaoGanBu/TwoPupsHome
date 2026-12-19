"""The crayon table, drying cabinet, toy basket and props for the miniature films.
Units and joint origins match the Y-up runtime. No imported scene assets.
"""
def prop_asset(name,at=(0,0,0)):
    o=stage(name,at)
    o['libraryPart']=True
    return o

def pencil(p,l,c,rot=None):
    origin=Vector(p)
    def at(d):
        a=Vector((0,d,0)) if not rot else rot@v((0,d,0))
        return origin+(Vector((a.x,a.z,-a.y)) if rot else a)
    cyl(p,.031,l,c,rot,n=12)
    cyl(at(l*.5+.031),.031,.068,c,rot,.186,n=12)
    for h in [-.292,.301]:cyl(at(h*l),.032,.021,cream,rot,n=12)
    cyl(at(-.116*l),.032,.033,white,rot,n=12)
    cyl(at(.449*l),.0315,.0075,'8e513b',rot,n=12)
    cyl(at(l*.5+.057),.008,.018,c,rot,.45,n=12)

def make_worktable():
    x,h,z=MARKS['atelier']
    # Rounded trestles, notched shelf and six narrow drawers for pastels.
    for k in (-1,1):
        for j in (-1,1):
            rod((x+k*1.097,.036,z+j*.393),(x+k*.989,.548,z+j*.298),.059,wood,1.17)
            cyl((x+k*1.091,.063,z+j*.39),.065,.083,teal if k>0 else rose)
        box(x+k*1.018,.303,z,.095,.071,.71,light)
    roundboard((x,.282,z+.106),(2.03,.064,.444),oak,.063)
    for i,c in enumerate([peach,mint,cream,sage,pink]):
        xx=x+.375*(i-2)
        roundboard((xx,.411,z+.224),(.353,.182,.367),c,.042,.019)
        box(xx,.409,z+.419,.214,.081,.015,white)
        box(xx,.409,z+.428,.126,.019,.01,wood)
    roundboard((x,h-.088,z),(2.554,.116,1.007),wood,.163,.026)
    roundboard((x,h-.034,z),(2.561,.077,1.009),'efb771',.163,.02)
    # Two washed linen drawing mats. Their active paper and clay are separate.
    for s,c in [(-1,'b2d4c4'),(1,'f6c1a5')]:
        xx=x+s*.573
        roundboard((xx,h+.009,z-.144),(1.032,.019,.678),c,.066,.006)
        for k in range(10):box(xx+(k-4.5)*.087,h+.02,z+.146,.056,.003,.011,white,.001)
    # Brushes, crayon tin, paper rolls, divided paint palette and linen rag.
    for s,c in [(-1,teal),(1,rose)]:
        xx=x+s*1.043
        cyl((xx,h+.119,z+.307),.107,.232,c,t=1.14)
        cyl((xx,h+.233,z+.307),.119,.027,cream)
        cyl((xx,h+.248,z+.307),.103,.007,walnut)
        for j,col in enumerate([peach,navy,gold,sage,rose]):
            a=j*2.399
            pencil((xx+.066*cos(a),h+.278+.039*cos(j*7.62),z+.304+.065*sin(a)),.297,col,q(Z,-.156*cos(a))@q(X,.162*sin(a)))
        ring((xx,h+.214,z+.307),.108,.108,.006,cream)
        ball((xx,h+.136,z+.411),(.043,.031,.009),cream,n=16)
        for j in range(3):
            ball((xx+(j-1)*.038,h+.184-abs(j-1)*.012,z+.408),(.012,.017,.008),cream,q(Z,(1-j)*.43),n=14)
    for i in range(3):
        xx=x-.667+i*.122
        zz=z+.301
        cyl((xx,h+.081,zz),.069,.267,[white,cream,'fef7de'][i],q(X,pi/2))
        cyl((xx,h+.081,zz+.134),.046,.004,wood,q(X,pi/2))
        cyl((xx,h+.081,zz),.071,.044,[teal,rose,gold][i],q(X,pi/2))
    roundboard((x+.5,h+.032,z+.324),(.568,.062,.252),cream,.112)
    for i in range(6):
        xx=x+.362+i%3*.125;zz=z+.257+i//3*.126
        cyl((xx,h+.065,zz),.052,.013,wood)
        ball((xx,h+.071,zz),(.047,.013,.046),[blue,teal,navy,rose,peach,gold][i],n=16)
        ball((xx-.016,h+.081,zz-.013),(.012,.003,.004),white,q(Y,.73),n=10)
    for k in range(2):
        xx=x-.079;zz=z+.294
        roundboard((xx,h+.052+k*.056,zz),(.337,.057,.201),mint if k else sage,.048,.022,q(Y,.124-k*.21))
    section('Cut_Easel')
    # Tool cradle for a shared wax stick, just above the mat.
    for j,c in enumerate([rose,gold,pine]):
        pencil((x,h+.052,z-.155+j*.158),.114,c,q(X,pi/2))
    section('Cut_Crayons')

def art_cabinet():
    x,h,z=MARKS['cabinet']
    # Faces north toward the studio. Three slots per rail.
    for k in [-1,1]:
        for b in [-1,1]:cyl((x+k*1.141,.105,z+b*.202),.062,.209,wood,t=1.26)
    box(x,.921,z+.243,2.591,1.53,.069,'eabc83',.029)
    for k in (-1,1):
        box(x+1.284*k,.939,z,.104,1.557,.575,oak,.045)
        box(x+1.284*k,.946,z-.279,.085,1.397,.093,light,.04)
    for j in range(2):
        for i in range(3):
            xx=x+(i-1)*.824
            box(xx,.588+j*.733,z+.192,.803,.701,.049,['b5cfc1','ffe6b7'][j])
            box(xx,.266+j*.733,z-.229,.55,.087,.023,cream,.009)
            box(xx,.263+j*.733,z-.245,.174,.017,.009,wood,.004)
            for k in (-1,1):
                box(xx+k*.117,.264+j*.733,z-.246,.014,.016,.011,rose if j else teal,.004)
            for s in (-1,1):orb(xx+.218*s,.266+j*.733,z-.248,.013,oak)
    for j in range(3):
        y=.203+.735*j
        roundboard((x,y,z-.019),(2.664,.092,.611),light,.071,.02)
        box(x,y+.005,z-.321,2.537,.033,.021,wood,.009)
        if j<2:
            for k in [-1,1]:box(x+k*.412,y+.392,z,.043,.693,.388,oak)
    # A little awning with candy stripes, brass hooks and a paw medallion.
    for j in range(13):
        xx=x+(j-6)*.202
        col=cream if j%2 else '52968e'
        cube((xx,1.751,z-.008),(.201,.073,.632),col,.016,q(X,-.129))
        ball((xx,1.681,z-.312),(.101,.092,.035),col,n=14)
    for k in (-1,1):
        box(x+k*.343,1.839,z-.026,.04,.192,.042,wood)
    box(x,1.923,z-.013,.914,.265,.093,wood,.046)
    box(x,1.923,z-.074,.852,.212,.041,cream,.021)
    for i,c in enumerate([rose,teal,gold]):
        xx=x+(i-1)*.24
        ball((xx,1.903,z-.102),(.049,.038,.016),c,n=12)
        for k in [-1,0,1]:ball((xx+.043*k,1.963-.018*abs(k),z-.102),(.016,.021,.012),c,n=10)
    o=pivot_mesh('Cut_ArtCase',(x,0,z))
    o.rotation_euler.z=pi

def rocker():
    x,y,z=MARKS['rocker']
    # Warm white porcelain, two screws, and a star punched into the rocker.
    box(x,y,z-.053,.314,.404,.056,wood,.028)
    box(x,y,z-.022,.294,.389,.043,cream,.019)
    box(x,y,z-.001,.195,.255,.023,oak,.011)
    for s in [-1,1]:
        front(x,y+s*.161,z,.012,.008,walnut)
        box(x,y+s*.161,z+.005,.013,.003,.003,light,.001)
    section('Cut_RockerPlate')['owner']='Cut_BedEntry'
    box(0,0,0,.162,.229,.043,white,.018)
    front(0,.056,.025,.025,.01,gold)
    for j in range(6):
        a=j*pi/3
        rod((.036*cos(a),.056+.036*sin(a),.025),(.049*cos(a),.056+.049*sin(a),.025),.004,oak,n=6)
    box(0,-.074,.024,.084,.018,.009,'ffedaa',.004)
    switch=stage('Cut_Rocker',(x,y,z+.025),q(X,.164))
    switch['owner']='Cut_BedEntry'

def basket_extra():
    x,y,z=2.578,.596,6.279
    for j in range(5):
        ring((x-.25,y+.028*j,z+.025),.147,.126,.022,[cream,rose,teal][j%3])
    rod((x+.109,y-.255,z+.075),(x+.203,y+.204,z+.043),.032,teal)
    ring((x+.229,y+.331,z+.033),.133,.133,.021,rose,True)
    ring((x+.229,y+.331,z+.033),.092,.092,.015,gold,True)
    section('Toy_Kit')

def cinema_assets():
    # Held torch, longitudinal axis +Z, handle centred on the grip.
    for i,c in enumerate([teal,rose]):
        rot=q(X,pi/2)
        cyl((0,0,.016),.065,.299,c,rot)
        cyl((0,0,-.126),.069,.048,oak,rot)
        cyl((0,0,.171),.079,.123,c,rot,1.52)
        cyl((0,0,.243),.129,.046,walnut,rot)
        cyl((0,0,.264),.112,.017,'ffedaa',rot)
        cyl((0,0,.279),.081,.018,white,rot)
        box(0,.069,.062,.045,.028,.078,gold,.011)
        prop_asset('Prop_Lamp'+str(i))
    cube((0,-.018,0),(.366,.283,.306),rose,.039)
    cube((0,.112,0),(.395,.079,.338),peach,.027)
    for j in [-1,1]:
        cube((0,-.012,.159*j),(.061,.297,.019),cream,.008)
        cube((.085*j,.191,0),(.193,.066,.091),gold,.028,q(Z,j*.431))
    box(0,.156,0,.39,.022,.063,cream)
    box(0,.155,0,.06,.021,.332,cream)
    orb(0,.183,0,.052,'ffedaa')
    prop_asset('Prop_Parcel')
    # A blue whale with a cream underside, a raised tail, a smile and water.
    ball((0,0,0),(.47,.319,.298),'69acc3',n=32)
    ball((0,-.103,.017),(.443,.229,.293),'fbf3d8',n=32)
    for s in [-1,1]:
        ball((.078,-.118,s*.261),(.162,.076,.105),teal,q(Z,.46))
        ball((-.254,.008,.239*s),(.029,.033,.026),ink)
        ball((-.217,-.051,.266*s),(.058,.022,.019),pink,q(Y,-s*.443))
        ball((.531,.151*s+.113,.007),(.084,.176,.051),'66a9be',q(Z,-.48*s))
    ball((.419,.053,0),(.248,.136,.131),'69acc3',q(Z,.37))
    for s in [-1,1]:
        cord([(-.105,.287,.038),(-.105,.421,.038),(-.184*s-.105,.495,.038),(-.218*s-.105,.449,.039)],.017,'a3ebea')
        ball((-.218*s-.105,.419,.039),(.033,.057,.033),blue)
    prop_asset('Prop_Whale')
    ball((0,-.024,0),(.491,.142,.209),rose)
    roundboard((0,.043,0),(.968,.084,.42),cream,.211)
    cyl((0,.343,0),.022,.616,wood)
    for s in (-1,1):
        for i in range(12):
            d=.315*(1-i/13)
            cube((s*d*.5,.128+i*.038,0),(d,.041,.05),[gold,teal][int(s>0)],.008)
    box(.067,.657,0,.165,.081,.041,rose)
    prop_asset('Prop_Boat')
make_worktable();art_cabinet();rocker();basket_extra();cinema_assets()
