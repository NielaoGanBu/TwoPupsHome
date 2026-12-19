"""Arrival, travel planning, window reading and prep island."""
# Mudroom. The centre line of the threshold is clear.
roundboard((-9.064,.011,2.762),(1.683,.023,2.189),'994f3e',.217,.008)
roundboard((-9.064,.023,2.762),(1.573,.011,2.084),'c57550',.178,.004)
for k in [-1,1]:
    box(-9.065,.031,2.766+k*.84,1.456,.008,.041,cream)
    box(-9.065,.031,2.766+k*.75,1.456,.007,.022,cream)
for i,(x,z) in enumerate([(-9.78,2.91),(-9.513,2.576),(-9.245,2.903),(-8.955,2.587),(-8.709,2.89),(-8.411,2.648)]):
    small_paw(x,.031,z,.849-.023*i,'b56343' if i<4 else 'bc6d47',-1.139-(i%2)*.79)
# Worn-in slippers, different sizes and angles, set to one side of the mat.
for x,z,c,rot,s in [(-9.35,1.954,'aacbb0',-.264,.897),(-9.02,1.917,'a9c6a5',.082,.9),(-9.436,3.576,peach,-.424,1),(-9.055,3.612,peach,.248,1)]:
    m=q(Y,rot)
    roundboard((x,.068,z),(.296*s,.067,.501*s),cream,.146,.029,m)
    ball((x-.087*sin(rot),.112,z-.087*cos(rot)),(.148*s,.109,.168*s),c,m)
    ball((x-.104*sin(rot),.19,z-.104*cos(rot)),(.047,.019,.047),cream,m,n=18)
section('Mudroom')
# A slatted bench, a short peg rail and two key fobs over the boot shelf.
box(0,.582,.439,1.699,.118,.878,light,.05)
for x in (-.767,.767):
    box(x,.311,.44,.091,.542,.755,oak)
for z in (.237,.411,.585,.759):box(0,.159,z,1.543,.059,.116,oak)
plushpad((.188,.699,.442),(1.156,.176,.69),'749f94',.149,cream)
for x,c in [(-.363,navy),(-.139,navy),(.165,rose),(.389,rose)]:
    ball((x,.264,.447),(.112,.081,.2),walnut)
    cyl((x,.345,.322),.093,.261,c,t=1.161)
    disk(x,.466,.322,.104,.035,gold)
box(-.004,2.435,.051,1.738,.189,.093,wood)
for j in range(5):
    x=-.666+j*.329
    front(x,2.427,.181,.045,.216,light)
    front(x,2.427,.291,.064,.038,oak)
    if j<2:
        ring((x,2.343,.227),.073,.087,.011,'cf974f',True)
        box(x,2.206,.229,.043,.144,.024,'deb260')
        box(x+.022,2.151,.23,.073,.036,.024,'deb260')
        front(x-.049,2.269,.265,.049,.019,teal if j==0 else red)
# Canvas tote with a sprout, the folded scarf from the snow photograph.
cord([(.321-.243*cos(j*pi/24),1.994+.454*sin(j*pi/24),.206) for j in range(25)],.03,cream)
roundboard((.32,1.736,.197),(.742,.191,.656),'efd79f',.109,.049,q(X,pi/2))
for x in (.114,.53):box(x,1.987,.306,.048,.192,.026,'bc8357')
cord([(.346,1.601,.314),(.322,1.749,.324),(.349,1.89,.31)],.013,pine)
for j in (-1,1):ball((.323+j*.069,1.729+.054*j,.314),(.088,.045,.013),sage,q(Z,j*.697),n=18)
box(-.023,1.919,.357,.187,1.003,.094,teal,.039)
for yy in [1.484,1.562]:box(-.023,yy,.411,.187,.028,.016,cream)
for k in range(6):rod((-.101+k*.03,1.441,.348),(-.094+k*.03,1.347+.016*sin(k),.351),.009,teal)
# Tapered umbrella stand and curved handles.
rev((-.569,.639,.485),[(.096,0),(.103,.018),(.136,.34),(.149,.372),(.134,.394),(.118,.385),(.095,.051)],'88b3ae')
for j in (-1,1):
    x=-.567+j*.057
    rod((x,.901,.488),(x+j*.086,1.536,.511),.057,red if j==1 else navy,1.161)
    cord([(x+j*.088,1.48,.51),(x+j*.101,1.659,.51)]+[(x+j*(.171-.07*cos(t*pi/16)),1.659+.08*sin(t*pi/16),.51)for t in range(17)],.017,wood)
stage('Cut_EntryBench',(-9.952,0,5.914),q(Y,pi/2))
suitcase(-8.559,.028,6.309,1.156,.437)

# Low bay window desk. The map is held flat by the old ticket and a pencil tin.
legs(-6.635,0,6.244,1.3,.414,.878,.065,wood)
roundboard((-6.635,.918,6.237),(2.983,.139,1.191),light,.153,.035)
box(-6.605,.773,6.669,2.519,.191,.083,oak)
for j in range(2):
    xx=-7.029+.669*j
    cube((xx,1.002,6.303),(.685,.017,.799),'ffefcd',.008,q(Y,-.019 if j else .019))
for j in range(7):
    x=-7.219+j*.164
    ball((x,1.017,6.275+.156*cos(j*2.346)),(.129,.005,.126+.049*cos(j*3.421)),['aed3bf','a4bf8e','95b5a8'][j%3],q(Y,j),16)
for j in range(20):
    u=j/19
    x=-7.259+1.169*u
    z=6.328+.186*sin(7.913*u)
    if j in (0,9,19):
        disk(x,1.03,z,.05,.013,rose)
        disk(x,1.038,z,.025,.007,cream)
    else:disk(x,1.025,z,.012,.01,walnut)
ticket((-6.181,1.05,6.003),rose,-.236,True,.874)
for k in range(2):
    x=-7.843+.415*k
    a=-.225 if k else .119
    cube((x,1.011+.017*k,6.372),(.329,.013,.316),white,.003,q(Y,a))
    photo_paper('train' if k else 'tide','Map'+str(k),(x,1.023+.017*k,6.368),.28,'Cut_Desk',q(Y,a)@q(X,-pi/2))
# Brass pencil cup and a ruler smudged with graphite.
disk(-5.454,1.14,6.051,.143,.309,teal)
disk(-5.454,1.296,6.051,.13,.009,pine)
for j in range(6):
    a=j*2.397
    p=(-5.454+.142*cos(a),1.463+.047*sin(j*5),6.051+.113*sin(a))
    rod((-5.453+.034*cos(a),1.097,6.068+.045*sin(a)),p,.018,[red,cream,navy,sage,peach,gold][j])
    rod(p,(p[0],p[1]+.054,p[2]),.018,light,.08)
cube((-5.685,1.006,6.3),(.096,.019,.72),oak,.006,q(Y,.244))
for j in range(12):box(-5.762+.013*j,1.018,6.001+.05*j,.048,.006,.013,wood,.002)
for j in range(3):
    cube((-7.595,1.041+j*.094,5.946),(.584,.085,.339),[teal,rose,cream][j],.018,q(Y,-.086+j*.051))
legs(-6.685,.002,5.482,.249,.236,.383,.039,walnut)
plushpad((-6.685,.427,5.456),(.809,.185,.693),'da855d',.236,cream,dent=.022)
section('Cut_Desk')

# Two-person book bench. The lower compartments open at both faces.
for x in [-4.717,-3.492,-2.298,-1.089]:box(x,.364,6.244,.085,.628,1.073,oak)
for y in (.088,.69):
    roundboard((-2.904,y,6.243),(3.746,.104,1.204),light,.096,.025)
for j in range(3):
    x=-4.621+1.202*j
    if j!=1:
        for i in range(8):
            p=x+.06+i*.124
            h=.323+.081*(1+sin(i*8.36+j))
            c=[teal,navy,peach,rose,pine,cream,gold][(i+3*j)%7]
            box(p,.145+h*.5,6.242,.113,h,.964,c,.02)
            for k in (-1,1):
                for y in (.201,.147+.76*h):box(p,y,6.242+.484*k,.086,.014,.015,cream,.005)
    else:
        for i in range(3):
            box(-2.911,.213+i*.139,6.248,.863,.126,.98,[rose,navy,sage][i])
            for k in (-1,1):box(-2.908,.213+i*.139,6.248+.49*k,.594,.057,.031,'ffe9b6')
for x,c in [(-3.713,'efae83'),(-2.486,'86bfb2')]:
    plushpad((x,.821,6.102),(1.191,.206,.95),c,.182,cream,dent=.023)
    for i in range(9):box(x-.408+.101*i,.817,6.578,.033,.018,.012,'ffebbb',.004)
# A reading lamp with a swivelling brass arm and switch.
disk(-1.451,.787,6.585,.203,.074,teal)
rod((-1.451,.82,6.585),(-1.412,1.17,6.57),.026,walnut)
rod((-1.412,1.17,6.57),(-1.826,1.317,6.431),.022,walnut)
orb(-1.412,1.17,6.57,.057,gold)
rev((-1.873,1.105,6.431),[(.193,0),(.198,.022),(.117,.179),(.064,.21),(.035,.213)],teal,44,q(Z,-.363))
ball((-1.906,1.097,6.431),(.139,.063,.147),'ffedaa',q(Z,-.363))
# One thumbed volume with a flower pressed between pages.
x=-4.39
for j in range(3):
    cube((x,.785+j*.098,6.279),(.438,.088,.579),[navy,cream,'be6e5d'][j],.015,q(Y,.058*j))
box(x,.991,6.559,.36,.052,.027,cream)
box(x-.102,.976,6.593,.055,.042,.186,teal)
daisy(x+.093,1.062,6.607,.42)
section('Cut_Reading')

# Mobile pastry cart, alongside the prep area rather than blocking the hall.
ix,iz=KITCHEN['pastry']
for s in (-1,1):
    for t in (-1,1):
        x=ix+s*.954;z=iz+t*.409
        front(x,.106,z,.093,.055,navy);front(x,.107,z+.029,.037,.018,cream)
        rod((x,.136,z),(x,.924,z),.053,wood)
roundboard((ix,.261,iz),(2.193,.086,1.051),oak,.099,.025)
roundboard((ix,.947,iz),(2.34,.123,1.206),light,.143,.039)
for j in range(2):
    x=ix-.529+j*1.023
    roundboard((x,.527,iz),(.835,.427,.818),[sage,'df9a68'][j],.093,.036)
    for s in (-1,1):
        for i in range(4):
            box(x,.366+i*.101,iz+s*.414,.827,.036,.031,[mint,'f5be82'][j],.013)
        roundboard((x,.56,iz+s*.438),(.232,.047,.091),cream,.036,.012,q(X,pi/2))
# A soft teatowel spilling over one edge.
box(ix-.717,1.019,iz+.279,.419,.02,.747,'93b7a5')
box(ix-.717,.795,iz+.618,.418,.473,.034,'93b7a5')
for j in range(6):
    xx=ix-.856+j*.053
    box(xx,1.034,iz+.241,.019,.007,.735,cream)
    box(xx,.793,iz+.642,.019,.469,.007,cream)
# Half a loaf rests on the bread board, scored along its top.
roundboard((ix+.011,1.055,iz+.083),(1.11,.073,.661),'bc7647',.129,.023)
ball((ix+.073,1.209,iz+.046),(.354,.185,.216),'c87331',q(Y,.11))
for k in range(-1,2):
    cord([(ix+.073+k*.147+.061*sin(t),1.205+.19*cos(t)*(1-.124*abs(k)),iz+.046+.195*sin(t)) for t in [-.96+j*.107 for j in range(18)]],.021,'f0b669')
section('Cut_Cart')
for j in range(2):
    x=ix-.352-.102*j
    roundboard((x,1.15,iz+.134),(.317,.069,.326),oak,.118,.018,q(Z,-1.248))
    roundboard((x-.039,1.163,iz+.133),(.271,.015,.279),'ffe0a4',.099,.006,q(Z,-1.248))
    pivot_mesh('Cut_Slice'+str(j),(x,1.15,iz+.134))
# Jam, a chipped butter dish, and crumbs from the first slice.
for j in range(2):
    xx=ix+.797
    disk(xx,1.15,iz-.231+.378*j,.132,.283,[rose,'d79f42'][j])
    disk(xx,1.317,iz-.231+.378*j,.137,.076,[cream,teal][j])
    box(xx,1.151,iz-.102+.378*j,.148,.099,.021,cream)
for j in range(15):
    r=.008+.014*(j%4)/4
    ball((ix-.341+.203*sin(2.43*j),1.097,iz+.272+.079*cos(j)),(r,r*.668,r),'efb361',n=8)
section('Cut_Jam')
