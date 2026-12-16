import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {records} from '../scripts/records.js'
test('each census and trial row is reachable exactly once with its source page',()=>{
 const pages=records(),index=pages['records/README.md']
 let observations=0
 for(const [path,body] of Object.entries(pages)){
  if(path==='records/README.md')continue
  assert(index.includes(']('+path.slice(8)+')'))
  for(const match of index.matchAll(/\]\((trial-[a-z]+\.md)#(seed|cutting)\)/g)){
   if('records/'+match[1]===path)assert(body.toLowerCase().includes('## '+match[2]+'\n'))
  }
  observations+=(body.match(/#page=\d+\)/g)||[]).length
 }
 const rows=file=>fs.readFileSync('records/'+file+'.tsv','utf8').trim().split('\n').length-1
 assert.equal(observations,rows('trials')+rows('census'))
 assert.match(pages['records/table-36.md'],/Artichokes .*?419 .*?#page=1/)
 assert.match(pages['records/trial-tomato.md'],/Bellatrix.*2021.*#page=141/)
})

test('curated links connect trial groups to crop guides in both directions',async()=>{
 const {trialTopics,trialFile}=await import('../scripts/related.js')
 const {reading}=await import('../scripts/reading.js')
 const {compile}=await import('../scripts/build.js')
 const {catalog}=compile()
 const guides=reading(catalog),archive=records()
 assert.equal(new Set(trialTopics.map(([label])=>label)).size,trialTopics.length)
 for(const [label,ids] of trialTopics){
  const file=trialFile(label)
  for(const id of ids){
   assert(catalog.plants.some(p=>p.id===id&&!p.parent))
   assert(guides['read/'+id+'.md'].includes('](../records/'+file+')'))
   assert(archive['records/'+file].includes('](../read/'+id+'.md)'))
  }
 }
 assert(!guides['read/black-krim.md'].includes('trial-tomato.md'))
})
