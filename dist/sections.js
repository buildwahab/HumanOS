import * as T from './three.module.min.js'
// Intersect each triangle with the current plane. Stitch shared edges into loops,
// then tessellate nested loops as holes so that wall sections preserve cavities.
function contours(source,axis,value){
 const {positions:p,indices:f,start,end}=source,nodes=new Map(),u=(axis+1)%3,v=(axis+2)%3
 function vertex(i,j){
  const key=Math.min(i,j)*1000000+Math.max(i,j)
  let node=nodes.get(key)
  if(node)return node
  i*=3;j*=3
  const t=(value-p[i+axis])/(p[j+axis]-p[i+axis])
  node={p:new T.Vector2(p[i+u]+t*(p[j+u]-p[i+u]),p[i+v]+t*(p[j+v]-p[i+v])),adj:[],used:false}
  nodes.set(key,node)
  return node
 }
 for(let k=start;k<end;k+=3){
  let a=f[k],b=f[k+1],c=f[k+2],x=p[3*a+axis]>value,y=p[3*b+axis]>value,z=p[3*c+axis]>value
  if(x===y&&y===z)continue
  let h=x!==y?vertex(a,b):vertex(a,c),j=y!==z?vertex(b,c):vertex(a,c)
  h.adj.push(j);j.adj.push(h)
 }
 const loops=[]
 for(let node of nodes.values()){
  if(node.used)continue
  let ring=[],curr=node,prev=null
  while(curr&&!curr.used){
   curr.used=true;ring.push(curr.p)
   let next=curr.adj[0]===prev?curr.adj[1]:curr.adj[0];prev=curr;curr=next
  }
  if(curr===node&&ring.length>2&&Math.abs(T.ShapeUtils.area(ring))>.002)loops.push(ring)
 }
 return loops
}
function contains(a,q){
 let result=false
 for(let j=a.length-1,i=0;i<a.length;j=i++){
  const p=a[i],r=a[j]
  if((r.y>q.y)!==(p.y>q.y)&&q.x<((r.x-p.x)*(q.y-p.y)/(r.y-p.y)+p.x))result=!result
 }
 return result
}
export function triangulate(sources,axis,value){
 let positions=[],indices=[],u=(axis+1)%3,v=(axis+2)%3
 for(let source of sources){
  const loops=contours(source,axis,value).sort((a,b)=>Math.abs(T.ShapeUtils.area(b))-Math.abs(T.ShapeUtils.area(a)))
  let holes=loops.map(()=>[]),level=[]
  loops.forEach((loop,i)=>{
   let parent=i-1
   while(parent>=0&&!contains(loops[parent],loop[0]))parent--
   level[i]=parent<0?0:level[parent]+1
   if(level[i]%2)holes[parent].push(loop)
  })
  loops.forEach((loop,i)=>{
   if(level[i]%2)return
   let tri=T.ShapeUtils.triangulateShape(loop,holes[i]),base=positions.length/3
   for(let poly of [loop,...holes[i]])for(let point of poly){
    let row=[0,0,0];row[axis]=value-.001;row[u]=point.x;row[v]=point.y;positions.push(...row)
   }
   for(let [x,y,z] of tri)indices.push(base+x,base+y,base+z)
  })
 }
 return {positions,indices}
}
export function cutSurfaces(model){
 const cached=new Map()
 function compute(){
  let q=model.section,axis=q.z?2:q.y?1:0
  for(let m of cached.values())m.mesh.visible=false
  if(!q.x&&!q.y&&!q.z)return
  for(let {obj,id,u} of model.entries){
   if(!obj.visible||!obj.userData.volumes?.length)continue
   let pos=obj.position.getComponent(axis),scale=obj.scale.getComponent(axis),value=(q.w-pos)/scale
   const bounds=obj.geometry.boundingBox
   if(value<=bounds.min.getComponent(axis)||value>=bounds.max.getComponent(axis))continue
   let memo=cached.get(obj)
   if(!memo){
    const mat=obj.material.clone()
    mat.uniforms.section.value=new T.Vector4(0,0,0,999)
    mat.side=T.DoubleSide
    const mesh=new T.Mesh(new T.BufferGeometry(),mat);mesh.name=id;mesh.visible=false;model.scene.add(mesh)
    memo={mesh};cached.set(obj,memo)
   }
   const mesh=memo.mesh
   if(memo.axis!==axis||Math.abs(memo.value-value)>.0005){
    let {positions,indices}=triangulate(obj.userData.volumes,axis,value)
    memo.axis=axis;memo.value=value
    mesh.geometry.dispose();mesh.geometry=new T.BufferGeometry()
    if(indices.length===0)continue
    let c=obj.geometry.attributes.tint.array,colors=[],n=[],t=[]
    for(let i=0;i<positions.length;i+=3){
     colors.push(.22+.8*c[0],.19+.78*c[1],.13+.83*c[2])
     n.push(+(axis===0),+(axis===1),+(axis===2));t.push(0,1)
    }
    for(let [name,arr,size] of [['position',positions,3],['meta',t,2],['tint',colors,3],['normal',n,3]])mesh.geometry.setAttribute(name,new T.Float32BufferAttribute(arr,size))
    mesh.geometry.setIndex(indices)
   }
   mesh.material.uniforms.opacity.value=u.opacity.value;mesh.material.transparent=obj.material.transparent
   mesh.visible=!!mesh.geometry.index
   mesh.position.copy(obj.position);mesh.scale.copy(obj.scale)
  }
 }
 return compute
}
