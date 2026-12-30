# python3 tools/cardpack.py <out folder> <A,B> <rec>:<cards> ... : every different help card, four to a sheet, for cold readers
import json,os,re,sys,subprocess
O=os.path.abspath(sys.argv[1]);R=sys.argv[2].split(',');SRC=[a.split(':') for a in sys.argv[3:]]
ORDER='start street chop dare scary beat words mine poster duel trailer xscary xdare xtrailer xbeat xduel'.split()
def size(p): return subprocess.run(['magick','identify','-format','%w %h',p],capture_output=True,text=True).stdout.split()
K=[];seen=set()
for p in ORDER:
  for m in ('help','lose'):
    src=None
    for rec,cards in SRC:
      f='%s/%s_%s_01.jpg'%(cards,p,m)
      if os.path.exists(f): src=(rec,cards,f)
    if not src: print('none',p,m);continue
    w,h=map(int,size(src[2]));H=520 if h/w>.33 else 379
    st=json.load(open('%s/%s_%s_1366x%d.json'%(src[0],p,m,H)))['states']
    for i,c in enumerate(st):
      f='%s/%s_%s_%02d.jpg'%(src[1],p,m,i+1);k=(p.lstrip('x'),re.sub(r'\d+','#',c.get('tip') or ''))
      if k in seen or not os.path.exists(f) or not c.get('tip'):continue
      seen.add(k);K.append((p,f,c))
P=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'help_prompt.txt')).read()
N=max(1,round(len(K)/64));sz=-(-len(K)//N);sz+=(-sz)%4;ps=[]
for i in range(0,len(K),sz):
  part=K[i:i+sz];n=i//sz+1;md=[]
  for j,(p,f,c) in enumerate(part):
    md.append('## Card %d (sheet h%02d, picture %d of 4), part: %s\nJob line: %s\nHelp: %s\nButtons on the screen: %s\n'%(j+1,j//4+1,j%4+1,p,(c['job']+' / '+(c.get('sub') or '')).strip(' /'),c['tip'],', '.join(map(str,c['row'])) or 'none'))
  for r in R:
    d='%s/help-%d-%s'%(O,n,r);os.makedirs(d+'/sheets',exist_ok=True);open(d+'/CARDS.md','w').write('\n'.join(md));open(d+'/PROMPT.txt','w').write(P.replace('@@DIR@@',d).replace('@@N@@',str(len(part))))
    for j in range(0,len(part),4):
      ps.append(subprocess.Popen(['magick','montage','-font','/System/Library/Fonts/Helvetica.ttc']+[x[1] for x in part[j:j+4]]+['-tile','1x','-geometry','1100x+4+6','-quality','82','%s/sheets/h%02d.jpg'%(d,j//4+1)]))
      if len(ps)%6==0:[q.wait() for q in ps]
[q.wait() for q in ps];print(len(K),'cards',sz,'each')
