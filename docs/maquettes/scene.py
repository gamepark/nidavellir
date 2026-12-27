# Takes the illustrations out of the rulebook: python3 scene.py <output folder>
# scene.png: the cover without its title; crown.png: the crown of the distinctions; stone.png: the stone of the card backs
import io, os, sys
import cv2, numpy as np, pypdf
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); app = os.path.join(here, '../../app/')
pdf = pypdf.PdfReader(app + 'public/rules-fr.pdf'); out = sys.argv[1]
def picture(id): return Image.open(io.BytesIO(pdf.get_object(id)._data)).convert('RGB')
cover = cv2.cvtColor(np.array(picture(16202)), cv2.COLOR_RGB2BGR)
h, w = cover.shape[:2]; k = w / 1418
x0, x1, y0, y1 = [int(v * k) for v in (205, 1212, 560, 806)]
# The title is whiter than anything around it: mask it, with its glow and the runes inside its bar
area = cover[y0:y1, x0:x1]; white = (area.min(axis=2) > 185).astype(np.uint8)
white = cv2.morphologyEx(white, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
white[int(190 * k):int(238 * k)] = 1
mask = np.zeros((h, w), np.uint8); mask[y0:y1, x0:x1] = cv2.dilate(white, np.ones((15, 15), np.uint8))
# Mist: the surroundings blurred into the hole, then the grain of the paper on top
img = cover.astype(np.float32); keep = (1 - mask).astype(np.float32); fill = np.zeros_like(img); done = np.zeros((h, w), np.float32)
for s in (9, 18, 36, 72):
    d = cv2.GaussianBlur(keep, (0, 0), s); b = cv2.GaussianBlur(img * keep[..., None], (0, 0), s) / np.maximum(d, 1e-4)[..., None]
    a = np.clip(d * 4, 0, 1) * (1 - done); fill += b * a[..., None]; done += a
fill += cv2.GaussianBlur(img * keep[..., None], (0, 0), 72) / np.maximum(cv2.GaussianBlur(keep, (0, 0), 72), 1e-4)[..., None] * (1 - done)[..., None]
grain = img - cv2.GaussianBlur(img, (0, 0), 12)
patch = grain[int(850 * k):int(1090 * k), int(985 * k):int(1185 * k)]; patch = np.vstack([np.hstack([patch, patch[:, ::-1]]), np.hstack([patch[::-1], patch[::-1, ::-1]])])
src = np.tile(patch, (3, 4, 1))[:y1 - y0, :x1 - x0]
fill[y0:y1, x0:x1] += src * .4
soft = cv2.GaussianBlur(mask.astype(np.float32), (0, 0), 4)[..., None]; soft = np.maximum(soft, mask[..., None])
clean = np.clip(img * (1 - soft) + fill * soft, 0, 255).astype(np.uint8)
cv2.imwrite(out + '/scene.png', clean)
picture(2201).save(out + '/crown.png')
# Only the grain of the stone, without its light, mirrored so that it repeats
back = cv2.imread(app + 'src/images/cards/age-card/age1-back.jpg', 0).astype(np.float32)[110:300, 8:98]
g = back - cv2.GaussianBlur(back, (0, 0), 14); g = np.hstack([g, g[:, ::-1]]); g = np.vstack([g, g[::-1]])
cv2.imwrite(out + '/stone.png', np.clip(128 + g * 2.6, 0, 255).astype(np.uint8))
