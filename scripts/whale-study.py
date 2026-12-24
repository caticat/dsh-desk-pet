"""DeepSeek chibi study. Model space is registered to the original 256px seat."""
import bpy as b, os
from mathutils import Vector
from math import pi,cos,sin,sqrt
b.ops.wm.read_factory_settings(use_empty=True)
out=os.path.abspath('.preview/models/whale-3d')
os.makedirs(out,exist_ok=True)
fine=set();V=[];F=[];C=[];W={};bones={}
def pt(x,y,d):return Vector(((x-112)*.014,-d*.014,(242-y)*.014))
def bone(name,parent,x,y,d):
    bones[name]=(pt(x,y,d),parent)
    return name
S=bone('Seat',None,112,240,0)
B=bone('Body',S,112,207,0)
H=bone('Head',B,112,140,0)
ink='152058';hair='4057aa';sky='82caff';white='fffaff';skin='ffe4d5';gold='ffcc69'
def rgb(col):
    return [int(col[i:i+2],16)/255 for i in (0,2,4)]
def piece(k,c,rows):
    st=len(V);n=len(rows[0])
    if c in ('e0f5ff','fffcec','8dd2fd','fff3ac','efb75f','eff6ff','879bd0','dda761','6179bc','ffebdc ffe4d1 ffb19d','ffe9d9 ffc5ad','cf7966','df886d','f6f8ff c0ceea','7fa0ed','809fe8','8cb5ff','8eaff3','f79294','9c322e','c1cdfd','68dfff','80caff','ffcc69','ffc0b8','496cc2 91d9ff','304892 5b89dd 95e3ff','fffaff','ffe4d5 ffb5a3','94d8ff','fff6b2') or k.startswith('Eye'):
        fine.update(range(st,st+n*len(rows)))
    colors=[rgb(x) for x in c.split()]
    for i,row in enumerate(rows):
        u=i/(len(rows)-1)*(len(colors)-1)
        a=int(u);f=u-a
        col=tuple((1-f)*x+f*y for x,y in zip(colors[a],colors[min(a+1,len(colors)-1)]))+(1,)
        for p in row:
            V.append(pt(*p));C.append(col)
    W.setdefault(k,[]).extend(range(st,len(V)))
    for i in range(len(rows)-1):
        for j in range(n):
            a=st+i*n+j;d=st+i*n+(j+1)%n
            F.append((a,d,d+n,a+n))
    F.extend([tuple(range(st+n-1,st-1,-1)),tuple(range(len(V)-n,len(V)))])
def orb(k,c,x,y,d,w,h,z=1,r=0,n=12,l=8):
    rows=[]
    for i in range(l+1):
        a=(i/l-.5)*3.12
        row=[]
        for j in range(n):
            t=2*pi*j/n
            u=w*cos(a)*cos(t);v=h*sin(a)
            row.append((x+u*cos(r)-v*sin(r),y+v*cos(r)+u*sin(r),d+z*cos(a)*sin(t)))
        rows.append(row)
    piece(k,c,rows)
def curve(P,m):
    Q=[P[0]]+P+[P[-1]]
    for i in range(len(P)-1):
        for j in range(m):
            t=j/m
            yield [b+.5*t*((c-a)+t*((2*a-5*b+4*c-d)+t*(3*b-a-3*c+d))) for a,b,c,d in zip(*Q[i:i+4])]
    yield P[-1]
def lock(k,c,P,z=.7,n=10,m=3):
    A=list(curve(P,m));rows=[]
    for i,(x,y,d,w) in enumerate(A):
        a=A[max(0,i-1)];b=A[min(i+1,len(A)-1)]
        dx=b[0]-a[0];dy=b[1]-a[1];h=max(.001,sqrt(dx*dx+dy*dy))
        w=max(.06,w)
        rows.append([(x+w*dy/h*cos(t),y-w*dx/h*cos(t),d+w*z*sin(t)) for t in [2*pi*j/n for j in range(n)]])
    piece(k,c,rows)
def line(k,c,P,w=.7):
    lock(k,c,[(*p,w) for p in P],1,6,3)
def star(k,x,y,d,w,c=white):
    for a in (0,pi/2):orb(k,c,x,y,d,w*.24,w,.28,a,6,4)
def flank(s):
    return lambda x:112+s*x
# Loft hair between drawn inner and outer profiles. The strand tips can turn
# back on themselves without the tube cross-sections folding over.
def loft(k,c,P,side=1,n=16,flute=0):
    rows=[]
    for y,left,right,d,h in curve(P,4):
        mid=112+side*(left+right)/2
        w=max(.08,(right-left)*.5)
        rows.append([(mid+w*cos(t),y,d+max(.06,h)*sin(t)*(1+flute*cos(6*t)))
                     for t in [2*pi*i/n for i in range(n)]])
    piece(k,c,rows)
# Fluke sits in front of the tips, with a curved, continuous fork.
T=bone('Tail',S,157,225,-14)
lock(T,'202e78 334da8 5473ca',[(138,220,-33,8),(165,226,-17,11),(190,224,4,10),(207,214,15,8),(215,202,22,6)],1,16,5)
loft(T,'536ac4 4b62bc 344f9c',[(175,82,82.3,22,.2),(180,82,93,22,4),(187,82,101,23,6),(196,86,108,23,7),(203,98,108,23,5),(209,101,106,22,3)],1)
loft(T,'5473ca 4860b3 334a9b',[(181,131,133,21,1),(185,118,133,21,4),(191,107,132,21,6),(199,102,125,21,7),(205,102,115,21,5),(207,104,107,21,2)])
orb(H,'3e509b 253779 26366c',112,129,-10,66,60,51,n=32,l=18)
for s,j in [(-1,'L'),(1,'R')]:
    X=flank(s)
    K=bone('Hair'+j,H,X(50),146,-14)
    U=bone('Tip'+j,K,X(61),179,2)
    def strand(c,P,z=.76,k=K):
        lock(k,c,[(X(x),y,d,w) for x,y,d,w in P],z,12,5)
    # Hair mass, trailing ribbon, and graduated blue ends
    loft(K,'243375 2c428b 425db1 698bee 8dbffd 496fc6',[
        (122,29,56,-22,10),(150,21,65,-20,19),(172,26,72,-19,21),
        (186,32,75,-16,20),(203,37,77,-11,16),(218,48,73,-6,10),(225,55,65,-4,5),(226,59,60,-3,.6)],s,24,.09)
    strand('25397e 4566c0 6fa9f2 89c9ff 526bc1',[(60,139,-21,4),(67,160,-15,7),(81,172,-10,5.6),(89,185,-5,4.4),(88,196,-1,3.4),(83,202,2,2.5),(77,200,3,.1)],.95)
    # main sweep and the swept-back ends
    loft(U,'30448d 405bb2 577bd6 80b5fe 7facee 587ecb',[
        (153,45,68,-6,6),(170,47,72,-5,12),(183,50,76,-3,14),(193,49,78,1,12),
        (205,50,74,3,11),(216,53,70,5,8),(222,57,68,5,4),(225,64,65,5,.3)],s,20,.08)
    strand('5274c9 75a2f1 91c5ff 6c97ed',[(66,179,2,4),(71,191,4,7),(69,201,6,8),(70,211,8,6),(77,216,8,3.2),(83,215,8,2.1),(86,210,8,.1)],.75,U)
    strand('4867c4 7097f2 86bcff',[(55,193,4,5),(59,207,9,7),(57,217,11,5),(52,222,11,2.2),(47,222,11,.1)],.8,U)
    strand('3a539d 6085df 98d8ff 6f9be8',[(53,151,5,3),(52,166,8,9),(59,180,11,8),(56,189,15,6),(54,195,18,4.4),(57,201,20,2.7),(62,203,20,1.4),(66,201,20,.1)],.86)
    strand('2e4799 5271cd 81bbff 87c4ff',[(40,145,8,3),(46,160,12,9),(43,173,14,7.5),(38,182,15,5.8),(38,192,17,3.7),(43,198,18,2),(50,198,19,.1)],.8)
    strand('304892 5b89dd 95e3ff',[(51,157,16,.1),(51,168,18,2),(57,177,19,2.5),(58,184,20,.1)])
    strand('496cc2 91d9ff',[(67,166,6,.1),(68,179,10,2.5),(74,189,12,1.6),(74,194,12,.1)])
    strand('496cc2 91d9ff',[(61,184,20,.1),(59,190,22,1.8),(58,194,23,.1)])
    strand('496cc2 91d9ff',[(70,192,13,.1),(68,201,15,2.1),(70,209,16,1.4),(75,214,16,.1)],.8,U)
    # swept ear fins with a lighter underside
    strand('2c3880 4256ac 314685',[(50,117,0,9),(67,128,6,15),(88,138,8,9),(103,136-s*4,9,.4)],.86,H)
    strand('aab5ff dfe4ff',[(61,140,13,4),(74,147,16,5),(84,147,15,4),(99,138-s*4,12,.1)],.7,H)
# bonnet scallops
for i in range(-6,7):
    t=i*.21
    x=117+68*sin(t);y=123-60*cos(t)
    orb(H,'fffaff fffaff c3ccff',x,y,4,11,10+(i%2),12,t)
    orb(H,'c1cdfd',x-4,y+1,14,1.2,3,1,t)
orb(H,'516cbc 4056a6 293776',112,120,4,62,53,48,n=32,l=18)
rows=[]
for i in range(23):
    a=(i/22-.5)*3.12
    u=cos(a)**.69
    rows.append([(112+47*u*cos(t),131+39*sin(a),30+33*u*sin(t)) for t in [pi*j/20 for j in range(40)]])
piece(H,'ffccbc ffe6d6 ffe8de',rows)
for s,j in [(-1,'L'),(1,'R')]:
    X=flank(s)
    E=bone('Eye'+j,H,X(24),136,61)
    D=bone('Stress'+j,H,X(24),136,65)
    lock(D,'25163c',[(X(34),129,65,.5),(X(26),133,65,2.15),(X(18),137,65,2.2),(X(26),140,65,2.1),(X(34),144,65,.6)])
    L=bone('Lid'+j,H,X(24),136,63)
    orb(H,'ffc0b8',X(31),152,57,8,4,1.8)
    for u in (28,31,34):line(H,'f79294',[(X(u-1),153,59),(X(u),151,59)],.45)
    orb(E,'fffaff',X(24),135,58,13,14,4)
    orb(E,'111039 1b2262 4575ed 83dfff',X(23.5),135,62,9.5,13,2.7,n=18,l=12)
    orb(E,'101542 223971',X(23),133,65,5,8,1)
    orb(E,'68dfff',X(23),144,65,5,2.7)
    orb(E,white,X(26),129,66,3.15,3.5)
    orb(E,white,X(19),137,66,1.55,1.6)
    star(E,X(27),141,66,2)
    lock(E,'171132',[(X(x),y,65,w) for x,y,w in [(11,134,.1),(15,126,1.5),(23,121,2),(32,123,2.3),(37,131,2),(37,141,.1)]])
    lock(E,'171132',[(X(33),126,64,1),(X(37),125,64,1.6),(X(41),122,63,.1)])
    lock(L,'25163c',[(X(12),135,68,.1),(X(22),140,68,1.9),(X(31),139,68,2),(X(37),135,68,.15)])
    line(H,'753c4b',[(X(16),117,60),(X(24),114,60),(X(31),116,60)])
line(bone('Smile',H,112,152,64),'9c322e',[(102,150,64),(106,154,64),(112,150.4,64),(117,154,64),(121,150,64)],1.02)
orb(bone('Open',H,112,152,64),'a13840 f76562 ffaaa2',112,152,65,8,6.8,1.7)
orb('Open','fffdf9',112,147.8,67,4.6,1.1,1)
# Fringe roots overlap the crown. The side locks turn in at the cheek.
for s,j in [(-1,'L'),(1,'R')]:
    X=flank(s)
    def fringe(P,col='445cb0 526fc0 435db4 6d90df'):
        lock(H,col,[(X(x),y,d,w) for x,y,d,w in P],.68,14,4)
    fringe([(6,76,25,4),(28,85,35,14),(48,110,35,16),(56,136,34,11),(52,150,33,.2)])
    fringe([(9,78,27,6),(30,94,43,14),(45,121,49,13),(46,143,51,11),(40,154,52,7),(31,157,51,.1)])
    fringe([(34,110,53,2),(40,128,58,5),(40,142,59,3),(34,149,60,.1)])
    fringe([(13,79,29,5),(35,91,41,9),(53,104,44,7),(70,120,39,.1)])
    fringe([(7,80,34,5),(15,94,52,10),(16,107,58,8),(10,124,64,.1)])
    for u,v,d in [(28,96,56),(32,94,55),(37,99,56),(44,103,54),(48,111,55)]:
        orb(H,'7fa0ed',X(u),v,d,1.7,3.5,1,-s*.58)
    lock(H,'8cb5ff',[(X(49),129,59,.15),(X(50),138,60,1.4),(X(47),146,60,.1)])
lock(H,'465fb2 5674c3 4159ab 6587db',[(107,72,23,3),(107,83,43,13),(111,101,56,17),(110,116,62,13),(115,129,65,.18)],.71,18,4)
lock(H,'536bc1 4960b4',[(96,90,53,2),(95,106,62,6),(99,119,66,4),(109,129,68,.1)])
for x,y,w in [(100,94,1.6),(107,95,5),(113,95,2.4),(122,94,1.3)]:
    orb(H,'809fe8',x,y,69,w,w*.65+2,.9,.36)
curl=bone('Curl',H,104,71,11)
lock(curl,'273375 4051ae 5370c5 2b398e',[(104,75,10,2),(103,54,12,3),(93,46,16,6),(77,46,18,7),(62,56,20,5),(55,70,22,2.5),(57,77,23,.1)],.7,12)
line(curl,'8eaff3',[(68,50,22),(77,46,23),(85,45,23)],.7)
bow=bone('Bow',H,178,111,28)
for s in [-1,1]:
    orb(bow,'72bdff 3582f1 163679',178+s*6,113-s*2,55,5.8,7,4,s*.32)
    orb(bow,'80caff',178+s*7,111-s*2,59,2,1.3)
orb(bow,'81caff 2070cc',178,114,60,3,4,3)
# Seated skirt. Depth, not screen order, separates the petticoat,
# the embroidered overskirt and the cotton apron.
def skirt(col,rows,flutes):
    rings=[]
    for y,w,z,a,rise in rows:
        ring=[]
        for i in range(144):
            t=2*pi*i/144
            wave=cos(t*flutes)
            ring.append((112+(w+a*wave)*cos(t),y+sin(t)*rise+wave*a*.55,2+(z+a*wave)*sin(t)))
        rings.append(ring)
    piece(S,col,rings)
skirt('9babe5 eff5ff ffffff b7c3ee',[(217,42,37,.7,5),(225,54,43,1.4,11),(229.4,51,44,1.7,11),(229.6,47,39,1,11)],24)
skirt('25316d 304482 364c8d 41599c 2a3f82 1a285f',[(173,18,19,0,1),(191,29,30,.7,3),(207,42,39,1.3,6),(219,56,48,1.8,11),(224,61,51,2,12.7),(226,58,49,1.8,11.65)],12)
for s in (-1,1):
    X=flank(s)
    for i in range(3):
        x=37+i*5
        star(S,X(x),226.5-i*3,47-i*3,1.85 if i!=1 else 3,gold)
    line(S,'dda761',[(X(x),y,d) for x,y,d in [(32,233,52),(39,231,48),(44,228,44),(49,227,41),(52,224,37),(51,222,36),(49,222,38)]],.5)
    line(S,'6179bc',[(X(36),216,47),(X(42),213,39),(X(48),215,34)],.68)
def bib(col,profile):
    rings=[]
    for y,w,z,bulge,rise,ripple in profile:
        row=[]
        for i in range(112):
            t=2*pi*i/112
            u=cos(t);v=sin(t);a=cos(t*20)
            row.append((112+u*(w+ripple*a), y+rise*v+ripple*a, z-11*u*u+v*(bulge+a*ripple*.65)))
        rings.append(row)
    piece(S,col,rings)
bib('b4c4f0 ffffff f4f9ff c9d6fe',[(202,16,42,3,0,0),(207,27,50,4,3,.3),(215,33,54,5,9,1),(221,32,55,5,12,1.55),(222,30,55,4,12,1.05)])
bib('dbe6ff fffefe f5f9ff e5edff',[(203,16,45,2,0,0),(209,26,54,5,3,.3),(217,29,56,5,9,.4),(219,28,56,5,10,.3)])
for i in range(-6,7):
    t=i*.209
    orb(S,'eff6ff',112+29*sin(t),219+12*cos(t),58-10*sin(t)**2,3.7,3.1,2,t*.6,n=10,l=6)
for s in (-1,1):
    for j in range(3):
        orb(S,'eff6ff',112+s*(50-j*5),230+j*1.6,32+j*3,3,2.5,2)
# the miniature braided edge follows the scallops
line(S,'879bd0',[(112+28*sin(i*.105),218.5+11*cos(i*.105)+.48*cos(i*1.6),62-11*sin(i*.105)**2) for i in range(-13,14)],.45)
orb(B,'17265b 354890',112,187,10,29,27,23)
orb(B,white,112,186,34,17,21,6)
for s,j in [(-1,'L'),(1,'R')]:
    X=flank(s)
    for i in range(6):
        orb(B,'fffaff d3ddff',X(24-i*2),173+i*4,36,4.8,4.2,4)
    orb(B,'334996 202e70',X(8),177,43,8,6,4,-s*.36)
    lock(B,'2d3e85',[(X(3),179,43,3),(X(6),186,43,4),(X(10),191,43,5)])
    # Shoulder to elbow. The separate wrist and palm allow a rotating grip.
    A=bone('Arm'+j,B,X(9),217,69)
    G=bone('Grip'+j,B,X(9),217,69)
    orb(B,'273a79',X(24),190,22,10,15,12)
    lock(A,'1c2659 303e82 2c3d7a 1d285c',[(X(25),178,22,5),(X(25),185,30,10),(X(23),192,38,11.3),(X(19),202,49,10.8),(X(14),211,60,9.3)],1,16,5)
    for y,d,w,c in [(207,62,10,'202c5b'),(208.5,64,9.7,'efbb6e'),(210,65,9.6,'192858'),(212,66,9.2,'5566a6')]:
        orb(A,c,X(14.5),y,d,w,3.2,6,s*.59,n=18)
    for i in range(-2,3):
        orb(A,'f6f8ff c0ceea',X(13.8+2.8*i),211.6+1.75*i,68,2.55,2.65,2.8,s*.59,n=10,l=6)
    # Rounded fingers and a thumb folded over the outside of the palm.
    orb(G,'ffdec7 ffe9d9 ffd2bd',X(9.6),216.5,69,8.05,6.2,5.4,-s*.58,n=20,l=12)
    fingers=bone("Fingers"+j,G,X(9),217.8,72)
    thumb=bone("Thumb"+j,G,X(13),215,71)
    for i in range(4):
        u=3.45+3.14*i
        v=218.6+1.29*i-.4*i*i
        orb(fingers,'ffebdc ffe4d1 ffb19d',X(u),v,72,2.04,3.88-i*.19,2.95,s*(.37-i*.06),n=12,l=7)
        if i<3:
            lock(fingers,'cf7966',[(X(u+1.18),v+3.6,74.8,.56),(X(u+1.8),v+2.25,75.1,.45),(X(u+2.1),v+.1,75,.08)],1,7)
    orb(thumb,'ffe9d9 ffc5ad',X(14),216.1,73,3,4.3,2.5,s*.64)
    lock(thumb,'df886d',[(X(16.1),218.6,75,.18),(X(13.5),217.2,75.3,.45),(X(12.4),215.6,75.3,.06)])
for y in (193,199):
    line(B,'5667a0',[(100,y,41),(112,y+1,41),(124,y,41)],2.7)
    line(B,'e8bf85',[(100,y-2,44),(112,y-1,44),(124,y-2,44)],.48)
orb(B,gold,112,177,48,3.6,4,2)
orb(B,'92eafa 3768da',112,177,50,2.6,3,2)
star(B,112,193,42,2.1,gold)
# props with bevels
def slab(k,c,x,y,d,w,h,z,r=0):
    bpy=b.ops.mesh
    bpy.primitive_cube_add(location=pt(x,y,d))
    o=b.context.object;o.scale=(w*.014,z*.014,h*.014)
    b.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.rotation_euler.y=r
    mod=o.modifiers.new('rounded','BEVEL');mod.width=.014*min(2,z*.8,h*.8);mod.segments=2
    b.ops.object.modifier_apply(modifier=mod.name)
    b.context.view_layer.update()
    st=len(V)
    for v in o.data.vertices:
        V.append(o.matrix_world@v.co);C.append(tuple(rgb(c))+(1,))
    F.extend(tuple(st+i for i in p.vertices) for p in o.data.polygons)
    W.setdefault(k,[]).extend(range(st,len(V)))
    b.data.objects.remove(o,do_unlink=True)
K=bone('Laptop',S,112,211,71)
slab(K,'3fa6e4',112,210,70,55,7,10)
slab(K,'a5f6ff',112,209,80,54,5,1)
for i in range(-6,7):slab(K,'f4ffff',112+i*8,208,82,3,2,1)
flash=bone('Burst',S,112,210,73)
for s in [-1,1]:
    for i in range(3):
        line(flash,'ff8052',[(112+s*(41+i*5),199+i,72),(112+s*(42+i*7),190+i*3,72)],1.35)
    star(flash,112+s*39,187,72,4,gold)
R=bone('Book',S,112,207,70)
for s in [-1,1]:
    X=flank(s)
    slab(R,'f8ce83',X(24),201,65,23,23,3,-s*.14)
    slab(R,'fff0cf',X(24),200,67,23,22,3,-s*.14)
    slab(R,'8c293d',X(24),205,72,24,24,3,-s*.14)
    for i in (-1,1):
        line(R,gold,[(X(5),208+i*20,76),(X(44),202+i*20,76)],.6)
        star(R,X(9),207+i*17,76,2.3,gold)
        star(R,X(40),202+i*17,76,2.3,gold)
    for u in (5,44):
        v=208-(u-5)*.14
        line(R,gold,[(X(u),v-20,76),(X(u),v+20,76)],.72)
slab(R,'642132',112,208,75,5.3,23,2)
for y in (193,220):slab(R,'efb75f',112,y,77,4.7,1.2,1)
orb(R,gold,139,205,76,8.2,6,1)
orb(R,'773337',142,204,77.1,1.1,1.1)
for i in [-1,1]:orb(R,gold,130,205+i*2,76,3.9,1.8,1,-i*.64)
P=bone('Pillow',S,112,207,69)
# Superellipsoid fabric cushion with a stitched welt and crescent applique
def power(v,r):return (1 if v>=0 else -1)*abs(v)**r
rows=[]
for i in range(21):
    a=(i/20-.5)*3.13
    row=[]
    for j in range(44):
        t=j*pi/22
        u=power(cos(a)*cos(t),.46);v=power(sin(a),.51)
        row.append((112+u*(44+3*v*v),206+v*(25+2*u*u),67+14*power(cos(a)*sin(t),.68)))
    rows.append(row)
piece(P,'bddfff 90d4ff 85cefc 6ebbf3',rows)
for s in [-1,1]:
    for i in range(-5,6):
        x=i*7
        line(P,'e0f5ff',[(x+110,206+s*21,77-.003*x*x),(x+114,206+s*21,77-.003*x*x)],.52)
    star(P,112+s*23,206+s*10,82,6,'fff3ac')
    star(P,112+s*31,206+s*4,82,2.3,white)
orb(P,'fffcec',112,206,81,11,13,1.6,n=24,l=14)
orb(P,'8dd2fd',117,202,82,10,11,1.6,n=24,l=14)
mesh=b.data.meshes.new('Whale')
mesh.from_pydata(V,[],F)
obj=b.data.objects.new('Whale',mesh)
b.context.collection.objects.link(obj)
attr=mesh.color_attributes.new(name='Color',type='BYTE_COLOR',domain='POINT')
for v,c in zip(attr.data,C):v.color_srgb=c
mat=b.data.materials.new('WhaleCel')
mat.diffuse_color=(1,1,1,1)
mat.use_nodes=True
vc=mat.node_tree.nodes.new('ShaderNodeVertexColor')
vc.layer_name='Color'
mat.node_tree.links.new(vc.outputs[0],mat.node_tree.nodes.get('Principled BSDF').inputs[0])
mesh.materials.append(mat)
mat2=mat.copy();mat2.name='Wash';mesh.materials.append(mat2)
for p in mesh.polygons:
    p.use_smooth=True
    if p.vertices[0] in fine:p.material_index=1
arm=b.data.armatures.new('Companion')
rig=b.data.objects.new('Companion',arm)
rig['dshStyle']='whale-v1'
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
        a=min(1,max(0,(-V[v].y/.014-32)/23))
        a=a*a*(3-2*a)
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
    for frame in range(1,98,2):
        t=(frame-1)*pi/48
        typing=act in ('Type','Rush')
        sleep=act=='Sleep'
        for pb in rig.pose.bones:
            name=pb.name
            s=-1 if name.endswith('L') else 1
            pb.rotation_mode='XYZ'
            x=y=z=0
            pb.scale=(1,1,1); pb.location=(0,0,0)
            rush=act=='Rush'
            read=act=='Read'
            think=act=='Think'
            breath=sin(t-.3)+.12*sin(2*t-.4)
            if name=='Body':pb.location.z=.007*breath
            if name=='Head':
                x={'Think':-.025,'Sleep':.095,'Read':.071,'Rush':.043}.get(act,0)+.009*sin(t)
                y=(.066 if think else -.048 if sleep else 0)+.008*cos(t)
                z=.043*sin(t) if think else .034*sin(t*2-.4) if read else .013*sin(t)
                if typing:x+=(.014 if rush else .006)*sin(4*t-.7)
            shut=sleep or (frame==45 and not rush)
            if name.startswith('Eye'):
                if shut or rush:pb.scale.z=.002;pb.location.y=.19
                elif frame in (43,47):pb.scale.z=.77
            if name.startswith('Lid') and not shut:pb.scale.z=.001;pb.location.y=.24
            if name.startswith('Stress') and not rush:pb.scale.z=.001;pb.location.y=.24
            if name=='Smile' and (typing or sleep or think):pb.scale=(.001,)*3
            if name=='Open':
                if typing:pb.scale.z=.85+.12*sin(t*4)
                elif sleep or think:pb.scale=(.38,.9,.44)
                else:pb.scale=(.001,)*3
            if name=='Curl':y=.035*sin(2*t-.6)+(-.1 if think else .098 if sleep else .036 if read else 0)
            if name=='Bow':y=.048*sin(2*t-.9)
            if name=='Tail':y=.05*sin(t*2-.45)+.012*sin(t) if not sleep else .02*sin(t)
            if name.startswith('Hair'):y=s*.018*sin(t-.45)
            if name.startswith('Tip'):y=s*.026*sin(t-.95)+.011*sin(2*t-.4)
            if name.startswith('Fingers'):
                if read or sleep:
                    x=.31 if read else .42
                    pb.location=(0,.008,-.026)
                elif think and s<0:x=.44
                elif typing:x=.16+.13*sin((8 if rush else 4)*t+s*pi/2)
            if name.startswith('Thumb'):
                if read or sleep:
                    y=-s*.63
                    pb.location=(s*.012,-.016,-.026)
                elif think and s<0:y=.65
            if name.startswith(('Grip','Arm')):
                hand=name.startswith('Grip')
                if typing:
                    phase=t*(8 if rush else 4)+(pi if s==1 else 0)
                    lift=(.5+.5*sin(phase))**1.4
                    pb.location=(s*(.18+.012*sin(t*2)),.013,.268+(.093 if rush else .057)*lift-.009*breath)
                    if hand:y=s*(.08+.11*lift)
                    else:x=-.48
                elif read or sleep:
                    pb.location=(s*(.59 if read else .54),-.206 if read else -.237,(.181 if read else .153)+.004*sin(t))
                    if hand:y=s*1.48
                    else:y=-s*.64;x=-.21;pb.location.y+=.16
                elif think and s<0:
                    if hand:y=-2.9
                    else:x=-1.88
                    pb.location=(-.044,-.068,.688+.007*sin(t))
            if name=='Burst':
                if not rush:pb.scale=(.001,)*3
                else:pb.location.z=.035*sin(8*t)
            if name in ('Pillow','Book'):pb.location.z=.01*breath
            if name=='Laptop' and not typing or name=='Book' and not read or name=='Pillow' and not sleep:pb.scale=(.001,)*3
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
b.ops.export_scene.gltf(filepath=out+'/whale.glb',export_extras=True,export_format='GLB',export_animation_mode='NLA_TRACKS',export_force_sampling=True,export_frame_step=2,export_yup=True,export_materials='EXPORT',export_skins=True,export_vertex_color='ACTIVE')






