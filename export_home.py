"""Convert the coloured, editable parts to a compact set of draw batches for WebGL.
The temporary scene is never saved. Picture UVs and luminous finishes remain intact.
"""
import numpy as np
def export_bundle():
    static={}
    clay=bpy.data.materials.new('Clay')
    clay.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(1,1,1,1)
    clay.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.84
    S.view_layers[0].update()
    for a in S.objects:
        if a.type!='MESH' or a.name.startswith(('B_','J_','Print_')):continue
        original=a.data
        g=original.copy()
        static[a]=original
        a.data=g
        mats_orig=tuple(g.materials)
        keep=[clay]
        lookup=[]
        for m in mats_orig:
            special=m.name in ('Glass','Ink_ffedaa','Ink_92cfe1','Ink_ffe7a2','Ink_81beda')
            if special and m not in keep:keep.append(m)
            lookup.append(keep.index(m) if special else 0)
        # Palette colours in linear light. All parts in each element have disjoint vertices.
        palette=np.array([m.diffuse_color[:] if not lookup[i] else (1,1,1,1) for i,m in enumerate(mats_orig)],dtype=np.float32)
        poly_mat=np.empty(len(g.polygons),dtype=np.int32)
        loops=np.empty(len(g.polygons),dtype=np.int32)
        ids=np.empty(len(g.loops),dtype=np.int32)
        g.polygons.foreach_get('material_index',poly_mat)
        g.polygons.foreach_get('loop_total',loops)
        g.loops.foreach_get('vertex_index',ids)
        attrs=np.empty((len(g.vertices),4),dtype=np.float32)
        attrs[ids]=palette[np.repeat(poly_mat,loops)]
        # Indirect bounce is cooler under a shelf and just above the floor.
        if a.name.startswith('Cut_') and not a.name.startswith(('Cut_Back','Cut_Front','Cut_Left','Cut_Right','Cut_Door')):
            coords=np.empty((len(g.vertices),3),np.float32)
            g.vertices.foreach_get('co',coords.ravel())
            levels=coords[:,2]*a.scale.z+a.location.z
            shade=np.maximum(0.,1.-levels/.55)**2
            attrs[:,:3]*=(1.-np.array([.099,.129,.141])[None,:]*shade[:,None])
        # Use the existing fourth component of opaque static vertex colour.
        # 1 means fully exposed. Glass and emission surfaces keep alpha 1.
        pocket=original.attributes.get('_PUP_AO')
        if pocket is not None and a.get('localAO'):
            occlusion=np.zeros(len(g.vertices),dtype=np.float32)
            pocket.data.foreach_get('value',occlusion)
            solid=np.zeros(len(g.vertices),dtype=bool)
            solid[ids]=(np.repeat(np.array(lookup,dtype='i')[poly_mat],loops)==0)
            attrs[solid,3]=1.0-occlusion[solid]
            a['aoPacking']='COLOR_0.a = 1 - selfOcclusion'
        colors=g.color_attributes.new(name='Col',type='BYTE_COLOR',domain='POINT')
        colors.data.foreach_set('color',attrs.ravel())
        g.color_attributes.active_color=colors
        g.materials.clear()
        for m in keep:g.materials.append(m)
        g.polygons.foreach_set('material_index',np.array(lookup,dtype=np.int32)[poly_mat])
        g.update()
    try:
        bpy.ops.export_scene.gltf(filepath=str(R/'home.glb'),export_format='GLB',export_animations=False,
            export_yup=True,export_cameras=False,export_lights=False,export_vertex_color='ACTIVE',
            export_extras=True,export_attributes=False,export_image_format='AUTO',export_materials='EXPORT')
    finally:
        for a,source in static.items():
            tmp=a.data
            a.data=source
            bpy.data.meshes.remove(tmp)
        bpy.data.materials.remove(clay)
    # A generic glTF viewer should open the home, not the pile of unattached
    # puppets at the model origin. Keep their meshes in a second authored scene.
    import struct
    target=R/'home.glb'
    raw=target.read_bytes()
    size=struct.unpack_from('<I',raw,12)[0]
    doc=json.loads(raw[20:20+size])
    main=doc['scenes'][doc.get('scene',0)]
    loose=[idx for idx in main['nodes'] if doc['nodes'][idx].get('extras',{}).get('libraryPart')]
    assert len(loose)==26
    assert {'Prop_WishLight','Prop_FeltSprig','Prop_PaperSkiff'}<={doc['nodes'][i]['name'] for i in loose}
    main['name']='Home'
    main['nodes']=[idx for idx in main['nodes'] if idx not in loose]
    doc['scenes'].append({'name':'WorkshopLibrary','nodes':loose})
    encoded=json.dumps(doc,separators=(',',':'),ensure_ascii=False).encode('utf8')
    encoded+=b' '*((-len(encoded))%4)
    tail=raw[20+size:]
    target.write_bytes(struct.pack('<4sIII4s',b'glTF',2,20+len(encoded)+len(tail),len(encoded),b'JSON')+encoded+tail)
    print('Bundled',len(static),'assemblies and',len(PRINTS),'embedded negatives.',flush=True)
export_bundle()
