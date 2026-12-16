import {trialTopics,trialFile} from './related.js'
// The readable edition is generated from the same steps as the JSON catalog.
const plain=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 .replace(/[\\`*_[\]|~]/g,'\\$&').replace(/^(\s*)([#>+-])/gm,'$1\\$2')
const link=url=>{
 const parsed=new URL(url)
 if(parsed.protocol!=='https:'||parsed.username||parsed.password)throw Error('Expected public HTTPS reference')
 return '<'+parsed.href+'>'
}
const titles={germinate:'Germinate',grow:'Grow',collect:'Collect seed',prepare:'Clean and dry'}
export function reading(catalog){
 const pages={},steps=new Map(catalog.steps.map(s=>[s.id,s]))
 const plants=[...catalog.plants].sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0)
 const crops=plants.filter(p=>!p.parent)
 const byId=new Map(plants.map(p=>[p.id,p]))
 const children=id=>plants.filter(p=>p.parent===id)
 const guide=p=>'['+plain(p.name)+']('+p.id+'.md)'
 const sections=[
  ['Fruiting vegetables','tomato ground-cherry bell-pepper habanero eggplant okra sweet-corn'],
  ['Squash and other cucurbits','cucumber pumpkin zucchini butternut-squash muskmelon watermelon'],
  ['Leafy greens','arugula lettuce spinach swiss-chard mustard-greens kale collards bok-choy'],
  ['Cabbage and relatives','broccoli cabbage cauliflower brussels-sprouts'],
  ['Roots and bulbs','beet carrot parsnip radish turnip onion leek'],
  ['Beans and peas','common-bean cowpea fava-bean lima-bean snap-pea soybean'],
  ['Herbs','basil chives cilantro dill parsley'],
  ['Flowers','calendula cosmos marigold sunflower zinnia']
 ]
 const groups=new Map()
 for(const [heading,ids] of sections)for(const id of ids.split(' ')){
  if(groups.has(id))throw Error('Duplicate crop section for '+id)
  groups.set(id,heading)
 }
 const parts=[...sections.map(([title])=>title),'Other crops'].map(title=>({
  title,rows:crops.filter(p=>(groups.get(p.id)||'Other crops')===title)
 })).filter(section=>section.rows.length)
 const index=['# Field guides','',crops.length+' crops · '+(plants.length-crops.length)+' named varieties','',
  'Choose a crop for the growing steps or a variety for its particular traits. Varieties share the crop instructions unless a step has been adapted.','',
  ...parts.map(({title,rows})=>'- ['+title+'](#'+title.toLowerCase().replaceAll(' ','-')+') · '+rows.length+' crops'),'',
  '[Compare sowing methods and depths](SOWING.md) · [U.S. cultivation records](../records/README.md) · [How to contribute](../CONTRIBUTING.md) · [Machine-readable catalog](../catalog.json)','']
 for(const {title,rows} of parts){
  index.push('## '+title,'','| Crop | Scientific name and family | Named varieties |','| --- | --- | --- |')
  for(const crop of rows)index.push('| '+guide(crop)+' | *'+plain(crop.scientific)+'* · '+plain(crop.family||'')+' | '+(children(crop.id).map(guide).join(' · ')||'—')+' |')
  index.push('','[Back to index](#field-guides)','')
 }
 for(const p of plants){
  const title=plain(p.name)
  const lines=['[All guides](README.md) · [Plant record](../plants/'+p.id+'.yaml)','','# '+title,'','*'+plain(p.scientific)+'* · '+plain(p.family||''),'']
  if(p.description)lines.push(plain(p.description),'')
  if(p.parent)lines.push('Crop guide · '+guide(byId.get(p.parent)),'')
  lines.push('[Germinate](#germinate) · [Grow](#grow) · [Collect seed](#collect-seed) · [Clean and dry](#clean-and-dry)','')
  if(children(p.id).length)lines.push('**Named varieties** · '+children(p.id).map(guide).join(' · '),'')
  for(const [phase,label] of Object.entries({...titles,techniques:'Additional techniques'})){
   const refs=phase==='techniques'?p.techniques:p.steps[phase]
   if(!refs?.length)continue
   lines.push('## '+label,'')
   for(const ref of refs){
    const step=steps.get(ref)
    lines.push(plain(step.body),'')
    for(const m of step.media||[])lines.push('!['+plain(m.alt)+'](../'+m.file+')','',plain(m.caption)+' · ['+plain(m.creator)+']('+link(m.source)+') · '+plain(m.license),'')
    lines.push('[Edit step](../steps/'+step.id+'.md) · '+step.sources.map((s,i)=>'[Source '+(i+1)+']('+link(s)+')').join(' · '),'')
   }
  }
  const related=trialTopics.filter(([,ids])=>ids.includes(p.id))
  if(related.length)lines.push('## Related Colorado trials','',
   'Browse entries grouped by the plant label in the original report. Individual varieties may differ from this guide.','',
   related.map(([label])=>'['+label+'](../records/'+trialFile(label)+')').join(' · '),'')
  lines.push('## Further reading','',...p.sources.map(s=>'- '+link(s)),'',
   'Seed Trader Guides contributors · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [Suggest a correction](../CONTRIBUTING.md)','')
  pages['read/'+p.id+'.md']=lines.join('\n')
 }
 const methods=[['direct','Direct sow'],['indoors','Start indoors'],['either','Either method'],[undefined,'Check the guide']]
 const sow=['# Sowing quick reference','','[All field guides](README.md)','',
  'Choose a starting method to compare crops. The method shown is the one recorded in the guide. Other approaches may work in your climate. Follow your packet for variety-specific instructions.','',
  methods.map(([,name])=>'['+name+'](#'+name.toLowerCase().replaceAll(' ','-')+')').join(' · '),'']
 for(const [method,name] of methods){
  sow.push('## '+name,'','| Crop | Seed depth | Named varieties |','| --- | --- | --- |')
  for(const crop of crops.filter(c=>c.parameters?.method===method)){
   const depth=crop.parameters?.depth
   const value=depth?({0.125:'⅛',0.25:'¼',0.5:'½'}[depth.value]||depth.value)+' '+plain(depth.unit):'See instructions'
   sow.push('| ['+plain(crop.name)+']('+crop.id+'.md#germinate) | '+value+' | '+(children(crop.id).map(guide).join(' · ')||'—')+' |')
  }
  sow.push('','[Back to top](#sowing-quick-reference)','')
 }
 pages['read/SOWING.md']=sow.join('\n')
 pages['read/README.md']=index.join('\n')
 return pages
}
