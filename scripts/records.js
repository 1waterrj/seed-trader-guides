import {trialTopics,trialFile} from './related.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'

const tables={
 35:'Field crops',36:'Vegetables and melons',37:'Fruit and nuts',38:'Berries',
 4:'Bedding and garden plants',8:'Potted perennials',9:'Potted flowers',10:'Foliage plants',
 13:'Cut flowers',14:'Cut greens',18:'Christmas trees',21:'Broadleaf evergreens',
 22:'Conifers',23:'Flowering trees',24:'Shade trees',25:'Deciduous shrubs'
}
const sort=(a,b)=>a<b?-1:a>b?1:0
function read(file,header,sources){
 const [first,...rows]=fs.readFileSync('records/'+file+'.tsv','utf8').trimEnd().split('\n')
 const fields=header.split(' ')
 assert.equal(first,fields.join('\t'))
 assert(rows.length>0&&new Set(rows).size===rows.length,'Empty or duplicate rows in '+file)
 return rows.map(line=>{
  const cells=line.split('\t')
  assert(cells.length===fields.length&&cells.every(c=>c.trim()===c&&c&&!/[<>|\[\]\\`]/.test(c)&&!/^[-+=@]/.test(c)),line)
  const r=Object.fromEntries(fields.map((key,i)=>[key,cells[i]]))
  const src=sources[r.source]
  assert(src&&/^[1-9]\d*$/.test(r.page)&&+r.page<=src.pages,line)
  r.url=src.url+'#page='+r.page
  return r
 })
}
export function records(){
 const sources=JSON.parse(fs.readFileSync('records/sources.json','utf8'))
 for(const [id,s] of Object.entries(sources)){
  const u=new URL(s.url)
  assert(/^([a-f0-9]{64})$/.test(s.sha256)&&Number.isSafeInteger(s.pages)&&s.pages>0)
  assert(u.protocol==='https:'&&!u.username&&!u.password&&u.pathname.endsWith('.pdf')&&!u.search&&!u.hash)
  assert.equal(u.host,id.startsWith('csu-')?'spl.cde.state.co.us':'www.nass.usda.gov')
 }
 const census=read('census','source page table label operations',sources)
 const trials=read('trials','source page plant entry propagation setting light',sources)
 const pages={},groups=new Map()
 const index=['# U.S. cultivation records','',
  '[Growing guides](../read/README.md) · [Sources and scope](METHOD.md) · [Census TSV](census.tsv) · [Trial TSV](trials.tsv)','',
  'These records document farm reports and garden trials. Counts include overlapping categories and repeated trials. Use the growing guides for instructions. A record here grants no permission to sell or propagate a plant.','',
  '## National census','',
  'USDA National Agricultural Statistics Service · '+census.length+' selected rows. Open a group to find farm or operation counts and the original PDF page.','']
 for(const r of census){
  assert(Object.hasOwn(tables,r.table)&&/^[1-9]\d*$/.test(r.operations))
  assert.equal(r.source,'nass-'+({10:9,21:20,23:22,25:24}[r.table]||r.table))
 }
 for(const key of [35,36,37,38,4,8,9,10,13,14,18,21,22,23,24,25]){
  const rows=census.filter(r=>+r.table===key).sort((a,b)=>sort(a.label,b.label))
  assert(rows.length)
  const title=tables[key],year=key>=35?2022:2024
  const file='table-'+key+'.md'
  index.push('- ['+title+']('+file+') · '+year+' · '+rows.length+' rows')
  pages['records/'+file]=['# '+title,'','[All records](README.md) · USDA NASS · '+year+' · Table '+key,'',
   'Categories can overlap. Check the PDF for definitions before comparing counts.','',
   '| Reported category | '+(key>=35?'Farms':key===18?'Operations with production acreage':'Selling operations')+' | PDF page |','| --- | ---: | --- |',
   ...rows.map(r=>'| '+r.label+' | '+r.operations+' | ['+r.page+']('+r.url+') |'),''].join('\n')
 }
 for(const r of trials){
  assert(/^csu-20\d\d$/.test(r.source)&&['Seed','Cutting'].includes(r.propagation)&&['Ground','Container'].includes(r.setting)&&['Sun','Shade'].includes(r.light))
  const group=r.plant.split(' ')[0]
  assert(/^[A-Z][a-z]+$/.test(group))
  if(!groups.has(group))groups.set(group,[])
  groups.get(group).push(r)
 }
 index.push('','## Colorado State University annual trials','',
  trials.length+' observations from 2021–2025, grouped by the first word of the reported plant label. Names follow the reports and may include spelling variants, trade names or experimental codes.','',
  '| Plant label | From seed | From cuttings |','| --- | ---: | ---: |')
 for(const group of [...groups.keys()].sort()){
  const file=trialFile(group)
  const lines=['# '+group,'','[All records](README.md) · Colorado State University annual trials','',
   'Each row describes one trial setting. Light and propagation describe trial conditions. Follow the year link to the original PDF page.','']
  const ids=trialTopics.find(([label])=>label===group)?.[1]
  if(ids)lines.push('Related growing guides · '+ids.map(id=>'['+id.replaceAll('-',' ')+'](../read/'+id+'.md)').join(' · '),'',
   'These guides cover related crops. Check the precise species and variety before using the instructions.','')
  const links=[]
  for(const method of ['Seed','Cutting']){
   const rows=groups.get(group).filter(r=>r.propagation===method).sort((a,b)=>sort(a.entry.toLowerCase(),b.entry.toLowerCase())||sort(a.source,b.source))
   links.push(rows.length?'['+rows.length+']('+file+'#'+method.toLowerCase()+')':'—')
   if(rows.length)lines.push('## '+method,'','| Entry | Plant label | Setting | Light | Year |','| --- | --- | --- | --- | --- |',
    ...rows.map(r=>'| '+r.entry+' | '+r.plant+' | '+r.setting+' | '+r.light+' | ['+r.source.slice(4)+']('+r.url+') |'),'')
  }
  index.push('| ['+group+']('+file+') | '+links.join(' | ')+' |')
  pages['records/'+file]=lines.join('\n')
 }
 pages['records/README.md']=index.join('\n')+'\n'
 return pages
}
