"""Rebuild and pack every character (after changing the skeleton)."""
import time
import build_chars as bc, villagers, pack
from objload import OUT
jobs = [('raghu', bc.build_raghu), ('savitri', bc.build_savitri), ('savitri_ghost', lambda: bc.build_savitri(ghost=True)),
        ('babuji', bc.build_babuji), ('kamla', bc.build_kamla)] + [(v['name'], (lambda v=v: villagers.build_man(v))) for v in villagers.VILLAGERS]
for name, fn in jobs:
    t = time.time()
    d = fn()
    print(name, len(d['bones']), 'bones', pack.pack(d, OUT + name + '.js', tex_size=512), '%.0fs' % (time.time() - t), flush=True)
