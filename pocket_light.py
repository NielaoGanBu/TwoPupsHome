"""Bake a bounded, self-only ambient term for permanent room assemblies.

No world atlas. The local BVH contains only one fixed assembly. Removed walls,
cabinet leaves, hands, the stars, and every unlockable item are absent when
sampling its neighbours. The runtime applies this only to diffuse fill.
"""
from mathutils.bvhtree import BVHTree
import time
import numpy as np

# A positive allow list keeps future user-placeable pieces unbaked by default.
assemblies=set("""
Cut_ArtCase Cut_ArtEntry Cut_ArtPartition Cut_ArtSign Cut_Bar Cut_Basket
Cut_Bath Cut_BathDetails Cut_BathEntry Cut_Bed Cut_BedEntry Cut_BedWall
Cut_Cart Cut_Closet Cut_Console Cut_CookDetails Cut_Desk Cut_Dining Cut_Door
Cut_DresserMirror Cut_DressingSeat Cut_Easel Cut_EntryBench Cut_Ficus Cut_FloorLamp
Cut_FoyerSlats Cut_Fridge Cut_FruitCabinet Cut_Gallery Cut_GardenBench Cut_Hooks
Cut_Juicer Cut_Kiln Cut_Kitchen Cut_LibraryArch Cut_LibraryHeader Cut_Loo
Cut_Mirror Cut_Music Cut_Oven Cut_OvenFrame Cut_Pantry Cut_Pegboard Cut_Pigment
Cut_Poufs Cut_Reading Cut_RockerPlate Cut_Scope Cut_Shelf Cut_Sofa Cut_Spices
Cut_Stand Cut_Stool0 Cut_Stool1 Cut_Tea Cut_Throw Cut_Worktop
Cut_BackBath Cut_BackBed Cut_BackKitchen Cut_Partition3 Cut_Partition-6
Cut_Front0 Cut_Front1 Cut_Front2 Cut_Front3 Cut_Front4
Cut_Left0 Cut_Left1 Cut_Left2 Cut_Left3 Cut_Right0 Cut_Right1 Cut_Right2 Cut_Right3
""".split())
spp=18
length=.394
def bake_one(node):
    me=node.data
    # Ray directions have a cosine-weighted polar distribution. Keep this
    # low-discrepancy disk fixed across the scene and across repeat builds.
    dirs=[Vector((sqrt((j+.5)/spp)*cos(j*2.39996323),sqrt((j+.5)/spp)*sin(j*2.39996323),sqrt(1-(j+.5)/spp))) for j in range(spp)]
    keep=[m.name not in {'Glass','Ink_ffedaa','Ink_ffe7a2','Ink_92cfe1','Ink_81beda'} for m in me.materials]
    polygons=[tuple(p.vertices) for p in me.polygons if keep[p.material_index]]
    vertices=[a.co.copy() for a in me.vertices]
    tree=BVHTree.FromPolygons(vertices,polygons)
    result=np.zeros(len(vertices),dtype=np.float32)
    up=Vector((0,0,1))
    cache={}
    for n,vtx in enumerate(me.vertices):
        normal=vtx.normal
        if normal.length_squared<.5:continue
        key=tuple(round(x,3) for x in normal)
        if key not in cache:
            rotation=up.rotation_difference(normal)
            cache[key]=[rotation @ ray for ray in dirs]
        offset=vtx.co+normal*.004
        value=0
        for d in cache[key]:
            hit=tree.ray_cast(offset,d,length)[3]
            if hit is not None:
                value+=max(0,1-hit/length)**1.44
        result[n]=value/spp
    # Average only over short links on the *same* shell. In particular a
    # vertex shared by the corners of a long shelf must not blacken its face.
    edges=np.empty((len(me.edges),2),dtype=np.int32)
    me.edges.foreach_get('vertices',edges.ravel())
    points=np.asarray([tuple(q) for q in vertices],dtype=np.float32)
    lens=np.linalg.norm(points[edges[:,0]]-points[edges[:,1]],axis=1)
    a,b=edges[lens<.139].T
    for step in range(2):
        acc=result.copy()*2.5
        count=np.full(len(result),2.5,dtype=np.float32)
        np.add.at(acc,a,result[b]);np.add.at(acc,b,result[a])
        np.add.at(count,a,1);np.add.at(count,b,1)
        result=acc/count
    # A single quad spanning a whole wall has no interior samples. Fade the
    # corners of long faces instead of casting an interpolated stripe across
    # the panel. Shelves and the spaces between books keep more of the bake.
    edge_size=np.zeros(len(result),dtype=np.float32)
    np.maximum.at(edge_size,edges[:,0],lens)
    np.maximum.at(edge_size,edges[:,1],lens)
    large=np.clip((edge_size-.218)/.591,0,1)
    broad=node.name.startswith(('Cut_ArtEntry','Cut_ArtPartition','Cut_Partition','Cut_BedEntry','Cut_BedWall',
                               'Cut_BathEntry','Cut_Left','Cut_Right','Cut_Back','Cut_Front','Cut_Library','Cut_Door'))
    result*=1-large*(.839 if broad else .356)
    result*=.684 if broad else .917
    result=np.round(np.clip(result-.028,0,.781)*31)/31
    layer=me.attributes.get('_PUP_AO') or me.attributes.new('_PUP_AO','FLOAT','POINT')
    layer.data.foreach_set('value',result.astype('f'))
    node['localAO']=True
    return dict(points=len(result),mean=round(float(result.mean()),5),max=round(float(result.max()),5),
                above10pct=int((result>.1).sum()))
def bake_pockets():
    start=time.perf_counter();results={}
    for name in sorted(assemblies):
        node=S.objects.get(name)
        if not node:continue
        assert not(node.get('cabinet') or node.get('entryLeaf') or node.get('libraryPart') or node.get('visitorJoint'))
        results[name]=bake_one(node)
    dst=R/'previews'
    dst.mkdir(exist_ok=True)
    info=dict(method='permanent assembly, self-only cosine hemisphere',field='_PUP_AO',samples=spp,distance=length,
        count=len(results),points=sum(v['points'] for v in results.values()),seconds=round(time.perf_counter()-start,2),
        above10pct=sum(v['above10pct'] for v in results.values()),objects=results)
    (dst/'light-bake.json').write_text(json.dumps(info,indent=2)+'\n',encoding='utf8')
    print('Local fill',info['count'],info['points'],'vertices',info['seconds'],'s',flush=True)
if '--no-bake' not in sys.argv:bake_pockets()

