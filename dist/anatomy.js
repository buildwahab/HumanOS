import * as T from './three.module.min.js'
const V=(...p)=>new T.Vector3(...p),pi=Math.PI,TAU=pi*2
const vert=`
attribute vec3 tint;
attribute vec2 meta;
varying vec3 col,N,P,W;
varying vec2 info;
void main(){
 vec4 w=modelMatrix*vec4(position,1.);
 P=position; W=w.xyz;
 N=normalMatrix*normal;
 col=tint; info=meta;
 gl_Position=projectionMatrix*viewMatrix*w;
}`
const frag=`
varying vec3 col,N,P,W;
varying vec2 info;
uniform float opacity,kind,flow,selected,bright;
uniform vec4 section;
float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float noise(vec3 p){
 vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+1.),f.x),f.y),f.z);
}
void main(){
 float cut=dot(W,section.xyz)-section.w;
 if(cut>0.)discard;
 vec3 n=normalize(N); if(!gl_FrontFacing)n=-n;
 float f=abs(n.z), rim=pow(1.-f,2.3);
 vec3 l=normalize(vec3(-.55,.82,.62));
 float k=dot(n,l),df=clamp(k*.61+.43,0.,1.);
 float glow=max(0.,dot(n,normalize(vec3(.8,.35,-.55))));
 if(kind==1.){
  float grid=pow(max(0.,cos(12.*P.y)),12.)*.09;
  float dots=pow(max(0.,cos(P.y*15.)),8.)*pow(max(0.,cos(P.x*15.)),8.);
  float a=.05+rim*.56+.068*df*df+grid*rim*.15+.09*glow+.052*dots;
  if(P.y>155.&&P.y<169.&&P.z>5.)a+=.52*df*df+.21;
  
  vec3 c=mix(vec3(.96,.69,.53),vec3(.49,.305,.19),rim+.38*df+.23*glow);
  gl_FragColor=vec4(c,a*opacity); return;
 }
 vec3 base=col;
 float grain=0.;
 if(kind==0.||kind==3.){
  float m=noise(P*2.5);
  grain=.19*(m-.5)+.106*(noise(P*11.)-.5)+.12*(noise(P*.79)-.5);
  if(kind==3.)grain+=.085*sin(32.*info.x+3.*m);
 }
 float s=max(dot(n,normalize(l+vec3(0.,0.,1.))),0.);
 float spec=.105*pow(s,9.)+.22*pow(s,63.)+.15*pow(max(0.,dot(n,normalize(vec3(.74,.39,.55)))),34.);
 vec3 c=base*(vec3(.28,.21,.19)+df*vec3(.81,.83,.8)+grain);
 c+=base*vec3(.19,.09,.08)*(1.-df)+vec3(.98,.78,.61)*glow*glow*.51+vec3(.34,.271,.19)*rim;
 c=(c+spec*(1.+grain*3.))*info.y;
 if(kind==0.&&base.r>base.b*1.24)c*=.82+.21*df+.06*rim;
 if(kind==2.)c+=base*.11;
 if(!gl_FrontFacing)c=base*(.42+.33*df+grain);
 if(kind==2.){
  float particle=pow(max(0.,cos(info.x-flow*6.28318)),14.);
  c+=particle*(.42*base+.41)*bright;
 }
 if(cut>-.12)c=mix(c,vec3(1.,.74,.48),.63);
 c+=selected*(rim*.27+vec3(.042,.021,.012));
 if(opacity<.6)c=mix(c,vec3(.84,.64,.47),.12);
 gl_FragColor=vec4(c,opacity);
}`
export async function build(){
let seed=1684
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
let files=Object.fromEntries(await Promise.all('surface legs skull right left kidney pancreas liver stomach heart brain'.split(' ').map(async name=>{
 let b=await (await fetch('./models/'+name+'.bin')).arrayBuffer(),n=new Uint32Array(b,0,1)[0]
 let g=new T.BufferGeometry(),p=Float32Array.from(new Int16Array(b,4,n*3),i=>i/175)
 g.setAttribute('position',new T.BufferAttribute(p,3));g.setIndex(new T.BufferAttribute(new Uint16Array(b,4+6*n),1));g.computeVertexNormals()
 // Curvature shading in the recesses of folded tissue.
 let norm=g.attributes.normal.array,idx=g.index.array,oc=new Float32Array(n),ct=new Uint16Array(n)
 for(let i=0;i<idx.length;i++){
  let a=idx[i],b=idx[i%3===2?i-2:i+1],h=0,r=0
  for(let j=0;j<3;j++){let d=p[b*3+j]-p[a*3+j];h+=norm[a*3+j]*d;r+=d*d}
  oc[a]+=h/Math.sqrt(r+.00001);ct[a]++
 }
 g.occ=oc.map((v,i)=>1-Math.min(.63,Math.max(0,v/(ct[i]||1))*(name==='brain'?2.8:1.5)))
 return [name,g]
})))
const batches={},scene=new T.Scene(),entries=[],groups={},box={}
let id,kind=0,b
function use(key,type=0){
 id=key;kind=type;b=batches[id+kind]??={id,kind,p:[],n:[],c:[],t:[],i:[],volumes:[]}
}
const rgb=h=>[(h>>16)/255,((h>>8)&255)/255,(h&255)/255]
function add(g,h,d=1){
 let s=b.p.length/3,p=g.attributes.position.array,n=g.attributes.normal.array,c=rgb(h)
 for(let i=0;i<p.length;i+=3){b.p.push(d*p[i],p[i+1],p[i+2]);b.n.push(d*n[i],n[i+1],n[i+2]);b.c.push(...c);b.t.push(0,g.occ?.[i/3]??1)}
 let a=g.index.array
 if(kind===0&&(g.occ||id==='Kidneys'&&a.length>10000))b.volumes.push({start:b.i.length,end:b.i.length+a.length})
 for(let i=0;i<a.length;i+=3){
 if(kind===1&&Math.abs(p[a[i]*3+1]-60)<.23&&Math.abs(n[a[i]*3+1])>.71)continue
 b.i.push(s+a[i],s+a[i+(d>0?1:2)],s+a[i+(d>0?2:1)])}
}
function egg(h,x,y,z,w,l,r,angle=0,seg=14,tilt=0){
 let g=new T.SphereGeometry(1,seg,Math.ceil(seg*.72));g.scale(w,l,r);g.rotateX(tilt);g.rotateZ(angle);g.translate(x,y,z);add(g,h)
}
function tube(h,path,r,n=8,steps=0,reverse=1){
 let s=b.p.length/3,c=rgb(h),curve=new T.CatmullRomCurve3(path.map(p=>V(...p))),m=steps||Math.max(5,(path.length-1)*4)
 let pts=curve.getPoints(m),u,dist=0,tangent
 for(let i=0;i<=m;i++){
  let pt=pts[i],t=pts[Math.min(m,i+1)].clone().sub(pts[Math.max(i-1,0)]).normalize()
  if(i)dist+=pt.distanceTo(pts[i-1])
  let v=t.clone().cross(u||(Math.abs(t.x)<.91?V(1,0,0):V(0,1,0))).normalize();u=v.clone().cross(t)
  let radius=r
  if(Array.isArray(r)){let a=i/m*(r.length-1),j=Math.min(r.length-2,Math.floor(a));radius=T.MathUtils.lerp(r[j],r[j+1],a-j)}
  let dr=(Array.isArray(r)?(r[Math.min(r.length-1,Math.floor((i+.51)/m*(r.length-1))+1)]-r[Math.max(0,Math.floor((i-.51)/m*(r.length-1)))])/(.01+curve.getLength()/(r.length-1)):0)
  for(let j=0;j<n;j++){
   let a=j/n*TAU,norm=u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v,Math.sin(a)),p=pt.clone().addScaledVector(norm,radius)
   norm.addScaledVector(t,-dr).normalize()
   b.p.push(...p.toArray());b.n.push(...norm.toArray());b.c.push(...c);b.t.push(kind===3?a*1.7:dist*reverse*.43,1)
   if(i){let k=s+i*n+j,q=s+i*n+(j+1)%n;b.i.push(k-n,q-n,k,k,q-n,q)}
  }
 }
}
const red=0xcf3737,blue=0x496fa3,bone=0xe6d2ac,ivory=0xdcc39b,cart=0xbcae92,pink=0xe78085,nerve=0xe6a536
use('Body',1)
for(let d of [-1,1])for(let name of ['surface','legs'])add(files[name],0xffffff,d)
use('Brain');add(files.brain,0xd99080)
for(let d of [-1,1]){
 egg(0xc77776,2.31*d,165.1,-5.23,3.13,2.33,3.48,0,28)
 for(let j=0;j<10;j++){
  let y=163.51+j*.32,w=Math.sqrt(1-((y-165.1)/2.39)**2)
  tube(0xe38b85,Array.from({length:16},(_,i)=>[d*(2.31+3.12*w*Math.cos(i*.28)),y,-5.23-3.47*w*Math.sin(i*.28)]),.13,6,25)
 }
}
tube(0xe8ac90,[[0,166,-2],[0,163,-2.3],[0,159,-3.31]],[1.6,1.2,.82],18)
use('Heart');add(files.heart,0xb0292a)
const ao=0xcd3932,pu=0x6a7eaa
tube(ao,[[.9,128,3.7],[.12,132,4.1],[.46,134.78,3.55],[2.54,135.6,1.9],[3.18,133.9,-.5],[2.36,129,-2.87]],[1.22,1.37,1.23,1.07,1],24,42)
tube(pu,[[-.47,127.5,6.31],[1.4,130,6.36],[2.54,132.6,4.06],[3.1,132.78,1.46],[6.16,132,-.74]],[1.41,1.32,1.23,.9,.78],22,32)
tube(pu,[[2.65,132.72,2.67],[.8,132.38,1.66],[-2.5,131.97,.5],[-5.71,131.47,-1]],[.95,.78,.73],20)
tube(0x5979be,[[-2.45,135.54,2.19],[-2.61,132.4,2.49],[-2.67,131.53,2.83]],[.94,1.02,1.12],22)
tube(0x5876b2,[[-2.35,126.76,1.8],[-2.69,125,-.1],[-2,122,-1.97]],1.07,18)
for(let d of [-1,1]){
 for(let j=0;j<2;j++)tube(0xd15456,[[d*5.94,128.75+j*1.72,-.85],[d*4.4,128.68+j*1.72,-.36],[d<0?.48:4.51,129+j*1.22,.42]],[.52,.61],14)
}
for(let p of [[[.4,134.73,3.6],[-.18,136.6,3],[-1.56,138,2.07]],[[1.57,135.4,2.94],[1.88,137,2.53],[2.21,138.5,1.88]],[[2.65,135,1.72],[3.28,136.5,1.33],[4.95,137.9,.19]]])tube(ao,p,[.62,.52,.47],16)
// Coronary vessels follow the anterior surface.
let ray=new T.Raycaster(),target=new T.Mesh(files.heart)
function wrap(pts,offset=.056){
 let cr=new T.CatmullRomCurve3(pts.map(p=>V(p[0],p[1],0)))
 let z=7
 return cr.getPoints(pts.length*5).map(p=>{
  ray.set(V(p.x,p.y,16),V(0,0,-1));let hit=ray.intersectObject(target)[0]
  for(let j=0;!hit&&j<16;j++){
   p.x+=(2-p.x)*.046;p.y+=(126-p.y)*.046
   ray.set(V(p.x,p.y,16),V(0,0,-1));hit=ray.intersectObject(target)[0]
  }
  z=hit?hit.point.z+offset:z
  return [p.x,p.y,z]
 })
}
for(let [i,p] of [
 [[1.56,130.35],[2.65,128.52],[3.08,127.1],[3.99,125.97],[4.43,124.45],[5.5,122.65],[5.31,120.37]],
 [[1.8,130],[.52,129.64],[-.81,129.31],[-1.71,128.33],[-2.96,127.89],[-3.05,126.38]],
 [[2.09,129.75],[3.8,128.89],[5.25,128.6],[6.66,127.25]],
 [[-.68,129.33],[-.7,128],[-1.22,126.46],[-.32,124.52],[1.35,123]],
 [[4,126],[4.93,126.21],[6.1,125.47],[7.11,124.19]],
 [[3.25,126.82],[2.22,126.4],[1.73,125.49],[1.85,124.06],[2.94,122.37]],
 [[4.66,124.14],[3.84,123.33],[3.73,122.56],[4.59,121.25]]
].entries()){
 let q=wrap(p)
 tube(0xe5a657,q,[i<3?.245:.159,.145,.033],9,q.length+4)
 tube(0xaf231e,q.map(([x,y,z])=>[x,y,z+.113]),[i<3?.153:.099,.081,.014],9,q.length+4)
 if(i<3)tube(0x565786,wrap(p.map(([x,y])=>[x+.32,y+.09])),[.137,.112,.023],9,q.length+3)
 for(let k=2;k<p.length;k++){
  let [x,y]=p[k],a=(rand()-.56)*2.1; if(y<122.1)continue
  tube(0x922536,wrap([[x,y],[x+a*.63,y-.51],[x+a,y-1.18]]),[.064,.046,.012],6,10)
 }
}
// Posterior interventricular and circumflex branches.
function posterior(points,r,c){
 let curve=new T.CatmullRomCurve3(points.map(([x,y])=>V(x,y,0))),line=[]
 for(let pt of curve.getPoints(40)){
  ray.set(V(pt.x,pt.y,-12),V(0,0,1))
  let hit=ray.intersectObject(target)[0]
  if(hit)line.push([pt.x,pt.y,hit.point.z-.07])
 }
 if(line.length>1)tube(c,line,r,8,40)
}
posterior([[-3,128],[-1.8,126.64],[.73,126],[2.43,124.73],[4.6,121.96],[5.05,120.41]],[.18,.13,.04],0xb02726)
posterior([[5.13,129.9],[4.1,127.9],[2.7,126.75],[1.1,126]], [.16,.155,.11],0x92283b)
posterior([[5,128.92],[5.7,126.97],[5.93,124.72],[5.28,122.38]],[.15,.099,.023],0x673952)
use('Lungs')
for(let d of [-1,1]){
 use('Lungs')
 let lung=files[d<0?'right':'left'],pts=lung.attributes.position.array
  if(d>0)for(let i=0;i<pts.length;i+=3)pts[i]+=1.72*Math.exp(-1*((pts[i+1]-124)/5.11)**2)*Math.max(0,1-Math.abs(pts[i]-6)/6)*Math.min(1,Math.max(0,pts[i+2]/4))
  lung.computeVertexNormals()
  add(lung,d<0?0xd67c75:0xdd817c)
 use('Airways')
 // The bronchi and their first branches lie inside the lung.
 function bronch(x,y,z,a,len,r,level){
  let xx=x+Math.sin(a)*len,yy=y-Math.cos(a)*len,zz=z+(rand()-.42)*len
  tube(0xe5bc9d,[[x*d,y,z],[(x+xx)*.5*d,(y+yy)*.5,z],[xx*d,yy,zz]],[r,r*.68],7,5)
  if(level>0)for(let s of [-1,1])bronch(xx,yy,zz,a+s*(.46+rand()*.58),len*.69,r*.61,level-1)
 }
 bronch(4,132,-1,.43,4,.61,4);bronch(4.46,132,-1,2.16,3.54,.56,3)
 if(d<0)bronch(4.2,132,-.9,1.14,3.42,.47,3)
}
use('Airways')
tube(0xc8977d,[[0,153,1.1],[0,146,.1],[0,140,-.52],[0,135,-1.1]],1,16)
for(let i=0;i<19;i++){
 let y=152.24-i*.922,z=(y-144)*.121-.08
 tube(0xf7d6b6,[[-1,0]].flatMap(()=>Array.from({length:14},(_,k)=>[Math.cos(k*.32-.49)*.97,y,z+Math.sin(k*.32-.49)*.97])),.209,7,21)
}
tube(0xd9b393,[[0,135.46,-1.13],[-1.58,133.12,-1],[-4.52,131.76,-1]],[.93,.84,.72],16)
tube(0xd9b393,[[0,135.46,-1.13],[2.74,133.67,-1],[5.07,131.7,-1]],[.84,.73,.58],16)
egg(0xc69478,0,153,.7,1.7,2.14,1.53)
use('Thyroid')
for(let d of [-1,1])egg(0xb44e42,d*1.83,149.8,1.13,1.06,2.87,1.36,-.21*d,22)
egg(0xc3634b,0,149.08,2.08,1.86,.81,.52)
use('Eyes')
for(let d of [-1,1]){
 egg(0xfff3dc,d*3.12,165.76,6.17,1.26,1.19,1.21,0,22)
 egg(0x466b65,d*3.12,165.76,7.28,.59,.59,.19,0,20)
 egg(0x241e22,d*3.12,165.76,7.45,.24,.24,.055)
 egg(0xffffff,d*3.12-.12,165.97,7.5,.085,.085,.04)
 tube(0xccaa79,[[d*3.12,165.76,5.26],[d*2.1,166.01,3.57],[0,166.36,1.03]],.22)
}
use('Diaphragm',3)
for(let d of [-1,1]){
 let g=new T.SphereGeometry(1,38,15,0,TAU,0,pi*.5)
 g.scale(7.87,4.82,9.17);g.translate(d*6.56,d<0?116.83:116.17,-.21)
 add(g,0xbc5544)
}
use('Liver');add(files.liver,0x9d3932)
tube(0x7b2b35,[[-1,120.34,4],[.3,118.43,8.98],[1.55,116.34,9.06],[2.21,114.56,7.86]],.128)
use('Gallbladder');egg(0x8eb367,-5.2,112,5,1.49,3.46,1.48,-.6)
use('Stomach');add(files.stomach,0xf49983)
use('Esophagus');tube(0xc87c74,[[0,155,-.79],[0,142,-2.5],[-.44,133,-3.11],[.79,123,-3.94],[3,118,-.2],[5.88,115.13,1.91]],[.94,.92,1,1.28],14)
use('Spleen');egg(0x9c496b,11.06,114.8,-3.59,2.48,4.71,3.08,-.24,25)
use('Pancreas')
add(files.pancreas,0xe6a95a)
for(let d of [-1,1]){
 let y=112.4+d*1.09
 use('Kidneys')
 let g=files.kidney.clone()
 g.translate(0,1.09*d,0)
 add(g,0xb84238,d)
 egg(0xeabd86,d*5.02,y,-4.91,.69,1.55,.64,.12*d)
 use('Adrenal glands')
 tube(0xe4ae42,[[4.62*d,y+4.35,-4.21],[5.25*d,y+5.36,-5.33],[6.7*d,y+5.64,-5.45],[8*d,y+4.4,-5.47]],[.29,.82,.79,.22],14,16)
 use('Ureters')
 tube(0xf3c987,[[d*5.24,y,-4.95],[d*4.46,y-2.37,-4.49],[d*4.27,102,-4.45],[d*5.43,94,-2.97],[d*2.41,89,1.47]],[.39,.27,.19,.17],10)
}
use('Bladder');egg(0xe49e72,0,89.98,3.46,4.31,4.14,3.64,0,24)
use('Small intestine')
// Continuous duodenum, jejunum and ileum.
let loops=[[.4,110,3],[-3.84,110,2],[-5.47,106,1],[-2,105,1],[2,107,2],[5.6,105.66,3.21]]
for(let k of [1,0]){
 for(let i=0;i<=94;i++){
  let t=i/94,y=k?105.14-12.64*t:93.01+11.46*t
  loops.push([Math.cos(t*4.42*pi+k*.22)*6.47+.58*Math.sin(21*t),y+.68*Math.sin(24*t+k),5.86-3.76*k+.82*Math.sin(32*t+k)])
 }
}
loops.push([-4,104,6.54],[-6.21,101.4,6.91],[-7.19,98.84,5.8],[-8.02,96.77,4.3],[-9.42,96.3,3.31])
tube(0xe98f6d,loops,[1.21,1.43,1.35,1.37,1.18,1.13],16,382)
use('Colon')
let colon=[[-9.38,95,3.11],[-10.33,99,3.57],[-10,104,3.87],[-9.49,108.48,4.84],[-5.37,109,6.37],[.73,107.85,7.12],[7.73,109.22,6.83],[10.19,110.42,4.19],[10.71,105,3.33],[10.62,99,3.68],[9.1,94,3.11],[6.52,92,2.49],[4.46,94,.24],[.14,93,-2],[0,87,-3]]
let path=new T.CatmullRomCurve3(colon.map(p=>V(...p)))
tube(0xce775f,colon,1.53,14,120)
path.getSpacedPoints(44).forEach((p,i)=>egg(0xe18b71,...p.toArray(),1.91+.21*rand(),1.95+.27*rand(),1.93+.24*rand(),i,16))
use('Appendix');tube(0xb5624c,[[-9,95,3.6],[-8,93,4],[-7,91,2.3]],[.46,.38,.2])
use('Skull');add(files.skull,bone)
for(let d of [-1,1])for(let j=0;j<8;j++)for(let y of [158.49,159.46]){
 let a=.096+j*.176
 egg(0xfff7da,3.96*d*Math.sin(a),y,3.43+4.28*Math.cos(a),.4,.56,.55,0,9)
}
const spine=y=>-5.52+1.92*Math.cos((y-106)*.121)+Math.max(0,y-145)*.155
use('Spine')
for(let i=0;i<24;i++){
 let y=i<5?97.57+i*3.46:i<17?114.48+(i-5)*2.61:145.3+(i-17)*2.07
 let r=i<5?2.36:i<17?1.87:1.38,h=i<5?1.78:i<17?1.37:1.07,z=spine(y)
 egg(ivory,0,y,z,r,h,r*.88,0,14)
 egg(cart,0,y+h*.96,z,r*.8,h*.29,r*.75,0,12)
 for(let d of [-1,1])tube(bone,[[0,y,z],[d*r*.89,y,z-1.26],[d*r*1.6,y+.5,z-1.63]],[.79,.6,.33],7)
 tube(bone,[[0,y,z-.5],[0,y-.76,z-3.36]],[.86,.42],8)
}
use('Ribs')
tube(bone,[[0,143,8.26],[0,139,10.16],[0,132,10.42],[0,126,10.18],[0,123,9.74]],[1.79,1.18,1.26,1,.22],12)
for(let d of [-1,1]){
 const side=(p)=>p.map(([x,y,z])=>[d*x,y,z])
 use('Ribs')
 for(let i=0;i<12;i++){
  let y=143.67-2.49*i,w=[7.15,10.54,12.52,13.82,14.89,15.64,15.83,15.66,15.32,14.7,13.2,11.4][i],depth=[6.5,8.9,10.2,10.86,11.07,11.1,10.82,10.5,10.04,9.61,9,8][i]
  let a=[[1.42,y,spine(y)-.89],[w*.6,y+.46,-depth*.91],[w*.93,y-.82,-depth*.54],[w,y-2.38,.03]]
  if(i<10)a.push([w*.84,y-4.21,depth*.58],[w*(i<7?.43:.56),y-5.56,depth*.91])
  tube(bone,side(a),[.41,.56,.6,.51,i<10?.52:.18],9,24)
  if(i<10){
   let end=i<7?[.8,141.5-i*2.81,i<1?9:10.31]:[3.3+(i-7)*1.89,123-(i-7)*2.38,10]
   tube(cart,side([a.at(-1),[(a.at(-1)[0]+end[0])/2,y-5.4,depth*.97],end]),[.55,.59,.49],8)
  }
 }
 use('Shoulder girdle')
 tube(bone,side([[.6,142.4,8.54],[5,143.66,8.52],[12.25,143.99,5.49],[16.95,144,4.73],[20.56,143.73,1.92]]),[1,.89,.61,.86,.95],11,22)
 let blade=new T.SphereGeometry(1,28,24)
 for(let j=0;j<blade.attributes.position.count;j++){
  let v=V().fromBufferAttribute(blade.attributes.position,j)
  blade.attributes.position.setXYZ(j,d*(12+v.x*(5.52+v.y*3.02)+v.y*2.55),135.35+v.y*8.84,-8.36+v.z*.46+v.x*2.78+v.y*1.14)
 }
 blade.computeVertexNormals()
 if(d<0){let f=blade.index.array;for(let i=0;i<f.length;i+=3)[f[i],f[i+1]]=[f[i+1],f[i]];blade.computeVertexNormals()}
 add(blade,ivory)
 tube(bone,side([[12,139,-7.48],[16,139,-4.4],[18.5,139,-1.34],[18.16,142,1.12]]),[.45,1.06,1.54,.71],10)
 egg(cart,18.81*d,139.33,-.18,.58,2.13,1.49)
 tube(bone,side([[8,138,-9.43],[15,140,-7.4],[20,142,-2],[20,142,1]]),[.64,1,1.21,1.14],10)
 function long(key,a,c,r){
  use(key)
  tube(bone,side([a,c]),[r*1.31,r*.8,r*.65,r*.69,r*.96,r*1.26],10,12)
  for(let p of [a,c])egg(bone,p[0]*d,p[1],p[2],r*1.4,r*1.18,r*1.32,0,11)
 }
 long('Humerus',[20.93,139.53,.72],[28.47,113.47,-.06],1.79)
 long('Forearm',[27.56,111.65,.19],[34.98,86.22,2.66],.99)
 long('Forearm',[30,111.36,.03],[38.16,86.51,2.62],1)
 for(let j=0;j<8;j++)egg(bone,(34.48+j%4*1.53+Math.floor(j/4)*.5)*d,84.9-Math.floor(j/4)*1.21,3,.84,.89,1,0,9)
 for(let j=0;j<5;j++){
  let x=35.99+j*1.93,y=77.76+(j===4?3:0),l=[7.53,8.52,8.19,6.8,5.1][j]
  long('Hands',[35.12+j*1.19,83,3],[x,y,3.54],.52)
  for(let i=0;i<(j===4?2:3);i++){
   let p=k=>[x+k*(j===4?.96:.51),y-k*l/3,3.58-k*k*.23]
   long('Hands',p(i+.13),p(i+.95),.39-i*.057)
  }
 }
 use('Pelvis')
 egg(bone,10*d,97.7,-4.63,5.78,6.83,1.13,-.52*d,25,.12)
 tube(bone,side([[3.76,97,-6.62],[6.5,101.86,-6.41],[11.69,103.46,-4.66],[15.43,101,-1.21],[14.73,98,2.15],[11.81,94,1.16],[10.66,90,.2]]),[.72,.93,.75,.93,.71,1.42,1.43],12,24)
 egg(ivory,12.5*d,97.54,-1.58,2.88,4.73,2.069,-.34*d,25,-.31)
 tube(bone,side([[1,95,-6],[7,97,-6],[12,96,-3],[10,91,0],[6,86,-1],[4,84,-1],[.66,86,5.82],[1.13,88.44,6.51],[6,89.24,4.15],[10,91,0]]),[2.32,2.41,1.63,2.45,1.72,1.01,1.11,1.22,1.01,1.97],11,42)
 egg(ivory,0,92,-6.84,3.44,5.6,2.09,0,14,.23)
 long('Femur',[11.97,86.56,.08],[8.54,48,.56],2.3)
 tube(bone,side([[12.16,85,.28],[12.4,88,.18],[8.41,90,.13]]),[2.22,2,1.7])
 egg(bone,8.69*d,89.98,.19,2.31,2.49,2.25)
 egg(bone,8.59*d,45.78,4.47,2.04,2.3,1.06)
 long('Lower leg',[7.77,43.44,.77],[8.78,8.54,.21],1.88)
 long('Lower leg',[11.47,42.84,-.06],[11.57,7.98,-.92],.94)
 use('Feet');egg(bone,9.92*d,3.41,-.35,2.94,2.78,3.79)
 for(let j=0;j<5;j++){
  let x=8.4+j*1.86
  egg(bone,(7.77+j*1.44)*d,4.69,4,1.07,1.27,2.4,0,9)
  long('Feet',[7.8+j*1.41,4.49,6],[x,2.46,13-j*.34],.65)
  for(let i=0;i<2;i++)long('Feet',[x,2,13.6-j*.38+i*1.79],[x,1.68,15.13-j*.43+i*1.79],.48)
 }
 // Vessels are ordered away from the heart for arteries, toward it for veins.
 for(let vein of [false,true]){
  use(vein?'Veins':'Arteries',2)
  let color=vein?blue:red,z=vein?-1.12:.27,l=vein?1.16:0
  function branch(points,r,seg=7,reverse=vein){
   let shift=vein?1:0
   tube(color,side(points.map(([x,y,Z],i)=>{
    let dx=x>14&&y>82?.86:x>6&&y<90?.69:0
    let X=x+dx*shift
    if(y>84&&y<134&&x>16){let cx=22.65+(134-y)*.304;X=Math.max(cx-3.38,Math.min(cx+3.41,X))}
    return [X,y+(x>6&&y>136?.96*shift:0),Z+z]
   })),r,seg,points.length*3,reverse?-1:1)
  }
  let root=vein?[-2.53*d,135.48,3.42]:d<0?[1.49,138,1.8]:[4.92,137.94,-.12]
  let car=vein?root:d<0?root:[2.21,138.5,1.65]
  branch([car,[2.83+l,144,.79],[3.05+l,151,1.47],[3.96+l,157,.46],[5.34+l,161,-.23],[6.34+l,166,-.4],[5.09+l,172,.1],[2.45,176,.51]],[.56,.48,.39,.23,.1],9)
  for(let j=0;j<7;j++){
   let a=j*.98
   branch([[4.16+l,158,.3],[5.37,160+j,2],[5.44+.48*Math.cos(a),164+j,4.69*Math.sin(a)],[4.11,167+j,5.88*Math.sin(a)],[2.6,169+j,6.73*Math.sin(a)]],[.158,.096,.043],5)
  }
  branch([root,[6,140.79,1.36],[12,141.25,2.67],[17.53,138.7,2.22],[20,133.4,1.42],[22.59,126,1.7],[25.71,118,2.37],[28.75,111,2.81],[30.84,101,3.21],[34.9,87,3.51],[37.5,80,4]],[.64,.51,.45,.42,.31,.23,.13],10)
  branch([[28.7,111,2.83],[32.67,105,2.9],[35.07,98,2.8],[38,86,3.64],[39.4,80,4.13]],[.29,.24,.14])
  for(let j=0;j<20;j++){
   let t=j/20,y=134-t*41,X=20.35+.32*(134-y)+Math.sin(t*3)*.23,s=j%2?.48+rand()*.49:-.27-rand()*.32
   let L=6+5*rand(),R=rand()*2.3-1.1
   branch([[X,y,2.06],[X+s*1.72,y-L*.22,3.42+R*.6],[X+s*2.57+1,y-L*.41,3.55+R*.6],[X+s*2.46+2.13,y-L*.7,2.62],[X+s*2.41+3.2,y-L,1.6]],[.154,.121,.087,.022],5)
   branch([[X+s*2.57+1,y-L*.41,3.55+R*.6],[X+1.7,y-L*.6,3.32],[X+2.86+R,y-L*.8,2.65],[X+2.8+R,y-L,2.23]],[.079,.053,.013],5)
   
  }
  for(let i=0;i<5;i++)branch([[37,82,4],[36+i*1.76,78,3.79],[36.87+i*1.94,70+(i===4?7:0),2.45]],[.12,.078,.028],5)
  let A=vein?-1.72*d:1.46*d
  branch([[A,103,-2.47-z],[4.68,98,-1.44],[6.33,93,2.01],[7.06,86,5],[6.56,78,4.13],[6.96,65,2.67],[7.6,53,-.74],[8.57,44,-2.5],[8,35,-3.55],[8,20,-2.55],[8,8,-1.7],[9,4,6],[11,3,13]],[.79,.65,.59,.52,.44,.33,.21,.11],9)
  branch([[8.57,44,-2.51],[10.54,39,1.56],[10.98,31,2.43],[10.88,11,1.28],[11,6,5],[11,3,13]],[.36,.25,.19,.09])
  for(let j=0;j<16;j++){
   let y=92-4.61*j,X=y>63?6.64:8.43,s=j%2?1:-1,Z=y>56?4.7:1
   branch([[X,y,Z-1],[X+s*1.3,y-1.88,Z],[X+s*2.21,y-4,Z+1.27],[X+s*3.14,y-7,Z+.6],[X+s*3.03,y-11,Z-.44]],[.224,.149,.074,.021],5)
  }
  branch([[A,113,-2.5-z],[4,113+d,-3.46],[6.44,113+d,-3.74]],[.38,.27,.21])
  for(let j=0;j<7;j++){
   let y=138-j*2.97
   branch([[A,y,-2.48-z],[6.78,y-.34,-7],[11.6,y-2,-4],[13.23,y-3,0],[10.41,y-4,5.92]],[.17,.145,.1,.046],6)
  }
 }
 use('Nerves')
 function line(p,r){tube(nerve,side(p),r,6,p.length*3)}
 for(let i=0;i<12;i++){
  let y=145-i*2.58
  line([[0,y,spine(y)-1.32],[4,y-.6,-8.14],[10,y-1.78,-6.35],[14,y-3.3,.62],[11.68,y-4.33,5],[4.6,y-5,8.11]],[.19,.139,.083,.034])
 }
 for(let i=0;i<5;i++){
  let a=1.38*i
  line([[0,161,-2.9],[4,163,-.53],[6.37,163+i,2.31],[3.51,163+a,6.56],[1.33,161+a,8.76]],[.19,.13,.06])
  line([[0,150-i*1.9,-5.67],[5,148-i*1.7,-2.8],[15,142-i,-1],[20+i*.57,135,-1.8],[24+i*.7,119,-1.82],[29+i*.6,108,-1.8],[34+i*.89,87,1.77],[36+i*1.9,78,3.4],[37+i*1.87,70+(i===4?6:0),2.5]],[.23,.17,.13,.088,.049])
  line([[0,105-i*2,-5.31],[6,96-i*1.34,-4],[10+i*.6,88,-4.78],[7.8+i,72,-4.46],[6.9+i*.71,46,-3.58],[7.34+i*.88,27,-4.71],[7.98+i*.85,8,-1.56],[8+i*1.72,1.96,15]],[.27,.19,.17,.099,.056])
 }
 for(let j=0;j<18;j++){
  let y=97-j*4.27,s=j%2?1:-1
  line([[9,y,-4],[9+s*2.47,y-3,-1.87],[9+s*3.53,y-7,1],[9+s*2,y-12,2]],[.136,.105,.039])
 }
 // Major superficial muscle groups, with tapered tendons.
 function mus(key,p,w){
  use(key,3)
  tube([0xb43a34,0xc45141,0xc94538,0xb33a37][Math.floor(rand()*4)],side(p),[.32,w*.57,w*.94,w,w*.89,w*.52,.23],18,18)
  let a=p.at(-1),c=p.at(-2)
  tube(0xeac2a2,side([a,a.map((x,j)=>x+(c[j]-x)*.24)]),[.34,w*.45],8)
 }
 mus('Facial muscles',[[5.7,165,3.97],[5.99,162,4.8],[5.1,158,4.44]],1.43)
 mus('Facial muscles',[[6.7,166,-.13],[6.5,170,.57],[4.53,174,.9]],1.87)
 for(let j=0;j<4;j++)mus('Facial muscles',[[1+j,167.4,7.99],[1+j,170.43,7.59-j*.34],[1+j,174,6.15-j*.34]],.81)
 mus('Neck muscles',[[6,162,-2],[4.58,153,2.43],[1.68,144,6]],1.58)
 for(let i=0;i<3;i++)mus('Back muscles',[[1,156-i*4,-5],[7.4,145-i*2,-6.44],[19,141-i,-3.55]],2.5)
 for(let i=0;i<10;i++)mus('Pectorals',[[.93,141.66-i*1.34,10],[8.69,141.38-i*1.21,11.92-.06*(i-4)**2],[15.4,139.1-i*.57,8.11],[20.8,134.66,4]],1.32)
 for(let i=0;i<4;i++)mus('Abdominals',[[3,128-i*6.45,9.4],[3.24,125-i*6.45,9.2],[3.41,121.6-i*6.45,9.16]],3.02)
 mus('Abdominals',[[3.36,104.5,9.14],[3,98,9.1],[1.15,88,6.82]],2.64)
 for(let i=0;i<4;i++)mus('Obliques',[[12,113-i*4,3],[10,105-i*3.4,6],[4.5,97-i*2.6,6.97]],2.25)
 for(let i=0;i<5;i++){
  mus('Obliques',[[15,129-i*4,3],[11.71,123-i*4,6],[6.67,117-i*4,8.45]],2.11)
  mus('Back muscles',[[1,100+i*6,-8],[10,114+i*3.9,-8],[18,134,-5]],2.59)
 }
 for(let i=0;i<3;i++)mus('Deltoids',[[16.98+i*1.52,143,3-i*3],[21.53+i*1.41,139,4.37-i*3.42],[24.26,128,.74]],3.31)
 mus('Biceps',[[19.6,140,4],[23,128,3.3],[26,120,3],[29,110,2.66]],3.07)
 mus('Triceps',[[19,139,-3.23],[24.7,126,-2.64],[28.78,112,-2.7]],3.5)
 for(let i=0;i<4;i++){
  mus('Forearm muscles',[[35.1+i*1.28,86,3],[35.65+i*1.71,81,3.2],[36+i*1.94,77,3.2]],1.05)
  mus('Back muscles',[[1.25+i*1.41,145,-6.41],[3.57+i*1.4,128,-9.5],[3+i*1.46,108,-7.5],[4.21+i*1.4,97,-7.74]],2.03)
 }
 for(let i=0;i<6;i++){
  let a=i*pi/3
  mus('Forearm muscles',[[28+Math.cos(a)*2.9,113,Math.sin(a)*2.2],[32+Math.cos(a)*2.4,104,Math.sin(a)*2.37+1],[36+Math.cos(a)*1.67,87,2.59+Math.sin(a)]],1.69)
  let front=Math.sin(a)>=0&&i!==3
  mus(front?'Quadriceps':'Hamstrings',[[9+4*Math.cos(a),93,Math.sin(a)*5],[9+4.74*Math.cos(a),74,Math.sin(a)*6.22],[8.8+3.4*Math.cos(a),57,Math.sin(a)*4.34],[8.5+Math.cos(a)*2.78,46,Math.sin(a)*3.84]],4.33)
 }
 mus('Gluteal muscles',[[5,100,-6],[9,92,-8],[14,82,-4]],5.68)
 for(let i of [-1,1])mus('Calf muscles',[[8.5+1.98*i,46,-2.63],[9+2.23*i,32,-4.09],[9.81,8,-3.12]],3.08)
 mus('Shin muscles',[[10,44,2],[11.26,31,2.39],[10,8,2.19]],2.16)
}
use('Arteries',2)
tube(red,[[2.36,129,-2.86],[2,122,-2.93],[1.43,111,-2.51],[1.46,103,-2.47]],[1,.92,.79,.68],14)
use('Veins',2)
tube(blue,[[-2,122,-1.97],[-2.08,115,-2.45],[-1.72,103,-2.47]],[1.06,.91,.74],14,15,-1)
use('Spinal cord')
tube(0xe7ad49,Array.from({length:23},(_,i)=>[0,159-i*2.14,spine(159-i*2.14)-1.74+(i===0?-.16:0)]),[.85,.67,.64,.5,.11],11,54)
for(let j=-5;j<=5;j++)tube(nerve,[[0,116,spine(116)-1.72],[j*.23,106,-5.52],[j*.65,95,-5.62]],[.12,.06],5)
const section=new T.Vector4(0,0,0,999)
for(let {id,kind,p,n,c,t,i,volumes} of Object.values(batches)){
 let g=new T.BufferGeometry()
 for(let [k,a,size] of [['position',p,3],['normal',n,3],['tint',c,3],['meta',t,2]])g.setAttribute(k,new T.Float32BufferAttribute(a,size))
 g.setIndex(i);g.computeBoundingBox()
 box[id]??=new T.Box3();box[id].union(g.boundingBox)
 const uniforms={kind:{value:kind},flow:{value:0},selected:{value:0},bright:{value:1},opacity:{value:1},section:{value:section}}
 let mat=new T.ShaderMaterial({uniforms,vertexShader:vert,fragmentShader:frag,side:T.DoubleSide})
 mat.forceSinglePass=true
 let obj=new T.Mesh(g,mat)
 obj.userData.volumes=volumes.map(v=>({...v,positions:g.attributes.position.array,indices:g.index.array}))
 obj.name=id;scene.add(obj);entries.push({id,kind,obj,u:uniforms})
}
function animate(beat,breath,flow=1,stroke=70,tidal=500){
 let contraction=Math.exp(-1*(((beat%1)-.28)/.142)**2),volume=(.5-.5*Math.cos(breath*TAU))*Math.sqrt(tidal/500)
 contraction*=Math.sqrt(stroke/70)
 for(let {id,obj,u} of entries){
  u.flow.value=beat*.92;u.bright.value=flow
  obj.position.set(0,0,0)
  if(id==='Diaphragm')obj.position.y=-volume*1.46
  if(id==='Heart'){
   obj.scale.set(1-contraction*.095,1-contraction*.047,1-contraction*.078)
   obj.position.set(1.43*(1-obj.scale.x),134*(1-obj.scale.y),4*(1-obj.scale.z))
  }else if(id==='Lungs'){
   obj.scale.set(1+.028*volume,1+.059*volume,1+.045*volume)
   obj.position.y=141*(1-obj.scale.y)
  }
 }
}
function show(weights,selected){
 for(let {id,obj,kind,u} of entries){
  let a=weights[id]||0,m=obj.material
  obj.visible=a>.001
  if(!obj.visible)continue
  let tr=a<1||kind===1
  if(tr!==m.transparent){m.transparent=tr;m.depthWrite=!tr;m.needsUpdate=true}
  m.side=kind===1||a<.58?T.FrontSide:T.DoubleSide
  obj.renderOrder=kind===1?10:kind===3?7:a<.6?5:0
  u.opacity.value=a;u.selected.value=id===selected?1:0
 }
}
return {scene,box,entries,section,show,animate}
}
