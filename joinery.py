"""Real hinges, runners and cabinet interiors. Mesh origins carry the motion into glTF."""
from contextlib import contextmanager

def pivot_mesh(name,point):
    o=merge(None,name)
    o.data.transform(Matrix.Translation(-v(point)))
    o.location=v(point)
    return o

@contextmanager
def fitting(key,p,owner,action,travel,caption):
    """Draw in house coordinates even when the hinge is inside a larger static batch."""
    pending=groups.pop(None,[])
    yield
    part=pivot_mesh(key,p)
    part['cabinet']=owner
    part['motion']=action
    part['travel']=travel
    part['caption']=caption
    groups[None]=pending

def front_case(x,base,z,w,height,depth,c=cream):
    # Z is the front of the cabinet, which is open towards +Z.
    t=.044
    box(x,base+height*.5,z-depth+t*.5,w,height,t,c,.015)
    for d in (-1,1):
        box(x+d*(w-t)*.5,base+height*.5,z-depth*.5,t,height,depth,c,.015)
        box(x,base+height*.5+d*(height-t)*.5,z-depth*.5,w,t,depth,c,.017)

def pull_out(name,owner,label,x,y,z,w,h,d,color,handle,style):
    with fitting('Drawer_'+name,(x,y,z),owner,'pull',round(d*.701,5),label):
        box(x,y,z,w,h,.065,color,.025)
        box(x,y+.058,z+.056,w*.281,.043,.069,handle,.019)
        box(x,y-h*.34,z-d*.5,w-.024,.038,d-.041,'ce9462',.011)
        for s in (-1,1):box(x+s*(w*.5-.033),y-.008,z-d*.5,.044,h*.653,d-.056,'eeb67f',.013)
        box(x,y-.008,z-d+.041,w-.071,h*.671,.047,wood,.014)
        yy=y-h*.34+.022
        if style%3==0:
            for j in range(2):
                for a in (-1,1):
                    disk(x+w*.192*a,yy+.031+j*.062,z-.235,.127,.062,[sage,cream][j],1.078)
                    disk(x+w*.192*a,yy+.061+j*.062,z-.235,.109,.009,'c0b85e')
        elif style%3==1:
            for j in (-1,0,1):
                xx=x+j*w*.251
                box(xx,yy+.037,z-.227,.027,.046,.292,wood)
                ball((xx,yy+.052,z-.384),(.068,.027,.094),[oak,cream,'b67650'][j+1],n=14)
        else:
            for j in (0,1):
                roundboard((x,yy+.054+.091*j,z-.27),(w-.23,.101,.351),[mint,'e79d6b'][j],.055,.023)
                for d in (-1,1):box(x+w*.175*d,yy+.105+.091*j,z-.27,.032,.008,.303,cream,.003)

def cupboard(n,x):
    front_case(x,.02,-6.028,.946,2.695,.889,'91b8a2')
    for j in range(3):
        y=1.096+j*.511
        box(x,y,-6.463,.863,.034,.851,'f0ce94',.011)
        for d in (-1,1):
            xx=x+.194*d
            if (n+j)%2==0:
                for m in range(3):
                    disk(xx,y+.049+.065*m,-6.283,.147,.061,cream if d<0 else mint,1.11)
                    ring((xx,y+.079+.065*m,-6.283),.149,.149,.008,peach if d<0 else teal)
            else:
                disk(xx,y+.175,-6.311,.139,.316,[gold,peach,teal,mint][(n+j+d)%4])
                disk(xx,y+.349,-6.311,.145,.04,wood)
                box(xx,y+.176,-6.171,.176,.092,.017,cream,.004)
                front(xx,y+.173,-6.157,.024,.009,rose)
    for side,d in zip(('L','R'),(-1,1)):
        with fitting('Door_Pantry'+str(n)+side,(x+d*.438,1.849,-5.991),'Cut_Pantry','hinge',d*1.459,'餐具柜'):
            box(x+.219*d,1.849,-5.991,.427,1.484,.071,'cbe1c1',.021)
            box(x+.219*d,1.917,-5.951,.331,1.188,.024,'88ada1',.012)
            front(x+.086*d,1.447,-5.917,.027,.052,wood)
            orb(x+.086*d,1.447,-5.882,.035,walnut)
    for i in (0,1):
        pull_out('Larder'+str(n)+str(i),'Cut_Pantry','储物抽屉',x,.313+.508*i,-5.99,.85,.483,.752,cream,oak,n+i)
    plant(x,2.718,-6.469,.55,cream,True)

def cold_storage(x,z):
    front_case(x,.016,z+.552,1.071,2.08,1.107,'a8d6bf')
    for j,y in enumerate((.134,.524,.913,1.336,1.698)):
        box(x,y,z+.026,.978,.033,1.008,'d9f0df',.012)
        box(x,y+.021,z+.491,.964,.041,.039,'8ab4aa',.018)
        for n in range(3):
            xx=x+(n-1)*.272
            if j==0:
                ball((xx,y+.159,z+.271),(.121,.141,.136),['80b786','b4ce7a','7cad58'][n],q(Y,n),20)
            elif j in (1,3):
                roundboard((xx,y+.083,z+.241),(.256,.133,.388),['de8565','91c2ae','edb65f'][n],.054,.011)
                roundboard((xx,y+.155,z+.241),(.257,.031,.397),cream,.059,.009)
            else:
                disk(xx,y+.123,z+.187,.099,.21,white)
                disk(xx,y+.24,z+.187,.071,.057,cream,.801)
                disk(xx,y+.278,z+.187,.062,.051,[peach,teal,rose][n])
                front(xx,y+.133,z+.289,.039,.009,[teal,rose,gold][n])
    for j,(y,h) in enumerate([(.698,1.267),(1.712,.692)]):
        key='Door_Fridge'+('Top' if j else 'Low')
        with fitting(key,(x+.526,y,z+.631),'Cut_Fridge','hinge',1.502,'冰箱上门' if j else '冰箱下门'):
            box(x,y,z+.596,1.061,h,.115,'bfe3c6',.054)
            box(x-.378,y+.07,z+.697,.065,.343,.095,wood)
            if j:
                box(x+.078,1.672,z+.664,.528,.429,.014,white)
                front(x+.279,1.894,z+.687,.038,.027,rose)
            else:
                ticket((x-.115,1.077,z+.681),rose,.197,False,.886)
                front(x-.211,1.13,z+.702,.049,.029,'578d7f')
                front(x+.262,1.01,z+.701,.087,.047,'ebaa49')
                front(x+.262,1.01,z+.728,.066,.011,'ffe394')
                for j2 in range(6):
                    a=j2*pi/3
                    ball((x+.262+.039*cos(a),1.01+.039*sin(a),z+.741),(.027,.008,.006),white,q(Z,a),12)
    sheet=photo_paper('tide','Fridge',(x+.078,1.705,z+.676),.47,'Door_FridgeTop')
    sheet.parent=bpy.data.objects['Door_FridgeTop']
    sheet.location-=sheet.parent.location

def wardrobe():
    # Bypass rails keep wardrobe doors clear of both bedside tables.
    x=9.452
    box(x+.426,1.254,-4.941,.067,2.482,3.425,light,.023)
    for d in (-1,1):
        box(x,1.254+1.206*d,-4.941,.919,.068,3.425,light,.025)
    for c in (-1,0,1):
        box(x,1.254,-4.941+1.68*c,.919,2.411,.051,light)
    box(x,.653,-4.941,.912,.054,3.385,oak)
    for i in range(4):
        z=-6.215+i*.847;d=-1 if i%2==0 else 1
        for j in range(3):
            roundboard((x,.18+j*.154,z),(.638,.144,.563),[peach,teal,mint,cream][(j+i)%4],.082,.039)
        # Cloth hangers and a spare winter scarf, with two- and three-colour stripes.
        rod((x,2.118,z-.424),(x,2.118,z+.424),.034,wood)
        cord([(x,1.956,z),(x,2.106,z+.068),(x,2.186,z+.011),(x,2.121,z-.063)],.017,gold)
        line([(x,1.96,z),(x,1.814,z+.272),(x,1.814,z-.272),(x,1.96,z)],.023,oak)
        for j in (-1,1):
            box(x-.067,1.393,z+j*.123,.139,.931,.245,[teal,peach,'d39467',navy][i],.046)
            for a in (0,1):box(x-.14,1.006+a*.061,z+j*.123,.015,.035,.211,cream,.005)
        doorX=9.053 if i%2 else 8.977
        with fitting('Door_Wardrobe'+str(i),(doorX,1.254,z),'Cut_Closet','slide',-d*.759,'卧室衣柜'):
            box(doorX,1.254,z,.052,2.267,.814,cream,.023)
            box(doorX-.029,1.251,z-.27*d,.011,.234,.066,wood,.005)
            box(doorX-.036,1.251,z-.27*d,.012,.186,.038,oak,.006)
    for h in (.104,2.405):box(9.021,h,-4.941,.184,.059,3.298,oak)
    section('Cut_Closet')
