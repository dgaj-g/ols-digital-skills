# The cast along the foot of the J1 L12 deck: the comic's own cut-out pictures (licences in hour-kit/zadie), walking left to right.
# python3 zadie-strip.py  ->  zadie/strip.png
import os
from PIL import Image, ImageDraw
H = os.path.dirname(os.path.abspath(__file__)); P = os.path.join(H, '..', '..', 'platform', 'assets', 'zadie', 'hour', 'game', 'a')
o = Image.new('RGBA', (1440, 240))
def put(n, x, h, flip=False, up=0):
    i = Image.open(os.path.join(P, n + '.png')).convert('RGBA'); i = i.crop(i.getbbox()); i = i.resize((round(i.width * h / i.height), h), Image.LANCZOS)
    if flip: i = i.transpose(Image.FLIP_LEFT_RIGHT)
    o.alpha_composite(i, (x, 238 - h - up)); return x + i.width
x = 40
for n, h, gap in [('snail', 70, 50), ('crocodile', 110, 50), ('hippo', 130, 50), ('octopus', 130, 60), ('swan', 140, 60)]: x = put(n, x, h) + gap
z = x + 20; put('z-walk', z, 182)
b = Image.new('RGBA', (240, 240)); d = ImageDraw.Draw(b)   # Kevin's bowl, drawn as the comic draws it, at four times the size
d.ellipse([12, 12, 228, 228], fill='#FFFFFF', outline='#17151F', width=11); d.chord([20, 20, 220, 220], 8, 172, fill='#8FDFF5'); d.rectangle([52, 8, 188, 30], fill='#FFFFFF', outline='#17151F', width=9)
k = Image.open(os.path.join(P, 'goldfish.png')).convert('RGBA'); k = k.crop(k.getbbox()); k = k.resize((116, round(k.height * 116 / k.width)), Image.LANCZOS); b.alpha_composite(k, (62, 150 - k.height // 2))
b = b.resize((58, 58), Image.LANCZOS); o.alpha_composite(b, (z + 6, 2)); print(x, 'px')
os.makedirs(os.path.join(H, 'zadie'), exist_ok=True); o.save(os.path.join(H, 'zadie', 'strip.png'), optimize=True)
