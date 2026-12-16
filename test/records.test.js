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
