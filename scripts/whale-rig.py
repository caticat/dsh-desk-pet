"""Blender 4.5 / bpy. Build a seated chibi whale using real skinned geometry."""
import bpy as b, math, os, sys
from math import pi, sin, cos, sqrt
from mathutils import Vector, Euler
b.ops.wm.read_factory_settings(use_empty=True)
out=os.path.abspath('.preview/models/whale-3d')
os.makedirs(out,exist_ok=True)
V=[]; F=[]; C=[]; W={}
def piece(bone,color,rows):
    start=len(V)
    for row in rows: V.extend(row)
    n=len(rows[0])
    W.setdefault(bone,[]).extend(range(start,len(V)))
    for k in range(len(rows)-1):
        for j in range(n):
            a=start+k*n+j; d=start+k*n+(j+1)%n
            F.append((a,d,d+n,a+n)); C.append(color)
def oval(bone,color,p,r,tilt=0,N=16,L=10):
    rot=Euler((0,tilt,0)).to_matrix()
    rows=[]
    for i in range(L+1):
        u=pi*(i/L-.5)
        rows.append([Vector(p)+rot@Vector((r[0]*cos(u)*cos(t),r[1]*cos(u)*sin(t),r[2]*sin(u))) for t in [2*pi*j/N for j in range(N)]])
    piece(bone,color,rows)
def line(bone,color,pts,widths,flat=1,N=9):
    # Interpolate the spine and radius before building the tube.
    if len(pts)>2:
        controls=[Vector((*p,w)) for p,w in zip(pts,widths)]
        smooth=[]
        for i in range(len(pts)-1):
            a,bp,c,d=[controls[max(0,min(j,len(pts)-1))] for j in (i-1,i,i+1,i+2)]
            for t in (0,.33,.67):
                smooth.append((2*bp+(c-a)*t+(2*a-5*bp+4*c-d)*t*t+(3*bp-a-3*c+d)*t*t*t)*.5)
        smooth.append(controls[-1])
        pts=[p.xyz for p in smooth]
        widths=[max(p.w,.001) for p in smooth]
    rows=[]
    for i,p in enumerate(pts):
        direction=(Vector(pts[min(len(pts)-1,i+1)])-Vector(pts[max(0,i-1)])).normalized()
        x=Vector((0,1,0)).cross(direction).normalized()
        y=direction.cross(x)
        rows.append([Vector(p)+widths[i]*(cos(t)*x+sin(t)*y*flat) for t in [2*pi*j/N for j in range(N)]])
    piece(bone,color,rows)
def panel(bone,col,x,y,z,w,d,h,a=0):
    rot=Euler((0,a,0)).to_matrix()
    rows=[]
    for depth,r in [(-d,.001),(-d,.92),(-d*.67,1),(d*.67,1),(d,.92),(d,.001)]:
        ring=[]
        for k in range(32):
            def sq(v):return math.copysign(abs(v)**.23,v)
            t=pi*k/16
            ring.append(Vector((x,y,z))+rot@Vector((r*w*sq(cos(t)),depth,-r*h*sq(sin(t)))))
        rows.append(ring)
    piece(bone,col,rows)
def ribbon(bone,col,p,r):
    x,y,z=p
    for s in (-1,1):
        oval(bone,col,(x+s*r*.72,y,z+.04*r),(.78*r,.34*r,.58*r),-s*.26)
    oval(bone,'9eedff',(x,y-r*.24,z),(.35*r,)*3)
navy='202958'; blue='344fb5'; pale='77cfff'; royal='4976dc'; white='fffaff'; ink='171937'; skin='ffe1cf'
head='Head'; body='Body'
bones={'Seat':((0,0,0),None),body:((0,0,.23),'Seat'),head:((0,0,.78),body),'Curl':((0,0,2.33),head),'Tail':((.58,.38,.27),'Seat'),'Laptop':((0,-.9,.13),'Seat'),'Book':((0,-.87,.28),'Seat')}
oval('Seat',navy,(0,.05,.24),(.87,.59,.23),N=28)
oval(body,navy,(0,0,.52),(.46,.4,.48))
oval(body,white,(0,-.32,.42),(.33,.14,.36))
for j in range(11):
    a=pi*(j/10-.5)
    oval('Seat',white,(.61*sin(a),-.57*cos(a),.24),(.13,.1,.075),N=10,L=6)
ribbon(body,blue,(0,-.49,.69),.135)
oval(body,'ffcc60',(0,-.55,.68),(.046,)*3)
# Hair cap, face and raised headpiece. The camera looks along +Y.
oval(head,blue,(0,.08,1.61),(1.05,.8,.91),N=36,L=20)
oval(head,skin,(0,-.29,1.46),(.854,.68,.676),N=40,L=24)
for j in range(13):
    a=1.35*(j/12-.5)*2
    oval(head,white,(.95*sin(a),.13,1.67+.91*cos(a)),(.153,.18,.143),a,N=14,L=8)
for s in (-1,1):
    side='L' if s<0 else 'R'
    hair='Hair'+side; arm='Arm'+side
    bones[hair]=((s*.77,.15,1.34),head)
    bones[arm]=((s*.365,-.18,.68),body)
    def lock(bone,col,pts,w,f=.8):
        line(bone,col,[(s*x,y,z) for x,y,z in pts],w,f,12)
    lock(hair,royal,[(.66,.34,1.77),(.81,.32,1.18),(.92,.26,.9),(1.09,.2,.68),(1.05,.14,.38),(.88,.12,.18),(.61,.1,.18)],[.06,.32,.35,.31,.24,.15,.006])
    lock(hair,pale,[(.89,-.03,.96),(.91,-.055,.83),(1.06,-.087,.67),(1.03,-.102,.5),(.92,-.106,.44)],[.005,.062,.068,.058,.003])
    lock(hair,blue,[(.66,0,1.35),(.65,-.04,1.03),(.68,-.18,.77),(.82,-.2,.59),(.77,-.24,.35),(.59,-.24,.28)],[.07,.21,.2,.175,.095,.002])
    lock(head,navy,[(.76,0,1.56),(.975,0,1.48),(1.19,0,1.4),(1.4,0,1.43),(1.53,0,1.51)],[.04,.21,.158,.078,.002])
    lock(head,'b8caff',[(.96,-.16,1.38),(1.14,-.124,1.308),(1.28,-.073,1.33),(1.43,-.03,1.417)],[.02,.061,.05,.001])
    # Bangs curve along the face rather than intersecting the eyes.
    lock(head,blue,[(.36,-.28,2.39),(.62,-.54,2.1),(.78,-.624,1.84),(.828,-.575,1.5),(.793,-.57,1.26),(.69,-.568,1.16)],[.02,.228,.177,.132,.068,.002])
    lock(head,blue,[(.16,-.3,2.42),(.32,-.62,2.19),(.48,-.762,1.986),(.568,-.813,1.82),(.64,-.788,1.68)],[.03,.235,.181,.09,.001])
    lock(head,'7497f5',[(.51,-.809,2.13),(.55,-.84,2.07),(.6,-.827,2.01)],[.001,.036,.001])
    # Eyes and highlights move as one eyelid group.
    eye='Eye'+side
    bones[eye]=((s*.37,-.93,1.409),head)
    lid='Lid'+side
    bones[lid]=((s*.37,-1.05,1.409),head)
    lock(lid,ink,[(.21,-1.07,1.424),(.29,-1.08,1.379),(.405,-1.08,1.371),(.53,-1.06,1.423)],[.006,.018,.021,.004])
    for col,x,y,z,rx,ry,rz in [(white,.37,-.883,1.414,.195,.105,.213),(ink,.362,-.969,1.432,.155,.055,.2),('2557bf',.36,-1.001,1.39,.133,.043,.154),('51cfff',.36,-1.036,1.335,.108,.021,.072),(navy,.355,-1.046,1.439,.072,.015,.103),(white,.409,-1.063,1.503,.055,.014,.058),(white,.31,-1.063,1.35,.025,.015,.027)]:
        oval(eye,col,(s*x,y,z),(rx,ry,rz),N=20,L=12)
    lock(eye,ink,[(.19,-.97,1.51),(.27,-1,1.61),(.39,-1.005,1.639),(.5,-.99,1.595),(.605,-.96,1.63)],[.005,.024,.033,.035,.001])
    oval(head,'ff969d',(s*.526,-.823,1.212),(.099,.045,.048))
    lock(head,'813547',[(0,-.944,1.225),(.035,-.942,1.185),(.076,-.936,1.178),(.117,-.931,1.214)],[.013,.017,.015,.008])
    lock(arm,navy,[(.355,-.22,.735),(.39,-.32,.58),(.31,-.49,.438),(.19,-.627,.335)],[.09,.16,.146,.1])
    oval(arm,white,(s*.214,-.621,.35),(.125,.1,.087),s*.3)
    oval(arm,skin,(s*.122,-.697,.289),(.12,.107,.103))
    oval('Seat',navy,(s*.244,-.597,.144),(.181,.183,.13))
    oval('Seat',white,(s*.244,-.71,.169),(.113,.069,.07))
line(head,blue,[(0,-.16,2.48),(-.068,-.54,2.27),(-.04,-.79,2.058),(.017,-.898,1.864),(-.034,-.955,1.665)],[.035,.302,.296,.209,.005],.58,18)
line(head,'7796f6',[(-.21,-.94,2.095),(-.14,-.975,2.052),(-.095,-.977,2.062)],[.001,.032,.002])
line('Curl',royal,[(.06,0,2.4),(.038,0,2.665),(-.14,0,2.838),(-.39,0,2.879),(-.566,0,2.79),(-.625,0,2.628)],[.028,.043,.05,.045,.032,.003])
ribbon(head,'329ce8',(.947,-.822,1.858),.164)
line('Tail',blue,[(.52,.42,.28),(.974,.432,.205),(1.283,.36,.233),(1.464,.27,.431),(1.475,.255,.583)],[.11,.15,.167,.106,.046])
for s in [-1,1]:
    line('Tail',royal,[(1.479,.244,.46),(1.47+.12*s,.22,.592),(1.47+.217*s,.2,.741),(1.47+.238*s,.2,.837)],[.034,.122,.075,.001])
# Props are rigged too. Hidden props scale down at their own pivots.
panel('Laptop','334573',0,-.924,.132,.565,.273,.039)
panel('Laptop','506caa',0,-1.085,.343,.494,.041,.19)
oval('Laptop','8fe7ff',(0,-1.13,.337),(.057,.01,.051))
for s in (-1,1):
    panel('Book','93492d',s*.224,-.925,.325,.236,.039,.21,-s*.14)
    panel('Book','ffedc5',s*.226,-.911,.361,.219,.04,.203,-s*.14)
    panel('Book','efba5a',s*.224,-.97,.435,.106,.007,.012,-s*.14)
panel('Book','633344',0,-.955,.3,.031,.018,.19)
mesh=b.data.meshes.new('Whale')
mesh.from_pydata(V,[],F)
obj=b.data.objects.new('Whale',mesh)
b.context.collection.objects.link(obj)
palette=list(dict.fromkeys(C))
for color in palette:
    mat=b.data.materials.new(color)
    mat.diffuse_color=tuple((int(color[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
    mat.roughness=.83
    mesh.materials.append(mat)
for p,col in zip(mesh.polygons,C):
    p.use_smooth=True
    p.material_index=palette.index(col)
arm=b.data.armatures.new('Companion')
rig=b.data.objects.new('Companion',arm)
b.context.collection.objects.link(rig)
b.context.view_layer.objects.active=rig
b.ops.object.mode_set(mode='EDIT')
for name,(p,parent) in bones.items():
    bone=arm.edit_bones.new(name)
    bone.head=p; bone.tail=Vector(p)+Vector((0,.15,0))
    if parent: bone.parent=arm.edit_bones[parent]
b.ops.object.mode_set(mode='OBJECT')
for name,vertices in W.items(): obj.vertex_groups.new(name=name).add(vertices,1,'REPLACE')
for name in ['ArmL','ArmR']:
    for v in W[name]:
        a=min(1,max(0,(.74-V[v].z)/.31))
        obj.vertex_groups[name].add([v],a,'REPLACE')
        obj.vertex_groups['Body'].add([v],1-a,'REPLACE')
obj.parent=rig
obj.modifiers.new('Skin','ARMATURE').object=rig
scene=b.context.scene
scene.render.fps=24; scene.frame_start=1; scene.frame_end=97
rig.animation_data_create()
for act in ['Idle','Think','Type','Rush','Read','Sleep']:
    action=b.data.actions.new(act)
    rig.animation_data.action=action
    for frame in range(1,98,3):
        t=(frame-1)*pi/48
        typing=act in ('Type','Rush')
        sleep=act=='Sleep'
        for pb in rig.pose.bones:
            name=pb.name
            s=-1 if name.endswith('L') else 1
            pb.rotation_mode='XYZ'
            x=y=z=0
            pb.scale=(1,1,1); pb.location=(0,0,0)
            if name=='Body': pb.location.z=.012*sin(t)
            if name=='Head':
                x={'Think':-.055,'Sleep':.14,'Read':.11,'Rush':.05}.get(act,0)+.016*sin(t)
                y=(.12 if act=='Think' else -.075 if sleep else 0)+.016*cos(t)
                z=.088*sin(t) if act=='Think' else .025*sin(t)
            shut=sleep or frame==46
            if name.startswith('Eye'): pb.scale.z=.001 if shut else .77 if frame in (43,49) else 1
            if name.startswith('Lid') and not shut:pb.scale.z=.001;pb.location.y=.45
            if name=='Curl': y=.12*sin(2*t-.6)
            if name=='Tail': y=.135*sin(t*2) if not sleep else .04*sin(t)
            if name.startswith('Hair'): y=s*.044*sin(t-.45)
            if name.startswith('Arm'):
                if typing:
                    pb.location=(s*.295,-.105,.016+s*(.075 if act=='Rush' else .046)*sin(t*(8 if act=='Rush' else 4)))
                elif act=='Read': pb.location=(s*.339,-.25,.034+.01*sin(t))
                elif act=='Think' and s<0: x=-.89; pb.location=(-.056,-.025,.078)
            if name=='Laptop' and not typing or name=='Book' and act!='Read': pb.scale=(.001,)*3
            pb.rotation_euler=(x,y,z)
            if name!='Seat':
                for prop in ['rotation_euler','location','scale']:pb.keyframe_insert(prop,frame=frame,group=name)
    track=rig.animation_data.nla_tracks.new()
    track.name=act
    track.strips.new(act,1,action)
    rig.animation_data.action=None
for track in rig.animation_data.nla_tracks:
    track.strips[0].blend_type='REPLACE'
scene.frame_set(1)
b.ops.wm.save_as_mainfile(filepath=out+'/whale.blend')
b.ops.export_scene.gltf(filepath=out+'/whale.glb',export_format='GLB',export_animation_mode='NLA_TRACKS',export_force_sampling=True,export_frame_step=3,export_yup=True,export_materials='EXPORT',export_skins=True)
