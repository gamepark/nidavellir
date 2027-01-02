# Reduced images of the game for the mock-up: python3 images.py images.json <folder of scene.py> [folder of screenshots]
import base64, glob, io, json, os, sys
from PIL import Image
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../app/')
out = {}
def put(name, path, width, quality=78):
    i = Image.open(path)
    i = i.convert('RGBA' if i.mode in ('RGBA', 'P') else 'RGB')
    i = i.resize((width, round(i.height * width / i.width)), Image.LANCZOS) if i.width > width else i
    b = io.BytesIO(); i.save(b, 'WEBP', quality=quality)
    out[name] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
for f in glob.glob(root + 'src/images/cards/**/*.jpg', recursive=True):
    if 'back' not in f: put(os.path.basename(f)[:-4], f, 230)
for f in glob.glob(root + 'src/images/coins/*.jpg'):
    n = os.path.basename(f)[:-4]
    v, _, metal = n.partition('-')
    if n == 'back': put('coin-back', f, 120)
    elif metal == 'bronze': put('coin-b' + v, f, 120)
    elif metal == 'gold': put('coin-' + v, f, 120)
for f in glob.glob(root + 'src/images/tavern/*.png'): put(os.path.basename(f)[:-4], f, 200)
for f in glob.glob(root + 'src/images/gems/*.png'): put(os.path.basename(f)[:-4], f, 70)
put('board', root + 'src/images/board/player-board.png', 514, 84); put('wood', sys.argv[2] + '/wood.png', 700, 60)
put('map', root + 'public/cover-1920.jpg', 1600, 62)
put('scene', sys.argv[2] + '/scene.png', 1300, 80); put('crown', sys.argv[2] + '/crown.png', 500, 74); put('stone', sys.argv[2] + '/stone.png', 180, 60)
if len(sys.argv) > 3:
    put('before', sys.argv[3] + '/cur-desk5.png', 1400, 72); put('before-phone', sys.argv[3] + '/cur-phoneP.png', 390, 72)
json.dump(out, open(sys.argv[1], 'w'))
