#!/usr/bin/env python3
"""deck_motion.py: the moving slides of a deck, read from PowerPoint's own animations (31 Dec 2026).
A slide is a MOVING slide when anything on it travels, leaves, or comes in part way through a click.
Each moving slide becomes a stack of see-through pictures (layers) and a timeline that the slide viewer plays.
  deck_motion.py map   deck.pptx                      {"42": 5, ...} moving slides and their clicks
  deck_motion.py auto  deck.pptx                      the slides that play by themselves, and the wait in ms after each part
  deck_motion.py time  deck.pptx slide                the timeline of one slide
  deck_motion.py json  deck.pptx                      the timeline of every moving slide, layer by layer (gate G15)
  deck_motion.py pages deck.pptx out.pptx [slides]    a deck with every layer on a page of its own, on black and on white
  deck_motion.py cut   deck.pptx pages.pdf outdir [slides]   outdir/m/NN-L.webp, outdir/m/NN.json, outdir/NN.webp, outdir/NN-k.webp
The pictures at rest are put together from the same layers, so a movement always ends exactly on the picture."""
import copy, json, os, re, subprocess, sys, tempfile, zipfile
from concurrent.futures import ThreadPoolExecutor
from lxml import etree
P = '{http://schemas.openxmlformats.org/presentationml/2006/main}'
A = '{http://schemas.openxmlformats.org/drawingml/2006/main}'
R = '{http://schemas.openxmlformats.org/officeDocument/2006/relationships}'
PR = '{http://schemas.openxmlformats.org/package/2006/relationships}'
SHAPES = {P + t for t in ('sp', 'pic', 'cxnSp', 'grpSp', 'graphicFrame')}
W, H = 1280, 720


def slide_files(z):
    """the slides in the order they are shown"""
    rel = {r.get('Id'): r.get('Target') for r in etree.fromstring(z.read('ppt/_rels/presentation.xml.rels'))}
    pres = etree.fromstring(z.read('ppt/presentation.xml'))
    return ['ppt/' + rel[s.get(R + 'id')].lstrip('/').replace('ppt/', '') for s in pres.iter(P + 'sldId')]


def effects(root):
    """[{c, t, d, k: in|out|move, sp, pts, a, b}] with times in ms"""
    out = []
    main = [c for c in root.iter(P + 'cTn') if c.get('nodeType') == 'mainSeq']
    if not main: return out
    for c, par in enumerate(main[0].find(P + 'childTnLst'), 1):
        for n in par.iter(P + 'cTn'):
            cls = n.get('presetClass')
            if cls is None: continue
            t, up = 0, n   # a delay counts from the start of its click: add up every delay above it
            while up is not None and up is not par:
                if up.tag == P + 'cTn':
                    d = up.find(P + 'stCondLst/' + P + 'cond').get('delay'); t += 0 if d == 'indefinite' else int(d)
                up = up.getparent()
            sp = {x.get('spid') for x in n.iter(P + 'spTgt')}; assert len(sp) == 1, sp
            assert next(n.iter(P + 'txEl'), None) is None, 'an effect on part of a text box is not supported'
            e = dict(c=c, t=t, sp=sp.pop())
            if cls == 'path':
                mo = next(n.iter(P + 'animMotion')); path = mo.get('path')
                assert re.fullmatch(r'M [-\d. ]+( L [-\d. ]+)+ ?E?', path.strip()), f'path not supported: {path}'
                v = [float(q) for q in re.findall(r'-?\d+(?:\.\d+)?', path)]
                e.update(k='move', d=int(mo.find(P + 'cBhvr/' + P + 'cTn').get('dur')), pts=[v[i:i + 2] for i in range(0, len(v), 2)], a=int(n.get('accel', 0)) / 1e5, b=int(n.get('decel', 0)) / 1e5)
            elif cls in ('entr', 'exit'):
                fx = next(n.iter(P + 'animEffect'), None); assert fx is None or fx.get('filter') == 'fade', fx.get('filter')
                assert next(n.iter(P + 'anim'), None) is None, 'only appear and fade are supported'
                e.update(k='in' if cls == 'entr' else 'out', d=int(fx.find(P + 'cBhvr/' + P + 'cTn').get('dur')) if fx is not None else 0)
            else: raise AssertionError(f'{cls} effects are not supported')
            out.append(e)
    return out


def auto(root):
    """True if the first part starts by itself in PowerPoint (After Previous): the platform then plays the whole slide through"""
    main = [c for c in root.iter(P + 'cTn') if c.get('nodeType') == 'mainSeq']
    if not main: return False
    first = main[0].find(P + 'childTnLst')[0].find(P + 'cTn/' + P + 'stCondLst')
    return any(c.get('evt') == 'onBegin' for c in first)


def holds(root):
    """ms to wait after each part so that its words can be read: 1 second and 0.3 of a second a word"""
    words = {}
    for s in root.iter(*SHAPES):
        t = ' '.join(''.join(r.text or '' for r in p.iter(A + 't')) for p in s.iter(A + 'p'))
        words[next(s.iter(P + 'cNvPr')).get('id')] = len(re.findall(r"[^\W_][\w’'-]+", t))
    fx = effects(root); out = []
    for c in range(1, max(e['c'] for e in fx) + 1):
        gone = {e['sp'] for e in fx if e['c'] == c and e['k'] == 'out'}
        n = sum(words.get(sp, 0) for sp in {e['sp'] for e in fx if e['c'] == c and e['k'] == 'in'} - gone)
        out.append(min(1000 + 300 * n, 8000))
    return out


def moving(root):
    return any(e['k'] != 'in' or e['t'] > 0 for e in effects(root))


def layers(root):
    """[{ids, fx}] from back to front. Neighbours that do the same things share a layer."""
    fx = {}
    for e in effects(root): fx.setdefault(e.pop('sp'), []).append(e)
    out = [dict(ids=[], fx=[])]
    for s in root.find(P + 'cSld/' + P + 'spTree'):
        if s.tag not in SHAPES: assert s.tag in (P + 'nvGrpSpPr', P + 'grpSpPr'), s.tag; continue
        i = next(s.iter(P + 'cNvPr')).get('id'); f = sorted(fx.pop(i, []), key=lambda e: (e['c'], e['t'], e['k'] != 'in'))
        if f != out[-1]['fx']: out.append(dict(ids=[], fx=f))
        out[-1]['ids'].append(i)
    assert not fx, f'effects on shapes inside a group, or on no shape: {list(fx)}'
    for l in out:
        k = [e['k'] for e in l['fx']]; assert 'in' not in k or k[0] == 'in', 'moves or leaves before it appears'
    return out


def state(l, c):
    """(showing, x, y) of a layer at rest after c clicks; x and y in slide widths and heights"""
    on, x, y = not (l['fx'] and l['fx'][0]['k'] == 'in'), 0, 0
    for e in l['fx']:
        if e['c'] > c: break
        if e['k'] == 'move': x, y = e['pts'][-1]
        else: on = e['k'] == 'in'
    return on, x, y


def find(z, only=None):
    out = {}
    for n, f in enumerate(slide_files(z), 1):
        if only and n not in only: continue
        root = etree.fromstring(z.read(f))
        if moving(root): out[n] = (f, root)
    return out


def pages(src, dst, only=None):
    z = zipfile.ZipFile(src); mv = find(z, only); files = {n: z.read(n) for n in z.namelist()}
    drop = [n for n in files if re.match(r'ppt/(slides|notesSlides|comments)/', n)]
    ct = etree.fromstring(files['[Content_Types].xml']); pres = etree.fromstring(files['ppt/presentation.xml']); prel = etree.fromstring(files['ppt/_rels/presentation.xml.rels'])
    for n in drop: files.pop(n)
    for o in list(ct):
        if (o.get('PartName') or '').lstrip('/') in drop: ct.remove(o)
    for r in list(prel):
        if r.get('Type').endswith('/slide'): prel.remove(r)
    for e in list(pres.iter(P + 'extLst')):  # sections name slides that are gone
        if e.getparent() is pres: pres.remove(e)
    lst = pres.find(P + 'sldIdLst'); [lst.remove(s) for s in list(lst)]
    num = 0
    def add(f, root):
        nonlocal num
        num += 1; name = f'ppt/slides/slide{num}.xml'
        files[name] = etree.tostring(root, xml_declaration=True, encoding='UTF-8', standalone=True)
        rel = etree.fromstring(z.read(f.replace('slides/', 'slides/_rels/') + '.rels'))
        for r in list(rel):
            if r.get('Type').endswith(('/notesSlide', '/comments')): rel.remove(r)
        files[f'ppt/slides/_rels/slide{num}.xml.rels'] = etree.tostring(rel, xml_declaration=True, encoding='UTF-8', standalone=True)
        etree.SubElement(ct, ct.tag.replace('Types', 'Override'), PartName='/' + name, ContentType='application/vnd.openxmlformats-officedocument.presentationml.slide+xml')
        etree.SubElement(prel, PR + 'Relationship', Id=f'rIdM{num}', Type='http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide', Target=f'slides/slide{num}.xml')
        etree.SubElement(lst, P + 'sldId', {'id': str(3000 + num), R + 'id': f'rIdM{num}'})
    for n, (f, root) in mv.items():
        for t in root.findall(P + 'timing') + root.findall(P + 'transition'): root.remove(t)
        for t in root.iter(A + 'fld'):   # the slide number as plain text: on these pages PowerPoint would count the pages instead
            if t.get('type') == 'slidenum': t.tag = A + 'r'; t.attrib.clear(); t.find(A + 't').text = str(n)
        add(f, root)   # the whole slide, to compare with
        # layers() needs the animations, so read them again from the source
        for i, l in enumerate(layers(etree.fromstring(z.read(f)))):
            for bg in ([None] if i == 0 else ['000000', 'FFFFFF']):
                r = copy.deepcopy(root); tree = r.find(P + 'cSld/' + P + 'spTree')
                for s in [s for s in tree if s.tag in SHAPES]:
                    if next(s.iter(P + 'cNvPr')).get('id') not in l['ids']: tree.remove(s)
                if bg:
                    r.set('showMasterSp', '0'); cs = r.find(P + 'cSld'); old = cs.find(P + 'bg')
                    if old is not None: cs.remove(old)
                    cs.insert(0, etree.fromstring(f'<p:bg xmlns:p="{P[1:-1]}" xmlns:a="{A[1:-1]}"><p:bgPr><a:solidFill><a:srgbClr val="{bg}"/></a:solidFill><a:effectLst/></p:bgPr></p:bg>'))
                    # the slide number and other placeholders belong to the bottom layer
                add(f, r)
    files['[Content_Types].xml'] = etree.tostring(ct, xml_declaration=True, encoding='UTF-8', standalone=True)
    files['ppt/presentation.xml'] = etree.tostring(pres, xml_declaration=True, encoding='UTF-8', standalone=True)
    files['ppt/_rels/presentation.xml.rels'] = etree.tostring(prel, xml_declaration=True, encoding='UTF-8', standalone=True)
    with zipfile.ZipFile(dst, 'w', zipfile.ZIP_DEFLATED) as o:
        for n, d in files.items(): o.writestr(n, d)
    return num


def compose(ls, pics, c):
    from PIL import Image
    im = pics[0].convert('RGBA')
    for l, p in zip(ls[1:], pics[1:]):
        on, x, y = state(l, c)
        if not on or p is None: continue
        top = Image.new('RGBA', im.size); top.paste(p, (round(x * W), round(y * H))); im = Image.alpha_composite(im, top)
    return im.convert('RGB')


def cut(src, pdf, out, only=None):
    import numpy as np
    from PIL import Image
    z = zipfile.ZipFile(src); mv = find(z); tmp = tempfile.mkdtemp(); os.makedirs(out + '/m', exist_ok=True)
    plan, pg = {}, 0
    for n, (f, root) in mv.items():
        ls = layers(root); plan[n] = (ls, pg + 1); pg += 2 * len(ls)
    # the PDF holds every moving slide, or only the ones asked for; its page count says which, and anything else is refused
    have = int(re.search(r'Pages:\s+(\d+)', subprocess.run(['pdfinfo', pdf], capture_output=True, text=True, check=True).stdout)[1])
    if only and have != pg:
        pg = 0; plan = {n: v for n, v in plan.items() if n in only}
        for n, (ls, _) in plan.items(): plan[n] = (ls, pg + 1); pg += 2 * len(ls)
    assert have == pg, f'the PDF has {have} pages, the layers need {pg}'
    if only: plan = {n: v for n, v in plan.items() if n in only}
    size = 24
    def ras(a): subprocess.run(['pdftoppm', '-f', str(a), '-l', str(min(a + size - 1, pg)), '-scale-to-x', str(W), '-scale-to-y', str(H), '-png', pdf, f'{tmp}/p'], check=True)
    with ThreadPoolExecutor(5) as ex: list(ex.map(ras, range(1, pg + 1, size)))
    got = {int(re.search(r'-(\d+)\.png', f)[1]): f'{tmp}/{f}' for f in os.listdir(tmp)}; assert len(got) == pg, (len(got), pg)
    jobs, rep = [], {}
    def webp(im, to):
        t = f'{tmp}/{len(jobs)}.w.png'; im.save(t); jobs.append(['cwebp', '-quiet', '-q', '72', '-alpha_q', '90', '-m', '5', t, '-o', to])
    for n, (ls, first) in plan.items():
        full = Image.open(got[first]).convert('RGB'); pics = [Image.open(got[first + 1]).convert('RGB')]; js = []; boxes = [(0, 0, W, H)]
        for i in range(1, len(ls)):
            b, w = (np.asarray(Image.open(got[first + 2 * i + j]).convert('RGB')).astype(np.float32) for j in (0, 1))
            al = np.clip(255 - (w - b).mean(axis=2), 0, 255); al[al < 2] = 0
            rgb = np.where(al[..., None] > 0, np.clip(b * 255 / np.maximum(al, 1)[..., None], 0, 255), 0)
            p = Image.fromarray(np.dstack([rgb, al]).round().astype(np.uint8), 'RGBA'); box = p.getchannel('A').getbbox()
            pics.append(p); boxes.append(box)
        for f in os.listdir(out + '/m'):
            if re.fullmatch(rf'{n:02d}(-\d+\.webp|\.json)', f): os.remove(f'{out}/m/{f}')
        kc = max(e['c'] for l in ls for e in l['fx'])
        for i, (l, p, b) in enumerate(zip(ls, pics, boxes)):
            if b is None: assert not l['fx'], f'slide {n}: a moving layer is empty'; continue
            webp(p if i == 0 else p.crop(b), f'{out}/m/{n:02d}-{i}.webp')
            js.append(dict(i=i, box=[round(v, 4) for v in (b[0] / W * 100, b[1] / H * 100, (b[2] - b[0]) / W * 100, (b[3] - b[1]) / H * 100)], fx=l['fx']))
        json.dump(dict(clicks=kc, **(dict(auto=True, hold=holds(mv[n][1])) if auto(mv[n][1]) else {}), layers=js), open(f'{out}/m/{n:02d}.json', 'w'), separators=(',', ':'))
        for c in range(kc + 1): webp(compose(ls, pics, c), f'{out}/{n:02d}' + ('' if c == kc else f'-{c}') + '.webp')
        # every layer at home and showing must be the slide as PowerPoint draws it
        home = [dict(l, fx=[]) for l in ls]; d = np.abs(np.asarray(compose(home, pics, 0)).astype(int) - np.asarray(full).astype(int)).max(axis=2); rep[n] = int((d > 24).sum())
        full.save(f'{tmp}/full{n}.png'); compose(home, pics, 0).save(f'{tmp}/home{n}.png')
    with ThreadPoolExecutor(6) as ex: list(ex.map(lambda j: subprocess.run(j, check=True), jobs))
    print('pixels that differ from PowerPoint:', rep, '| layers:', {n: len(p[0]) for n, p in plan.items()}, '|', tmp)
    assert max(rep.values()) < 200, 'the layers do not add up to the slide'


if __name__ == '__main__':
    cmd, src, *a = sys.argv[1:]; nums = lambda s: set(map(int, s.split(',')))
    if cmd == 'map': print(json.dumps({str(n): max(e['c'] for e in effects(r)) for n, (_f, r) in find(zipfile.ZipFile(src)).items()}))
    elif cmd == 'json': print(json.dumps({str(n): [l['fx'] for l in layers(r)] for n, (_f, r) in find(zipfile.ZipFile(src)).items()}))
    elif cmd == 'auto': print(json.dumps({str(n): holds(r) for n, (_f, r) in find(zipfile.ZipFile(src)).items() if auto(r)}))
    elif cmd == 'time':
        for l in layers(find(zipfile.ZipFile(src), {int(a[0])})[int(a[0])][1]): print(len(l['ids']), json.dumps(l['fx']))
    elif cmd == 'pages': print(pages(src, a[0], nums(a[1]) if len(a) > 1 else None), 'pages')
    elif cmd == 'cut': cut(src, a[0], a[1], nums(a[2]) if len(a) > 2 else None)
