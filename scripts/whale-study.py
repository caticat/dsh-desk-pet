"""DeepSeek chibi study. Model space is registered to the original 256px seat."""
import bpy as b, os
from mathutils import Vector
from math import pi,cos,sin,sqrt,exp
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
ink='152058';hair='4057aa';sky='82caff';white='fffaff';skin='ffe4d5';gold='ddb67c'
def rgb(col):
    return [int(col[i:i+2],16)/255 for i in (0,2,4)]
def porcelain(k,x,y,d,col):
    r,g,b,_=col
    # Rounded crown, compact fins and a cool blue gradient on the lower curls.
    if k in ('Head','Bow','Curl'):
        if y<118:y-=19*min(1,(118-y)/53)
        x=112+(x-112)*.96
        if abs(x-112)>68:x=112+(1 if x>112 else -1)*(68+(abs(x-112)-68)*.67)
    if k.startswith(('Hair','Tip')):x=112+(x-112)*.93
    if k in ('Body','ArmL','ArmR'):
        contact=.27*exp(-((y-167)/9)**2)
        r*=1-contact
        g*=1-contact
        b*=1-contact*.83
    if k=='Tail':
        x=157+(x-157)*.78
        y=226+(y-226)*.6
    if k.startswith(('Eye','Lid','Stress')):
        y=135+(y-134)*.79
    elif b>r+.085 and not (k=='Head' and r>.61):
        if k.startswith(('Hair','Tip','Tail')):
            t=min(1,max(0,(y-154)/64))
            r,g,b=r*.39,g*(.32+.37*t),b*(.36+.37*t)
        elif k in ('Head','Curl'):
            crown=exp(-((y-78)/23)**2)
            occlusion=min(1,max(.58,.58+d*.007))
            gloss=exp(-((y-84-.008*(x-112)**2)/8)**2)
            r,g,b=[v*occlusion*(1+.16*crown+.11*gloss) for v in (r*.50,g*.50,b*.54)]
        elif k not in ('Pillow','Book','Laptop','Burst','Bow'):
            r,g,b=r*.54,g*.57,b*.64
    elif min(r,g,b)>.77 and k not in ('Pillow','Laptop'):
        g*=.955
        b*=.91
    return pt(x,y,d),(r,g,b,1)

def piece(k,c,rows,cap=True):
    st=len(V);n=len(rows[0])
    if c in ('f6f8ff e4d4ca','996356','916252','ffe2bb','a75f52','c9ada1','eacfb6','428bc1','75bfdf','f6ece0','779bea','88c9ff','5676ba','ffe1ad','e0f5ff','fffcec','8dd2fd','fff3ac','efb75f','eff6ff','879bd0','dda761','6179bc','ffebdc ffe4d1 ffc6af','ffe9d9 ffc5ad','cf7966','df886d','f6f8ff c0ceea','91b6fb','99bbff','8cb5ff','8eaff3','f79294','9c322e','c1cdfd','68dfff','80caff','ffcc69','ffc0b8','496cc2 91d9ff','304892 5b89dd 95e3ff','fffaff','ffe4d5 ffb5a3','94d8ff','fff6b2') or k.startswith('Eye'):
        fine.update(range(st,st+n*len(rows)))
    colors=[rgb(x) for x in c.split()]
    for i,row in enumerate(rows):
        u=i/(len(rows)-1)*(len(colors)-1)
        a=int(u);f=u-a
        col=tuple((1-f)*x+f*y for x,y in zip(colors[a],colors[min(a+1,len(colors)-1)]))+(1,)
        for p in row:
            vertex,tint=porcelain(k,*p,col)
            V.append(vertex);C.append(tint)
    W.setdefault(k,[]).extend(range(st,len(V)))
    for i in range(len(rows)-1):
        for j in range(n):
            a=st+i*n+j;d=st+i*n+(j+1)%n
            F.append((a,d,d+n,a+n))
    if cap: F.extend([tuple(range(st+n-1,st-1,-1)),tuple(range(len(V)-n,len(V)))])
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
def sculpt(k,c,P,z=.76,n=24,m=5):
    # A rounded ridge rolls across the lock as the section twists toward the tip.
    path=list(curve(P,m))
    side=1 if P[1][0]>112 else -1
    rings=[];tones=[]
    for i,(x,y,d,w) in enumerate(path):
        u=i/(len(path)-1)
        a=path[max(0,i-1)];b=path[min(i+1,len(path)-1)]
        dx=b[0]-a[0];dy=b[1]-a[1]
        length=max(.001,sqrt(dx*dx+dy*dy))
        ring=[]
        w=max(.06,w)
        for j in range(n):
            t=2*pi*j/n
            v=cos(t);front=max(0,sin(t))
            ridge=side*v+.28*cos(pi*u)
            groove=exp(-((ridge-.44)/.17)**2)+.55*exp(-((ridge+.53)/.16)**2)
            fade=front*sin(pi*u)**.65
            depth=w*z*(sin(t)+fade*(.1-.135*groove+.08*ridge))
            ring.append((x+w*v*dy/length,y-w*v*dx/length,d+depth))
            tones.append(.82+.18*front+fade*(.105-.18*groove))
        rings.append(ring)
    start=len(V)
    piece(k,c,rings)
    for i,tone in enumerate(tones,start):
        C[i]=tuple(min(1,v*tone) for v in C[i][:3])+(1,)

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
loft(T,'7495e7 5875d2 405cb6 344c9e',[(174,80,81,22,.4),(177,79,89,22,3),(185,80,100,23,6),(195,85,108,23,7),(203,95,109,23,6),(209,102,106,22,3)],1)
loft(T,'7795e5 5a78d3 4762bd 304995',[(180,129,130,21,.4),(182,121,132,21,3),(188,111,131,22,5),(197,104,126,22,7),(203,102,118,22,6),(207,103,111,22,4),(209,105,107,22,1)])
lock(T,'8cb5ff',[(195,182,28,.1),(199,184,29,1.1),(204,188,30,.1)])
lock(T,'8cb5ff',[(228,190,29,.1),(233,187,28,1),(238,185,27,.1)])
orb(H,'3e509b 253779 26366c',112,129,-10,65,60,51,n=32,l=18)
for s,j in [(-1,'L'),(1,'R')]:
    X=flank(s)
    K=bone('Hair'+j,H,X(50),146,-14)
    U=bone('Tip'+j,K,X(61),179,2)
    def strand(c,P,z=.76,k=K):
        sculpt(k,c,[(X(x),y,d,w) for x,y,d,w in P],z,22 if max(p[3] for p in P)>4 else 10,5)
    # Hair mass, trailing ribbon, and graduated blue ends
    loft(K,'243375 2c428b 425db1 698bee 8dbffd 496fc6',[
        (122,29,56,-22,10),(150,21,65,-20,19),(172,26,72,-19,21),
        (186,32,75,-16,20),(203,37,77,-11,16),(218,48,73,-6,10),(225,55,65,-4,5),(226,59,60,-3,.6)],s,24,.09)
    strand('25397e 4566c0 6fa9f2 89c9ff 526bc1',[(60,139,-21,4),(68,159,-15,6),(82,173,-10,5),(89,185,-5,3.7),(88,196,-1,2.8),(83,202,2,1.9),(77,200,3,.1)],.95)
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
    # Split the long curls into a dark underside and a swept, pale leading edge.
    strand('385596 6287df 85cafa 538ad6',[(36,152,10,.1),(34,166,13,4),(31,180,15,4.6),(35,190,17,3),(43,192,18,.1)],.72)
    strand('4562b4 6392ed 94d8ff 6397ed',[(70,175,10,.2),(78,185,12,4),(78,198,14,5),(74,207,14,3),(79,214,15,.12)],.7,U)
    strand('88c9ff',[(36,168,18,.1),(33,177,20,1.1),(34,183,20,.1)])
    strand('88c9ff',[(47,162,21,.1),(46,169,23,1.3),(42,177,23,.1)])
    strand('88c9ff',[(54,184,24,.1),(52,190,24,.8),(52,193,24,.1)])
    # Narrow negative spaces between the curled ends keep the silhouette legible.
    strand('304384 4168ae 79bdf4 81c6f9',[(61,151,7,1),(64,163,12,6),(70,173,15,7),(74,185,18,5),(72,195,18,3),(67,200,17,.1)],.92)
    strand('3b5697 527ad4 87d8ff 73bffc',[(53,180,15,.4),(51,193,17,5),(57,207,17,6),(57,217,18,3.3),(51,222,17,.1)],.9,U)
    # swept ear fins with a lighter underside
    strand('2c3880 4256ac 314685',[(50,117,0,9),(67,126,6,14),(86,135,8,8),(103,136-s*4,9,.4)],.86,H)
    strand('e1daed fff6e6',[(61,137,13,3),(74,143,16,4),(84,145,15,3),(102,136-s*4,12,.1)],.7,H)
# bonnet scallops
for i in range(-6,7):
    t=i*.21
    x=112+62*sin(t);y=122-61*cos(t)
    orb(H,'f1f1ff ffffff e5eaff acc1fd',x,y,4,10.2,11+(i%2),12,t,n=20,l=12)
    orb(H,'c9ada1',x,y+1,16,1.2,1.5,.7,t)
    # Scallop stitching stays inset from the outer pleat.
    line(H,'eacfb6',[(x+8*sin(u+t),y-8*cos(u+t),15) for u in (-1.1,-.55,0,.55,1.1)],.46)
line(H,'273878',[(114+65*sin(i*.1),124-57*cos(i*.1),26) for i in range(-12,13)],1.15)
orb(H,'516cbc 4056a6 293776',112,120,4,64,56,48,n=32,l=18)
rows=[]
for i in range(53):
    a=(i/52-.5)*3.12
    u=cos(a)**.72
    rows.append([(112+50*u*cos(t),128.4+39*sin(a),30+33*u*sin(t)) for t in [pi*j/48 for j in range(96)]])
# Diffuse blush and contact shadows are part of the skin surface.
start=len(V)
piece(H,'efae99 ffe1ca ffe9d4 ffd7be',rows)
for i in range(start,len(V)):
    x,y,d=rows[(i-start)//96][(i-start)%96]
    side=abs(x-112)
    blush=exp(-((side-29)/9)**2-((y-145)/6)**2)
    shade=.22*exp(-((side-41)/8)**2)+.21*exp(-((y-113)/10)**2)
    shade+=.13*exp(-((y-124)/5)**2-((side-24)/17)**2)
    shade+=.07*exp(-((y-125)/7)**2-(side/12)**2)
    C[i]=(1-.46*shade,.865-.78*shade-.148*blush,.772-.59*shade-.099*blush,1)

def iris(joint,X):
    # One convex lens with a limbal ring, soft caustic and a dark pupil.
    rows=[]
    for i in range(33):
        v=(i/32-.5)*3.13
        rows.append([(X(23.1+10.15*cos(v)*cos(a)),134.6+13.1*sin(v),63+3.4*cos(v)*sin(a)) for a in [pi*j/28 for j in range(56)]])
    start=len(V)
    piece(joint,'fffaff',rows)
    for i in range(start,len(V)):
        x,y,d=rows[(i-start)//56][(i-start)%56]
        u=(abs(x-112)-23.1)/10.15
        v=(y-134.6)/13.1
        rim=min(1,max(0,(1-u*u-v*v)*8))
        pupil=min(1,max(0,(1-(u/.52)**2-((v+.12)/.59)**2)*3))
        bloom=exp(-((v-.63)/.32)**2-(u/.53)**2)
        t=(v+1)*.5
        light=rim*(1-.59*pupil)
        C[i]=(.065+light*(.16*t+.38*bloom),.085+light*(.33*t+.42*bloom),.19+light*(.57*t+.26*bloom),1)
for s,j in [(-1,'L'),(1,'R')]:
    X=flank(s)
    E=bone('Eye'+j,H,X(24),136,61)
    D=bone('Stress'+j,H,X(24),136,65)
    lock(D,'25163c',[(X(34),129,65,.5),(X(26),133,65,2.15),(X(18),137,65,2.2),(X(26),140,65,2.1),(X(34),144,65,.6)])
    L=bone('Lid'+j,H,X(24),136,63)
    orb(E,'a35e5e e7bcae ffdcca',X(23.7),134.2,60,11.85,12.7,4,n=28,l=20)
    iris(E,X)
    # Reflections share a light direction across both eyes.
    orb(E,white,X(23.6)-3.3,130.1,67.2,1.12,1.45,.4,-.22,n=18)
    orb(E,'cdf0ff',X(23.6)+1,128.2,67,.59,.72,.35)
    orb(E,'bbdfff',X(23.6)+5.8,138,66.6,.53,.75,.35)
    lock(E,'241628',[(X(x),y,67,w) for x,y,w in [(10,132,.1),(14,125.3,1.35),(22,122.8,2.35),(30,123.5,2.65),(36,127.6,1.9),(37,135,.12)]],.62,14,5)
    lock(E,'241628',[(X(31),124.8,67,1),(X(35),124.8,67,1.35),(X(39),122.5,66,.1)])
    lock(L,'25163c',[(X(12),135,68,.1),(X(22),140,68,1.9),(X(31),139,68,2),(X(37),135,68,.15)])
    lock(H,'996356',[(X(17),115.7,60,.06),(X(24),115.3,60,.32),(X(31),116.1,60,.06)])
line(bone('Smile',H,112,152,64),'916252',[(109.6,154,64),(112,153.5,64),(114.4,154,64)],.39)
orb(bone('Open',H,112,152,64),'8e493f f18c80',112,153,65,4.4,3.5,1.7)
# Fringe roots overlap the crown. The side locks turn in at the cheek.
for s,j in [(-1,'L'),(1,'R')]:
    X=flank(s)
    def fringe(P,col='364796 536fc8 6684da 4a65bf 4765c0 81aafb'):
        sculpt(H,col,[(X(x),y,d,w) for x,y,d,w in P],.81,30,6)
    fringe([(6,76,25,4),(28,85,35,14),(48,110,35,16),(56,136,34,11),(52,150,33,.2)])
    fringe([(9,72,22,3),(26,85,42,13),(40,103,52,13),(48,124,54,11),(46,141,56,9),(41,150,55,5),(32,153,53,.1)])

    fringe([(11,72,24,3),(33,86,40,10),(51,108,47,9),(56,130,50,5),(53,145,52,2),(47,150,52,.1)])
    fringe([(45,113,52,1),(43,130,59,5.7),(42,139,62,4.8),(38,144,63,2.7),(31,145,61,.1)])
    fringe([(5,67,21,2),(17,78,45,13),(24,93,57,12),(30,108,61,8),(35,116,62,4),(41,120,61,.1)])
    for u,v,w in [(26,96,.8),(30,96,1.45),(35,98,.75)]:
        orb(H,'779bea',X(u),v,68,w,1.6,.5,-s*.35)
# A single swept forelock over two recessed side sections.
sculpt(H,'394986 5165a2 536ab7 425a9e 566bae',[(110,65,18,1),(110,77,42,13),(111,94,56,15.5),(111,110,64,12),(114,121,67,6),(122,129,66,.1)],.76,38,7)
sculpt(H,'445799 5066b1 435998',[(98,83,47,4),(97,101,56,8),(101,118,64,5),(108,127,68,.1)],.6,18,5)
sculpt(H,'495c9c 596eb0 3c5189',[(126,80,42,.1),(126,94,54,8),(124,110,59,7),(118,123,62,.1)],.58,18,5)
for x,y,w in [(101,95,.9),(105,94,2.1),(109,95,1.25),(117,95,1)]:
    orb(H,'779bea',x,y,71,w*.85,w*.5+.82,.6,.28)
curl=bone('Curl',H,104,71,11)
lock(curl,'1f3074 4359ac 5878d4 31488f',[(104,71,34,1.6),(104,55,27,3),(94,44,19,6),(83,43,18,5),(74,46,20,3),(68,52,22,1),(67,55,23,.1)],.7,12)

bow=bone('Bow',H,178,111,28)
for side in [-1,1]:
    x=112+side*63
    for s in [-1,1]:
        lock(bow,'1a3d6b 29699d 194576',[(x,116,58,1),(x+s*5,115-s*2,59,4),(x+s*7,114-s*2,58,5),(x+s*8,114-s*2,57,3)],.6)
        lock(bow,'215787',[(x,117,59,1),(x+s*3,121,58,2),(x+s*4,124,57,2.5)])
    orb(bow,'85c1ea 3065aa',x,116,63,2.2,2.6,2)
    orb(bow,'f6ece0',x-.5,115,65,.7,.7,.3)
# Seated skirt. Depth, not screen order, separates the petticoat,
# the embroidered overskirt and the cotton apron.
def skirt(col,rows,flutes):
    rings=[];shadows=[]
    # Bias the pleats toward the side seams and let them open at the hem.
    for y,w,z,a,rise in curve(rows,4):
        ring=[]
        u=min(1,max(0,(y-190)/34))
        for i in range(168):
            t=2*pi*i/168
            phase=t*flutes+.62*u*sin(3*t)+.32*sin(5*t)
            valley=(.5-.5*cos(phase))**2
            wave=.8-1.9*valley
            fold=a*wave*(2.1 if flutes==12 else 1)
            ring.append((112+(w+fold)*cos(t),y+sin(t)*rise+fold*.47,2+(z+fold)*sin(t)))
            shadows.append(1-.34*u*valley)
        rings.append(ring)
    start=len(V)
    piece(S,col,rings)
    for i,tone in enumerate(shadows,start):
        C[i]=tuple(v*tone for v in C[i][:3])+(1,)
skirt('91a7ed d4ddff ffffff a6b5eb',[(217,42,37,.7,5),(223,61,43,1.4,11),(228.4,60,44,1.7,11),(229,56,39,1,11)],24)
skirt('1c275b 243976 354b8e 3e579c 263a7c 14204c',[(173,18,19,0,1),(191,29,30,.7,3),(206,44,39,1.5,6),(216,60,48,2.2,11),(220,66,51,2.4,12.7),(222,63,49,2,11.65)],12)
for s in (-1,1):
    X=flank(s)
    for i in range(2):
        x=39+i*5
        star(S,X(x),226.5-i*3,47-i*3,1.25 if i!=1 else 1.8,gold)
    line(S,'dda761',[(X(x),y,d) for x,y,d in [(32,233,52),(39,231,48),(44,228,44),(49,227,41),(52,224,37),(51,222,36),(49,222,38)]],.5)
    for i in range(2):
        lock(S,'48365b',[(X(49),227,51,.5),(X(49+(2*i-1)*4),226,51,2.7),(X(49+(2*i-1)*5),225,51,2.6)])
    orb(S,gold,X(49),226,53,.94,1.2,.7)

    line(S,'6179bc',[(X(36),216,47),(X(42),213,39),(X(48),215,34)],.68)
def bib(col,profile):
    rings=[]
    for y,w,z,bulge,rise,ripple in curve(profile,4):
        row=[]
        for i in range(112):
            t=2*pi*i/112
            u=cos(t);v=sin(t);a=cos(t*20)
            # Shallow radial tucks from the waistband, clear of the whale embroidery.
            tuck=2.25*sin(12*t+.08*y)*abs(u)**1.3
            row.append((112+u*(w+ripple*a), y+rise*v+ripple*a, z-9*u*u+v*(bulge+a*ripple*.85+tuck)))
        rings.append(row)
    piece(S,col,rings)
bib('b4c4f0 ffffff f4f9ff c9d6fe',[(198,17,45,3,0,0),(207,27,50,4,3,.3),(215,31,53,4,9,.55),(219,30,53,4,11,.6),(220,29,53,3,11,.35)])
bib('dbe6ff fffefe f5f9ff e5edff',[(199,16,47,3,0,0),(209,26,54,5,3,.3),(217,29,56,5,9,.4),(219,28,56,5,10,.3)])
# Continuous, folded lace follows the curved edge of the apron.
lace=[]
for width,height,depth in [(0,0,0),(1,1,1.3),(3,3,.6),(4,4,-.5),(3.8,3.6,-1.6)]:
    ring=[]
    for i in range(168):
        t=2*pi*i/168
        fold=cos(26*t)
        trim=width*(1+.13*fold)
        ring.append((112+(28+trim)*sin(t),217+(11+height+.19*width*fold)*cos(t),62+depth+.85*fold-9*sin(t)**2-4*(1-cos(t))-16*max(0,-cos(t))**2))
    lace.append(ring)
piece(S,'ecd4bf fff8f3 fff7ed e5d7d4 ccb9ba',lace,cap=False)
for s in (-1,1):
    for j in range(3):
        orb(S,'eff6ff',112+s*(50-j*5),230+j*1.6,32+j*3,3,2.5,2)
# the miniature braided edge follows the scallops
line(S,'c9ada1',[(112+27*sin(i*.105),217+11*cos(i*.105)+.32*cos(i*1.6),64-8*sin(i*.105)**2) for i in range(-13,14)],.35)
for s in (-1,1):
    X=flank(s)
    # Folded cotton edges peeking out either side of the hands.

    line(S,'5676ba',[(X(44),213,43),(X(49),216,42),(X(54),221,39)],.55)

orb(B,'17265b 354890',112,187,10,29,27,23)
orb(B,'f6bfaa',112,166,32,10,7,5)
orb(B,'2b3975',112,170,40,13,3,5)
orb(B,white,112,187,34,17,19,6)
orb(B,'253869',112,189,41,12,7,3)
# Curved sash wraps the bodice and overlaps the gathered apron.
bib('d6bdaf fff4df fff6ea d9c3be',[(194,17,43,4,1,0),(195,18,45,4,1,0),(199,19,48,5,1,0),(200,18,48,4,1,0)])
line(S,'c9ada1',[(112+x,199.4+.005*x*x,53-.029*x*x) for x in range(-17,18,2)],.32)
for s,j in [(-1,'L'),(1,'R')]:
    X=flank(s)
    # Pointed cotton collar, piped ribbon and a pin at the neck.
    loft(B,'becdf2 ffffff eaf1ff c2d2fa',[(167,5,21,39,1),(170,4,23,40,2),(179,8,21,40,2),(187,14,17,40,1),(189,16,16.3,40,.1)],s)
    for i in range(5):
        orb(B,'fffaff d3ddff',X(23-i*1.52),172+i*3.7,38,3.2,3.3,3)
    line(B,'5676ba',[(X(20),170,43),(X(19),177,43),(X(16),184,43)],.55)
    loft(B,'455eaa 243873 192459 354997',[(169,12,14,46,.5),(171,5,16,46,2),(176,1,16,46,3.4),(181,5,15,46,2.2),(182,11,13,46,.2)],s)
    lock(B,'5676ba',[(X(4),176,50,.12),(X(9),175,50,.8),(X(14),173,50,.1)])
    lock(B,'293f87 1a285e 304681',[(X(3),179,44,3),(X(6),185,44,4.2),(X(10),191,44,4.8)])
    line(B,'ffe1ad',[(X(6),191,49),(X(11),188,49)],.42)
    # Shoulder to elbow. The separate wrist and palm allow a rotating grip.
    A=bone('Arm'+j,B,X(9),217,69)
    G=bone('Grip'+j,B,X(9),217,69)
    orb(B,'273a79',X(24),190,22,11.2,15,12)
    # Puff sleeve with diagonal compression folds at elbow and cuff.
    rings=[]
    for y,offset,d,r in curve([(178,25,22,5),(183,26,27,10),(189,25,34,12),(194,23,40,11.6),(199,21,46,12.4),(204,18,52,11.6),(208,15,58,9),(211,14,60,8.7)],5):
        ring=[]
        for i in range(32):
            t=2*pi*i/32
            u=cos(t);v=sin(t)
            pinch=(1-.72*u*u)*(2.1*exp(-((y-195-3*u)/2.25)**2)+1.6*exp(-((y-203+3*u)/1.9)**2))
            width=r-pinch+.58*cos(6*t+.14*y)*exp(-((y-205)/6)**2)
            ring.append((X(offset+width*u),y+1.1*u,d+width*v))
        rings.append(ring if s>0 else ring[::-1])
    piece(A,'1c2659 354789 263771 344b8a 1c285e',rings)
    for y,d,w,c in [(207,62,10,'202c5b'),(208.5,64,9.7,'efbb6e'),(210,65,9.6,'192858'),(212,66,9.2,'5566a6')]:
        orb(A,c,X(14.5),y,d,w,3.2,6,s*.59,n=18)
    for i in range(-3,4):
        orb(A,'f6f8ff e4d4ca',X(14+2.18*i),212+1.32*i,70-.28*i*i,2.1,2.54,2.6,s*.59,n=10,l=7)

    line(A,'ffe1ad',[(X(21),205,67),(X(16),202,66),(X(10),201,64)],.42)
    # Rounded fingers and a thumb folded over the outside of the palm.
    orb(G,'ffdec7 ffe9d9 ffd2bd',X(9.6),216.5,69,8.05,6.2,5.4,-s*.58,n=20,l=12)
    fingers=bone("Fingers"+j,G,X(9),217.8,72)
    thumb=bone("Thumb"+j,G,X(13),215,71)
    for i in range(4):
        u=3.85+2.95*i
        v=218.6+1.29*i-.4*i*i
        orb(fingers,'ffebdc ffe4d1 ffc6af',X(u),v,72,2.2,3.52-i*.19,2.95,s*(.37-i*.06),n=12,l=7)
        if i<3:
            lock(fingers,'cf7966',[(X(u+1.18),v+3.6,74.8,.56),(X(u+1.8),v+2.25,75.1,.45),(X(u+2.1),v+.1,75,.08)],1,7)
    orb(thumb,'ffe9d9 ffc5ad',X(14),216.1,73,3,4.3,2.5,s*.64)
    lock(thumb,'df886d',[(X(16.1),218.6,75,.18),(X(13.5),217.2,75.3,.45),(X(12.4),215.6,75.3,.06)])
for y in (194,):
    line(B,'5667a0',[(100,y,41),(112,y+1,41),(124,y,41)],2.7)
    line(B,'e8bf85',[(100,y-2,44),(112,y-1,44),(124,y-2,44)],.48)
orb(B,gold,112,177,48,3.6,4,2)
orb(B,'92eafa 3768da',112,177,50,2.6,3,2)
star(B,112,176.5,52.5,1.65)

# A small applique follows the seated apron, behind the animated hands.
orb(S,'428bc1',110,215,64,9,6.8,1,n=24)
for u in (105,107,109,111,113):line(S,'c9ada1',[(u,218,66),(u+.45,220,66)],.23)
orb(S,'f6ece0',109,218,65.3,7.3,2.9,.45,.24,n=24)
orb(S,'182643',106,214,65.3,.78,.78,.35)
lock(S,'428bc1',[(114,216,64,4),(120,217,64,2.5),(123,213,64,1.3)])
for side in [-1,1]:
    orb(S,'428bc1',123+side*2,212,65,1.6,3,.5,side*.85)
    orb(S,'75bfdf',108+side*2,205,65,1,1.8,.5,side*.57)
    for y in (186,190):orb(B,gold,112+side*3.5,y,48,.72,.72,.6)
orb(S,'75bfdf',108,202,65,.95,1.3,.45)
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
rig['dshApron']=True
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
