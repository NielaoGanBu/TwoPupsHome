"""Native, editable 8-second greeting. Runtime scenes have their own two-actor choreography."""
S.render.engine='CYCLES';S.cycles.samples=32;S.cycles.use_denoising=True
S.render.fps=24; S.frame_start=1;S.frame_end=193
S.world=bpy.data.worlds.new('Vanilla sky'); S.world.color=(.796,.81,.839)
S.render.resolution_percentage=100
S.view_settings.view_transform='AgX'
def aim(o,p):o.rotation_euler=(v(p)-o.location).to_track_quat('-Z','Y').to_euler()
for a,p,power,size in [('Apricot sunshine',(-3,9,4),1260,6),('Skylight',(6,7,-2),770,5),('Softbox',(3,4,6),198,5)]:
    bpy.ops.object.light_add(type='AREA',location=v(p))
    l=bpy.context.object;l.name=a;l.data.energy=power;l.data.shape='DISK';l.data.size=size;aim(l,(0,0,0))
def camera(name,p,scale,offset):
    bpy.ops.object.camera_add(location=v(p)+v(offset))
    c=bpy.context.object;c.name=name;c.data.type='ORTHO';c.data.ortho_scale=scale;aim(c,p)
    return c
home=camera('01 · 全屋',(0,1.251,1.8),27.19,(3.68,23.46,21.61))
portrait=camera('02 · 一起靠近',(1.314,.808,2.734),3.739,(.177,1.749,6.53))
wallShot=camera('03 · 远行的合照',(8.076,2.268,-.35),4.063,(.073,.237,1.248))
wallShot.data.clip_start=.132
detail=camera('04 · 下一站',(-1.599,.847,9.583),3.789,(-.291,4.627,2.391))
x0,x1,z0,z1=KITCHEN['tile']
kitchenCam=camera('05 · 柑橘早餐吧',((x0+x1)*.5+PLAN['kitchenX'],1.061,(z0+z1)*.5+.564),11.41,(1.62,11.53,12.9))
artCam=camera('06 · 蜡笔和陶土',(-6.765,.723,7.689),4.111,(.46,2.909,3.619))
showcaseCam=camera('07 · 小小展览',(-8.193,1.012,5.272),3.729,(.152,.972,3.933))
def key(o,attr,value,f):
    setattr(o,attr,value);o.keyframe_insert(data_path=attr,frame=f)
def rotate(o,f,x=0,y=0,z=0):
    o.rotation_mode='QUATERNION'
    key(o,'rotation_quaternion',q(Y,y)@q(X,x)@q(Z,z),f)
def fade(t,start,end):
    u=min(1,max(0,(t-start)/(end-start)))
    return u*u*(3-2*u)
def pulse(t,a,b,c,d):return fade(t,a,b)*(1-fade(t,c,d))
def join_paws(arm,side,distance,yaw,air,weight,f):
    """Rotate the authored inner forepaw to a shared front contact plane.
    Solve the actual shell, not just the little rounded tip. No scaling."""
    rest=q(X,-.127)@q(Y,-.078*side)@q(Z,.078*side)
    if weight<=0:
        key(arm,'rotation_quaternion',rest,f)
        return
    root=q(Y,yaw)
    pending=root @ v((side*.354,.121,.027))
    # The resting flipper is curved. Select distal vertices by local height.
    tip=v((.105*side,-.369,.089))
    vertices=[p.co.copy() for p in next(m for m in arm.children if m.type=='MESH').data.vertices if p.co.z<-.099]
    lo,hi=-.22,.435
    for _ in range(13):
        span=(lo+hi)*.5
        delta=-(.144+air)
        front=sqrt(max(.017,tip.length_squared-delta**2-span**2))
        to=root.inverted() @ v((side*span,delta,front))
        reach=tip.rotation_difference(to)
        plane=max((root @ reach @ p).x*side for p in vertices)+pending.x*side
        if plane>distance-.0017:hi=span
        else:lo=span
    key(arm,'rotation_quaternion',rest.slerp(reach,weight),f)
for i,o in enumerate([bai,jin]):
    side=1 if i==0 else -1
    def part(n):return bpy.data.objects[('B_' if not i else 'J_')+n]
    # A foot stays down throughout. Height is the actual rug plane + thickness of the central pad.
    for f in range(1,194,2):
        phase=(f-1)/192*2*pi
        wave=pulse(f,6,19,36,53) if not i else pulse(f,29,44,59,76)
        prep=pulse(f,1,5,7,15) if not i else pulse(f,20,28,31,40)
        glance=pulse(f,26,41,47,64) if not i else pulse(f,8,17,26,39)
        settle=pulse(f,42,52,56,69) if not i else pulse(f,57,67,72,84)
        lag=pulse(f,10,24,44,60) if not i else pulse(f,34,48,63,81)
        hold=pulse(f,58,81,107,124)
        embrace=pulse(f,103,134,159,189)
        distance=.646-.052*hold-.097*embrace
        yaw=side*(.131+hold*.104+.09*embrace+.043*wave)
        key(o,'location',v((1.314-side*distance,.045,2.791)),f)
        rotate(o,f,y=yaw)
        air=.008*sin(phase*(4-i)+i*1.3)-.027*prep-.011*settle+.012*wave
        key(part('Body'),'location',v((0,.64+air,0)),f)
        # The reply follows the offer, then both lips relax on the embrace.
        joy=pulse(f,7+i*21,17+i*21,29+i*21,47+i*21)+.66*pulse(f,71+7*i,86+5*i,104,119)
        key(part('Grin'),'scale',(.03+.97*joy,.03+.97*joy,.03+.97*joy),f)
        for k,label in [(-1,'L'),(1,'R')]:
            key(part('Eye'+label),'location',v((k*.189+side*(.012*glance+.007*hold),.041+.007*wave,.427-k*side*.003*glance)),f)
        rotate(part('Head'),f,x=-.093-.084*wave+.047*sin(phase*3+i)+.114*prep+.073*settle,y=side*(.272*hold+.081*embrace+.243*glance),
            z=side*(.044*cos(phase*4+i)+.18*wave-.156*embrace-.072*glance))
        for k,s in [(-1,'L'),(1,'R')]:
            outer=k!=side
            a=wave if outer else hold
            if outer:
                lift=(1.513 if i else 1.871)+.347*sin(phase*(11 if not i else 9))
                rotate(part('Arm'+s),f,x=-.123-.37*a,y=.057*k,z=k*(.115+lift*a+.13*embrace))
            else:
                arm=part('Arm'+s);arm.rotation_mode='QUATERNION'
                join_paws(arm,side,distance,yaw,air,pulse(f,58,81,159,189),f)
            rotate(part('Ear'+s),f,z=k*((.147 if not i else .391)*lag+.082*sin(phase*7+i)-.069*settle))
            lift=(.096 if not i else .069)*wave*max(0,sin(phase*4+i)) if outer else 0
            key(part('Leg'+s),'location',v((k*.213,-.307-air+lift,0)),f)
            rotate(part('Leg'+s),f,x=-lift*1.426,z=k*lift*1.921)
            blink=1-.935*max(pulse(f,15+17*i,18+17*i,20+17*i,23+17*i),
                             pulse(f,68+14*i,71+14*i,73+14*i,76+14*i),
                             pulse(f,131+6*i,143+6*i,159+6*i,172+6*i))
            key(part('Eye'+s),'scale',(1,1,blink),f)
        rotate(part('Tail'),f,y=sin(phase*(9+i)+i)*(.548+.251*lag-.167*embrace),z=cos(phase*(8-i)+i)*.211)
for f,name in [(1,'见面'),(19,'小白招手'),(43,'小金毛回应'),(82,'牵爪'),(134,'靠在一起'),(161,'慢慢松开'),(193,'回到原位')]:S.timeline_markers.new(name,frame=f)
# A folded cotton quilt, independent of the runtime's adaptive blanket.
for i,c in enumerate([teal,cream,'85c3ae']):
    plushpad((6.55,.74+i*.106,-3.239),(3.275,.166,.787),c,.123,cream)
for i in range(14):
    x=5.18+i*.211
    cord([(x,1.024+.019*cos(j*.194),-3.239+.257*sin(j*.194))for j in range(-8,9)],.01,cream,sides=6)
section('Folded quilt')
# Collections preserve small shared assemblies and make it easy to inspect a room.
folders={}
def folder(name):
    if name not in folders:
        folders[name]=bpy.data.collections.new(name)
        S.collection.children.link(folders[name])
    return folders[name]
for a in list(S.objects):
    n=a.name
    target='01 · 小白' if n.startswith('B_') or n=='Bai' else '02 · 小金毛' if n.startswith('J_') or n=='Jin' else (
      '14 · 故事毯与纸船花灯' if n in ('Prop_WishLight','Prop_FeltSprig','Prop_PaperSkiff') else
      '11 · 桌面工坊与作品柜' if n.startswith(('Cut_Easel','Cut_ArtCase','Cut_Crayons','Toy_Kit','Cut_Rocker','Cut_Art','ArtSill','ArtTile','Cut_Pigment','Cut_Pegboard','Cut_Kiln')) else
      '13 · 邻里、扩建和新家具' if n.startswith('Add_') else
      '12 · 电影道具' if n.startswith('Prop_') else
      '03 · 照相纸 / 三段旅程' if n.startswith('Print_') else
      '04 · 分段外墙与窗景' if n.startswith(('Cut_Back','Cut_Front','Cut_Left','Cut_Right','Cut_Door','Door_Entry')) else
      '05 · 内墙与移门' if n.startswith(('Cut_Partition','Cut_BedEntry','Cut_BathEntry','Cut_BedWall','Cut_BedSlider','Cut_BathSlider')) else
      '06 · 厨房与餐具' if n.startswith(('Cut_Clock','Cut_Hour','Cut_Minute','Cut_Kitchen','Cut_Dining','Cut_Cart','Cut_Cook','Cut_Spices','Cut_Pantry','Cut_Fridge','Cut_Worktop','TableBlossom','Cut_OrangePress','Cut_Oven','Cut_Bar','Cut_Stool','Cut_FruitCabinet','Drawer_','Door_Fridge','Door_Pantry','Cut_PressArm','Cut_Juicer','Cut_Slice','Cut_Juice','Cut_Jam')) else
      '07 · 卧室和卫浴' if n.startswith(('Cut_Bed','Cut_Bath','Cut_Loo','Cut_Mirror','Cut_Spray','Cut_Tooth','Cut_Hooks','Cut_Screen','Cut_Closet','Folded','Cut_Prints','Cut_Pictures','Door_Bath','Door_Wardrobe')) else
      '08 · 灯光 / 相机' if a.type in ('LIGHT','CAMERA') else
      '09 · 地面与织物' if not n.startswith(('Cut_','Toy_','Door_','Scope_')) else '10 · 日常与爱好')
    folder(target).objects.link(a);S.collection.objects.unlink(a)
S.view_layers[0].update()
for a in S.objects:
    if a.get('libraryPart') or a.get('visitorJoint') or a.name.startswith(('Cut_Front','Cut_Right')):a.hide_render=True;a.hide_set(True)
S.camera=portrait;S.frame_set(1)
S.render.resolution_x=1280;S.render.resolution_y=900
S.render.filepath='//frames/duo_'
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        sp=area.spaces.active
        sp.overlay.show_overlays=False
        sp.region_3d.view_perspective='CAMERA'
        sp.region_3d.view_camera_zoom=9
        sp.shading.type='MATERIAL'
        sp.shading.use_scene_lights=True
        sp.shading.use_scene_world=True
# Restore icons and preserve material names on reopening. All three JPEGs are packed.
bpy.ops.wm.save_as_mainfile(filepath=str(R/'home.blend'))
if '--inspect' in sys.argv:
    setup_cycles(13)
    for c,name,w,h in [(portrait,'duo',1152,812),(home,'room',1552,1120),(kitchenCam,'kitchen',1400,974),(artCam,'worktable',1280,912)]:
        S.camera=c;S.render.resolution_x=w;S.render.resolution_y=h
        S.render.filepath=str(R/(name+'.png'));bpy.ops.render.render(write_still=True)
