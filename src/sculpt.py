"""Original implicit anatomical surfaces. Dimensions are in cm."""
import numpy as np,vtk,sys
from vtk.util.numpy_support import numpy_to_vtk as v, vtk_to_numpy as a
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import map_coordinates
from numpy import sqrt,abs,exp,sin,cos,maximum as mx,minimum as mn
def grid(lo,hi,h):
 global x,y,z,origin,step,shape
 origin=np.array(lo); step=h
 X,Y,Z=[np.arange(l,r,h,dtype='f') for l,r in zip(lo,hi)]
 x=X[None,None,:];y=Y[None,:,None];z=Z[:,None,None];shape=(len(Z),len(Y),len(X))
def merge(a,b,k=.4):
 if k==0:return mn(a,b)
 return mn(a,b)-mx(0,k-abs(a-b))**2/(4*k)
def E(cx,cy,cz,rx,ry,rz,X=None,Y=None,Z=None):
 return (sqrt((((x if X is None else X)-cx)/rx)**2+(((y if Y is None else Y)-cy)/ry)**2+(((z if Z is None else Z)-cz)/rz)**2)-1)*min(rx,ry,rz)
def loft(prof,X=None,Y=None):
 X=x if X is None else X;Y=y if Y is None else Y
 p=np.array(prof)[::-1]
 C,R,D,B=PchipInterpolator(p[:,0],p[:,1:],axis=0)(np.clip(Y,p[0,0],p[-1,0])).astype('f').transpose(3,0,1,2)
 return mx((sqrt(((X-C)/R)**2+((z-B)/D)**2)-1)*mn(R,D),mx(p[0,0]-Y,Y-p[-1,0]))
def out(name,s,n,iterations=8):
 im=vtk.vtkImageData();im.SetDimensions(*shape[::-1]);im.SetSpacing(*([step]*3));im.SetOrigin(*origin)
 im.GetPointData().SetScalars(v(np.ascontiguousarray(s,dtype='f').ravel(),deep=True))
 f=vtk.vtkFlyingEdges3D();f.SetInputData(im);f.SetValue(0,0);f.Update()
 g=vtk.vtkWindowedSincPolyDataFilter();g.SetInputConnection(f.GetOutputPort());g.SetNumberOfIterations(iterations);g.SetPassBand(.1);g.NormalizeCoordinatesOn();g.Update()
 red=vtk.vtkQuadricDecimation();red.SetInputConnection(g.GetOutputPort());red.SetTargetReduction(max(0,1-n/g.GetOutput().GetNumberOfCells()));red.VolumePreservationOn();red.Update()
 data=red.GetOutput()
 if name in ["surface","legs"]:
  clip=vtk.vtkClipPolyData();clip.SetInputData(data);plane=vtk.vtkPlane();plane.SetNormal(1,0,0);clip.SetClipFunction(plane);clip.Update();data=clip.GetOutput()
 pts=a(data.GetPoints().GetData());tri=a(data.GetPolys().GetData()).reshape(-1,4)[:,1:][:,::-1]
 print(name,len(pts),len(tri),flush=True)
 with open('dist/models/'+name+'.bin','wb') as dst:
  np.array([len(pts)],'<u4').tofile(dst);np.round(pts*175).astype('<i2').tofile(dst);tri.astype('<u2').tofile(dst)
 assert len(pts)<65536
def body():
 grid([-1,59,-16],[47,181,16],.30)
 s=loft([[178.6,0,.3,.4,-1],[178,0,3.6,4,-1],[176,0,6.3,7.4,-1],[173,0,7.65,9,-.8],[169,0,7.95,9.5,-.45],[166,0,7.65,9,-.1],[163,0,7.34,8.65,.2],[159.8,0,6.35,7.38,1.35],[157,0,5.3,5.8,2.15],[155,0,3.5,3,4.8],[154,0,1,1,5],[153,0,.1,.1,5]])
 def add(*p,k=.6):
  nonlocal s
  s=merge(s,E(*p),k)
 s=mx(s,-E(3.18,165.85,9.4,2.65,1.55,1.86))
 add(3.15,165.8,7.15,1.77,.88,1.42,k=.29); add(3.4,167.48,7.62,2.78,.63,1.17)
 add(0,164.5,9,.93,2.95,.92,None,None,z+.41*(y-164.5));add(0,162.85,10.25,1.12,.86,1.25);add(1,162.58,9.54,.79,.54,.79)
 add(3.6,163.7,7,2.59,1.5,1.04)
 add(0,160,8.25,2.45,.42,1.1,k=.27); add(0,159.25,8.36,2.22,.44,.95,k=.22);add(0,156.9,7.27,2.42,1.65,1.04)
 add(7.9,163.7,-.4,1.1,3.1,1.89);s=mx(s,-E(8.98,163.85,-.2,.76,2.19,1.32))
 s=merge(s,loft([[164,0,4,4,-2],[158,0,5.5,6.2,-2.75],[153,0,5.61,5.75,-2.48],[149.5,0,6.61,6.45,-2],[146.4,0,12.7,8.2,-1],[143.6,0,19.22,9.67,-.45],[139,0,19.15,11.5,-.4],[133,0,18.18,12.35,-.34],[125.5,0,16.8,11.53,-.23],[117,0,14.77,10.32,.1],[111,0,13.84,9.69,.45],[105,0,14.77,10.9,0],[99,0,16.19,11.88,-.88],[92,0,16.31,11.46,-1.4],[86,0,12,9,0],[82,0,1.2,2,0]]),1.3)
 add(8.8,135,8.6,8.7,5.67,4,k=1.8)
 add(7,145,-4,11,4.27,4,None,y+.36*(x-7),k=1.6)
 add(20.2,138.7,-.15,6.58,7.18,7.47,k=2)
 s=merge(s,loft([[143,20,3,4,0],[137,21.6,5.89,6.57,0],[130,23.72,4.97,5.62,.1],[124,25.6,4.84,6,.6],[116,27.55,3.82,4.51,0],[112,28.75,3.68,4.04,-.32],[107,30.3,4.08,4.5,.57],[99,32.8,3.45,3.62,1.28],[88,36.2,2.76,2.21,2.41],[85,37.1,2.85,2.12,2.71],[81,38,1,1,3]]),1.48)
 add(38,81,3.1,4.39,6.74,1.97,x+.24*(y-81),k=1)
 for j in range(4):
  h=[4.6,5.07,4.72,4][j];add(35.9+j*1.93,76.7-h,3.7,.89,h+1.39,1,x+(.13+j*.041)*(y-76),None,z-.035*(y-76)**2,k=.32)
 add(42.13,80,4.05,1.36,5,1.44,x+.52*(y-80),k=.7)
 s=merge(s,loft([[96,9,6,7,0],[88,8.63,8.5,10.62,0],[81,8.64,8.45,10.51,-.34],[72,9.25,7.93,9.46,-.1],[64,9.15,7.02,8.29,.33],[58,9,6.33,7.8,.2]]),1.99)
 out('surface',mx(s,60-y),57000,15)
 grid([-1,-1,-14],[21,63,22],.31)
 s=loft([[62,9,6.63,8,.24],[58,9,6.33,7.8,.2],[50,8.49,5.47,6.61,.41],[45,8.4,5.26,5.92,.24],[41,8.46,4.96,5.52,.03],[34,8.99,5.7,6.5,-1.25],[29,9.27,5.66,6.32,-1.6],[19,9.59,4.03,4.68,-1.14],[10,9.78,3.05,3.65,-.39],[6,9.78,3.23,3.53,-.45],[2,9.78,2.88,2,.12]])
 s=merge(s,E(9.8,3.77,4.31,4.12,3.8,10.44,x-z*.12,y+.168*(z-4.31)),1.9)
 s=merge(s,E(11.4,2.55,11.32,5.04,2.37,4.81),.95)
 for j in range(5):s=merge(s,E(8.41+1.94*j,1.53,15.5-.65*j,1.32-.11*j,1.52-.1*j,3.13-.19*j),.3)
 out('legs',mx(s,mx(y-60,-y+.22)),14000,14)
def skull():
 grid([-10,153,-12],[10,180,13],.145);X=abs(x)
 s=E(0,170,-1,7.47,7.92,9)
 for p in [(0,166,-2,6.8,5.68,7.61),(0,163,4,5.9,3.9,3.45),(0,161.1,6,3.8,2.12,2.21),(5,164.2,5.28,2,1.48,2.31),(0,165,7,1.2,2.52,1.57),(5.52,161,.5,.85,3.74,1.45),(3.08,167.9,6.1,2.98,.96,1.65)]:
  s=merge(s,E(*p,X),.66)
 s=merge(s,mx(abs(sqrt((X/5.56)**2+((z-.66)/6.61)**2)-1)*5.55-.69,mx(abs(y-156.77-.19*(6-z))-1.23,.4-z)),.75)
 s=mx(s,-E(3.2,166.06,7,2.39,1.96,3.18,X));s=mx(s,-E(0,163.69,7.9,1.06,1.69,2.06,x*(1+.24*(y-163.7))))
 # Hollow calvarium, foramen magnum, maxilla, malar arches and chin
 s=merge(s,E(0,156.75,6,2.85,1.55,1.6),.5)
 s=merge(s,E(5.78,164.2,2.67,1.0,.82,3.75,X),.47)
 s=mx(s,-E(0,170.4,-1.53,6.91,6.93,8.16))
 s=mx(s,-E(0,163,-3,1.6,3.8,1.82))
 s=mx(s,-E(5.78,162,2.38,.96,1.3,1.68,X))
 out('skull',s,26500)
def organs():
 grid([-6,117,-6],[11,135,12],.087)
 Y=y+.54*(x-2)
 s=E(1.83,126,4.98,4.72,5.56,3.96,x-.022*(y-126)**2,Y)
 s=merge(s,E(4.12,124.64,4,3.09,5.08,3.43,x+.36*(y-124.57),y+.2*(x-4)),.88)
 for p in [(-2,128.72,3.01,2.78,3.43,3.2),(2.59,129.75,1.02,3.21,2.72,2.36),(-2.52,130.3,5.58,1.44,1.3,1.79),(4.59,129.63,4.66,1.59,1.39,1.74)]: s=merge(s,E(*p),.66)
 # Separate the left and right ventricular lumina with a muscular septum.
 s+=.06*sin(x*2.57+y*1.78)*sin(z*2)
 RA=E(-2.26,129.06,2.86,1.98,2.52,2.24)
 LA=E(2.54,129.83,1.04,2.51,1.88,1.64)
 RV=E(.09,125.59,5.53,2.06,3.28,2.31,x+.36*(y-125.59),y+.23*x)
 LV=E(4.07,124.82,3.94,1.73,3.32,2.03,x+.36*(y-124.82),y+.19*(x-4))
 RV=mx(RV,.56-LV)
 RA=mx(RA,.34-LA)
 u=mn(merge(RA,RV,.12),merge(LA,LV,.15))
 u=mn(u,E(-1.42,127.51,4.04,1.26,1.22,1.17))
 u=mn(u,E(3.33,127.65,2.49,1.17,1.42,1.07))
 s=mx(s,-u+.055*sin(x*8+y*5)*cos(z*7))
 out('heart',s,46500)
 for d,name in [(-1,'right'),(1,'left')]:
  grid([-17,116,-12],[17,144,12],.19)
  X=x*d
  s=loft([[142,6,.12,.12,-2],[141,6.25,2.66,3.6,-2],[138,7.04,4.51,6.13,-1.82],[134,7.61,5.98,8.45,-.77],[127,7.91,6.85,9.87,-.48],[121,7.99,6.87,9.27,-.84],[118,8.25,5.79,7.75,-1.8],[117,9,3.23,3,-3],[116.6,9,.1,.1,-3]],X)
  s=mx(s,-E(1.77,125.56,4.93,6.02,7.65,6.09,x+.27*(y-125)))
  s=mx(s,-E(7,112,-.27,10,8.75,13,X))
  s=mx(s,-E(1.87,131,-2,2.48,4,4.21,X))
  F=y-127.95+z*.83+.08*(X-7)+.03*z*X
  s=mx(s,.135-abs(F))
  if d==-1:s=mx(s,mn(F,.115-abs(y-129.66+.087*x+.08*z)))
  out(name,s,23500)
 grid([-16,109,-11],[14,123,12],.185)
 s=E(-6.57,115.4,1.24,7.7,5.25,8.51,x,y-.115*(x+6)+.021*z*z+.03*z)
 s=merge(s,E(-.5,117.55,3.2,9.05,3.2,6,x,y+.118*x),1.3)
 s=mx(s,-E(-2,108,1,8,5.5,12))
 s=mx(s,-E(-1.95,115.1,-4.74,1.76,6.5,2.11))
 s=mx(s,-E(-5.77,110.56,4.4,1.98,2.35,3.23))
 s=mx(s,-E(5.8,113.4,.91,6.1,4.63,6.38))
 out('liver',s,11200)
 grid([-3,105,-9],[14,122,11],.15)
 s=E(7.67,114,1.8,4.05,5.13,4.58,x-.26*(y-114))
 s=merge(s,E(5.7,110,3.48,4.65,2.59,3.43,x,y-.21*(x-6)),1.6)
 s=merge(s,E(1.7,110,3.5,3.14,1.88,1.94,x,y+.43*(x-1)),.88)
 s=mx(s,-s-.46+.087*sin(6*x+y*2)*cos(z*3))
 out('stomach',s,17400)
 grid([1,104,-10],[12,121,1],.118)
 k=E(6.88,112.4,-5.14,3.07,5.34,2.49,x+.185*(y-112.4))
 k=mx(k,-E(3.83,112.25,-4.78,1.93,1.62,1.94))
 k=merge(k,E(5.5,115.18,-5.21,1.92,2.07,1.79),.84)
 out('kidney',k,9000)
 grid([-7,104,-5],[13,119,5],.14)
 s=E(3,111,-.67,7.42,1.44,1.77,x,y-.253*(x-3),z+.064*(x-3)**2)
 s=merge(s,E(-2.73,108.85,.22,2.44,2.57,1.66),.88)
 s+=.165*sin(x*4.3+y*3)*sin(y*3.73+z*2.4)+.073*cos(y*6.3+z*5.62+x*5.33)
 out('pancreas',s,9700)
 grid([-8,162,-11],[8,178,9],.115)
 X=abs(x)
 s=mx(E(0,170.72,-1.35,6.79,6.36,8.1),.14-X)
 s=merge(s,E(3.61,168.56,-.3,3.05,3.21,5.91,X),1)
 def noise(freq,seed):
  g=np.random.default_rng(seed).normal(size=(38,38,38))
  return map_coordinates(g,np.array(np.broadcast_arrays(x*freq+17,y*freq-170*freq+17,z*freq+17)),order=3,mode='reflect').astype('f')
 u=sin(1.48*y+.66*z+.5*x+2.94*noise(.35,44)+.37*noise(.74,15)) 
 s+=.79*exp(-(u/.48)**2)+.055*u
 s=mx(s,166.86+.148*z-.064*(X-2)**2-y-3.6*exp(-((z+5)/5)**2))
 s=mx(s,mn(.15-abs(z+.38*(y-171)+.19*X+1.05+.29*u),y-169))
 s=mx(s,mn(.11-abs(y-168.3+.42*z+.3*u),X-4))
 out('brain',s,69000,6)
if 'body' in sys.argv:body()
else:skull();organs()
