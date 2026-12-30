# The guests along the foot of the J2 L11 deck: the lesson's own paper cut-outs (licences in hour-kit/gert), walking to Gert.
# python3 gert-strip.py  ->  gert/strip.png
import os
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); P = os.path.join(H, '..', '..', 'platform', 'assets', 'gert', 'hour', 'game', 'a')
o = Image.new('RGBA', (1440, 240))
def put(n, x, h, flip=False, up=0):
    i = Image.open(os.path.join(P, n + '.webp')).convert('RGBA'); i = i.crop(i.getbbox()); i = i.resize((round(i.width * h / i.height), h), Image.LANCZOS)
    if flip: i = i.transpose(Image.FLIP_LEFT_RIGHT)
    o.alpha_composite(i, (x, 239 - h - up)); return x + i.width
x = 40
for n, h, gap in [('ball1', 160, 60), ('beauty', 175, 55), ('bear', 190, 60), ('rags', 145, 55), ('giant', 230, 60), ('cat', 95, 70), ('gert', 190, 0)]: x = put(n, x, h) + gap
print(x, 'px'); os.makedirs(os.path.join(H, 'gert'), exist_ok=True); o.save(os.path.join(H, 'gert', 'strip.png'), optimize=True)
