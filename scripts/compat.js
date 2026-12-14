import fs from 'node:fs'
import assert from 'node:assert/strict'
const previous=JSON.parse(fs.readFileSync(process.argv[2]))
const current=JSON.parse(fs.readFileSync('catalog.json'))
assert.equal(current.version,previous.version)
function ids(data){return new Set([...data.plants,...data.steps,...data.steps.flatMap(s=>s.media||[])].map(x=>x.id))}
const next=ids(current)
for(const id of ids(previous))assert(next.has(id),'Removed identifier '+id)
