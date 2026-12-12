import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
import {systems,content,initial,weights} from '../dist/atlas.js'
import {build} from '../dist/anatomy.js'
globalThis.fetch=async path=>new Response(await fs.readFile(new URL('../dist/'+path,import.meta.url)))
const model=await build()
const ids=Object.keys(model.box)
const annotations=Object.keys(content)
assert.deepEqual(new Set(ids),new Set(annotations))
assert.deepEqual(new Set(ids),new Set(Object.values(systems).flat()))
model.show(weights(initial),'Heart')
for(let {obj} of model.entries){
 const g=obj.geometry
 for(let a of Object.values(g.attributes)) assert(a.array.every(Number.isFinite),obj.name)
 assert(g.index.array.every(i=>i<g.attributes.position.count),obj.name)
 assert(!g.boundingBox.isEmpty())
}
const heart=model.entries.find(e=>e.id==='Heart').obj
const lungs=model.entries.find(e=>e.id==='Lungs').obj
model.animate(.28,0)
const a=heart.scale.x,b=lungs.scale.y
model.animate(.78,.5)
assert(heart.scale.x>a&&lungs.scale.y>b)
for(let id of ids){
 model.show({[id]:1},id)
 assert(model.scene.children.filter(o=>o.visible).length>=1)
 assert(model.scene.children.every(o=>o.visible===(o.name===id)))
}
console.log('Verified',ids.length,'structures and groups, mesh data, animation and isolation')
import {notes} from '../dist/study.js'
import {questions} from '../dist/testbank.js'
import {landmarks} from '../dist/landmarks.js'
import {cutSurfaces} from '../dist/sections.js'
assert.deepEqual(new Set(ids),new Set(Object.keys(notes)))
for(let id of ids){
 const {kid,where,clinical}=notes[id]
 assert(kid&&where&&clinical&&content[id][1]&&content[id][2],id)
}
for(let [id,pins] of Object.entries(landmarks)){
 assert(ids.includes(id))
 for(let [name,x,y,z,side,text] of pins)assert(name&&[x,y,z].every(Number.isFinite)&&Math.abs(side)===1&&text)
}
for(let bank of questions){
 assert(bank.length>=5)
 for(let [id,q,a,b,c,why] of bank)assert(ids.includes(id)&&q&&new Set([a,b,c]).size===3&&why,id)
}
const cap=cutSurfaces(model),n=model.scene.children.length
let cuts=0
for(let id of ['Heart','Brain','Liver','Stomach','Lungs','Kidneys']){
 model.show({[id]:1},id)
 for(let axis=0;axis<3;axis++){
  let box=model.box[id]
  let value=box.min.getComponent(axis)*.47+box.max.getComponent(axis)*.53
  model.section.set(+(axis===0),+(axis===1),+(axis===2),value)
  cap()
  let caps=model.scene.children.slice(n).filter(o=>o.visible)
  if(id==='Heart')assert(caps.length>0)
  for(let o of caps){
   assert(o.name===id)
   let g=o.geometry
   assert(g.attributes.position.array.every(Number.isFinite))
   assert(g.index.count>0&&g.index.array.every(i=>i<g.attributes.position.count))
   cuts++
  }
 }
}
model.section.set(0,0,0,999)
cap()
assert(model.scene.children.slice(n).every(o=>!o.visible))
console.log('Verified all lesson fields,',questions.flat().length,'questions,',Object.values(landmarks).flat().length,'landmarks and',cuts,'section surfaces')
