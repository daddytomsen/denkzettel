"""Zeichnet das App-Symbol: ein Zettel mit Knoten im Zipfel, darunter das Mäanderband. Braucht Pillow."""
import os
from PIL import Image, ImageDraw
S = 2048; OR, TI, WE = '#e8933a', '#26130a', '#fff3e2'
im = Image.new('RGB', (S, S), OR); d = ImageDraw.Draw(im); k = S / 100
P = lambda *p: [(x * k, y * k) for x, y in p]
# Zettel
d.polygon(P((25, 17), (75, 17), (75, 50), (63, 66), (25, 66)), fill=WE, outline=TI)
d.line(P((25, 17), (75, 17), (75, 50), (63, 66), (25, 66), (25, 17), (75, 17)), fill=TI, width=int(2.4 * k), joint='curve')
d.polygon(P((63, 66), (63, 50), (75, 50)), fill=TI)
# Drei Punkte: der Gedanke geht weiter
for x in (36, 48.5, 61): d.ellipse(P((x - 3.4, 34), (x + 3.4, 40.8)), fill=TI)
# Mäander
for i in range(6):
    x = 14 + i * 12
    d.line(P((x, 88), (x, 76.5), (x + 9, 76.5), (x + 9, 84.5), (x + 3.7, 84.5), (x + 3.7, 80.6), (x + 6.2, 80.6)), fill=TI, width=int(1.9 * k))
    d.line(P((x - .95, 88), (x + 12.9, 88)), fill=TI, width=int(1.9 * k))
Z = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'icons')
for n, g in (('icon-512', 512), ('icon-192', 192), ('apple-touch-icon', 180)): im.resize((g, g), Image.LANCZOS).save(f'{Z}/{n}.png', optimize=True)
