# python3 cardpack.py <cards folder>[,<folder>] <out folder> <readers: A,B> <round> : help cards, four to a sheet, for two cold readers
import json,os,re,sys,subprocess,glob
F=sys.argv[1].split(',');O=os.path.abspath(sys.argv[2]);R=sys.argv[3].split(',');rd=sys.argv[4];only=sys.argv[5].split(',') if len(sys.argv)>5 else None
seen=set();K=[]
for f in F:
  for l in open(f+'/cards.jsonl'):
    c=json.loads(l);s=c['n'].split('-')[1]
    if s=='loop' or (s=='cake' and 'cards3' in f) or (only and s not in only):continue
    k=(s,re.sub(r'\d+','#',c['tip']),c['job'].split('\n')[0])
    if k in seen or not os.path.exists(f+'/'+c['n']+'.png'):continue
    seen.add(k);c['f']=f;c['s']=s;K.append(c)
order=['start','make','spit','laugh','drop','sneak','licked','inside','chase','scene','show','run','sticky','cake','climb','free']
K.sort(key=lambda c:order.index(c['s']))
N=max(1,round(len(K)/72));sz=-(-len(K)//N);sz+=(-sz)%4
P=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'help_prompt.txt')).read()
for i in range(0,len(K),sz):
  part=K[i:i+sz];n=i//sz+1;md=[];first=None
  for j,c in enumerate(part):
    md.append('## Card %d (sheet h%02d, picture %d of 4)\nJob line: %s\nHelp: %s\nButtons on the screen: %s\n'%(j+1,j//4+1,j%4+1,c['job'].replace('\n',' / '),c['tip'],', '.join(c['row']) or 'none'))
  for r in R:
    d='%s/help%s-%d-%s'%(O,rd,n,r);os.makedirs(d+'/sheets',exist_ok=True)
    open(d+'/CARDS.md','w').write('\n'.join(md));open(d+'/PROMPT.txt','w').write(P.replace('@@DIR@@',d).replace('@@N@@',str(len(part))))
    if first is None:
      for j in range(0,len(part),4):
        subprocess.run(['magick','montage','-font','/System/Library/Fonts/Helvetica.ttc']+[c['f']+'/'+c['n']+'.png' for c in part[j:j+4]]+['-tile','1x','-geometry','1100x+0+8',d+'/sheets/h%02d.png'%(j//4+1)],check=True)
      first=d
    else: subprocess.run('cp "%s"/sheets/*.png "%s"/sheets/'%(first,d),shell=True,check=True)
  print(n,len(part),[c['s'] for c in part][0],[c['s'] for c in part][-1])
