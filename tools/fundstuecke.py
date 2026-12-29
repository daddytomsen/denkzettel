"""Schneidet die Fundstücke (Originale in bilder/eingang/fundstuecke/) auf 1080x1350 zu und
trennt bei einigen Vorder- und Hintergrund für die Tiefenbewegung. Braucht Pillow und numpy."""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
Image.MAX_IMAGE_PIXELS = None
W, H = 1080, 1350
WURZEL = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'bilder')
# id: (links, oben, Breite) im Original, Höhe folgt aus 4:5. Umriss des Vordergrunds in fertigen Pixeln.
SCHNITT = {
    'stoa-01': (480, 112, 985), 'stoa-04': (330, 110, 2880), 'stoa-06': (1400, 45, 1980), 'zitat-02': (520, 60, 2920),
    'zitat-03': (60, 80, 2950), 'zitat-04': (1050, 335, 1300), 'zitat-05': (850, 50, 2730), 'zitat-07': (90, 520, 2510),
}
UMRISS = {
    'stoa-06': [(-20, 1370), (-20, 900), (80, 880), (85, 700), (85, 500), (130, 420), (130, 300), (230, 180), (400, 118), (620, 108), (800, 145),
                (940, 245), (1010, 370), (1035, 520), (1012, 660), (965, 735), (1100, 750), (1100, 1370)],
    'zitat-02': [(-20, 1370), (-20, 955), (95, 950), (105, 700), (175, 480), (290, 345), (520, 305), (535, 190), (620, 140), (750, 145), (865, 230),
                 (895, 340), (870, 440), (855, 540), (800, 620), (770, 700), (830, 900), (1100, 955), (1100, 1370)],
    'zitat-03': [(-20, 1370), (-20, 860), (90, 750), (105, 600), (125, 560), (135, 420), (230, 395), (325, 440), (335, 540), (480, 600), (560, 780),
                 (580, 825), (700, 845), (840, 1000), (875, 1030), (875, 820), (950, 725), (1100, 775), (1100, 1370)],
}

def zuschnitt(i):
    x, y, b = SCHNITT[i]
    im = Image.open(f'{WURZEL}/eingang/fundstuecke/{i}.jpg').convert('RGB')
    im = im.crop((x, y, x + b, y + b * 5 // 4)).resize((W, H), Image.LANCZOS)
    return im.filter(ImageFilter.GaussianBlur(.8)) if i == 'zitat-04' else im   # Kupferstich: feinste Linien beruhigen

def kasten(x, r):
    """Weichzeichner mit Kommazahlen (Pillow kann hier nur 8 Bit)."""
    for achse in (0, 1):
        c = np.cumsum(np.pad(x, [(r + 1, r) if a == achse else (0, 0) for a in range(3)], mode='edge'), axis=achse)
        n = x.shape[achse]; x = (np.take(c, np.arange(n) + 2 * r + 1, achse) - np.take(c, np.arange(n), achse)) / (2 * r + 1)
    return x

def ebenen(im, punkte, weich=9):
    m = Image.new('L', (W, H)); ImageDraw.Draw(m).polygon(punkte, fill=255)
    vorn = im.convert('RGBA'); vorn.putalpha(m.filter(ImageFilter.GaussianBlur(weich)))
    # Hintergrund: Motiv von außen nach innen mit umliegender Farbe füllen (grob nach fein).
    loch = np.asarray(m.filter(ImageFilter.MaxFilter(25)), float)[..., None] / 255
    a = np.asarray(im, float); aus = a.copy()
    for r in (160, 80, 40, 20, 10):
        g = 1 - loch
        bl = lambda x: kasten(kasten(x, r), r)
        if r == 160: z, n = bl(a * g), bl(g); fuell = z / np.maximum(n, 1e-3)
        else: fuell = bl(aus)
        aus = a * g + fuell * loch
    return Image.fromarray(aus.clip(0, 255).astype('uint8')), vorn

def sichere(im, name, grenze=175_000):
    for q in range(84, 40, -4):
        im.save(f'{WURZEL}/{name}', quality=q, method=6)
        if os.path.getsize(f'{WURZEL}/{name}') < grenze: break
    print(name, os.path.getsize(f'{WURZEL}/{name}') // 1024, 'KB, Qualität', q)

if __name__ == '__main__':
    for i in sys.argv[1:] or SCHNITT:
        im = zuschnitt(i)
        if i in UMRISS:
            h, v = ebenen(im, UMRISS[i]); sichere(h, f'{i}.webp'); sichere(v, f'{i}-vorne.webp')
        else: sichere(im, f'{i}.webp')
