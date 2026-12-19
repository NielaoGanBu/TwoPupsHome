"""Courtyard plan. Shift each assembly as a unit, including its active hinges and
physical photo instances, before baking world-space trim, partitions and arches."""
def shift_group(names,dx=0,dz=0):
    names=set(names.split())
    for o in S.objects:
        if o.parent:continue
        if o.name in names or o.get('owner') in names or o.get('cabinet') in names:
            o.location+=v((dx,0,dz))
shift_group('Cut_Pantry Cut_Oven Cut_OvenFrame Cut_Fridge Cut_Worktop Cut_Kitchen Cut_Spices Cut_CookDetails Cut_Clock Cut_Hour Cut_Minute Cut_FruitCabinet KitchenMat KitchenTile Clover Cut_Cart Cut_Slice0 Cut_Slice1 Cut_Jam Cut_Bar Cut_Stool0 Cut_Stool1 Cut_OrangePress Cut_Juice0 Cut_Juice1 Cut_Juicer Cut_PressArm',PLAN['kitchenX'])
shift_group('BathTile Cut_BathTile Tray Cut_Spray Cut_Bath Cut_Mirror Cut_Hooks BathMat Cut_BathDetails Cut_Toothcups Cut_Loo Cut_Screen',PLAN['washX'])
shift_group('Cut_Guitar Cut_Stand',15.879,2.077)
shift_group('Cut_Gallery Cut_Console',0,PLAN['bedHall'])
shift_group('Cut_Sofa Cut_Throw TeaRug Cut_Poufs Cut_Shelf',0,PLAN['livingZ'])
shift_group('Cut_Reading',*PLAN['book'])
shift_group('Cut_Desk',*PLAN['map'])
bench=bpy.data.objects['Cut_EntryBench']
bench.rotation_mode='QUATERNION';bench.rotation_quaternion=q(Y,pi)
bench.location=v((-8.662,0,4.711))
bpy.data.objects['Cut_Suitcase'].location=v((-3.522,.023,4.382))
# Studio entrance. High transom, teal enamel kickboards, door pocket,
# individual slats and a wall-mounted brush emblem on the outer face.
wallx=-3.18;wallz=4.84
passage(-10,wallx,*PLAN['studioDoor'],wallz,'d7e8d8')
section('Cut_ArtEntry')
wall(-10.6,-wallz,0,'d7e8d8')
side('Cut_ArtPartition',wallx,0)
for j in range(5):
    a=-6.28+.444*j
    disk(a,3.166,4.991,.046,.115,[teal,rose,navy,gold,pine][j])
    front(a,3.196,4.985,.096,.028,[teal,rose,navy,gold,pine][j])
    front(a,3.196,4.698,.096,.038,[teal,rose,navy,gold,pine][j])
for s in [-1,1]:
    xx=-5.396+s*1.501
    box(xx,1.398,wallz-.141,.651,2.758,.065,teal,.031)
    for j in range(5):
        box(xx,.483+.442*j,wallz-.178,.551,.354,.028,mint)
    box(xx-s*.198,1.211,wallz-.215,.041,.321,.047,wood)
    box(xx-s*.198,1.211,wallz+.122,.041,.321,.047,wood)
box(-5.396,3.014,4.622,3.93,.088,.097,wood)
# Paint pots hanging above the door.
section('Cut_ArtSign')['owner']='Cut_ArtEntry'
for s in (-1,1):
    box(-5.396+s*1.068,.021,4.823,.084,.035,.449,wood)
box(-5.396,.019,4.847,2.123,.041,.231,light)
for j in [-1,1]:box(-5.396,.041,4.847+j*.075,2.079,.005,.024,wood)
section('ArtSill')
# Uneven checkerboard of warm ivory and celadon. A circular mat absorbs clay.
for i in range(11):
    for j in range(9):
        x=-9.665+i*.607;z=5.265+j*.618
        box(x,.003,z,.601,.014,.613,['f6e9cf','f3e5c7','deebd8','cfe3d6'][(i+j)%2*2+(i*11+j*5)%3%2],.004)
for j,c in enumerate(['c2604a','efb081','fff4d5','d97759']):
    o=cyl((-6.777,.014+.004*j,7.501),1,.007,c,n=84)
    o.scale=(2.028-.072*j,1.386-.064*j,.007)
for j in range(32):
    a=j*pi/16
    cube((-6.777+1.82*cos(a),.03,7.501+1.202*sin(a)),(.127,.003,.022),'fff7d9',.001,q(Y,-a-pi/2))
section('ArtTile')
# Alcove sink, grooved plate rack, wheel and small electric kiln on the back.
roundboard((-5.047,.434,10.019),(3.209,.839,.861),'72a89d',.133,.032)
roundboard((-5.047,.883,10.019),(3.291,.105,.896),light,.124,.027)
for j in range(4):
    x=-6.236+j*.795
    box(x,.441,9.578,.723,.732,.054,'99c7ac',.022)
    box(x,.661,9.533,.192,.043,.044,wood,.009)
box(-5.811,.949,10.031,1.229,.057,.618,white)
box(-5.811,.977,10.031,1.127,.046,.53,'95c8c8')
rod((-5.816,.941,10.392),(-5.816,1.349,10.392),.023,navy)
cord([(-5.816,1.349,10.392),(-5.816,1.442,10.331),(-5.816,1.433,10.144),(-5.816,1.362,10.119)],.026,navy)
for i in range(6):
    x=-4.943+.17*i
    disk(x,1.054,10.037,.088,.227,[cream,sage,navy,rose,peach,white][i])
    disk(x,1.186,10.037,.092,.041,wood)
    box(x,1.074,9.949,.082,.061,.018,white)
plant(-3.766,.941,10.117,.56,cream)
disk(-7.626,.393,10.015,.439,.759,navy,.884)
disk(-7.626,.805,10.015,.456,.132,'e4b480')
disk(-7.626,.882,10.015,.357,.042,cream)
disk(-7.626,.994,10.013,.17,.199,'ce886a',1.29)
box(-7.627,.553,9.614,.47,.142,.062,rose)
for j in range(3):front(-7.761+.121*j,.55,9.579,.034,.042,cream)
# Blank second easel, cut-out handles and a drying palette.
for s in (-1,1):
    rod((-9.52,.026,8.669+.411*s),(-9.596,1.889,8.669+.034*s),.031,oak)
rod((-9.947,.022,8.67),(-9.586,1.911,8.669),.032,wood)
cube((-9.456,1.237,8.667),(.064,1.126,.912),cream,.031,q(Z,.052))
box(-9.391,.675,8.667,.152,.083,1.153,oak)
for i in range(3):
    ball((-9.405,1.224+.148*sin(i*4.1),8.418+i*.241),(.027,.263,.156),[teal,peach,gold][i],q(X,i*.664))
section('Cut_Kiln')
# A wheeled rack of slips and tools on the east wall.
for j in (0,1,2):
    roundboard((-3.664,.192+j*.371,6.676),(.596,.071,1.418),[wood,oak,light][j],.085)
    for n in range(6):
        z=6.107+.219*n
        cyl((-3.713,.356+j*.371,z),.089,.243,[cream,rose,teal,gold,peach,pine][(j*2+n)%6],t=1.063)
        disk(-3.713,.486+j*.371,z,.093,.026,cream)
for k in (-1,1):
    for j in (-1,1):
        x,z=-3.664+.238*k,6.676+.61*j
        rod((x,.087,z),(x,.979,z),.023,wood)
        ball((x,.083,z),(.045,.069,.071),navy)
section('Cut_Pigment')
# Hanging wooden pegboard faces into the studio. It shares the wall cutaway.
box(-3.316,1.998,6.655,.083,1.375,2.246,light,.039)
for k in range(5):
    for j in range(10):
        x=-3.373;y=1.449+k*.246;z=5.726+j*.208
        rod((x,y,z),(x+.035,y,z),.015,wood,n=6)
for j in range(5):
    z=5.932+j*.319
    box(-3.444,2.211,z,.197,.033,.039,wood)
    rod((-3.52,2.249,z),(-3.52,1.836,z),.031,[teal,cream,red,gold,navy][j])
    cyl((-3.52,1.748,z),.069,.214,walnut,t=.487)
section('Cut_Pegboard')['owner']='Cut_ArtPartition'
# One side of the entrance bench now faces in, making a separate changing area.
for j in range(8):
    z=-.813+j*.296
    box(-7.591,.932,z,.093,1.869,.068,oak,.023)
roundboard((-7.591,1.893,.222),(.271,.096,2.231),light,.093)
roundboard((-7.591,.143,.222),(.418,.274,2.316),wood,.091)
for j in range(4):
    z=-.581+j*.521
    plant(-7.59,1.941,z,.432,[teal,cream,rose,sage][j],j%2==0)
section('Cut_FoyerSlats')
# The map desk keeps its own low rail and short canopy. The former pair
# of isolated posts opposite the sofa went with the blind arcade doors.
# Opening the right side gives both viewers a clear route to the tripod.
for x in [-2.963,-.474]:
    box(x,1.928,7.324,.123,1.909,.156,light,.034)
    box(x,2.858,7.324,.276,.291,.349,oak,.033)
box(-1.724,3.024,7.324,2.903,.243,.243,light,.031)
for k in (-1,1):
    x=-1.717+k*.731
    cord([(x+k*.512*cos(j*pi/32),2.363+.514*sin(j*pi/32),7.324) for j in range(17)],.064,oak)
section('Cut_LibraryHeader')
for x in [-2.963,-.474]:
    box(x,.499,7.324,.123,.975,.156,light,.029)
    box(x,.301,7.324,.211,.618,.263,oak,.033)
    box(x,.949,7.324,.177,.079,.199,oak,.023)
for j in range(6):
    x=-2.779+j*.386
    box(x,.442,7.324,.061,.884,.169,light)
box(-1.726,.882,7.324,2.449,.116,.273,oak)
section('Cut_LibraryArch')
# Window garden with a two-tier plant bench. Leave the south and attic
# thresholds unobstructed. The brass footboard marks the future staircase.
for y in [.116,.678]:roundboard((7.287,y,7.249),(1.724,.093,.542),light,.063)
for i in (-1,1):box(7.287+.767*i,.429,7.249,.092,.529,.482,oak)
for j in range(4):plant(6.666+.412*j,.733,7.244,[.627,.686,.526,.517][j],[cream,peach,teal,cream][j],True)
for j in range(5):
    disk(6.651+j*.301,.273,7.249,.103,.21,rose if j%2 else sage)
    disk(6.651+j*.301,.389,7.249,.117,.071,cream)
section('Cut_GardenBench')
roundboard((6.67,.003,9.019),(6.544,.013,2.813),'94afa0',.23,.006)
roundboard((6.67,.013,9.019),(6.384,.011,2.64),'e0cfac',.198,.005)
for j in range(3):
    for i in range(10):
        x=3.834+.623*i;z=8.165+j*.837
        box(x,.023,z,.611,.014,.815,['f7f0d5','ece6cc'][(i+j)%2],.005)
        if j>0 and i>0:cube((x-.311,.032,z-.418),(.083,.003,.086),'5f9e8f',.001,q(Y,.7854))
section('GardenTile')
# Bedroom dressing mirror, storage bench and a new pair of bedside slippers.
box(9.862,1.14,-2.193,.106,1.922,1.015,wood,.052)
box(9.8,1.137,-2.193,.035,1.831,.911,cream)
box(9.769,1.139,-2.195,.023,1.738,.832,'a0c7cb')
for j in range(3):cube((9.74,1.367+j*.119,-2.183),(.017,.046,.589),'c9e9e7',.006,q(X,.741))
section('Cut_DresserMirror')['owner']='Cut_Right0'
roundboard((8.501,.231,-1.176),(2.019,.416,.663),oak,.116)
plushpad((8.494,.487,-1.179),(1.974,.143,.679),'ecab88',.157,cream)
for j in range(2):
    box(8.003+j*.984,.244,-1.519,.81,.272,.034,cream)
    front(8.003+j*.984,.244,-1.554,.033,.046,wood)
for k in [-1,1]:
    ball((7.371+k*.149,.079,-1.736),(.119,.076,.193),'8aaf9c',q(Y,k*.127))
    ball((7.37+k*.149,.087,-1.629),(.101,.047,.096),cream)
section('Cut_DressingSeat')
# Low carved borders around the central foyer. Flush brass inlays keep the
# traffic lane readable without introducing a wall around the playing mat.
for j in range(2):
    x=-2.684+j*.094
    box(x,.001,.397,.024,.005,6.829,'d9995d',.002)
for j in range(7):
    z=3.429+j*.214
    cube((-2.638,.008,z),(.079,.003,.079),wood,.001,q(Y,.7854))
section('Inlay')

