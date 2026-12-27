"""يجمع أغلفة كل الأعمال (118 فيديو + 94 صورة) بصورة وحدة لجدار الأعمال.
python3 tools/atlas.py مجلد_cats list.json assets/world"""
import json, sys
from PIL import Image, ImageOps
src, lst, out = sys.argv[1:4]
CW, COLS, ph = 240, 17, 8
items = json.load(open(lst)); cols = [0]*COLS; pos = []; ims = []
for c, n, f in items:
    im = ImageOps.exif_transpose(Image.open(f"{src}/{f}")).convert("RGB")
    h = round(min(im.height/im.width, 16/9)*CW)
    im = ImageOps.fit(im, (CW, h), Image.LANCZOS)
    k = cols.index(min(cols)); pos.append([c, n, k*CW, cols[k], h]); ims.append(im); cols[k] += h
H = -(-max(cols)//64)*64
A = Image.new("RGB", (COLS*CW, H))
for im, p in zip(ims, pos): A.paste(im, (p[2], p[3]))
A.save(out+"/atlas.webp", quality=66, method=6)
A.resize((A.width//2, H//2), Image.LANCZOS).save(out+"/atlas-s.webp", quality=66, method=6)
json.dump({"w": A.width, "h": H, "cw": CW, "t": pos}, open(out+"/atlas.json", "w"), separators=(",", ":"))
print(A.size, len(pos))
