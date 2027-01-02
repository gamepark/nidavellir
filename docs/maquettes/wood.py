# Wooden plank for the tavern counters, in the colours of the tavern signs: python3 wood.py <output.png>
import sys, numpy as np
from PIL import Image, ImageFilter
r = np.random.default_rng(4); W, H = 900, 160
def noise(sx, sy, k): return np.asarray(Image.fromarray((r.random((sy, sx)) * 255).astype('uint8')).resize((W, H), Image.BICUBIC), float) / 255 * k
g = noise(7, 90, .5) + noise(30, 160, .3) + noise(5, 12, .5)
wave = np.sin((np.arange(H)[:, None] / 5 + noise(6, 5, 9))) * .07
v = .35 + (g - g.mean()) * .75 + wave
for y in (52, 106): v[y - 1:y + 2] -= .35; v[y + 2:y + 4] += .1
a, b = np.array([70, 52, 40.]), np.array([186, 156, 126.])
im = a + (b - a) * np.clip(v, 0, 1)[..., None]
Image.fromarray(im.astype('uint8')).filter(ImageFilter.GaussianBlur(.5)).save(sys.argv[1])
