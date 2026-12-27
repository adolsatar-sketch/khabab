"""يحوّل لقطة إلى نسخة مانغا: خطوط حبر + أسود صلب + نقاط (screentone).
الاستعمال: python3 tools/ink.py صورة.jpg الناتج.webp [العرض] [السطوع]"""
import sys
import numpy as np
from PIL import Image, ImageFilter, ImageOps

INK = np.array([16, 20, 26]); PAPER = np.array([255, 255, 255])

def ink(src, dst, width=1400, lift=0.0, dot=7):
    im = ImageOps.exif_transpose(Image.open(src)).convert("L")
    im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im = ImageOps.autocontrast(im, cutoff=1)
    blur = lambda r: np.asarray(im.filter(ImageFilter.GaussianBlur(r)), float) / 255
    # خطوط الحبر: فرق تمويهين (XDoG)
    a, b = blur(1.1), blur(2.2)
    line = np.clip(1 + np.tanh(38 * (a - 0.985 * b - 0.004)), 0, 1)
    # التدرّج: تباين محلي ثم نقاط بزاوية 45
    g = blur(1.6); loc = blur(width / 14)
    t = np.clip(0.5 + (g - 0.5) * 1.15 + (g - loc) * 0.9 + lift, 0, 1)
    y, x = np.mgrid[0:t.shape[0], 0:t.shape[1]]
    u, v = (x + y) * np.pi / dot / 1.0, (x - y) * np.pi / dot / 1.0
    scr = (np.cos(u) + np.cos(v)) / 4 + 0.5
    tone = np.clip((t - (0.16 + 0.62 * scr)) * 7 + 0.5, 0, 1)
    tone = np.where(t < 0.2, 0, np.where(t > 0.74, 1, tone))
    m = np.minimum(line, tone)[..., None]
    out = INK * (1 - m) + PAPER * m
    Image.fromarray(out.astype("uint8")).save(dst, quality=62, method=6)

if __name__ == "__main__":
    s, d = sys.argv[1:3]
    ink(s, d, int(sys.argv[3]) if len(sys.argv) > 3 else 1400, float(sys.argv[4]) if len(sys.argv) > 4 else 0)
