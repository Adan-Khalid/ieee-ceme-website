"""v2/assets/topo.png: the contour-line texture behind ieee-topo sections and the footer.
A Python port of contours(26) from the Rebrand design (value noise + marching squares)."""
import math, pathlib
from PIL import Image, ImageDraw

M32 = 0xFFFFFFFF
def imul(a, b): return (a * b) & M32
def rngs(seed):
    s = [seed & M32]
    def r():
        s[0] = (s[0] + 0x6D2B79F5) & M32; x = s[0]
        t = imul(x ^ (x >> 15), 1 | x)
        t = ((t + imul(t ^ (t >> 7), 61 | t)) & M32) ^ t
        return ((t ^ (t >> 14)) & M32) / 4294967296
    return r

W, H, cs, SS = 1600, 900, 14, 3           # SS = supersampling for smooth lines
nx, ny = math.ceil(W / cs) + 1, math.ceil(H / cs) + 1
r = rngs(26); g0 = [r() for _ in range(14 * 9)]
def vn(x, y):
    xi, yi = math.floor(x), math.floor(y); fx, fy = x - xi, y - yi
    sx, sy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
    v = lambda a, b: g0[((b % 9 + 9) % 9) * 14 + ((a % 14 + 14) % 14)]
    a, b, c, d = v(xi, yi), v(xi + 1, yi), v(xi, yi + 1), v(xi + 1, yi + 1)
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy
G = [[0.0] * nx for _ in range(ny)]
for j in range(ny):
    for i in range(nx):
        x, y = i * cs / W * 5, j * cs / H * 3
        G[j][i] = vn(x, y) * 0.62 + vn(x * 2.1 + 3, y * 2.1 + 7) * 0.28 + vn(x * 4.3, y * 4.3) * 0.1

img = Image.new('RGBA', (W * SS, H * SS), (0, 0, 0, 0)); dr = ImageDraw.Draw(img)
SEG = {1: [('L', 'B')], 2: [('B', 'R')], 3: [('L', 'R')], 4: [('T', 'R')], 5: [('L', 'T'), ('B', 'R')], 6: [('T', 'B')], 7: [('L', 'T')],
       8: [('L', 'T')], 9: [('T', 'B')], 10: [('T', 'R'), ('L', 'B')], 11: [('T', 'R')], 12: [('L', 'R')], 13: [('B', 'R')], 14: [('L', 'B')]}
for L in range(1, 16):
    th = 0.12 + L * 0.05; major = L % 5 == 0
    col = (0, 98, 155, round(255 * .16)) if major else (10, 37, 64, round(255 * .075))
    wd = max(1, round((1.3 if major else 0.9) * SS))
    for j in range(ny - 1):
        for i in range(nx - 1):
            a, b, c, d = G[j][i], G[j][i + 1], G[j + 1][i + 1], G[j + 1][i]
            k = (8 if a > th else 0) | (4 if b > th else 0) | (2 if c > th else 0) | (1 if d > th else 0)
            if k in (0, 15): continue
            x0, y0 = i * cs, j * cs
            P = {}
            if b != a: P['T'] = (x0 + cs * (th - a) / (b - a), y0)
            if c != b: P['R'] = (x0 + cs, y0 + cs * (th - b) / (c - b))
            if c != d: P['B'] = (x0 + cs * (th - d) / (c - d), y0 + cs)
            if d != a: P['L'] = (x0, y0 + cs * (th - a) / (d - a))
            for p, q in SEG[k]:
                if p in P and q in P:
                    dr.line([(P[p][0] * SS, P[p][1] * SS), (P[q][0] * SS, P[q][1] * SS)], fill=col, width=wd)
out = pathlib.Path(__file__).parent.parent / 'assets' / 'topo.png'
out.parent.mkdir(parents=True, exist_ok=True)
img.resize((W, H), Image.LANCZOS).save(out, optimize=True)
print(out.name, out.stat().st_size, 'bytes')
