# The cats along the foot of the J2 L12 deck: the lesson's own Louis Wain cats (licences in hour-kit/pinch), on the planks of the pier.
# python3 pinch-strip.py  ->  pinch/strip.png
import os
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); P = os.path.join(H, '..', '..', 'platform', 'assets', 'pinch', 'hour', 'game', 'a')
o = Image.new('RGBA', (1440, 240))
def put(n, x, h, flip=False, up=0):
    i = Image.open(os.path.join(P, n + '.webp')).convert('RGBA'); i = i.crop(i.getbbox()); i = i.resize((round(i.width * h / i.height), h), Image.LANCZOS)
    if flip: i = i.transpose(Image.FLIP_LEFT_RIGHT)
    o.alpha_composite(i, (x, 239 - h - up)); return x + i.width
x = 30
for n, h, gap in [('tuba', 200, 45), ('red', 190, 25), ('gold', 190, 25), ('pink', 190, 60), ('cello', 190, 60), ('throw', 205, 0)]: x = put(n, x, h) + gap
print(x, 'px'); os.makedirs(os.path.join(H, 'pinch'), exist_ok=True); o.save(os.path.join(H, 'pinch', 'strip.png'), optimize=True)
