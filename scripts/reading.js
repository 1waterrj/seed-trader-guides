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
 const index=['# Field guides','', 'Choose a crop for planting, growing and seed-saving instructions. Each step links to its evidence and editable source.','',
  '| Plant | Scientific name | Family |','| --- | --- | --- |']
 for(const p of [...catalog.plants].sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0)){
  const title=plain(p.name)
  index.push('| ['+title+']('+p.id+'.md) | *'+plain(p.scientific)+'* | '+plain(p.family||'')+' |')
  const lines=['[All guides](README.md) · [Plant record](../plants/'+p.id+'.yaml)','','# '+title,'','*'+plain(p.scientific)+'* · '+plain(p.family||''),'']
  if(p.description)lines.push(plain(p.description),'')
  if(p.parent)lines.push('Based on [the parent guide]('+p.parent+'.md).','')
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
  lines.push('## Further reading','',...p.sources.map(s=>'- '+link(s)),'',
   'Seed Trader Guides contributors · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [Suggest a correction](../CONTRIBUTING.md)','')
  pages['read/'+p.id+'.md']=lines.join('\n')
 }
 pages['read/README.md']=index.join('\n')+'\n'
 return pages
}
