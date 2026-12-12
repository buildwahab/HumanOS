import {Vector3,CatmullRomCurve3} from './three.module.min.js'
// A schematic single circuit. Only one lung is followed, to keep the path legible.
const stages=[
 ['Venae cavae','Blood returning from the body enters the heart through two large veins. Follow the route from the upper body.',[-2.5,135.5,2.2],[[-2.6,132,2.5]]],
 ['Right atrium','Blood fills the right atrium and passes through the tricuspid valve into the right ventricle.',[-2.2,129,3.2],[[-1.6,127,4.5]]],
 ['Right ventricle','Contraction pushes blood through the pulmonary valve into the pulmonary trunk.',[.2,125.5,5.5],[[.4,128,6.3],[2.54,132.6,4.06],[2.3,132.8,2]]],
 ['Pulmonary arteries','These arteries carry oxygen-poor blood away from the heart. Follow the branch to the right lung.',[-3.1,132,.58],[[-6,131,-.9],[-8.1,129,-1.6]]],
 ['Lung capillaries','Oxygen diffuses from the air sacs into blood. Carbon dioxide passes from blood into the air sacs.',[-9.9,127,-1.5],[[-9,128,.33],[-7.1,129,-.74]]],
 ['Pulmonary veins','Oxygen-rich blood returns from the lungs to the left atrium.',[-5.21,128.99,-.52],[[-1.74,129.23,.36]]],
 ['Left atrium','Blood moves through the mitral valve into the left ventricle.',[2.5,129.71,1.04],[[3.5,127.1,2.43]]],
 ['Left ventricle','The muscular left ventricle contracts. Blood passes through the aortic valve and enters the aorta.',[4.45,124.6,3.9],[[2.84,126.55,3.8],[.9,129,3.7],[.17,133,4.21]]],
 ['Aorta','Oxygen-rich blood flows to the body. At tissue capillaries it delivers oxygen and collects carbon dioxide before returning to the heart.',[1.47,135.5,2.93],[[2.33,139.2,1.8],[3.1,146,.62]]]
]
const paths=stages.map(([, ,start,middle],i)=>new CatmullRomCurve3([start,...middle,...(i<8?[stages[i+1][2]]:[])].map(p=>new Vector3(...p))).getPoints(32))
export function flowGuide(next){
 let svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.id='route';svg.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1'
 document.querySelector('main').appendChild(svg)
 let step=0,clock=0
 function text(){
  let color=step<4?'#254e93':step===4?'#12644d':'#ad3d35'
  document.getElementById('routeInfo').innerHTML='<div class="between"><div class="eyebrow" style="color:'+color+'">'+(step<4?'Oxygen-poor':step===4?'Gas exchange':'Oxygen-rich')+'</div><small>'+(step+1)+' / 9</small></div><h1 class="title">'+stages[step][0]+'</h1><p>'+stages[step][1]+'</p>'
  document.getElementById('previous').disabled=step===0
  document.getElementById('next').textContent=step===8?'Replay':'Next step'
 }
 function setup(){
  document.getElementById('previous').onclick=()=>{step=Math.max(0,step-1);clock=0;text()}
  document.getElementById('next').onclick=()=>{step=(step+1)%9;clock=0;text()}
  document.getElementById('finish').onclick=next
  text()
 }
 function render(cam,w,h,dt){
  if(!document.getElementById('routeInfo')){if(svg.childElementCount)svg.replaceChildren();return}
  clock+=dt
  let col=step<4?'#70baff':'#ff707e'
  function pt(v){
   let p=v.clone().project(cam)
   return [((1+p.x)*w*.5).toFixed(1),((1-p.y)*h*.5).toFixed(1)]
  }
  let path=paths[step],points=path.map(pt),[x,y]=points[0],f=(clock*.53)%1,j=Math.floor(f*32),[px,py]=pt(path[j].clone().lerp(path[j+1],f*32-j))
  let [x2,y2]=points.at(-1)
  svg.innerHTML='<polyline points="'+points.join(' ')+'" fill="none" stroke="#031125" stroke-width="8" stroke-linecap="round"/><polyline points="'+points.join(' ')+'" stroke="'+col+'" stroke-width="4" fill="none"/><circle cx="'+x+'" cy="'+y+'" r="14" stroke="'+col+'" fill="#0d243a" stroke-width="2"/><text x="'+x+'" y="'+y+'" dy=".35em" text-anchor="middle" font-size="14" font-weight="700" fill="white">'+(step+1)+'</text><circle cx="'+x2+'" cy="'+y2+'" r="4" fill="'+col+'"/><circle cx="'+px+'" cy="'+py+'" r="8" fill="'+col+'" opacity=".53"/><circle cx="'+px+'" cy="'+py+'" r="4.8" fill="white"/>'
 }
 return {render,setup}
}
