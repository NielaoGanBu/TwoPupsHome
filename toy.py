"""One playable, stuffed rubber ball, authored about its centre for free rotation."""
br=layout['ball']['radius']
ball((0,0,0),(br-.006,)*3,'ef694b',n=64)
# Cream piping over a pair of curved panels with ochre stitching.
for seam in (-1,1):
    def pt(a):
        lat=seam*(.42+.313*cos(2*a))
        h=br-.006
        return (h*cos(lat)*cos(a),h*sin(lat),h*cos(lat)*sin(a))
    cord([pt(j*pi/50) for j in range(100)],.0071,'ffefb5',True)
    for j in range(16):
        a=pi*j/8
        p=pt(a)
        ball((p[0],p[1]*.86,p[2]),(.005,.009,.005),'f5ae48',n=8)
for d in (-1,1):
    for j in range(6):
        a=j*pi/3
        ball((.036*cos(a),.036*sin(a),.209*d),(.028,.013,.006),'fff2c7',q(Z,a),16)
    ball((0,0,.211*d),(.022,.022,.007),'ffbc52',n=16)
b=layout['ball']
toy=stage('Toy_Ball',(b['x'],.038+b['radius'],b['z']),q(Z,-.34)@q(X,-.44))
toy['radius']=br
toy['use']='ball'
