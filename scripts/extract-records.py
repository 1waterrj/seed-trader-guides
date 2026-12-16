"""Rebuild the initial factual extracts offline. Requires Python 3.10+ and Poppler.
Pass a folder of PDFs named by manifest key (e.g. csu-2021.pdf) and an empty output folder.
Compare generated TSVs to reviewed files before applying changes.
"""
import json, re, subprocess, sys, hashlib
from pathlib import Path

folder,out=map(Path,sys.argv[1:])
out.mkdir(exist_ok=True)
manifest=json.loads(Path('records/sources.json').read_text())
reports={}
for key,source in manifest.items():
 pdf=folder/(key+'.pdf')
 if hashlib.sha256(pdf.read_bytes()).hexdigest()!=source['sha256']:
  raise ValueError('Unexpected report revision '+key)
 reports[key]=subprocess.check_output(['pdftotext','-layout',str(pdf),'-'],encoding='utf-8').split('\f')

data=[]
for year in range(2021,2026):
 pages=reports['csu-'+str(year)]
 for i,p in enumerate(pages,1):
  if 'Ratings and Evaluation Day Comments' not in p:continue
  lines=p.splitlines()
  h=next((l for l in lines if 'Genus' in l and 'Cultivar' in l and 'Company' in l),None)
  if not h:continue
  for j,l in enumerate(lines):
   m=re.search(r'\b(Sun|Shade)\s*[-–]?\s*(Cutting|Seed|C|S)\s+[1-5]\.\d+',l,re.I)
   if not m:continue
   a,b=h.index('Cultivar'),h.index('Company')
   parts=[l]
   for more in lines[j+1:j+4]:
    if more[72:100].strip() or not more[:b].strip() or more.startswith('*'):break
    parts.append(more)
   def field(start,end):return ' '.join(' '.join(x[start:end] for x in parts).split())
   if any(x[a-1:a].strip() or x[b-1:b].strip() for x in parts):continue
   group,name=field(0,a),field(a,b)
   if not re.fullmatch('[A-Z][a-z]+',group.split(' ')[0]) or not name or group.startswith(('Comb','Mix','Multi','Planter')) or re.search('[ÃÄ˜]|^[-*]',name):continue
   mode='Ground' if 'Ground' in lines[0] else 'Container' if 'Container' in lines[0] else None
   if not mode:continue
   data.append([group,name,m[1].title(),'Seed' if m[2].lower().startswith('s') else 'Cutting',year,i,mode])

obs=[]
for group,name,light,method,year,page,bed in data:
 obs.append((f'csu-{year}',page,group,name,method,bed,light))
def dump(path,cols,rows):
 rows=sorted(set(rows))
 print(path,len(rows))
 with open(out/path,'w') as f:
  print(cols,file=f)
  for row in rows:print(*row,sep='\t',file=f)
dump('trials.tsv','source\tpage\tplant\tentry\tpropagation\tsetting\tlight',obs)
rows=[]
for key in [k.split('-')[1] for k in manifest if k.startswith('nass-')]:
 if int(key) not in [35,36,37,38,4,8,9,13,14,18,20,22,24]:continue
 table=0
 for page,s in enumerate(reports['nass-'+key],1):
  lines=s.splitlines()
  for i,line in enumerate(lines):
   h=re.match(r'\s*Table (\d+)\.',line)
   if h:table=int(h[1])
   if table in (19,20):continue
   m=re.match(r'\s*([A-Za-z].*?)\s*\.{2,}\s*(?:operations\s+)?([0-9][0-9,]*)\s',line)
   if not m:continue
   name=' '.join(m[1].split())
   if name in ['limas (cwt)','oil) (see text)','zucchini) (see text)','seed (tons) (see text)','hybrids','marionberries)','Navel','usage) (pounds) (see text)']:
    name=' '.join(lines[i-1].split())+' '+name
   if re.search('total|^other |^all |^any |^less |^under |^number |^value |^land in|^field and grass|^vegetables harvested|^noncitrus|^berries, all|^citrus fruit|^nuts, all|^combination|^live christmas|^dried flowers|^herbs,|^broccoli, cabbage|^coniferous evergreens|^blueberries, wild|^plants$|^spring flowering|^or patio|^dry equivalent|^greenchop|^mixtures|^carnations|^kale \\(|^maple, other',name,re.I):continue
   if name[0].islower() or name.count('(')!=name.count(')'):continue
   rows.append(('nass-'+key,page,table,name,int(m[2].replace(',',''))))
dump('census.tsv','source\tpage\ttable\tlabel\toperations',rows)
