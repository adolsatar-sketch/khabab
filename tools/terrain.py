"""ينحت عالم الرحلة: جبال الشمال ← وادي النهر ← سهل بغداد.
يطلّع: height.bin (ارتفاعات للمجسّم) + relief.webp (ميل الأرض RG، والارتفاع القريب من الماي B)
لازم path() يبقى مطابق لنفس الدالة بـ js/flight.js"""
import sys
import numpy as np
from PIL import Image
W, L, NX, NZ = 1800., 5400., 1024, 3072
out = sys.argv[1]
rng = np.random.default_rng(11)
path = lambda s: 150*np.sin(s*9.0)+70*np.sin(s*21+1)
sm = lambda a, b, x: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a), 0, 1))

def noise(x, z, seed):
    """value noise + المشتقات"""
    g = np.random.default_rng(seed).random((256, 256))*2-1
    ix, iz = np.floor(x).astype(int), np.floor(z).astype(int); fx, fz = x-ix, z-iz
    u, v = fx**3*(fx*(fx*6-15)+10), fz**3*(fz*(fz*6-15)+10)
    du, dv = 30*fx*fx*(fx*(fx-2)+1), 30*fz*fz*(fz*(fz-2)+1)
    a, b, c, d = (g[(iz+j) & 255, (ix+i) & 255] for j, i in ((0, 0), (0, 1), (1, 0), (1, 1)))
    return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v, du*(b-a+(a-b-c+d)*v), dv*(c-a+(a-b-c+d)*u)

X = (np.arange(NX)+.5)/NX*W-W/2; s = (np.arange(NZ)+.5)/NZ
x, z = np.meshgrid(X, s*L); s2 = z/L
wx = x+60*noise(x/210, z/210, 1)[0]; wz = z+60*noise(x/210+9, z/210+5, 2)[0]
h = np.zeros_like(x); dx = np.zeros_like(x); dz = np.zeros_like(x); amp, f = 1., 1/330.
for o in range(9):                      # fbm مع تعرية: الميل القوي يخفّف التفاصيل
    ca, sa = np.cos(o*1.1), np.sin(o*1.1)
    n, nx, nz = noise((wx*ca-wz*sa)*f+o*17, (wx*sa+wz*ca)*f+o*31, 10+o)
    r = 1-np.abs(n)*2 if o < 5 else n*.6
    k = -2*np.sign(n) if o < 5 else .6
    dx += amp*nx*k*.55; dz += amp*nz*k*.55
    h += amp*r/(1+dx*dx+dz*dz); amp *= .52; f *= 2.03
h = (h-h.min())/(h.max()-h.min())
d = np.abs(x-path(s2))
mount = 1-sm(.44, .62, s2)
half = 16+34*sm(.3, .66, s2)            # النهر يوسع كلما ننزل
val = sm(half+4, half+330, d)
H = mount*(70+620*h**1.35)*val**1.15
H += (4+10*noise(x/90, z/90, 40)[0]+3*noise(x/22, z/22, 41)[0]*(.4+mount))*sm(half, half+40, d)*(1-.75*sm(.6, .68, s2))
H += 3.0*sm(half-3, half+5, d) - 6*(1-sm(half-8, half+2, d))
H += 260*sm(620, 900, np.abs(x))*(1-mount)*0
gy, gx = np.gradient(H, L/NZ, W/NX)
rel = np.stack([128+gx*52, 128+gy*52, H/40*255], -1).clip(0, 255).astype("uint8")
Image.fromarray(rel).save(out+"/relief.webp", quality=84, method=6)
hz, hx = np.linspace(0, NZ-1, 769).round().astype(int), np.linspace(0, NX-1, 257).round().astype(int)
from numpy.lib.stride_tricks import sliding_window_view as sw
P = np.pad(H, 1, mode="edge"); B = sw(P, (3, 3)).mean((2, 3))
q = ((B[hz][:, hx]+20)*60).clip(0, 65535).astype("<u2"); q.tofile(out+"/height.bin")
print(H.min(), H.max(), q.shape)
lit = np.clip(.5-(gx*.55+gy*.35)*.6, 0, 1)
Image.fromarray((lit*255).astype("uint8")).resize((512, 1536)).rotate(90, expand=True).save(out+"/_prev.png")
