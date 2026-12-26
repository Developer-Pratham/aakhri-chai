"""Packs a character into a small JS file:
   all the number arrays go into one binary blob, which is gzip-compressed
   and stored as base64. The browser unzips it with DecompressionStream.
   (Script files load even when the game is opened straight from disk.)"""
import base64, gzip, io, json
import numpy as np
from PIL import Image

FIELDS = ['pos', 'nrm', 'idx', 'skinIndex', 'skinWeight', 'uv', 'col', 'olw']

def to_jpeg(b64png, size=None, q=86):
    im = Image.open(io.BytesIO(base64.b64decode(b64png))).convert('RGB')
    if size: im = im.resize((size, size), Image.LANCZOS)
    buf = io.BytesIO(); im.save(buf, 'JPEG', quality=q, optimize=True)
    return 'jpeg:' + base64.b64encode(buf.getvalue()).decode()

def pack(d, out_path, tex_size=None):
    blob = bytearray()
    meta = {k: v for k, v in d.items() if k != 'meshes'}
    meta['meshes'] = []
    for m in d['meshes']:
        mm = {}
        for k, v in m.items():
            if k in FIELDS:
                raw = base64.b64decode(v)
                if k == 'pos':     # positions: 16-bit numbers inside the mesh's box (accurate to ~0.05 mm)
                    a = np.frombuffer(raw, np.float32).reshape(-1, 3)
                    lo, hi = a.min(0), a.max(0)
                    sc = np.maximum(hi - lo, 1e-6) / 65535
                    raw = np.round((a - lo) / sc).astype(np.uint16).tobytes()
                    mm['posQ'] = [lo.round(6).tolist(), sc.tolist()]
                elif k == 'uv':    # texture coordinates: 16-bit
                    a = np.frombuffer(raw, np.float32)
                    raw = np.round(np.clip(a, 0, 1) * 65535).astype(np.uint16).tobytes()
                while len(blob) % 4: blob.append(0)
                mm[k] = [len(blob), len(raw)]
                blob += raw
            elif k == 'tex':
                mm[k] = to_jpeg(v, tex_size) if m['kind'] == 'skin' else v
            else:
                mm[k] = v
        meta['meshes'].append(mm)
    z = gzip.compress(bytes(blob), 9)
    js = ('ASSETS.add(' + json.dumps(d['name']) + ',' + json.dumps(meta, separators=(',', ':')) +
          ',"' + base64.b64encode(z).decode() + '");\n')
    open(out_path, 'w').write(js)
    return len(blob), len(js)
