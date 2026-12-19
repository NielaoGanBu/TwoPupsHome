# Smooth sections. Single closed shells, continuous normals even across the seam.
def shell(label,p,profile,c,N=64,M=40):
    def build(b):
        prev=[]
        for j in range(M+1):
            lat=pi*(j/M-.5)
            rx,rz,y,cx,cz=profile(sin(lat),cos(lat))
            row=[]
            for k in range(1 if j in (0,M) else N):
                ang=2*pi*k/N
                row.append(b.verts.new(v((rx*cos(ang)+cx,y,rz*sin(ang)+cz))))
            if prev:
                for k in range(N):
                    a=prev[k%len(prev)];b0=prev[(k+1)%len(prev)];c0=row[(k+1)%len(row)];d=row[k%len(row)]
                    loop=list(dict.fromkeys([a,d,c0,b0]))
                    b.faces.new(loop).smooth=True
            prev=row
        bmesh.ops.recalc_face_normals(b,faces=b.faces[:])
    return obj(mesh(('smooth',label),build),p,(1,1,1),c)
def dog(gold):
    global parent
    key='J_' if gold else 'B_';fur='f6d29a' if gold else 'fffcf5'
    root=joint('Jin' if gold else 'Bai',(0,0,0))
    body=parent=joint(key+'Body',(0,.64,0),root)
    def torso(u,h):
        a=h**.74*(1-.179*u)
        return .406*a,.335*a,.478*u,0,-.017*u
    shell('pea', (0,.596,0),torso,fur)
    merge(parent,key+'Coat')
    if gold:
        band=rev((0,.746,-.005),[(.366,-.033),(.4,-.033),(.405,-.026),(.399,.027),(.391,.033),(.37,.033)],'f26457',72)
        band.scale.y=.836
        merge(parent,key+'Collar')
    head=parent=joint(key+'Head',(0,1.02,0),body)
    def pear(u,h):
        w=(.516 if gold else .509)*h**.91*(1-.145*u-.038*u*u)
        return w,.422*h**.89,.421*u,0,.028-.042*u
    shell(key+'pear',(0,1.103,0),pear,fur,88,56)
    merge(parent,key+'Face')
    for k,suf in [(-1,'L'),(1,'R')]:
        parent=joint(key+'Ear'+suf,(k*.382,1.334,-.016),head)
        def ear(u,h):
            a=h**.92*(1-.177*u)
            if gold:return .148*a,.172*a,.302*u,k*(.526-.079*u-.037*u*u),.049-.052*u
            return .149*a,.148*a,.173*u,k*(.412+.062*u),-.012-.024*u
        shell(key+suf,(0,1.101 if gold else 1.364,0),ear,'efc789' if gold else fur,56,36)
        parent=joint(key+'Eye'+suf,(k*.189,1.061,.427),head)
        ball((k*.189,1.061,.427),(.034,.036,.017),ink,q(Y,k*.312),36)
        ball((k*.189-.009,1.072,.444),(.008,.008,.004),white,n=16)
        ball((k*.189+.009,1.048,.443),(.004,.004,.003),'ffddb1',n=12)
        parent=head
        ball((k*.283,.998,.377),(.068,.037,.012),'ffae83' if gold else 'ffc0b4',q(Y,k*.477)@q(X,.18),32)
        parent=joint(key+'Arm'+suf,(k*.354,.761,.027),body)
        shell(key+'flipper'+suf,(0,.608,0),lambda u,h:(.116*h**.79,.135*h**.86,.216*u,k*(.421-.063*u-.025*u*u),.063-.053*u),fur,40,28)
        parent=joint(key+'Leg'+suf,(k*.213,.33,0),body)
        shell(key+'foot'+suf,(0,.208,0),lambda u,h:(.157*h**.686,.171*h**.77,.208*u,k*(.218-.009*u),.028-.044*u),fur,48,32)
        for dx,dz,r in [(0,-.018,.059),(-.063,.065,.021),(0,.086,.023),(.063,.065,.021)]:
            ball((k*.227+dx,.002 if r>.04 else .011,.072+dz),(r,.009,r*.85),'784336' if gold else 'f0a28e',n=20)
    parent=joint(key+'Mouth',(0,.992,.454),head)
    ball((0,1.049,.46),(.054,.037,.026),ink,n=40)
    ball((-.015,1.059,.485),(.011,.005,.003),'ae8076',q(Z,.24),n=14)
    line([(0,1.033,.46),(0,.997,.456)],.014,ink)
    for k in [-1,1]:
        smile=[(k*.138*i/18,.998-.038*sin(pi*i/18),.455-.019*(i/18)**2-.009*sin(pi*i/18)) for i in range(19)]
        cord(smile,.014,ink,sides=12)
        ball(smile[-1],(.014,)*3,ink,n=14)
    parent=joint(key+'Grin',(0,.985,.454),parent)
    ball((0,.948,.448),(.071,.065,.016),ink,q(X,.108),32)
    ball((0,.924,.459),(.044,.025,.009),'f07879',q(X,.137),28)
    ball((-.016,.928,.467),(.012,.004,.003),'ffb79e',q(Z,.23),12)
    parent=joint(key+'Tail',(0,.44,-.32),body)
    if gold:
        ball((0,.445,-.496),(.073,.064,.226),fur,q(X,.29),36)
    else:ball((0,.485,-.396),(.126,.131,.145),fur,n=40)
    for j in list(groups):
        if j:merge(j,j.name+'_geo')
    parent=None
    root.location=v((.55 if not gold else 1.87,0,2.72))
    return root
