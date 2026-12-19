# Original house accents, all placed outside walking lanes.
# shelf in bathroom and neatly stacked towels 
box(-6.958,1.069,-3.68,.258,.071,.849,teal)
for j in range(3):box(-6.899,1.164+j*.107,-3.68,.316,.11,.654,[white,peach,white][j],.052)
section('Cut_BathDetails',-3,-2)
# A toothbrush has its own colour and matching mug.
for j,c in enumerate((peach,teal)):
    xx=-7.934+.177*j
    disk(xx,1.099,-6.676,.077,.193,c)
    disk(xx,1.199,-6.676,.069,.008,'886c57')
box(-6.937,1.12,-6.412,.106,.226,.12,peach)
rod((-6.936,1.241,-6.411),(-6.936,1.289,-6.411),.021,wood)
box(-6.972,1.297,-6.411,.129,.031,.041,wood)
section('Cut_Toothcups')
# Bowl, cistern and paper.
x,z=-9.401,-3.266
box(-9.811,.683,z,.265,.847,.631,white,.111)
box(-9.811,1.114,z,.293,.061,.677,white)
disk(-9.814,1.149,z,.064,.014,teal)
rev((x,.017,z),[(.245,0),(.247,.045),(.194,.223),(.207,.284),(.321,.389),(.36,.477),(.342,.5)],white).scale.x=1.186
ball((x,.538,z),(.429,.046,.351),'d7e7de',n=36)
ball((x,.574,z),(.396,.039,.33),white,n=36)
for k in [-1,1]:
    rod((-9.956,.806,-2.732+k*.121),(-9.714,.805,-2.732+k*.121),.013,wood)
rod((-9.705,.803,-2.872),(-9.705,.803,-2.589),.018,wood)
cyl((-9.705,.803,-2.731),.096,.197,cream,q(X,pi/2))
box(-9.601,.711,-2.731,.017,.199,.191,cream)
section('Cut_Loo')
box(-9.485,1.015,-4.541,1.012,1.991,.031,'bce4ed')
for xx in [-9.969,-8.989]:box(xx,1.014,-4.539,.038,1.987,.073,teal)
box(-9.486,2.018,-4.54,1.008,.059,.068,teal)
section('Cut_Screen')
# A glass by the pillow, bookmarks, and a second copy for the one who wakes first.
disk(8.526,.749,-5.827,.128,.018,cream)
mug(8.515,.765,-5.82,teal,.718)
for j in range(2):
    box(4.367,.782+j*.082,-5.813,.393,.071,.246,[rose,navy][j])
ticket((4.439,.911,-5.763),peach,.143,True,.61)
section('Cut_BedPapers')
for j in range(2):
    photo_frame(('train','tide')[j],'Dream'+str(j),8.638,2.173+j*.664,-6.964,.433,'Cut_Pictures',teal if j else oak)
section('Cut_Pictures')
# The record above the shelf used to be stacked saucers.
for j in range(3):
    cube((-9.503,1.016+.053*j,1.207),(.558,.049,.521),[rose,cream,teal][j],.01,q(Y,.059*j))
disk(-9.54,1.162,1.201,.173,.009,navy)
disk(-9.54,1.169,1.201,.064,.008,gold)
section('Cut_Records')
