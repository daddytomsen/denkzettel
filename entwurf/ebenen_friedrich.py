"""Trennt Friedrichs Gemaelde in Himmel (hinten) und Baum, Maenner, Boden (vorne)."""
import sys, numpy as np
from PIL import Image, ImageFilter, ImageDraw
quelle, ziel = sys.argv[1], sys.argv[2]
im = Image.open(quelle).convert('RGB'); s = im.width/1400
x0, y0, h = 226, 38, 1052; w = h*4/5
im = im.crop([int(v*s) for v in (x0, y0, x0+w, y0+h)]).resize((1080,1350), Image.LANCZOS)
a = np.asarray(im).astype(np.float32); H, W = a.shape[:2]
k = 1350/h                                   # Vorschau-Koordinate -> Ausschnitt
P = lambda x, y: ((x-x0)*k, (y-y0)*k)
blau = np.asarray(im.filter(ImageFilter.GaussianBlur(.7))).astype(np.float32)[...,2]
yy, xx = np.mgrid[0:H,0:W]; X, Y = xx/W*2-1, yy/H*2-1
def basis(g=4): return np.stack([X**i*Y**j for i in range(g+1) for j in range(g+1-i)], -1)
B = basis()
# Boden: unterhalb dieser Linie ist alles Vordergrund
linie = [(200,600),(240,640),(300,715),(480,715),(540,725),(600,735),(700,735),(860,690),(960,725),(1040,690),(1100,665)]
m = Image.new('L',(W,H),0); ImageDraw.Draw(m).polygon([P(*p) for p in linie]+[(W+50,H+50),(-50,H+50)], fill=255)
boden = np.asarray(m) > 0
mx, my = P(660, 588); mond = np.hypot(xx-mx, yy-my)
# Himmel als glatte Flaeche: robuste obere Huelle im Blaukanal
sicher = ~boden & (blau > 55)
for _ in range(14):
    st = sicher & (np.random.default_rng(1).random((H,W)) < .08)
    c, *_ = np.linalg.lstsq(B[st], blau[st], rcond=None); mod = B @ c
    sicher = ~boden & (blau > mod*.88) & (blau < mod*1.25)
verh = blau/np.maximum(mod, 20)
alpha = np.clip((.90-verh)/(.90-.66), 0, 1)
alpha[mond < 62] = 0
alpha = np.maximum(alpha, np.asarray(m.filter(ImageFilter.GaussianBlur(2))).astype(np.float32)/255)
# Loecher im Himmel mit benachbarten Himmelsfarben fuellen (grob nach fein)
gew = ((alpha < .02) & ~boden).astype(np.float32)
gew = np.asarray(Image.fromarray((gew*255).astype(np.uint8)).filter(ImageFilter.MinFilter(5))).astype(np.float32)/255
def blur(z, r):
    n = int(r*3)|1; ker = np.exp(-.5*((np.arange(-n,n+1))/r)**2); ker /= ker.sum()
    F = lambda q, ax: np.fft.irfft(np.fft.rfft(q, q.shape[ax]+2*n, axis=ax)*np.fft.rfft(ker, q.shape[ax]+2*n).reshape((-1,1) if ax==0 else (1,-1)), q.shape[ax]+2*n, axis=ax)
    o = F(z,0)[n:n+H]; return F(o,1)[:, n:n+W]
fuell = None
for r in (160, 70, 30, 12):
    d = blur(gew, r); f = np.stack([blur(a[...,i]*gew, r) for i in range(3)], -1)/np.maximum(d,1e-4)[...,None]
    t = np.clip(d/.12, 0, 1)[...,None]; fuell = f if fuell is None else fuell*(1-t)+f*t
korn = np.random.default_rng(3).normal(0,2.2,(H,W,1)); korn = np.repeat(korn,3,2)
g = blur(gew, 2)[...,None]; hinten = a*g*(gew[...,None]>0) + (fuell+korn)*(1-g*(gew[...,None]>0))
# Himmelsanteil aus halbdurchsichtigen Raendern herausrechnen
al = alpha[...,None]; vorne = np.where(al>.02, (a-(1-al)*hinten)/np.maximum(al,.15), a)
z = lambda q: np.clip(q,0,255).astype(np.uint8)
Image.fromarray(z(hinten)).save(ziel+'/friedrich-hinten.webp', quality=82, method=6)
Image.fromarray(np.dstack([z(vorne), z(alpha*255)])).save(ziel+'/friedrich-vorne.webp', quality=66, method=6)
im.save(ziel+'/friedrich.webp', quality=82, method=6)
