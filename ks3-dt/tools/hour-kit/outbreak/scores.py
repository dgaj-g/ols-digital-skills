# python3 scores.py <record folder>: the score each extra gave the walks
import json,glob,re,sys
o={}
for f in sorted(glob.glob(sys.argv[1]+'/x-*.json')):
    d=json.load(open(f));b=[int(m.group(1)) for s in d['states'] for m in [re.search(r'Your best is (\d+)',s['sub']+' '+s['job'])] if m]
    p,rest=d['name'].split(' ',1);o.setdefault(p,[]).append(rest.split()[0]+(' losing' if 'losing' in rest else '')+' '+str(max(b) if b else None))
for k,v in o.items(): print(k,' | '.join(v))
