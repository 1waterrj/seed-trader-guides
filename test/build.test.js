import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {compile} from '../scripts/build.js'
function fixture(t){
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'seed-'))
 t.after(()=>fs.rmSync(root,{recursive:true,force:true}))
 for(const dir of ['plants','steps','media'])fs.cpSync(dir,path.join(root,dir),{recursive:true})
 return root
}
test('cultivar inherits and overrides individual fields',t=>{
 const root=fixture(t)
 fs.appendFileSync(root+'/plants/black-krim.yaml','parameters:\n  depth: {value: 6, unit: mm}\n')
 const plants=compile(root).catalog.plants
 const child=plants.find(x=>x.id==='black-krim')
 assert.equal(child.parameters.method,'indoors')
 assert.equal(child.parameters.depth.unit,'mm')
 assert.equal(plants.find(x=>x.id==='tomato').parameters.depth.unit,'in')
 assert.deepEqual(child.steps.grow,['tomato-harden','tomato-grow','tomato-water'])
})
for(const [key,file,from,to] of [
 ['cycle','black-krim','parent: tomato','parent: black-krim'],
 ['missing step','tomato','tomato-grow','unknown-step'],
 ['unit','tomato','unit: in','unit: degrees'],
 ['range','tomato','min: 5','min: 8'],
 ['pH','tomato','min: 5.5','min: 8.5'],
 ['source','tomato','https:','http:']
])test('reject '+key,t=>{
 const root=fixture(t),p=root+'/plants/'+file+'.yaml'
 const raw=fs.readFileSync(p,'utf8');assert(raw.includes(from))
 fs.writeFileSync(p,raw.replace(from,to));assert.throws(()=>compile(root))
})
test('check media metadata against real pixels and reject duplicate IDs',t=>{
 const root=fixture(t),p=root+'/steps/basil-grow.md'
 fs.writeFileSync(root+'/media/test.png',Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64'))
 const raw=fs.readFileSync(p,'utf8').replace('---\n','---\nmedia:\n  - {id: tiny, file: media/test.png, width: 1, height: 1, alt: Pixel, caption: Test, creator: Test, license: CC0-1.0, source: https://example.org/test}\n')
 fs.writeFileSync(p,raw);compile(root)
 for(const bad of [raw.replace('width: 1','width: 2'),raw.replace('tiny','tomato'),raw.replace('CC0-1.0','unknown'),raw.replace('media/test.png','../test.png')]){
 fs.writeFileSync(p,bad);assert.throws(()=>compile(root))
 }
})

test('the readable edition includes cultivars, all stages, credited images and editable sources',async()=>{
 const {reading}=await import('../scripts/reading.js')
 const {catalog}=compile()
 const pages=reading(catalog)
 for(const p of catalog.plants){
  const body=pages['read/'+p.id+'.md']
  assert(pages['read/README.md'].includes(']('+p.id+'.md)'))
  for(const stage of ['Germinate','Grow','Collect seed','Clean and dry'])assert(body.includes('## '+stage))
  for(const id of Object.values(p.steps).flat())assert(body.includes('../steps/'+id+'.md'))
 }
 assert(pages['read/black-krim.md'].includes('../media/tomato-germinate.jpg'))
 assert(pages['read/tomato.md'].includes('CC-BY-4.0'))
})

test('every plant is listed once, cultivars link both ways and new crops remain discoverable',async()=>{
 const {reading}=await import('../scripts/reading.js')
 const {catalog}=compile()
 const pages=reading(catalog)
 const index=pages['read/README.md']
 for(const p of catalog.plants){
  assert.equal(index.split(']('+p.id+'.md)').length,2,p.id)
  if(!p.parent)continue
  assert(pages['read/'+p.parent+'.md'].includes(']('+p.id+'.md)'))
  assert(pages['read/'+p.id+'.md'].includes(']('+p.parent+'.md)'))
 }
 const extra={...catalog.plants.find(p=>!p.parent),id:'unclassified',name:'New crop'}
 const updated=reading({...catalog,plants:[...catalog.plants,extra]})
 assert.match(updated['read/README.md'],/## Other crops[\s\S]*New crop/)
})

test('sowing index covers every crop once and keeps unspecified methods visible',async()=>{
 const {reading}=await import('../scripts/reading.js')
 const {catalog}=compile()
 const body=reading(catalog)['read/SOWING.md']
 for(const p of catalog.plants){
  const link=']('+p.id+'.md'+(p.parent?'':'#germinate')+')'
  assert.equal(body.split(link).length,2,p.id)
 }
 assert.match(body,/## Either method[^]*?pumpkin.md#germinate/)
 assert.match(body,/## Check the guide[^]*?basil.md#germinate/)
 assert.match(body,/lettuce.md#germinate\) \| ⅛ in/)
})
