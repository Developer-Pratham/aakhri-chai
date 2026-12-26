import numpy as np, json, os
# where MakeHuman's data folder is: set MAKEHUMAN_DATA, or put the makehuman repo next to this script
D = os.path.join(os.environ.get('MAKEHUMAN_DATA') or os.path.join(os.path.dirname(os.path.abspath(__file__)), 'makehuman/makehuman/data'), '')
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets', '')
def load_obj():
    V=[];VT=[];faces={};g=None
    for line in open(D+'3dobjs/base.obj'):
        if line.startswith('v '): V.append([float(x) for x in line.split()[1:4]])
        elif line.startswith('vt '): VT.append([float(x) for x in line.split()[1:3]])
        elif line.startswith('g '): g=line.split()[1]; faces.setdefault(g,[])
        elif line.startswith('f '):
            fv=[tuple(int(p) - 1 if p else -1 for p in (t.split('/')+[''])[:2]) for t in line.split()[1:]]
            faces[g].append(fv)
    return np.array(V),np.array(VT),faces
