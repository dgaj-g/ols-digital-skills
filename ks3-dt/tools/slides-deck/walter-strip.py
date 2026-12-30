# The dogs along the foot of the J1 L11 deck: the lesson's own cut-out photographs (licences in hour-kit/walter/SOURCES.md), stood in a row beside a yellow board.
# python3 walter-strip.py  ->  walter/strip.png
import os
from PIL import Image, ImageDraw
H = os.path.dirname(os.path.abspath(__file__)); P = os.path.join(H, '..', '..', 'platform', 'assets', 'walter', 'hour', 'game', 'pics')
o = Image.new('RGBA', (1440, 240)); d = ImageDraw.Draw(o)
def put(n, x, h, flip=False):
    i = Image.open(os.path.join(P, n + '.webp')).convert('RGBA'); i = i.crop(i.getbbox()); i = i.resize((round(i.width * h / i.height), h), Image.LANCZOS)
    if flip: i = i.transpose(Image.FLIP_LEFT_RIGHT)
    o.alpha_composite(i, (x, 236 - h)); return x + i.width
x = 30
for n, h, f in [('labrador-cut', 150, 0), ('collie-cut', 140, 0), ('spaniel-cut', 120, 0), ('fluffy-sit-cut', 125, 0), ('boxer-cut', 150, 0), ('beagle-cut', 130, 0)]: x = put(n, x, h, f) + 34
bx = 1130
for px in (bx + 40, bx + 230): d.rectangle([px, 150, px + 12, 240], fill='#2B3A67')
d.rounded_rectangle([bx, 4, bx + 282, 158], 8, fill='#2B3A67'); d.rectangle([bx + 8, 12, bx + 274, 150], fill='#FFD166')
i = Image.open(os.path.join(P, 'star-close-cut.webp')).convert('RGBA'); i = i.crop(i.getbbox()); i = i.resize((round(i.width * 134 / i.height), 134), Image.LANCZOS); o.alpha_composite(i, (bx + 141 - i.width // 2, 16))
o.save(os.path.join(H, 'walter', 'strip.png'), optimize=True); print(x, 'px of dogs')
