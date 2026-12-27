# Help-card packets for two cold readers, from the true pictures tools/cards.js takes.
# python3 cardpack.py <cards folder> <round> [older cards.json to leave out cards already read]
import sys, os, json, glob, re, tempfile
from PIL import Image
C, RND = sys.argv[1], sys.argv[2]
L = os.environ.get('OUT') or tempfile.mkdtemp(prefix='packet-cards-'); print('packets in', L)  # never inside the repo
K = open(os.path.expanduser('~/Desktop/Claude Work/KS3 DT Platform/NEXT3_DESIGN_22DEC/kit/helppacket.py')).read()
P = re.search(r"PROMPT = '''(.*?)'''", K, re.S).group(1)
def sw(a, b):
    global P; assert P.count(a) == 1, a; P = P.replace(a, b)
sw('sheets/h01.png, h02.png ...: the screen for each card with the help open, four to a sheet, top to bottom.', 'sheets/h01.png, h02.png ...: the screen for each card with the help open, four to a sheet, top to bottom. These are moving games: the picture was taken the moment that help was true.')
P = re.sub(r'On each picture: .*?\n', 'On each picture: the big dark words at the top left are her job line. The ORANGE box is the help. An orange ring, when there is one, marks where to click or look. While the help is open the game slows down.\n', P, count=1)
P = re.sub(r'Where a card says "after a wrong answer".*?\n', '', P, count=1)
old = set(json.load(open(sys.argv[3]))) if len(sys.argv) > 3 else set()
seen, cs = set(old), []
order = ['start', 'run1', 'keep1', 'run2', 'goose', 'keep2']
fs = [json.load(open(f)) for f in sorted(glob.glob(C + '/*.json'))]
fs.sort(key=lambda d: (order.index(d['game']) if d['game'] in order else 9, d['game']))
for d in fs:
    if d['key'] in seen: continue
    seen.add(d['key']); cs.append(d)
json.dump(sorted(seen), open(os.path.join(L, 'reads-cards%s.json' % RND), 'w'))
size = 46; groups = [cs[i:i + size] for i in range(0, len(cs), size)]
WHO = 'A Year 8 girl, 11 or 12, on a school PC with a keyboard and a mouse. She is not a strong reader.'
for gi, g in enumerate(groups):
    for r in 'AB':
        d = os.path.join(L, 'cold-reads', 'help%s-%d-%s' % (RND, gi + 1, r)); sh = os.path.join(d, 'sheets'); os.makedirs(sh, exist_ok=True)
        assert not os.listdir(sh), 'folder already used: ' + d
        out = ['# Help cards: %d' % len(g), '']
        for i, c in enumerate(g):
            out += ['## Card %d (sheet h%02d, picture %d of 4)' % (i + 1, i // 4 + 1, i % 4 + 1), 'Job line: ' + c['job'], 'Help steps: 1. ' + c['tip'], 'Ring on: ' + (c['on'] or '(no ring)'), '']
        open(d + '/CARDS.md', 'w').write('\n'.join(out)); open(d + '/PROMPT.txt', 'w').write(P.format(dir=d, who=WHO, n=len(g)))
        json.dump([c['pic'] for c in g], open(d + '/pics.json', 'w'))
        for i in range(0, len(g), 4):
            ims = [Image.open(C + '/' + c['pic']).convert('RGB') for c in g[i:i + 4]]; w = 1200
            ims = [im.resize((w, int(im.height * w / im.width))) for im in ims]
            s = Image.new('RGB', (w, sum(im.height + 6 for im in ims)), (255, 0, 255)); y = 0
            for im in ims: s.paste(im, (0, y)); y += im.height + 6
            s.save(sh + '/h%02d.png' % (i // 4 + 1))
        print(d, len(g))
