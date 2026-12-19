"""Shallow relief village beyond the panes, with tucked curtains."""
def observatory_bay():
    # The main observation glass always stays. Only the short, adjoining
    # window/sill cassette gives way when the south playroom is installed.
    # All cuts are made on the jambs, never through a curtain or a landscape.
    z=10.68
    west,east=.619,7.816
    a=1.007
    cx,width=layout['plan']['southDoor']
    joint=cx-width/2
    b=cx+width/2
    low=.638
    high=3.138
    def border(l,r):
        span(l,r,3.324,.337,z,'ffeece')
        span(l,r,3.487,.084,z,light,.226)
        span(l,r,3.172,.131,z-.011,oak,.246)
        span(l,r,3.097,.049,z-.134,'f4cea0',.061)
        rod((l,3.266,z-.207),(r,3.266,z-.207),.022,walnut)
    def pane(l,r,key):
        w=r-l; x=(l+r)*.5
        span(l,r,.314,.642,z,'ffebca')
        span(l,r,.106,.202,z,oak,.224)
        span(l,r,.206,.033,z-.014,light,.241)
        span(l,r,.612,.126,z-.107,light,.419)
        span(l,r,.663,.029,z-.112,'fbe2b4',.441)
        span(l,r,.55,.048,z-.071,oak,.243)
        # Recessed sky, physically separate panes and a layered foreground.
        # Its dedicated blue material is a time-of-day panorama in the game.
        box(x,(high+low)/2,z+.067,w,high-low,.017,'81beda',0)
        box(x,(high+low)/2,z-.095,w,high-low,.012,gl,.002)
        for t in [l+.025,r-.025]:
            box(t,1.898,z-.031,.064,2.514,.162,'f1d4a1')
            box(t,1.898,z-.117,.031,2.491,.043,cream)
        # Low, rounded paper hills and miniature cottages occupy the nearest
        # eighth of the view. The optical line is above all their rooftops.
        for layer in (0,1):
            def valley(bm):
                prev=None
                for n in range(93):
                    u=n/92
                    xx=l+w*u
                    yy=.851+.09*sin(xx*3.17+layer*3)+.042*sin(xx*6.73+.33)-.085*layer
                    row=[bm.verts.new(v((xx,y,z+.033-layer*.032))) for y in (.653,yy)]
                    if prev:bm.faces.new((prev[0],prev[1],row[1],row[0]))
                    prev=row
            obj(mesh(('valley',key,layer),valley),(0,0,0),(1,1,1),['527f83','305966'][layer])
        for n in range(int(w*3.1)):
            xx=l+.20+n*.303
            if xx>r-.148:break
            ground=.795+.071*sin(xx*3.17)
            if n%4 in (0,3):
                box(xx,ground+.075,z-.034,.206,.169,.048,['b88566','d4ad80'][n%2],.007)
                for side in [-1,1]:
                    cube((xx+.056*side,ground+.197,z-.042),(.161,.045,.069),['8d4e50','65465a'][n%2],.007,q(Z,-side*.574))
                    box(xx+.047*side,ground+.091,z-.065,.038,.063,.012,'ffedaa',.004)
            else:
                h=.141+.073*sin(5.1*xx)**2
                rod((xx,ground-.129,z-.031),(xx,ground+.117,z-.031),.012,walnut)
                ball((xx,ground+.095,z-.038),(.09,h,.037),['3c6c68','416e60','447b6f'][n%3],n=12)
    def curtain(x,sign):
        for i in range(8):
            px=x+sign*(i*.062-.135)
            span(px-.016,px+.016,3.193,.154,z-.204,cream,.041)
        for k in range(7):
            def get(t):
                wave=.063*cos(k*2.239)
                bend=.226*math.exp(-((t-.737)/.264)**2)
                u=(k-3)*(.068+.014*t)*(1-bend*2.4)
                return (x+sign*(u-.108+bend),3.116-2.487*t+.015*cos(k*2)*t,z-.232+wave-.063*t*t)
            def pleat(bm):
                prev=[]
                for i in range(28):
                    row=[]
                    for j in range(17):
                        t=i/27; xx,y,d=get(t);angle=j*pi/8
                        row.append(bm.verts.new(v((xx+.059*cos(angle),y,d+.059*sin(angle)))))
                    if prev:
                        for j in range(16):bm.faces.new((prev[j],row[j],row[j+1],prev[j+1])).smooth=True
                    prev=row
                bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
            obj(mesh(('bay silk',sign,k),pleat),(0,0,0),(1,1,1),'fff0d2' if k%2==0 else 'f8e2bf')
        xx=x+.117*sign
        box(xx,1.313,z-.391,.348,.102,.081,'c66250',.027)
        front(xx,1.313,z-.439,.051,.023,gold)
    wall(west,a,z,'ffedcf')
    border(west,joint);pane(a,joint,'big')
    # No central transom behind the telescope. Thin trim and the hanging
    # miniature moon frame the sky at the opposite side of the glass.
    curtain(a-.122,-1)
    for xx,h in [(1.46,.38),(1.79,.233)]:
        rod((xx,3.26,z-.206),(xx,3.26-h,z-.206),.009,'b07749')
        yy=3.26-h
        for i in range(4):
            u=i*pi/2
            ball((xx+.051*sin(u),yy+.051*cos(u),z-.206),(.026,.079,.018),gold,q(Z,-u),12)
        orb(xx,yy,z-.217,.038,'ffedaa')
    section('Cut_Front2')['vista']='south-observatory'
    border(joint,east);wall(b,east,z,'ffedcf')
    for xx in (joint,b):
        box(xx,1.571,z,.121,3.138,.202,light)
        box(xx,.157,z,.159,.317,.26,oak)
        box(xx,3.056,z,.21,.163,.277,oak)
    curtain(b+.12,1)
    section('Cut_Front3')['clearway']=width-.121
    pane(joint+.048,b-.048,'wing')
    bay=section('Cut_FrontBay')
    bay['vista']='removable-window';bay['sill']=low
    bay['openWith']='arcade'

def view_beyond(a,b,bottom,z,kind):
    # These sit behind, and are part of, the individual window. No backdrop can
    # float across the floor when its corresponding wall drops away.
    width=b-a
    h=3.012-bottom
    x=(a+b)*.5
    box(x,bottom+h*.5,z-.132,width,h,.025,'92cfe1',0)
    if kind==0:
        # Bathroom: high, private rippled glass.
        for j in range(max(4,int(width/.081))):
            xx=a+.036+j*.081
            box(xx,bottom+.5*h,z-.035,.056,h,.061,'d2e4d9',.023)
        return
    cy=bottom+h*.748
    if width>1.81:
        front(x+width*(.179 if kind%2 else -.193),cy,z-.111,min(.206,h*.128),.013,'ffe7a2')
    # Cropped bands of rolling hills below both the sky and the crossbar.
    for level,c in enumerate(('8ab2b6','83ae8f','50897c')):
        def landscape(bm):
            prev=None
            for j in range(65):
                t=j/64
                top=bottom+h*(.442-.106*level+.062*sin(t*7.15+1.719*level+kind)+.023*cos(t*16.4+level))
                row=[bm.verts.new(v((width*t,dy,-.081+.028*level))) for dy in (0,top-bottom)]
                if prev:bm.faces.new((prev[0],row[0],row[1],prev[1]))
                prev=row
        obj(mesh(('hill',width,h,kind,level),landscape),(a,bottom,z),(1,1,1),c)
    count=max(1,int(width/.535))
    for j in range(count):
        xx=a+width*(j+.529)/count
        y=bottom+h*(.191+.034*cos(j*2+kind))
        if (j+kind)%3==1:
            box(xx,y+.103,z-.046,.266,.262,.036,'ffe4ba',.012)
            for k in [-1,1]:
                cube((xx+.074*k,y+.258,z-.019),(.191,.038,.035),rose,.009,q(Z,-k*.46))
                box(xx+k*.061,y+.149,z-.017,.043,.061,.021,'ffedaa')
        else:
            rod((xx,y,z-.018),(xx,y+.294,z-.018),.014,'98714f')
            for k in (-1,0,1):
                ball((xx+k*.082,y+h*(.174+.039*cos(j*8))+(.078 if not k else 0),z-.016),(.111,.149+.032*(k==0),.02),('73a068','9dbc63','669069')[(kind+j)%3],n=16)
    for j in range(2):
        u=(.18+j*.486) if kind%2 else (.31+j*.428)
        for k in (-1,0,1):
            ball((a+width*u+.101*k,bottom+h*(.803-.17*j)+(.048 if k==0 else 0),z-.087),(.134,.053+.018*(k==0),.011),'f9fcf3',n=16)

def drapes(x,w,bottom,z,c):
    rod((x-w/2-.217,3.207,z+.279),(x+w/2+.217,3.207,z+.279),.027,walnut)
    for k in (-1,1):
        u=x+k*w/2
        edge=bottom+.011
        length=3.117-edge
        def sample(s,t):
            width=.492+.165*(t**3)-.182*math.exp(-((t-.698)/.186)**2)
            fx=u+k*(.087+(s-.5)*width+.069*sin(pi*t))
            fy=3.116-length*t+.019*t*cos(s*9*pi)
            fz=z+.303+(.063+.019*t)*sin(s*9*pi+.092*sin(t*6))+.086*(t**4)
            return fx,fy,fz
        def make(bm):
            last=[]
            for j in range(19):
                row=[bm.verts.new(v(sample(t/48,j/18))) for t in range(49)]
                if last:
                    for i in range(48):
                        face=(last[i],row[i],row[i+1],last[i+1])
                        bm.faces.new(face if k==1 else tuple(reversed(face))).smooth=True
                last=row
        obj(mesh(('drape',u,w,bottom,k,z),make),(0,0,0),(1,1,1),c)
        for f in (.927,.964):
            cord([(xx,yy,zz+.01) for xx,yy,zz in [sample(j/48,f) for j in range(49)]],.011,'efb586')
        for j in range(6):
            xx,yy,zz=sample(j/5,0)
            rod((xx,yy,zz),(xx,3.208,z+.282),.022,cream)
        orb(u+k*.237,3.205,z+.279,.057,wood)
        cube((u+k*.144,3.116-.694*length,z+.358),(.392,.092,.128),'e38e6d',.041,q(Z,-k*.039))
        orb(u+k*.061,3.116-.694*length,z+.436,.048,cream)
