import {Matrix4,Matrix3} from './three.module.min.js'
// A depth-buffered, Gouraud-shaded rasterizer for browsers without WebGL 2.
// Reuses the same triangles, camera matrices, section and animation transforms.
export function software(canvas){
 const ctx=canvas.getContext('2d',{alpha:true}),mvp=new Matrix4(),mv=new Matrix4(),nm=new Matrix3()
 let w,h,image,depth,front,colors,verts=new Float32Array(0),pixels,pass
 function setSize(W,H){
  let ratio=Math.max(.68,Math.min(devicePixelRatio,1.4,Math.sqrt(1510000/(W*H))))
  canvas.width=w=Math.round(W*ratio);canvas.height=h=Math.round(H*ratio)
  image=ctx.createImageData(w,h);pixels=new Uint32Array(image.data.buffer);depth=new Float32Array(w*h);front=new Float32Array(w*h);colors=new Uint32Array(w*h)
 }
 function draw(obj){
  let g=obj.geometry,attr=g.attributes,p=attr.position.array,n=attr.normal.array,c=attr.tint.array,t=attr.meta.array,idx=g.index.array,
   u=obj.material.uniforms,kind=u.kind.value,alpha=u.opacity.value,active=u.selected.value>.5,flow=u.flow.value*6.283185
  mv.multiplyMatrices(cam.matrixWorldInverse,obj.matrixWorld);mvp.multiplyMatrices(cam.projectionMatrix,mv);nm.getNormalMatrix(mv)
  let E=mvp.elements,N=nm.elements,Q=u.section.value,S=obj.scale,O=obj.position
  if(verts.length<8*p.length/3)verts=new Float32Array(8*p.length/3)
  const A=verts
  for(let i=0,j=0,k=0;i<p.length;i+=3,j+=8,k+=2){
   let x=p[i],y=p[i+1],z=p[i+2],d=E[3]*x+E[7]*y+E[11]*z+E[15]
   A[j]=(1+(E[0]*x+E[4]*y+E[8]*z+E[12])/d)*.5*w
   A[j+1]=(1-(E[1]*x+E[5]*y+E[9]*z+E[13])/d)*.5*h
   A[j+2]=d
   A[j+3]=(x*S.x+O.x)*Q.x+(y*S.y+O.y)*Q.y+(z*S.z+O.z)*Q.z-Q.w
   let X=n[i],Y=n[i+1],Z=n[i+2]
   let nx=N[0]*X+N[3]*Y+N[6]*Z,ny=N[1]*X+N[4]*Y+N[7]*Z,nz=N[2]*X+N[5]*Y+N[8]*Z
   let length=1/Math.sqrt(nx*nx+ny*ny+nz*nz+.0000001);nx*=length;ny*=length;nz*=length
   let f=1-Math.min(1,Math.abs(nz)),rim=f*f
   let df=Math.max(0,Math.min(1,.43+.61*(-.47*nx+.697*ny+.527*nz))),glow=Math.max(0,.776*nx+.34*ny-.53*nz)
   if(kind===1){
    let a=.056+rim*.49+.075*df*df+.15*glow
    if(y>155&&y<169&&z>5)a+=.52*df*df+.21
    let l=rim+.38*df+.23*glow
    A[j+4]=246-107*l;A[j+5]=181-87*l;A[j+6]=152-96*l;A[j+7]=Math.min(255,255*a*alpha)
   }else{
    let s=Math.max(0,-.269*nx+.397*ny+.867*nz),s2=s*s,s4=s2*s2,s8=s4*s4,s16=s8*s8,s32=s16*s16
    let spec=.087*s8+.164*s32*s32,base=.318+.775*df
    if(kind===2){let pulse=Math.max(0,Math.cos(t[k]-flow));pulse*=pulse;pulse*=pulse;pulse*=pulse;base+=.155+.42*pulse;spec+=.37*pulse}
    if(kind===3)base+=.062*Math.sin(t[k]*34)
    if(kind===0&&c[i]>c[i+2]*1.24)base*=.83+.19*df
    let l=glow*glow*.61,bright=255*t[k+1],high=spec+(active?.045+.22*rim:0)
    A[j+4]=(c[i]*(base+.19*(1-df))+high+.84*l+.36*rim)*bright
    A[j+6]=(c[i+2]*(base+.043*(1-df))+high+.56*l+.21*rim)*bright
    A[j+5]=(c[i+1]*(base+.02*(1-df))+high+.694*l+.28*rim)*bright
    A[j+7]=255*alpha
   }
  }
  let trans=pass>0,Z=trans?front:depth,target=trans?colors:pixels
  for(let ti=0;ti<idx.length;ti+=3){
   const a=idx[ti]*8,b=idx[ti+1]*8,q=idx[ti+2]*8
   if(A[a+3]>0&&A[b+3]>0&&A[q+3]>0)continue
   let xa=A[a],ya=A[a+1],xb=A[b],yb=A[b+1],xc=A[q],yc=A[q+1]
   let x1=Math.max(0,Math.ceil(Math.min(xa,xb,xc))),x2=Math.min(w-1,Math.floor(Math.max(xa,xb,xc)))
   if(x1>x2)continue
   let y1=Math.max(0,Math.ceil(Math.min(ya,yb,yc))),y2=Math.min(h-1,Math.floor(Math.max(ya,yb,yc)))
   if(y1>y2)continue
   let det=(yb-yc)*(xa-xc)+(xc-xb)*(ya-yc)
   if(!det||trans&&det>0||A[a+2]<.3||A[b+2]<.3||A[q+2]<.3)continue
   let ux=(yb-yc)/det,uy=(xc-xb)/det,vx=(yc-ya)/det,vy=(xa-xc)/det,back=det>0?.58:1
   for(let y=y1;y<=y2;y++){
    let i=y*w+x1,U=(x1-xc)*ux+(y-yc)*uy,B=(x1-xc)*vx+(y-yc)*vy
    for(let x=x1;x<=x2;x++,i++,U+=ux,B+=vx){
     let C=1-U-B
     if(U<-.00001||B<-.00001||C<-.00001)continue
     let dz=U*A[a+2]+B*A[b+2]+C*A[q+2]
     if(dz>=Z[i])continue
     let cut=A[a+3]*U+A[b+3]*B+A[q+3]*C
     if(cut>0)continue
     Z[i]=dz
     let l=back,r=(A[a+4]*U+A[b+4]*B+A[q+4]*C)*l,g=(A[a+5]*U+A[b+5]*B+A[q+5]*C)*l,bv=(A[a+6]*U+A[b+6]*B+A[q+6]*C)*l
     if(cut>-.115){r=238;g=171;bv=113}
     let al=trans?(A[a+7]*U+A[b+7]*B+A[q+7]*C+.5)|0:255
     target[i]=Math.min(255,r)|(Math.min(255,g)<<8)|(Math.min(255,bv)<<16)|(al<<24)
    }
   }
  }
 }
 let cam
 function render(scene,camera){
  cam=camera;scene.updateMatrixWorld();pixels.fill(0);depth.fill(1e6)
  for(pass=0;pass<3;pass++){
   let any=false
   for(let obj of scene.children){
    if(!obj.visible)continue
    let u=obj.material.uniforms,k=u.kind.value===1?2:u.opacity.value<1?1:0
    if(k!==pass)continue
    if(!any&&pass){front.set(depth);colors.fill(0)}
    any=true;draw(obj)
   }
   if(!any||!pass)continue
   for(let i=0;i<pixels.length;i++){
    let val=colors[i],a=val>>>24
    if(!a)continue
    let under=pixels[i],b=(under>>>24)*(1-a/255),al=a+b
    pixels[i]=(((val&255)*a+(under&255)*b)/al)|((((val>>8&255)*a+(under>>8&255)*b)/al)<<8)|((((val>>16&255)*a+(under>>16&255)*b)/al)<<16)|(al<<24)
   }
  }
  ctx.putImageData(image,0,0)
 }
 return {render,setSize,setPixelRatio(){},cpu:true}
}
