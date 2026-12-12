import {cutSurfaces} from './sections.js'
import {software} from './software.js'
import {levels as names,notes,readings} from './study.js'
import {offsets,landmarks} from './landmarks.js'
import {questions,shuffled} from './testbank.js'
import {flowGuide} from './route.js'
import * as T from './three.module.min.js'
import {build} from './anatomy.js'
import {systems,layers,weights,initial,content,aliases} from './atlas.js'
const $=id=>document.getElementById(id),all=s=>[...document.querySelectorAll(s)]
const paths={
 levels:names,
 cap:'M2 9l10-5 10 5-10 5Zm4 3v5q6 5 12 0v-5m4-3v7',
 bookmark:'M6 3h12v18l-6-4-6 4Z',
 spread:'M8 4H4v4M4 4l6 6m6-6h4v4m0-4-6 6M4 16v4h4m-4 0 6-6m10 2v4h-4m4 0-6-6',

 cube:'M12 2 3 7v10l9 5 9-5V7Zm0 20V12L3 7m9 5 9-5M7.5 4.5l9 5',
 pulse:'M2 12h5l3-9 4 18 3-9h5',search:'M17 17l5 5M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2.3c-1.3 1-2 1-2 3M12 17.6h.01',
 layers:'M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
 reset:'M3 10a9 9 0 1 1 1.9 8M3 4v6h6',x:'M5 5l14 14M5 19 19 5',eye:'M2 12Q12-4 22 12 12 28 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 off:'M2 2l20 20M9 4.6Q16 3 22 12l-2.6 3.5M5.4 6.8 2 12q6 10 15 6M10 10a3 3 0 0 0 4 4',
 slice:'M3 14l9 5 9-5-9-5ZM6 10V6l6-3 6 3v4M6 17v2l6 3 6-3v-2',
 pause:'M6 5h4v14H6zM15 5h4v14h-4z',play:'M6 4v16l14-8Z',
 minus:'M5 12h14',plus:'M5 12h14M12 5v14',fit:'M3 9V4h5M3 15v5h5M16 4h5v5m0 6v5h-5',tag:'M3 3h9l10 10-9 9L3 12ZM9 7.6a1.4 1.4 0 1 1-2.8 0 1.4 1.4 0 0 1 2.8 0',
 orbit:'M7 6c-9 2-7 12 5 12s14-10 5-12M8 14l4 4-4 4M12 2v8',
 isolate:'M7 3H3v4m18 0V3h-4M3 17v4h4m10 0h4v-4M12 7l5 2.5v5L12 17l-5-2.5v-5Zm0 10v-5L7 9.5m5 2.5 5-2.5',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',heart:'M12 21C-8 7 6-2 12 7 18-2 32 7 12 21Z',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6M12 7h.01'
}
const icon=id=>'<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" fill="'+(['play','pause','heart'].includes(id)?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[id]+'"/></svg>'
all('[data-i]').forEach(e=>{e.insertAdjacentHTML('afterbegin',icon(e.dataset.i));if(e.title&&!e.getAttribute('aria-label'))e.setAttribute('aria-label',e.title)})
const bind=(id,fn)=>$(id).onclick=fn,click=id=>$(id).click()
const narrow=matchMedia('(max-width:960px),(max-height:620px)'),canvas=$('atlas')
let renderer,model
try{
 const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'})
 renderer=context?new T.WebGLRenderer({canvas,context,alpha:true,antialias:true}):software(canvas)
 model=await build()
}catch(e){$('wait').innerHTML='HumanOS could not load its 3D files.<br>Reload to try again.';throw e}
$('wait').hidden=true
const {scene,box,entries,section,animate,show}=model
const cap=cutSurfaces(model)
const cam=new T.PerspectiveCamera(24,1,.3,2000),ray=new T.Raycaster(),V=(...p)=>new T.Vector3(...p)
const clamp=T.MathUtils.clamp,pi=Math.PI,rad=Math.tan(pi/15)
let stroke=70,tidal=500
let W,H,cx,cy,levels=[...initial],layer=0,selection='Heart',isolated=false,sim=false,spin=false,paused=false,labels=true,cut=false,plane=0,
 rate=72,resp=15,beat=.04,breath=.04,preset=0,pinMap=[],visible={},sheet=false,detail=true
let guide=flowGuide(()=>{sheet=detail=true;updateDetail();apply();frame('Heart')})
let state={x:0,y:130,z:0,size:109,a:0,b:0},dest={...state}
function resize(){
 W=canvas.clientWidth;H=canvas.clientHeight
 renderer.setPixelRatio(Math.min(devicePixelRatio,Math.max(1,Math.sqrt(2380000/(W*H))),2));renderer.setSize(W,H,false)
 cam.aspect=W/H;cam.updateProjectionMatrix()
}
function available(){
 return narrow.matches?W-10:Math.max(380,W-($('left').offsetWidth+$('detail').offsetWidth+parseFloat(getComputedStyle($('left')).left)*2))
}
function frame(id){
 let bounds=box[id],p=bounds.getCenter(V()),v=bounds.getSize(V())
 let size=Math.max(v.y*1.49,v.x*1.59*H/available(),v.z*1.39,8);if(id==='Lungs') {size=Math.max(size,54);p.y=134}
 if(sim)Object.assign(dest,{x:0,y:131,z:0,size:Math.max(49,39*H/available()),a:0,b:0})
 else Object.assign(dest,{x:p.x,y:p.y,z:p.z,size,a:0,b:0})
}
function home(full=false){
 let size=full?Math.max(218,99*H/available()):Math.max(108,Math.min(175,78*H/available()))
 Object.assign(dest,{x:0,y:full?90:182-size*.48,z:0,size,a:full?0:.103,b:0})
}
function refit(){
 if(isolated||sim)frame(selection)
 else home(dest.y<100)
}
resize();home();Object.assign(state,dest)
window.addEventListener('resize',()=>{resize();refit();updateDetail(false);updatePins()})
const fill=e=>e.style.setProperty('--fill',e.value+'%')
const track={stage:0,attempts:[],deck:[],answered:false}
let reading=1,collection=[],testing=false,spread=false,space=0,targetSpace=0
try{collection=JSON.parse(localStorage.getItem('humanos2.saved')||'[]').filter(id=>content[id]);reading=clamp(+localStorage.getItem('humanos2.reading')||1,1,3)-1;if(!localStorage.getItem('humanos2.reading'))reading=1}catch{}
const setPrefs=()=>{
 $('level').querySelector('span').textContent=paths.levels[reading]
 $('level').setAttribute('aria-label',paths.levels[reading]+' reading level')
 $('saved').classList.toggle('has',!!collection.length)
 try{localStorage.setItem('humanos2.saved',JSON.stringify(collection));localStorage.setItem('humanos2.reading',reading+1)}catch{}
}
setPrefs()
function showLevels(){
 modal('Reading level','<p>Choose how much detail you’d like in the atlas and quizzes.</p>'+paths.levels.map((label,i)=>'<button class="listBtn '+(reading===i?'chosen':'')+'"><b>'+label+'</b><small>'+['Short, simple explanations','Structure and function','Anatomical relationships'][i]+'</small></button>').join('')+'<button class="more" id="bookmarks">'+icon('bookmark')+'Saved structures ('+collection.length+')</button><button class="more" id="guide">'+icon('help')+'Help and references</button>')
 bind('bookmarks',()=>{$('dialog').close();click('saved')})
 bind('guide',()=>{$('dialog').close();click('help')})
 all('.listBtn').forEach((btn,i)=>btn.onclick=()=>{reading=i;setPrefs();$('dialog').close();if(testing){startTest();return}if(!sim){detail=sheet=true;refresh()}})
}
bind('level',showLevels)
bind('saved',()=>{
 modal('Saved structures','<p>'+(collection.length?'Open a saved item to study it in 3D.':'Use the bookmark on a structure to save it on this device.')+'</p><div id="results">'+collection.map(id=>'<button>'+id+'<small>'+content[id][0]+'</small></button>').join('')+'</div>')
 all('#results button').forEach((b,i)=>b.onclick=()=>{$('dialog').close();select(collection[i],true)})
})
const order=[0,2,3,1,4,6,7,8,9,5]
function focusLayer(i){
 testing=sim=isolated=spread=sheet=spin=false;targetSpace=0;detail=true
 layer=i;selection=['Heart','Arteries','Ribs','Pectorals','Nerves','Body','Lungs','Stomach','Kidneys','Thyroid'][i]
 levels=i===0?[...initial]:layers.map((_,j)=>i===j?1:j===5?.78:0)
 if(i===3)levels[2]=.24
 closeCut();$('left').classList.remove('open');refresh()
 if(i>=6)Object.assign(dest,{x:0,y:[131,111,104,129][i-6],z:0,size:Math.max([61,55,57,83][i-6],62*H/available()),a:i===8?pi:0,b:0})
 else home(i!==0)
}
function syncLayers(){
 $('layers').innerHTML=order.map(i=>'<div class="row '+(layer===i?'focus ':'')+(!levels[i]?'off':'')+'"><button class="name" title="Explore '+layers[i]+'"><img src="icons/v'+i+'.png" alt="">'+layers[i]+'</button><button class="eye" title="'+(levels[i]?'Hide ':'Show ')+layers[i]+'" aria-label="Toggle '+layers[i]+'" aria-pressed="'+!!levels[i]+'">'+icon(levels[i]?'eye':'off')+'</button></div>').join('')
 all('.row').forEach((e,index)=>{
  let i=order[index]
  e.children[0].onclick=()=>focusLayer(i)
  e.children[1].onclick=()=>{
   if(isolated||sim||testing||spread||dest.size<86)home()
   testing=isolated=sim=spread=false;targetSpace=0;layer=i
   if(i===0)levels=levels[0]?levels.map(()=>0):[...initial]
   else{
    levels[i]=levels[i]?0:i===2?.86:1
   }
   if(!weights(levels)[selection]){let j=Object.keys(weights(levels)).find(id=>weights(levels)[id]);detail=!!j;selection=j||'Heart'}
   if(!levels.some(Boolean)){detail=sheet=false}
   else if(levels[i]){detail=true;selection=systems[layers[i]][0]}
   refresh()
  }
 })
 setSlider()
}
function setSlider(){
 $('opacity').value=Math.round(levels[layer]*100);$('percent').textContent=$('opacity').value+'%';fill($('opacity'))
}
$('opacity').oninput=e=>{
 if(isolated||sim||testing||spread){isolated=sim=spread=testing=false;targetSpace=0;home();updateDetail()}
 if(layer===0){
  let multiplier=+e.target.value/100
  levels=initial.map(v=>v*multiplier)
 }else levels[layer]=+e.target.value/100
 setSlider();apply()
}
$('opacity').onchange=syncLayers
function apply(){
 visible=$('routeInfo')?{Heart:1,Lungs:.39,Airways:.38}:sim?{Heart:1,Lungs:1,Airways:1,Diaphragm:.7}:isolated?{[selection]:1}:spread?weights([1,0,0,0,.1,.22,1,1,1,1]):weights(levels)
 if(isolated&&selection==='Lungs'&&!testing)visible.Airways=.85
 if(spread){visible.Heart=1;visible.Nerves=visible['Spinal cord']=0}

 show(visible,testing?'':selection)
 $('separate').hidden=!spread;$('spread').classList.toggle('on',spread)
 $('spread').disabled=testing||sim
 $('cut').disabled=testing
 $('left').classList.toggle('exams',testing)
 $('mini').hidden=!(spread||isolated||sim||testing||levels.some(Boolean))||!!(detail&&(!narrow.matches||sheet))
 updatePins();updatePlane()
}
function refresh(){syncLayers();updateDetail();apply()}
function select(id,zoom=false){
 if(!content[id])return
 testing=false;selection=id;detail=true;sheet=true;$('left').classList.remove('open')
 if(zoom){stopSpread();sim=false;isolated=true;sheet=!narrow.matches;closeCut()}
 if(isolated)frame(id)
 refresh()
}
function toggleIsolation(){
 stopSpread();isolated=!isolated;spin=false;sim=testing=false;closeCut();sheet=false
 if(isolated)frame(selection);else{if(!weights(levels)[selection]){
     let key=layers.findIndex((k,i)=>i>0&&systems[k].includes(selection))
     levels=[...initial];layer=0
     if(key>0&&!weights(levels)[selection]){levels=layers.map((_,i)=>i===key?1:i===5?.7:0);layer=key}
   }home(layer>0&&layer<=5)}
 refresh()
}
function stopSpread(){spread=false;targetSpace=0;$('separate').hidden=true}
bind('spread',()=>{
 if(spread){click('join');return}
 testing=isolated=sim=spin=sheet=false;spread=detail=true
 if(!offsets[selection])selection='Heart'
 closeCut();targetSpace=+$('space').value/100;fill($('space'));refresh()
 Object.assign(dest,{a:.44,b:.1,x:0,y:127,z:0,size:Math.max(193,93*H/available())})
})
bind('join',()=>{stopSpread();refresh();home()})
$('space').oninput=()=>{targetSpace=+$('space').value/100;fill($('space'))}
const origin=V()
function moveApart(){
 let base=spread?space:0
 for(let {obj,id} of entries){
  let v=offsets[id]
  if(v&&base)obj.position.addScaledVector(origin.set(...v),base)
 }
}
// Render a second, independently rotatable view of the actual mesh.
const thumb=document.createElement('canvas'),thumbRenderer=software(thumb),thumbCam=new T.PerspectiveCamera(24,1,.15,1700)
let yaw=.35,pitch=.05,lastThumb=0,drag=null
thumbRenderer.setSize(364,254);thumbCam.aspect=364/254;thumbCam.updateProjectionMatrix()
thumb.setAttribute('aria-label','Drag the model to rotate')
thumb.onpointerdown=e=>{thumb.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]}
thumb.onpointermove=e=>{if(drag){yaw-=(e.clientX-drag[0])*.024;pitch=clamp(pitch+(e.clientY-drag[1])*.02,-1.45,1.45);drag=[e.clientX,e.clientY];lastThumb=0}}
thumb.onpointercancel=thumb.onpointerup=()=>drag=null
function thumbnail(now){
 if(!thumb.isConnected||!thumb.clientHeight||now-lastThumb<(selection==='Heart'||selection==='Lungs'?71:137))return
 lastThumb=now
 let center=box[selection].getCenter(V()),v=box[selection].getSize(V()),d=Math.max(v.y*1.16,v.z*1.04,v.x*.87,5)/2/rad
 thumbCam.position.copy(center).add(V(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(d))
 thumbCam.lookAt(center);thumbCam.updateMatrixWorld()
 let sec=section.clone();section.set(0,0,0,999)
 let position=[]
 for(let {obj,id,u} of entries){
  obj.visible=id===selection
  if(obj.visible){
   position.push([obj,obj.position.clone(),u.opacity.value])
   u.opacity.value=1
   if(spread&&offsets[id])obj.position.addScaledVector(origin.set(...offsets[id]),-space)
  }
 }
 thumbRenderer.render({children:entries.map(e=>e.obj),updateMatrixWorld(){scene.updateMatrixWorld()}},thumbCam)
 for(let [obj,p,a] of position){obj.position.copy(p);obj.material.uniforms.opacity.value=a;obj.updateMatrixWorld()}
 for(let {obj,id} of entries)obj.visible=!!visible[id]
 section.copy(sec)
}
function updateDetail(rebuild=true){
 $('sim').classList.toggle('active',sim);$('explore').classList.toggle('active',!sim&&!testing);$('quiz').classList.toggle('active',testing)
 $('spin').classList.toggle('on',spin)
 $('detail').classList.toggle('open',sheet)
 $('detail').hidden=!detail
 $('mini').hidden=!!(detail&&(!narrow.matches||sheet))
 if(!levels.some(Boolean)&&!testing&&!sim&&!isolated)$('mini').hidden=true
 $('mini').innerHTML=icon(testing?'cap':sim?'pulse':'info')+(testing?'Question':sim?'Simulation':selection)
 $('detail').classList.toggle('asking',testing)
 if(!rebuild)return
 if(testing){renderTest();return}
 let [category,txt]=content[selection],metric=selection==='Heart'||selection==='Lungs',heart=selection==='Heart'
 let close='<button id="dismiss" title="Close panel" aria-label="Close panel">'+icon('x')+'</button>'
 let head='<div class="between"><div class="eyebrow '+category.toLowerCase()+'">'+category+(category==='Body surface'?'':' system')+'</div><div class="between"><button id="star" class="'+(collection.includes(selection)?'marked':'')+'" aria-label="Bookmark structure" aria-pressed="'+collection.includes(selection)+'">'+icon('bookmark')+'</button>'+close+'</div></div>'
 let info=notes[selection],summary=[info.kid,txt,info.clinical][reading]
 $('detail').innerHTML=sim?simulation(close):head+
 (!isolated?'<div class="preview" id="preview"><span>'+icon('orbit')+'360°</span></div>':'')+
 '<h1 class="title">'+selection+'</h1><p>'+summary+'</p>'+
 (isolated?'<div class="subhead">Location</div><p>'+info.where+'</p>':'')+
 (metric?'<div class="data"><div><small>'+icon(heart?'heart':'pulse')+(heart?'Heart rate':'Breathing rate')+'</small><b>'+(heart?rate:resp)+'</b> <span class="unit">'+(heart?'bpm':'/ min')+'</span></div><canvas id="wave" width="340" height="112"></canvas></div>':'')+
 '<button class="primary" id="isolate">'+icon(isolated?'layers':'isolate')+(isolated?'Back to body':'Isolate in 3D')+'</button>'+
 '<button id="learn" class="more">'+icon('book')+(reading===0?'Discover more':'Study notes')+'</button>'
 bind('dismiss',()=>{sheet=false;detail=narrow.matches;updateDetail(false)})
 if(!sim){
  if($('preview')){$('preview').prepend(thumb);yaw=selection==='Brain'?.8:.34;pitch=.09;lastThumb=0}
  bind('isolate',toggleIsolation);bind('learn',learn)
  bind('star',()=>{
    if(collection.includes(selection))collection=collection.filter(v=>v!==selection)
    else collection.push(selection)
    $('star').classList.toggle('marked',collection.includes(selection));$('star').setAttribute('aria-pressed',collection.includes(selection));setPrefs()
  })
 }else setupSimulation()
 $('detail').scrollTop=0
}
function startTest(){
 testing=true;sim=isolated=spread=spin=false;sheet=detail=true;targetSpace=0;closeCut()
 track.deck=shuffled(questions[reading]).slice(0,5);track.stage=0;track.attempts=[];$('left').classList.remove('open')
 nextTest()
}
function nextTest(){
 isolated=true;track.answered=false;selection=track.deck[track.stage][0];frame(selection);refresh()
}
function renderTest(){
 const [id,q,key,b,c,why]=track.deck[track.stage],answers=shuffled([key,b,c])
 $('detail').innerHTML='<div class="between"><div class="eyebrow">'+paths.levels[reading]+' quiz</div><button id="quit" aria-label="Exit quiz">'+icon('x')+'</button></div><div class="stats between">Question '+(track.stage+1)+' of 5 <b>'+track.attempts.filter(Boolean).length+' correct</b></div><div class="question">'+q+'</div>'+answers.map((v,j)=>'<button class="option"><b>'+String.fromCharCode(65+j)+'</b> '+v+'</button>').join('')+'<div id="feedback"></div>'
 $('detail').scrollTop=0
 bind('quit',reset)
 all('.option').forEach((b,i)=>b.onclick=()=>{
  if(track.answered)return
  let correct=answers[i]===key
  track.answered=true;track.attempts.push(correct);document.querySelector('.stats b').textContent=track.attempts.filter(Boolean).length+' correct'
  all('.option').forEach((o,j)=>{o.disabled=true;o.classList.toggle('good',answers[j]===key);o.classList.toggle('bad',i===j&&!correct)})
  $('feedback').innerHTML='<div class="explainer"><b>'+(correct?'Correct. ':'Answer · '+key+'. ')+'</b>'+why+'</div><button id="nextTest" class="primary">'+(track.stage===4?'See score':'Next question')+'</button>'
  $('detail').scrollTop=$('detail').scrollHeight
  bind('nextTest',()=>{
   if(track.stage<4){track.stage++;nextTest();return}
   let score=track.attempts.filter(Boolean).length
   $('detail').innerHTML='<div class="eyebrow">Quiz complete</div><h1 class="title">'+score+' / 5 correct</h1><p>Pick a structure to review it.</p>'+track.deck.map(([id],j)=>'<button class="listBtn review">'+id+'<small>'+(track.attempts[j]?'Correct':'Review')+'</small></button>').join('')+'<button class="primary" id="again">New quiz</button><button class="more" id="return">Return to atlas</button>'
   all('.review').forEach((b,i)=>b.onclick=()=>{select(track.deck[i][0],true);learn()})
   bind('again',startTest);bind('return',reset);$('detail').scrollTop=0
  })
 })
}
bind('quiz',startTest)
function simulation(close){
 return '<div class="between"><h2 data-i="pulse">'+icon('pulse')+'Physiology</h2>'+close+'</div><div class="modes"><button>Rest</button><button>Exercise</button></div>'+
 [['hr','Heart rate',rate,45,180,'bpm'],['rr','Breathing rate',resp,6,40,'/ min'],['sv',reading===0?'Blood per beat':'Stroke volume',stroke,40,125,'mL'],['tv',reading===0?'Air per breath':'Tidal volume',tidal,250,1200,'mL']].map(([id,name,v,min,max,unit])=>'<div class="control"><div class="between"><label for="'+id+'">'+name+'</label><span><b id="'+id+'v">'+v+'</b> '+unit+'</span></div><input type="range" id="'+id+'" min="'+min+'" max="'+max+'" value="'+v+'"></div>').join('')+
 '<div class="data labData"><div><small>'+(reading===0?'Blood pumped':'Cardiac output')+'</small><b id="co"></b> <span class="unit">L/min</span></div><div><small>'+(reading===0?'Air breathed':'Minute ventilation')+'</small><b id="mv"></b> <span class="unit">L/min</span></div></div><button class="primary" id="trace">'+icon('pulse')+'Trace blood flow</button><button class="secondary" id="done">Return to explorer</button><button class="more" id="why">'+icon('book')+'How it works</button>'
}
function traceFlow(){
 stopSpread();closeCut();sim=detail=sheet=true;spin=isolated=false;selection='Heart'
 updateDetail()
 $('detail').innerHTML='<div class="between"><h2>'+icon('pulse')+'Blood flow</h2><button id="finish" title="Back to simulation" aria-label="Back to simulation">'+icon('x')+'</button></div><div id="routeInfo"></div><div class="modes"><button id="previous">Previous</button><button class="on" id="next">Next step</button></div><small>Illustrated path through the right lung</small>'
 guide.setup();apply();Object.assign(dest,{x:0,y:131,z:0,size:Math.max(39,36*H/available()),a:.08,b:0})
}
function setupSimulation(){
 bind('trace',traceFlow)
 const update=()=>{
  all('.modes button').forEach((e,i)=>e.classList.toggle('on',preset===i))
  for(let [id,n] of [['hr',rate],['rr',resp],['sv',stroke],['tv',tidal]]){
   let el=$(id);el.value=n;$(id+'v').textContent=n;el.style.setProperty('--fill',(n-el.min)/(el.max-el.min)*100+'%')
  }
  $('co').textContent=(stroke*rate/1000).toFixed(2);$('mv').textContent=(resp*tidal/1000).toFixed(2)
 }
 all('.modes button').forEach((b,i)=>b.onclick=()=>{preset=i;rate=i?120:72;resp=i?27:15;stroke=i?95:70;tidal=i?900:500;update()})
 for(let id of ['hr','rr','sv','tv'])$(id).oninput=()=>{rate=+$('hr').value;resp=+$('rr').value;stroke=+$('sv').value;tidal=+$('tv').value;preset=-1;update()}
 update();bind('done',()=>click('explore'));bind('why',()=>modal('The heart and lungs',
 '<h3>Blood pumped per minute</h3><p>Multiply the number of beats in a minute by the amount one ventricle pumps in a beat.</p><p><b>'+rate+' × '+stroke+' mL = '+(rate*stroke/1000).toFixed(2)+' L per minute</b></p>'+
 '<h3>Air moved per minute</h3><p>Multiply the number of breaths in a minute by the amount of air in each breath.</p><p><b>'+resp+' × '+tidal+' mL = '+(resp*tidal/1000).toFixed(2)+' L per minute</b></p>'+
 '<p>Some inhaled air stays in the conducting airways, so less reaches the gas-exchanging surfaces.</p><p>These independent controls illustrate two equations. Real heart and breathing responses are linked. Motion is illustrative and the example values are not personal targets.</p><div class="note">'+readings('Circulatory')+'<br>'+readings('Respiratory')+'</div>'))
}
function modal(title,html){
 let d=$('dialog');d.innerHTML='<div class="between"><h2>'+title+'</h2><button aria-label="Close" class="close">'+icon('x')+'</button></div>'+html;d.querySelector('button').onclick=()=>d.close();d.showModal();d.scrollTop=0
}
function learn(){
 let [cat,txt,...extra]=content[selection],n=notes[selection]
 let text=reading===0?'<p>'+n.kid+'</p><h3>Find it</h3><p>'+n.where+'</p><p>Turn the model slowly. Can you find this part from behind?</p>':'<h3>Location</h3><p>'+n.where+'</p><h3>Function</h3><p>'+txt+'</p>'+extra.map(t=>'<p>'+t+'</p>').join('')+'<h3>Anatomical relationships</h3><p>'+n.clinical+'</p>'
 modal(selection,text+(landmarks[selection]&&reading!==0?'<h3>Identify in 3D</h3><p>'+landmarks[selection].map(v=>v[0]).join(' · ')+'</p>':'')+'<button id="inspect" class="primary">'+icon('isolate')+'Study in 3D</button>'+(['Heart','Lungs','Arteries','Veins'].includes(selection)?'<button class="secondary" id="follow">'+icon('pulse')+'Trace blood flow</button>':'')+'<div class="note">Further reading<br>'+readings(cat)+'</div>')
 if($('follow'))bind('follow',()=>{$('dialog').close();traceFlow()})
 bind('inspect',()=>{$('dialog').close();select(selection,true)})
}
bind('quickSearch',()=>click('find'))
bind('help',()=>modal('Using HumanOS',`
<h3>Explore the model</h3><p>Drag to rotate. Scroll or pinch to zoom. Shift-drag, right-drag or move two fingers together to pan. Use the arrow keys to rotate and + or − to zoom.</p>
<p>Pick a structure or label to learn about it. Press / to search, Space to pause, or R to reset. The fit button frames the entire body.</p>
<h3>Layers and sections</h3><p>Choose a system name to study it on its own. The overview is a composite view. Separate organs moves the main organs away from their natural positions for study. Reassemble to return them to their usual locations. Use the eyes to combine layers. The opacity slider changes the highlighted layer. The body surface stays translucent even at full strength.</p><p>Section removes tissue on one side of a movable plane. Coronal divides front from back, sagittal divides left from right and axial divides upper from lower. Each view is a geometric cut through the illustrated surfaces.</p>
<h3>Learning modes</h3><p>Choose Kids, Student or Clinical at the top. Use the bookmark icon to save a structure on this device. During a quiz, rotate the 3D model before choosing an answer.</p><h3>Reading the model</h3><p>Left and right refer to the person shown. Red and blue indicate oxygen-rich and oxygen-poor blood. Pulses on major systemic vessels illustrate flow direction.</p><p>This educational model was built from original geometric surfaces. Shapes, vessel and nerve branches, muscle groups, organ interiors and movements are simplified. Some structures are omitted. Rates and traces are simulated. Clinical mode adds terminology and anatomical relationships. These illustrations have not been clinically validated and are unsuitable for diagnosis or procedural planning.</p>
<h3>Further reading</h3><p>`+[
 ['OpenStax • Anatomy and Physiology 2e','https://openstax.org/books/anatomy-and-physiology-2e/pages/1-introduction'],
 ['NHLBI • Blood flow through the heart','https://www.nhlbi.nih.gov/health/heart/blood-flow'],
 ['NHLBI • What breathing does','https://www.nhlbi.nih.gov/health/lungs/breathing-benefits'],
 ['NIDDK • Digestion','https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works'],
 ['NIDDK • The urinary tract','https://www.niddk.nih.gov/health-information/urologic-diseases/urinary-tract-how-it-works'],
 ['NINDS • Brain basics','https://www.ninds.nih.gov/health-information/public-education/brain-basics']
].map(([t,u])=>'<a href="'+u+'" target="_blank" rel="noopener">'+t+'</a>').join('<br>')+'</p>'))
bind('find',()=>{
 modal('Search anatomy','<input type="search" id="query" placeholder="Try heart, ribs or biceps" aria-label="Search anatomy"><div id="results"></div>')
 let q=$('query');q.focus()
 q.oninput=()=>{
  const result=Object.keys(content).filter(id=>(id+' '+content[id][0]+' '+(aliases[id]||'')).toLowerCase().includes(q.value.trim().toLowerCase()))
  $('results').innerHTML=result.map(id=>'<button>'+id+'<small>'+content[id][0]+'</small></button>').join('')||'<p>No matches. Try an organ or a system name.</p>'
  all('#results button').forEach((b,i)=>b.onclick=()=>{$('dialog').close();select(result[i],true)})
 }
 q.onkeydown=e=>{if(e.key==='Enter')$('results').querySelector('button')?.click()}
 q.oninput()
})
$('dialog').onclick=e=>{if(e.target===$('dialog')&&e.clientX<$('dialog').getBoundingClientRect().left)$('dialog').close()}
const anchor={
 Brain:[0,171,7,1,-.034],Lungs:[-8.41,134,7,-1,-.063],Heart:[2.19,126.43,9,1,-.043],Liver:[-7.2,115.54,8,-1,.023],Stomach:[7.18,112.35,6.45,1,.04],'Small intestine':[1,101,7,-1,.048],Colon:[10,103,5,1,.05],Bladder:[0,90,6,1,.03],Thyroid:[1.8,150.5,2,-1,-.022],Airways:[0,144,1,-1,-.02],Diaphragm:[9,119,4,1,.04],Kidneys:[7,113,-4,1,-.055],Ureters:[-4,102,-4,-1,-.02],'Adrenal glands':[-6,117,-5,-1,-.04],Pancreas:[3,111,.42,1,.07],Esophagus:[0,128,-3,-1,-.012],Spleen:[11.8,114,-1,1,-.081],Appendix:[-7.89,92,3,-1,.031],
 Skull:[2,170,6,1,-.02],Ribs:[-9,133,9,-1,-.025],Humerus:[24,126,1,1,-.03],Pelvis:[-9,96,-2,-1,.03],Femur:[11,71,0,1,-.04],'Lower leg':[-8,27,0,-1,.034],Feet:[10,6,3,1,-.045],
 'Spinal cord':[0,144,-5,-1,-.023],Nerves:[25,120,0,1,-.04],
 Pectorals:[-8,137,11,-1,-.041],Biceps:[24,128,5,1,-.04],Abdominals:[-3,115,10,-1,.03],Quadriceps:[9,73,5,1,-.03],'Shin muscles':[-10,32,3,-1,.04],
 Arteries:[-20,133,2,-1,-.04],Veins:[8,76,4,1,-.04]
}
function updatePins(){
 let sub=isolated&&landmarks[selection]
 $('labels').disabled=!!(cut||isolated&&!sub||sim||testing)
 $('labels').classList.toggle('on',labels&&!$('labels').disabled)
 $('pins').replaceChildren();$('leaders').replaceChildren();pinMap=[]
 if(!labels||$('labels').disabled)return
 let ids=spread?['Heart','Liver','Stomach','Brain','Pancreas','Kidneys','Lungs']:layer===6?['Lungs','Airways','Diaphragm']:layer===7?['Esophagus','Stomach','Liver','Colon','Small intestine','Appendix']:layer===8?['Kidneys','Ureters','Bladder']:layer===9?['Thyroid','Adrenal glands','Pancreas']:levels[3]>.45?['Pectorals','Biceps','Abdominals','Quadriceps','Shin muscles']:levels[2]>.53?['Skull','Ribs','Humerus','Pelvis','Femur','Lower leg','Feet']:levels[4]>.58?['Brain','Spinal cord','Nerves']:layer===1?['Heart','Arteries','Veins']:['Brain','Thyroid','Lungs','Heart','Liver','Stomach','Small intestine','Bladder']
 if(!ids.includes(selection)&&visible[selection]&&anchor[selection])ids.push(selection)
 let entriesList=sub||ids.filter(id=>visible[id]).map(id=>[id,...anchor[id]])
 for(let [name,x,y,z,d,offset,back] of entriesList){
  let btn=document.createElement('button'),on=selection===name
  btn.textContent=name;btn.className=sub?'part':on?'current':''
  btn.onclick=()=>sub?modal(name,'<p>'+offset+'</p><div class="note">'+readings(content[selection][0])+'</div>'):select(name)
  $('pins').append(btn)
  let group=document.createElementNS('http://www.w3.org/2000/svg','g'),color=on?'#0c6147':'#655541'
  group.innerHTML='<path fill="none" stroke="'+color+'" stroke-opacity="'+(on?.95:.69)+'" stroke-width="1.25"/><g><circle r="'+(on?10:5.8)+'" fill="white" fill-opacity=".74" stroke="'+color+'" stroke-opacity=".54"/><circle r="'+(on?5.3:3.2)+'" fill="'+color+'"/></g>'
  $('leaders').append(group)
  pinMap.push({name,pt:V(x,y,z),d,offset:sub?0:offset,btn,group,width:btn.offsetWidth,sub,back,mesh:entries.find(a=>a.id===(sub?selection:name))?.obj})
 }
}
function placePins(){
 if(!pinMap.length)return
 let used=[],small=W<620,back=Math.cos(state.a)<-.25
 let left=$('left').offsetWidth,right=$('detail').offsetWidth,pad=parseFloat(getComputedStyle($('left')).left)+12
 for(let {name,pt,d,offset,btn,group,width,sub,mesh,back:rear} of pinMap){
  let v=pt.clone().applyMatrix4(mesh.matrixWorld).project(cam),x=(v.x+1)*W/2,y=(1-v.y)*H/2
  let side=back?-d:d
  if(sub&&Math.abs(x-cx)>W*.06)side=Math.sign(x-cx)
  let margin=narrow.matches?6:pad+(side>0?right:left)
  let limit=side>0?W-margin-width:margin+width
  let endX=cx+side*Math.min(H*(name==='Brain'?.204:y>H*.56?.36:.31),W*(small?.37:.285))
  if(sub||spread)endX=limit
  endX=side>0?Math.min(endX,limit):Math.max(endX,limit)
  let endY=clamp(y+offset*H,22,H-99)
  const near=()=>used.some(([s,v])=>s===side&&Math.abs(v-endY)<38)
  let attempts=0
  while(near()&&attempts++<5)endY+=(y>H*.7?-39:39)
  let hide=y<3||y>H-55||endY<19||endY>H-87||x<5||x>W-5||side*(endX-x)<6||near()||(small&&name==='Small intestine')||(rear&&!back)||(back&&sub&&['Right ventricle','Pulmonary trunk','Frontal lobe','Cardiac notch','Right middle lobe'].includes(name))||(narrow.matches&&endY<66&&side<0)
  if(hide){btn.hidden=true;group.style.display='none';continue}
  used.push([side,endY]);btn.hidden=false;group.style.display=''
  btn.style.left=(side<0?endX-width:endX)+'px';btn.style.top=endY+'px'
  group.children[0].setAttribute('d','M'+x+' '+y+' L'+(x+(endX-x)*.43)+' '+endY+' H'+endX)
  group.children[1].setAttribute('transform','translate('+x+','+y+')')
 }
}
function updatePlane(){
 if(!cut){section.set(0,0,0,999);return}
 let bb=isolated?box[selection]:new T.Box3(V(-44,0,-14),V(44,179,16)),k=['z','x','y'][plane]
 let t=+$('depth').value/100,d=bb.max[k]-(bb.max[k]-bb.min[k])*t
 section.set(0,0,0,d);section[k]=1
 fill($('depth'))
}
function choosePlane(i){
 plane=i
 all('#planes button').forEach((b,j)=>b.classList.toggle('on',j===i))
 $('depth').value=!isolated&&i===2?29:isolated&&selection==='Heart'&&i===0?37:50
 $('directions').innerHTML=[['Front','Back'],['Left','Right'],['Top','Bottom']][i].map(l=>'<span>'+l+'</span>').join('')
 if(!isolated&&!sim){dest.x=0;dest.y=129;dest.z=0;dest.size=i===2?Math.max(80,97*H/available()):Math.max(82,74*H/available())}
 dest.a=i===1?1.39:.055;dest.b=i===2?1.48:0;updatePlane()
}
function closeCut(){cut=false;$('section').hidden=true;$('cut').classList.remove('on');updatePlane();updatePins()}
bind('endCut',()=>{closeCut();refit()})
bind('cut',()=>{
 if(cut){click('endCut');return}
 if(spread)click('join')
 if($('routeInfo')){updateDetail();apply()}
 sheet=false;$('left').classList.remove('open');updateDetail(false)
 spin=false;$('spin').classList.remove('on');cut=true;$('section').hidden=false;$('cut').classList.add('on');choosePlane(0);updatePins()
})
$('depth').oninput=()=>{updatePlane();if(plane===2&&!isolated&&!sim)dest.y=section.w}
all('#planes button').forEach((b,i)=>b.onclick=()=>choosePlane(i))
function pause(){
 paused=!paused;$('play').innerHTML=icon(paused?'play':'pause');$('play').title=(paused?'Resume':'Pause')+' animation';$('play').setAttribute('aria-label',$('play').title)
 document.body.classList.toggle('paused',paused);$('status').querySelector('b').textContent=paused?'Simulation paused':'Live simulation'
}
function reset(){
 testing=false;stopSpread()
 rate=72;resp=15;stroke=70;tidal=500;preset=0;if(paused)pause()
 levels=[...initial];layer=0;selection='Heart';sim=isolated=sheet=spin=false;detail=true;labels=true;$('labels').classList.add('on')
 closeCut();$('left').classList.remove('open');refresh();home()
}
bind('home',reset);bind('reset',reset);bind('restore',reset);bind('play',pause)
bind('openLayers',()=>{sheet=false;updateDetail(false);$('left').classList.toggle('open')})
bind('closeLayers',()=>$('left').classList.remove('open'))
bind('mini',()=>{sheet=detail=true;$('left').classList.remove('open');if(cut)closeCut();if(spread)stopSpread();updateDetail(!testing);apply()})
bind('labels',()=>{labels=!labels;$('labels').classList.toggle('on',labels);updatePins()})
bind('front',()=>{
 modal('Viewing direction',['Anterior','Posterior','Left lateral','Right lateral','Superior','Inferior'].map(v=>'<button class="listBtn">'+v+'</button>').join(''))
 all('.listBtn').forEach((e,i)=>e.onclick=()=>{
  spin=false;$('spin').classList.remove('on');dest.a=[0,pi,pi/2,-pi/2,0,0][i];dest.b=[0,0,0,0,1.535,-1.535][i];$('dialog').close()
 })
})
bind('spin',()=>{spin=!spin;$('spin').classList.toggle('on',spin)})
bind('fit',()=>{closeCut();if(isolated||sim)frame(selection);else home(true)})
bind('sim',()=>{
 testing=false;stopSpread()
 if(sim&&sheet&&!$('routeInfo')){click('explore');return}
 closeCut();$('left').classList.remove('open');sim=sheet=detail=true;isolated=spin=false;selection='Heart';frame(selection);refresh()
})
bind('explore',()=>focusLayer(0))
const zoom=f=>dest.size=clamp(dest.size*f,5,335)
bind('in',()=>zoom(.79));bind('out',()=>zoom(1.25))
let pointers=new Map(),moved=0,lastHover=0
function hit(e){
 let rect=canvas.getBoundingClientRect()
 ray.setFromCamera(new T.Vector2((e.clientX-rect.x)/W*2-1,1-(e.clientY-rect.y)/H*2),cam)
 let hits=ray.intersectObjects(entries.filter(({obj,id,kind})=>obj.visible&&(kind!==1||isolated||layer===5)&&visible[id]>.29).map(o=>o.obj),false)
 return hits.find(({point:p})=>p.x*section.x+p.y*section.y+p.z*section.z<=section.w)?.object.name
}
function pair(){
 let [a,b]=[...pointers.values()]
 return b?[(a.x+b.x)/2,(a.y+b.y)/2,Math.hypot(a.x-b.x,a.y-b.y)]:[a.x,a.y,0]
}
canvas.onpointerdown=e=>{
 $('tip').style.display='none';canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=pointers.size>1?20:0
 spin=false;$('spin').classList.remove('on')
 if(narrow.matches&&!$('routeInfo')&&!testing){sheet=false;$('left').classList.remove('open');updateDetail(false)}
}
function pan(x,y){
 let right=V().setFromMatrixColumn(cam.matrixWorld,0),up=V().setFromMatrixColumn(cam.matrixWorld,1)
 let v=right.multiplyScalar(-x*dest.size/H).addScaledVector(up,y*dest.size/H)
 dest.x+=v.x;dest.y+=v.y;dest.z+=v.z
}
canvas.onpointermove=e=>{
 if(!pointers.has(e.pointerId)){
  if(e.pointerType==='mouse'&&!isolated&&performance.now()-lastHover>85){
   lastHover=performance.now();let id=hit(e),tip=$('tip');tip.style.display=id?'block':'none'
   if(id){tip.textContent=id;tip.style.left=e.clientX+16+'px';tip.style.top=e.clientY-canvas.getBoundingClientRect().top-31+'px'}
  }
  return
 }
 let [x,y,l]=pair();pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
 let [u,v,m]=pair(),dx=u-x,dy=v-y;moved+=Math.hypot(dx,dy)
 if(pointers.size===2){zoom((l||1)/(m||1));pan(dx,dy)}
 else if(e.buttons===2||e.shiftKey)pan(dx,dy)
 else{dest.a-=dx*.009;dest.b=clamp(dest.b+dy*.007,-1.54,1.54)}
}
canvas.onpointerup=e=>{
 if(moved<5&&pointers.size===1&&!sim&&!testing&&!isolated){let target=hit(e);if(target)select(target)}
 pointers.delete(e.pointerId)
}
canvas.onpointercancel=e=>pointers.delete(e.pointerId)
canvas.onpointerleave=()=>$('tip').style.display='none'
canvas.oncontextmenu=e=>e.preventDefault()
canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY*.0012,-.37,.37)))},{passive:false})
window.onkeydown=e=>{
 if($('dialog').open||e.target.type==='range'||e.altKey||e.metaKey||e.ctrlKey)return
 let k=e.key
 if(k===' '&&e.target.tagName==='BUTTON')return
 let fn={'/':'find',' ':'play','r':'reset','+':'in','=':'in','-':'out','Escape':cut?'endCut':'reset'}[k]
 if(fn){e.preventDefault();click(fn)}
 else if(k.startsWith('Arrow')){e.preventDefault();dest.a+=k==='ArrowLeft'?-.23:k==='ArrowRight'?.23:0;dest.b=clamp(dest.b+(k==='ArrowUp'?.17:k==='ArrowDown'?-.17:0),-1.54,1.54)}
}
function graph(){
 let c=$('wave');if(!c)return
 let g=c.getContext('2d'),w=c.width,h=c.height,heart=sim||selection==='Heart',color=heart?'#c74f45':'#277a68'
 g.clearRect(0,0,w,h);g.strokeStyle=color;g.lineWidth=3.6;g.lineJoin='round';g.beginPath()
 for(let x=0;x<w;x++){
  let t=(beat+10+(x-w)*.007*rate/72)%1,f=(a,r)=>Math.exp(-1*((t-a)/r)**2)
  let y=heart?.13*f(.08,.045)-.18*f(.197,.02)+f(.24,.017)-.41*f(.278,.025)+.23*f(.52,.078):.57*Math.sin(2*pi*breath+(x-w)*.026)
  g.lineTo(x,h*(.625-y*.49))
 }
 g.shadowColor=color;g.shadowBlur=1;g.stroke()
}
function orient(){
 let a=((state.a+pi*.25)%(2*pi)+2*pi)%(2*pi)
 let s=Math.abs(state.b)>1.01?(state.b>0?'Superior':'Inferior'):['Anterior','Left lateral','Posterior','Right lateral'][Math.floor(a/(pi*.5))]
 if($('facing').textContent!==s){$('facing').textContent=s;$('front').setAttribute('aria-label',s+' view, choose viewing direction')}
}
let last=0
function loop(now){
 requestAnimationFrame(loop)
 if(now-last<15)return
 let dt=last?Math.min(.35,(now-last)/1000):0;last=now
 if(!paused){beat+=dt*rate/60;breath+=dt*resp/60}

 if(spin)dest.a+=dt*.43
 space+=(targetSpace-space)*(1-Math.exp(-dt*6))
 for(let k of Object.keys(state))state[k]+=(dest[k]-state[k])*(1-Math.exp(-dt*11))
 let {a,b,x,y,z,size}=state,distance=size/2/rad*(testing&&W<=620?1.85:cut&&isolated?1.16:1)
 cx=narrow.matches?W*.5:W*.478;cy=H*(testing&&W<=620?.231:spread?.374:cut?.349:$('routeInfo')&&narrow.matches?.306:isolated||sim||size>190?.451:.50)
 cam.setViewOffset(W,H,W/2-cx,H/2-cy,W,H)
 cam.position.set(x+distance*Math.sin(a)*Math.cos(b),y+distance*Math.sin(b),z+distance*Math.cos(a)*Math.cos(b))
 cam.lookAt(x,y,z);cam.updateMatrixWorld()
 animate(beat,breath,1,stroke,tidal);moveApart();cap();renderer.render(scene,cam);thumbnail(now);guide.render(cam,W,H,paused?0:dt);placePins();graph();orient()
}
refresh();requestAnimationFrame(loop)
