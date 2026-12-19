"""Open kitchen. All coordinates are in layout.json's +Y-up room space."""
k=KITCHEN

def tap(x,y,z):
    cord([(x,y,z),(x,y+.36,z),(x,y+.434,z+.049),(x,y+.44,z+.237),(x,y+.383,z+.298)],.036,'918e81')
    for d in (-1,1):disk(x+d*.152,y+.08,z,.045,.122,walnut)

# Glazed square tiles, corner inserts and a thin oak threshold set flush to the floor.
left,right,back,edge=k['tile']
cols,rows=16,8
tw=(right-left)/cols;td=(edge-back)/rows
box((right+left)*.5,.001,(edge+back)*.5,right-left,.008,edge-back,'c2b499',.003)
for j in range(rows):
    for i in range(cols):
        x=left+(i+.5)*tw;z=back+(j+.5)*td
        box(x,.009,z,tw-.012,.014,td-.012,['e6ebd8','dce9d7','eef0dc','e0ebd6'][(i+j)%2+2*int((i*5+j*7)%11==0)],.005)
        if i and j and i%2==j%2==0:
            cube((x-tw*.5,.017,z-td*.5),(.099,.004,.099),'85ac97',.001,q(Y,pi/4))
box((right+left)*.5,.009,edge,right-left,.019,.061,'c98859',.008)
box((right+left)*.5,.02,edge,right-left-.006,.004,.012,'ffd991',.001)
section('KitchenTile')

# Tall cabinets, independent oven and air gaps around the refrigerator.
for n,x in enumerate(k['pantry']):cupboard(n,x)
section('Cut_Pantry')
x,z=k['oven']
box(x,.565,z,.848,1.091,.979,cream,.047)
box(x,.542,z+.503,.747,.698,.053,navy,.025)
box(x,.549,z+.537,.646,.461,.019,'314552',.009)
box(x,.78,z+.576,.581,.069,.111,wood)
for i in (-1,0,1):front(x+.261*i,.988,z+.51,.052,.087,walnut)
mug(x-.016,1.113,z+.085,peach)
section('Cut_Oven')
photo_frame('train','Oven',x,1.984,-6.972,.582,'Cut_OvenFrame',walnut)
section('Cut_OvenFrame')
cold_storage(*k['fridge'])
section('Cut_Fridge')

# Continuous counter, sink and two-burner hob.
x,z=k['counter']
for i in range(5):
    xx=x+(i-2)*.835
    front_case(xx,.018,z+.486,.826,.956,.983,teal)
    for j in range(2):
        pull_out('Prep'+str(i)+str(j),'Cut_Worktop','料理抽屉',xx,.301+.421*j,z+.522,.741,.38,.822,'99c8a8',wood,i+j)
box(x,.996,z,4.212,.112,1.086,cream,.037)
section('Cut_Worktop')
x,z=k['sink']
box(x,1.054,z,1.122,.066,.649,'ddd6c9',.032)
box(x,1.085,z,.981,.025,.527,'89bbb7')
tap(x,1.064,z-.354)
for d,c in [(-.639,'bf8061'),(-.498,peach),(.528,teal)]:
    disk(x+d,1.154,z-.355,.064,.20,c)
    disk(x+d,1.275,z-.355,.044,.057,cream)
x,z=k['hob']
box(x,1.074,z,1.253,.067,.77,navy)
for i in [-1,1]:
    disk(x+i*.32,1.11,z,.252,.038,ink)
    ring((x+i*.32,1.142,z),.201,.201,.012,peach)
disk(x+.322,1.268,z,.241,.278,rose,1.071)
disk(x+.322,1.411,z,.275,.045,cream)
orb(x+.322,1.46,z,.056,wood)
for d in (-1,1):box(x+.322+d*.292,1.332,z,.136,.056,.091,rose)
plant(x+1.303,1.052,z-.037,.78,peach)
section('Cut_Kitchen')
box(1.146,2.236,-6.739,1.399,.08,.485,oak)
for i,c in enumerate([cream,peach,white,teal]):
    x=.615+.334*i
    disk(x,2.447,-6.703,.147,.339,c)
    disk(x,2.635,-6.703,.159,.057,wood)
    box(x,2.453,-6.556,.129,.085,.016,light)
rod((.157,2.041,-6.656),(1.751,2.041,-6.656),.023,wood)
for i in range(4):
    x=.739+i*.252
    rod((x,2.057,-6.644),(x,1.714,-6.644),.021,wood)
    ball((x,1.704,-6.632),(.071,.112,.042),[oak,teal,peach,wood][i])
section('Cut_Spices')
for i,c in enumerate([cream,'ffe3aa']):
    x=k['fridge'][0]+.009+i*.376
    cube((x,2.479+i*.096,-6.945),(.325,.449,.032),c,.007,q(Z,.094-.176*i))
    front(x,2.651+i*.096,-6.921,.037,.039,rose)
    for j in range(3):box(x,2.365+j*.056+i*.096,-6.919,.142+.024*(j%2),.015,.015,wood)
for x in [-1.64,-.642]:
    line([(x,3.313,-6.953),(x,3.313,-6.077),(x,2.774,-6.077)],.017,wood)
    disk(x,2.727,-6.077,.214,.172,teal,.356)
    orb(x,2.644,-6.077,.087,'ffedaa')
section('Cut_CookDetails')

# Separate the wall clock from the fruit cupboard so it always has a wall.
front(2.419,2.513,-6.901,.404,.104,walnut)
front(2.419,2.513,-6.824,.363,.084,cream)
for j in range(12):
    a=2*pi*j/12
    front(2.419+.293*cos(a),2.513+.293*sin(a),-6.773,.018,.016,wood)
orb(2.419,2.513,-6.738,.038,rose)
section('Cut_Clock')
for n,a,extent,r in [('Minute',.33,.259,.012),('Hour',-1.17,.185,.019)]:
    rod((0,0,0),(0,extent,0),r,walnut)
    orb(0,extent,0,r,walnut)
    stage('Cut_'+n,(2.419,2.513,-6.755 if n=='Minute' else -6.742),q(Z,a))
front_case(2.421,.025,-5.975,.788,1.164,.968,light)
box(2.421,1.225,-6.461,.872,.104,1.061,cream)
for j in range(3):
    pull_out('Fruit'+str(j),'Cut_FruitCabinet','水果柜',2.421,.273+j*.354,-5.934,.692,.305,.824,'f5d3ad',wood,j)
ball((2.405,1.321,-6.469),(.352,.11,.333),teal,n=40)
for i in range(5):
    a=i*1.257
    orb(2.405+.191*cos(a),1.431,-6.469+.191*sin(a),.119,[red,gold][i%2])
section('Cut_FruitCabinet')

# Striped mat on tile and tufted passage runner with a seven-diamond pattern.
box(-1.201,.028,-4.943,2.74,.021,.785,'dd8851')
for i in range(12):box(-2.417+.219*i,.042,-4.943,.044,.007,.746,cream)
section('KitchenMat')
rx,rz=k['runner']
for i,c in enumerate(['ad7356','fbdfb3','63978c','9ebfa0']):
    roundboard((rx,.021+i*.006,rz),(3.321-i*.136,.008,1.26-i*.139),c,.236-i*.031,.003)
for j in range(7):
    x=rx+(j-3)*.399
    cube((x,.045,rz),(.243,.006,.243),'f3e1aa',.003,q(Y,.7854))
    cube((x,.049,rz),(.131,.003,.131),'77a28e',.001,q(Y,.7854))
    disk(x,.052,rz,.033,.004,'f7d995')
for j in range(12):
    for d in (-1,1):
        z=rz-.4+j*.072
        cord([(rx+d*1.66,.03,z),(rx+d*1.703,.026,z+.012),(rx+d*1.738,.019,z+.008*sin(j))],.008,'c99a63')
section('Clover')

# Soft divider. A fluted, rounded breakfast ledge with a foot rail, two stools
# and a citrus press for the orange they always split.
bx,bz=k['bar']; bw,bd=k['barWidth'],k['barDepth']
roundboard((bx,.112,bz-.057),(bw-.246,.185,bd-.374),'976345',.246,.024)
roundboard((bx,.578,bz-.055),(bw-.165,.863,bd-.242),'518b80',.267,.034)
for j in range(23):
    x=bx+(j-11)*.091
    box(x,.555,bz+.381,.05,.797,.037,'78afa0',.018)
for d in (-1,1):
    for j in range(5):
        a=(j+.66)*.28
        disk(bx+d*(1.034+.266*sin(a)),.556,bz+.112+.265*cos(a),.024,.802,'76ac98')
    x=bx+d*.99
    rod((x,.242,bz+.365),(x,.257,bz+.518),.017,'af7250')
rod((bx-1.04,.257,bz+.518),(bx+1.04,.257,bz+.518),.022,'d69657')
roundboard((bx,.983,bz),(bw-.042,.089,bd-.046),'c47146',.299,.025)
roundboard((bx,1.064,bz),(bw,.149,bd),'f5c490',.315,.044)
roundboard((bx,1.132,bz),(bw-.063,.037,bd-.061),'fff0c9',.295,.015)
section('Cut_Bar')
for j,(x,z) in enumerate(k['stools']):
    for t in range(4):
        a=(t+.5)*pi*.5
        rod((x+.302*cos(a),.014,z+.302*sin(a)),(x+.189*cos(a),.582,z+.189*sin(a)),.046,wood,1.125)
    ring((x,.235,z),.261,.261,.018,'d89554')
    disk(x,.588,z,.347,.094,light)
    rev((x,.632,z),[(.304,0),(.335,.023),(.342,.092),(.322,.134),(.286,.154),(.182,.169),(.031,.147)],['e79269','71b19f'][j],48)
    ring((x,.713,z),.342,.342,.012,cream)
    disk(x,.777,z,.027,.012,wood)
    section('Cut_Stool'+str(j))
# Linen placemat, orange slices, tiny glasses with striped straws and a citrus press.
roundboard((bx-.298,1.16,bz+.043),(1.621,.014,.748),'aed0b3',.124,.005)
for d in (-1,1):
    for j in (0,1):box(bx-.298+d*(.666+.058*j),1.168,bz+.043,.022,.008,.701,cream,.003)
section('Cut_OrangePress')
for j,d in enumerate((-1,1)):
    x=bx-.298+.51*d;z=bz+.204
    disk(x,1.186,z,.161,.031,cream)
    rev((x,1.196,z),[(.084,0),(.109,.011),(.129,.238),(.111,.25),(.088,.224)],['f39852','edbd57'][j])
    disk(x,1.439,z,.101,.009,'ffcf64')
    ring((x,1.438,z),.122,.122,.008,white)
    for n in range(6):
        rod((x+.063+n*.011,1.433+n*.031,z),(x+.074+n*.011,1.464+n*.031,z),.012,[white,rose if j==0 else teal][n%2])
    # A citrus wheel and eight little segments of flesh.
    front(x-.079,1.441,z+.028,.078,.021,'ffae39')
    front(x-.079,1.441,z+.041,.063,.008,cream)
    for t in range(8):
        a=t*pi/4
        ball((x-.079+.032*cos(a),1.441+.032*sin(a),z+.048),(.025,.01,.003),'ffbd49',q(Z,a),10)
    pivot_mesh('Cut_Juice'+str(j),(x,1.171,z))
disk(bx-.298,1.181,bz+.04,.245,.033,'cb7454')
disk(bx-.298,1.207,bz+.04,.213,.019,cream)
for d in (-1,1):
    orb(bx-.297+d*.094,1.294,bz+.034,.097,'ef9440')
    ball((bx-.294+d*.091,1.389,bz+.032),(.079,.02,.036),pine,q(Z,d*.41),14)
x=bx+.792;z=bz-.036
rev((x,1.149,z),[(.244,0),(.261,.039),(.248,.113),(.167,.15),(.178,.222),(.203,.247)],'e47959',48)
disk(x,1.391,z,.229,.057,cream)
ring((x,1.426,z),.207,.207,.022,oak)
rev((x,1.433,z),[(.112,0),(.101,.065),(.066,.122),(.001,.155)],gold)
for t in range(10):
    a=t*pi/5
    rod((x+.099*cos(a),1.474,z+.099*sin(a)),(x+.018*cos(a),1.578,z+.018*sin(a)),.008,'ffdf84')
cord([(x,1.269,z-.161),(x,1.269,z-.289),(x,1.748,z-.289)],.028,wood)
front(x,1.267,z+.161,.045,.034,white)
section('Cut_Juicer')
rod((x,1.748,z-.289),(x,1.748,z+.413),.028,wood)
ball((x,1.703,z),(.148,.078,.148),'e57953')
orb(x,1.748,z+.432,.055,'d3844e')
pivot_mesh('Cut_PressArm',(x,1.748,z-.289))
