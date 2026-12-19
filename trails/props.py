"""Original folded paper, felt daisy and floating guiding light. Y up.
Each has a low base at y=0 and faces the front edge of the living-room rug.
The coloured paper is a set of separate folded panels with solid edges.
"""
def folded_panel(points,colour,gauge=.004):
    def surface(bm):
        vv=[v(p) for p in points]
        normal=(vv[1]-vv[0]).cross(vv[2]-vv[0]).normalized()
        top=[bm.verts.new(p+normal*gauge*.5) for p in vv]
        low=[bm.verts.new(p-normal*gauge*.5) for p in vv]
        bm.faces.new(top)
        bm.faces.new(list(reversed(low)))
        for j in range(len(top)):
            bm.faces.new((top[j-1],top[j],low[j],low[j-1]))
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    obj(mesh(('paper',tuple(points),gauge),surface),(0,0,0),(1,1,1),colour)

def paper_skiff():
    # Keel, paired gunwales, two folded corners and a tiny pennant.
    for j in (-1,1):
        for s in (-1,1):
            lip=(.356*s,.197,0)
            edge=(.203*s,.035,.051*j)
            pocket=(0,.138,.139*j)
            middle=(0,.012,.074*j)
            folded_panel([lip,edge,pocket],'f7c069' if s<0 else 'f2936d',.006)
            folded_panel([pocket,edge,middle],'f7ac75' if j>0 else 'd98160',.006)
            folded_panel([(.012*s,.146,.124*j),lip,(.129*s,.063,.049*j)],cream)
            folded_panel([lip,edge,(.168*s,.029,0)],'c85a3a')
            folded_panel([middle,edge,(0,.003,0)],'d77c4c')
            folded_panel([(.16*s,.077,0),(0,.39,0),(0,.114,.072*j)],'fff8df' if s<0 else '86c3b4',.007)
            rod(lip,pocket,.007,cream,n=10)
        rod((0,.112,.073*j),(0,.383,0),.0065,'ce9763',n=10)
        for u in range(4):
            xx=(u-1.5)*.071
            ball((xx,.083,.112*j-.02*abs(u-1.5)*j),(.015,.014,.008),cream,q(Y,j*xx*2.7),n=10)
    cyl((0,.354,0),.009,.233,walnut,n=12)
    folded_panel([(.006,.458,0),(.139,.422,.013),(.006,.379,0)],rose,.008)
    ball((0,.466,0),(.019,.021,.019),gold,n=12)
    for s in (-1,1):
        ball((.022*s,.419,.007),(.016,.023,.007),cream,q(Z,-.67*s),n=12)
    skiff=prop_asset('Prop_PaperSkiff')
    skiff['folds']=28
    skiff['role']='Sail a path drawn by hand'

def felt_sprig():
    cord([(0,0,0),(-.006,.045,0),(.012,.121,-.013),(.005,.214,.008),(.002,.27,0)],.012,pine)
    for j in (-1,1):
        rise=.086 if j>0 else .116
        ball((.061*j,rise,0),(.078,.031,.031),'6ca86b' if j>0 else 'a6bc66',q(Z,j*.43),n=18)
        cord([(.006*j,rise-.018,.013),(.069*j,rise,.03),(.114*j,rise+.029,.016)],.004,pine,sides=5)
    # Lift the corolla towards the player. The tips of the petals cup the
    # button centre. Pink felt is the dye target for per-knot thread colours.
    axis=q(X,-.593)
    def place(x,y,z):
        a=axis@v((x,y,z))
        return (a.x,.27+a.z,-a.y+.013)
    for i in range(8):
        a=i*pi/4
        pos=place(.081*cos(a),.081*sin(a),.015)
        ball(pos,(.081,.043,.023),'eb6375',axis@q(Z,a)@q(Y,-.22),n=18)
        cord([place(.056*cos(a),.056*sin(a),.032),place(.102*cos(a),.102*sin(a),.041),
              place(.126*cos(a),.126*sin(a),.043)],.0033,cream,sides=5)
    ball(place(0,0,.033),(.068,.068,.042),'f5aa37',axis,n=20)
    ball(place(0,0,.043),(.061,.061,.034),'ffd25e',axis,n=16)
    for i in range(7):
        a=i*2*pi/7
        ball(place(.036*cos(a),.036*sin(a),.072),(.007,.007,.005),cream,axis,n=8)
    for j in (-1,1):
        ball(place(.021*j,.005,.076),(.0053,.007,.0047),ink,axis,n=8)
    cord([place(-.012,-.012,.077),place(0,-.019,.077),place(.012,-.012,.077)],.003,walnut,sides=6)
    flower=prop_asset('Prop_FeltSprig')
    flower['thread']='eb6375'
    flower['role']='Garden or a gift between two friends'

def wish_light():
    rev((0,0,0),[(.066,.006),(.091,.012),(.099,.024),(.091,.04),(.062,.053)],teal,28)
    ring((0,.034,0),.093,.093,.006,cream)
    rev((0,0,0),[(.05,.044),(.074,.069),(.077,.121),(.049,.169)],'ffedaa',24)
    for j in range(5):
        a=2*pi*j/5+.33
        cord([(r*cos(a),h,r*sin(a)) for r,h in [(.062,.043),(.08,.073),(.08,.121),(.051,.174)]],.0038,'d87841',sides=5)
    rev((0,0,0),[(.054,.162),(.076,.17),(.071,.183),(.028,.213)],rose,28)
    ring((0,.229,0),.027,.027,.0057,wood,True)
    ball((0,.106,.079),(.021,.026,.007),rose,n=12)
    o=prop_asset('Prop_WishLight')
    o['role']='Catch a travelling spark'

paper_skiff()
felt_sprig()
wish_light()
