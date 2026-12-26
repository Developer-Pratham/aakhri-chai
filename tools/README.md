# Character build tools

These Python scripts make the 3D characters. You don't need them to play.

1. `build_chars.py` builds each character from the free **MakeHuman** body (CC0):
   body shape and face sliders, a smaller skeleton, clothes, hair, jewellery,
   and a painted skin texture (eyebrows, kajal, lips, bindi).
2. `pack.py` squeezes each character into `assets/<name>.js`
   (16-bit numbers, gzip, base64), so the browser loads them quickly.

Needs: Python 3, numpy, Pillow, and the MakeHuman data folder
(`git clone https://github.com/makehumancommunity/makehuman`).
