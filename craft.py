"""Reusable small joinery and textile meshes, in game coordinates."""
def cord(pts,r,c,closed=False,sides=8):
    # A single smooth tube. Transport the local basis over the spine.
    pts=[Vector(p) for p in pts]
    start=pts[0]
    path=tuple(tuple(round(k,6) for k in p-start) for p in pts)
    def surface(bm):
        previous=None
        seq=[v(j) for j in path]
        rows=[]
        for j,pt in enumerate(seq):
            before=seq[j-1] if j or closed else seq[0]
            after=seq[(j+1)%len(seq)] if j<len(seq)-1 or closed else seq[-1]
            direction=(after-before).normalized()
            if previous is None: a=direction.orthogonal().normalized()
            else:
                a=(previous-direction*direction.dot(previous)).normalized()
                if a.length<.001:a=direction.orthogonal().normalized()
            bn=direction.cross(a);previous=a
            row=[bm.verts.new(pt+r*(a*cos(i*2*pi/sides)+bn*sin(i*2*pi/sides))) for i in range(sides)]
            rows.append(row)
        for j in range(0 if closed else 1,len(rows)):
            for i in range(sides):
                bm.faces.new((rows[j-1][i-1],rows[j-1][i],rows[j][i],rows[j][i-1])).smooth=True
        if not closed:
            bm.faces.new(tuple(reversed(rows[0])))
            bm.faces.new(rows[-1])
    return obj(mesh(('tube',path,r,closed,sides),surface),start,(1,1,1),c)

def rev(p,profile,c,n=40,rot=None):
    # Radial profile is given as (radius,height), from the underside up.
    def surface(bm):
        prev=None
        for radius,h in profile:
            row=[bm.verts.new(v((radius*cos(2*pi*i/n),h,radius*sin(2*pi*i/n)))) for i in range(n)]
            if prev:
                for i in range(n):
                    face=bm.faces.new((prev[i-1],row[i-1],row[i],prev[i]))
                    face.smooth=True
            else:bm.faces.new(row)
            prev=row
        bm.faces.new(tuple(reversed(prev)))
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    return obj(mesh(('turned',tuple(profile),n),surface),p,(1,1,1),c,rot)

def outline(w,d,r,n=9):
    return [(sx*(w*.5-r)+r*cos((i+j/n)*pi/2),sz*(d*.5-r)+r*sin((i+j/n)*pi/2))
            for i,(sx,sz) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]) for j in range(n+1)]

def roundboard(p,d,c,r=.09,b=.014,rot=None):
    """Broad, radiused face and independent rolled edge for wood, paper or a mat."""
    w,h,l=d
    r=min(r,w*.499,l*.499)
    b=min(b,r*.81,h*.499)
    def make(bm):
        prev=None
        for side in (-1,1):
            for j in range(4):
                a=pi*.5*(1-j/3 if side<0 else j/3)
                inset=b*(1-cos(a))
                h1=side*(h/2-b+b*sin(a))
                row=[bm.verts.new(v((x,h1,z))) for x,z in outline(w-2*inset,l-2*inset,r-inset)]
                if prev:
                    for i in range(len(row)):
                        bm.faces.new((prev[i-1],row[i-1],row[i],prev[i])).smooth=True
                else:bm.faces.new(row)
                prev=row
        bm.faces.new(tuple(reversed(row)))
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    return obj(mesh(('board',tuple(d),r,b),make),p,(1,1,1),c,rot)

def plushpad(p,d,c,r=.2,seam=None,rot=None,dent=0):
    """Tailored seat or pillow with a pinched perimeter and optional central dimple."""
    w,h,l=d
    r=min(w*.484,l*.484,r)
    def make(bm):
        prev=None
        for j in range(21):
            t=j/20
            s=sin(t*pi)**.442 if 0<j<20 else .0002
            y=-cos(t*pi)*h*.5
            if j>10:y-=dent*math.exp(-s*s*5)
            row=[bm.verts.new(v((x*s,y*(1-.043*s*s*cos(x*11+z*7)),z*s))) for x,z in outline(w,l,r)]
            if prev:
                for i in range(len(row)):
                    bm.faces.new((prev[i-1],row[i-1],row[i],prev[i])).smooth=True
            else:bm.faces.new(row)
            prev=row
        bm.faces.new(tuple(reversed(prev)))
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    o=obj(mesh(('linen',tuple(d),r,dent),make),p,(1,1,1),c,rot)
    if seam:
        def apply(x,z):
            local=v((x,0,z))
            if rot:local=rot@local
            return (p[0]+local.x,p[1]+local.z,p[2]-local.y)
        cord([apply(x,z) for x,z in outline(w,l,r)],min(.012,h*.06),seam,True)
    return o

def stage(name,p,rot=None):
    a=merge(None,name)
    a.location=v(p)
    if rot:
        a.rotation_mode='QUATERNION'
        a.rotation_quaternion=rot
    return a

def setup_cycles(samples=16):
    S.render.engine='CYCLES'
    S.cycles.samples=samples
    S.cycles.use_denoising=True
    S.cycles.max_bounces=4
    S.cycles.diffuse_bounces=2
    S.cycles.use_adaptive_sampling=True
    S.cycles.adaptive_threshold=.025
    # Leave saved hardware preferences untouched.
    if '--cpu' not in sys.argv:
        try:
            prefs=bpy.context.preferences.addons['cycles'].preferences
            prefs.compute_device_type='OPTIX'
            prefs.refresh_devices()
            if any(d.type=='OPTIX' for d in prefs.devices):
                for d in prefs.devices:d.use=(d.type=='OPTIX')
                S.cycles.device='GPU'
        except Exception as error:print('Using CPU',error)
    S.view_settings.view_transform='AgX'
    S.render.resolution_percentage=100
