import {records} from "./records.js"
import {reading} from './reading.js'
import fs from 'node:fs'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {parse} from 'yaml'
import Ajv from 'ajv'
import {imageSize} from 'image-size'

const phases=['germinate','grow','collect','prepare']
const ajv=new Ajv({strictRequired:false})
const validators=Object.fromEntries(['plant','step'].map(key=>[key,ajv.compile(JSON.parse(fs.readFileSync(new URL('../schemas/'+key+'.json',import.meta.url))))]))
const unique=a=>[...new Set(a)]
export function compile(root='.'){
 const read=file=>{
  const p=path.resolve(root,file)
  assert.equal(fs.realpathSync(p),path.resolve(fs.realpathSync(root),file),'No symlinks: '+file)
  return fs.readFileSync(p)
 }
 const ids=new Set(),assets=new Set()
 function reserve(id){assert(!ids.has(id),'Duplicate id '+id);ids.add(id)}
 function load(type,dir,ext){
  const records=new Map()
  for(const f of fs.readdirSync(path.join(root,dir)).sort()){
   const raw=read(dir+'/'+f).toString()
   const parts=type==='step'?raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]+)$/):[null,raw]
   assert(parts,'Missing front matter '+f)
   const v=parse(parts[1],{maxAliasCount:0})
   const check=validators[type]
   assert(check(v),f+' '+ajv.errorsText(check.errors))
   assert.equal(f,v.id+ext)
   reserve(v.id)
   for(const url of v.sources){const u=new URL(url);assert(u.protocol==='https:'&&!u.username&&!u.password)}
   if(type==='step'){
    v.body=parts[2].trim()
    assert(v.body&&!/[<>]|\]\(/.test(v.body),'Use plain prose and structured links: '+f)
    for(const a of v.media||[]){
     reserve(a.id);assert(!assets.has(a.file));assets.add(a.file)
     assert.equal(new URL(a.source).protocol,'https:')
     const bytes=read(a.file);assert(bytes.length<=4000000)
     const {width,height,type}=imageSize(bytes)
     assert.equal(type,path.extname(a.file).slice(1));assert.equal(width,a.width);assert.equal(height,a.height)
    }
   }
   records.set(v.id,v)
  }
  return records
 }
 const plants=load('plant','plants','.yaml'),steps=load('step','steps','.md')
 const cache=new Map(),active=new Set()
 function resolve(id){
  if(cache.has(id))return cache.get(id)
  assert(!active.has(id),'Inheritance cycle '+id)
  const v=plants.get(id);assert(v,'Unknown parent '+id);active.add(id)
  const base=v.parent?resolve(v.parent):{}
  const r={...base,...v,parameters:{...base.parameters,...v.parameters},steps:{...base.steps,...v.steps},sources:unique([...(base.sources||[]),...v.sources])}
  for(const range of Object.values(r.parameters))
  if(range.min!==undefined)assert(range.min<=range.max,'Reversed range '+id)
  for(const s of phases)assert(r.steps[s],id+' missing '+s)
  for(const ref of [...Object.values(r.steps).flat(),...(r.techniques||[])])assert(steps.has(ref),'Unknown step '+ref)
  r.sources=unique([...r.sources,...Object.values(r.steps).flat().flatMap(k=>steps.get(k).sources)])
  cache.set(id,r);active.delete(id);return r
 }
 const catalog=[...plants.keys()].map(resolve)
 const guides={}
 for(const v of catalog.filter(p=>!p.parent)){
  const {id,name,scientific,sources}=v
  const g={id,name,scientific}
  for(const s of phases){
   g[s]=v.steps[s].map(k=>steps.get(k).body).join('\n\n')
   assert(g[s].length<=1200,'Legacy field too long: '+id)
  }
  guides[id]={...g,sources}
 }
 return {guides,catalog:{version:1,plants:catalog,steps:[...steps.values()]}}
}
if(pathToFileURL(process.argv[1]).href===import.meta.url){
 const {guides,catalog}=compile()
 const pages={...reading(catalog),...records()}
 if(!process.argv.includes('--check'))fs.mkdirSync('read',{recursive:true})
 for(const [file,body] of Object.entries(pages)){
  if(process.argv.includes('--check'))assert.equal(fs.readFileSync(file,'utf8'),body,'Run npm run build for '+file)
  else fs.writeFileSync(file,body)
 }
 const outputs={'catalog.json':catalog,...Object.fromEntries(Object.entries(guides).map(([k,v])=>['guides/'+k+'.json',v]))}
 for(const file of fs.readdirSync('guides'))assert(outputs['guides/'+file],'Missing legacy ID '+file)
 for(const [p,v] of Object.entries(outputs)){
  const value=JSON.stringify(v,null,2)+'\n'
  if(process.argv.includes('--check'))assert(fs.readFileSync(p,'utf8')===value,'Run npm run build for '+p)
  else fs.writeFileSync(p,value)
 }
 console.log(catalog.plants.length+' plants, '+catalog.steps.length+' steps')
}
