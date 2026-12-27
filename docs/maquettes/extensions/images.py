# Images of the mock-up: python3 -I images.py <repository> <folder of Idavoll> <folder of Thingvellir> <Idavoll cover, first page of its rules> <out> <Nidavellir cover, first page of its rules>
import glob, os, sys
from PIL import Image, ImageChops
repo, ida, thing, cover, out, first = sys.argv[1:]
os.makedirs(out, exist_ok=True)
def put(name, im, width, q=80):
    im = im.convert('RGBA' if im.mode in ('RGBA', 'P') else 'RGB')
    if im.width > width: im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(f'{out}/{name}.webp', quality=q)
src = repo + '/app/src/images/'
for f in glob.glob(src + 'cards/**/*.jpg', recursive=True):
    n = os.path.basename(f)[:-4]
    put('hero-back' if '/heroes/back' in f else n, Image.open(f), 330)
for f in glob.glob(src + 'coins/*.jpg'): put('coin-' + os.path.basename(f)[:-4], Image.open(f), 170)
for f in glob.glob(src + 'tavern/*.png'): put(os.path.basename(f)[:-4], Image.open(f), 300)
for f in glob.glob(src + 'gems/*.png'): put(os.path.basename(f)[:-4], Image.open(f), 90)
for f in glob.glob(src + 'icons/*.png'): put(os.path.basename(f)[:-4], Image.open(f), 100)
for f in glob.glob(src + 'score-pad/*.png'): put('pad-' + os.path.basename(f)[:-4], Image.open(f), 160)
put('map', Image.open(src + 'table/map.jpg'), 1920, 72); put('wood', Image.open(src + 'table/wood.jpg'), 900, 70)
put('cover', Image.open(repo + '/app/public/cover-1920.jpg'), 1600, 72)
I = 'Gymir Thrivaldi Surt Hrungnir Skymir Ratatosk Nidhogg Garm Durathor Hreasvelg Gullinbursti Loki Odin Freya Frigg Thor Svafa Hildr Brynhildr Olrun Sigrdrifa'.split()
T = 'M-w6e8 M-w6b M-h_e8 M-h_m1 M-b_m1 M-w9e11 Fafnir Draupnir Vegvisir Svalinn Megingjord Vidofnir M-h_b M-w6m1 M-b_e8 M-w6h M-e8m1 M-w9e11b Brisingamens Mjollnir Hofud Hrafnsmerki Jarnglofi Gjallarhorn Jarika Khrad Andumia Holda Zolkur Olwyn Double'.split()
def crisp(im):
    if im.mode != 'CMYK': return im
    # Two heroes are given in CMYK: their greys turn blue without this
    im = im.convert('RGB'); hsv = im.convert('HSV').split()
    mask = hsv[1].point(lambda s: 255 if s > 110 else 0)
    return Image.composite(im, im.convert('L').convert('RGB'), mask)
for i, n in enumerate(I): put(n, Image.open(f'{ida}/GG003-2_CARDS_Deck1_Front_54x80mm_FR_VECT{i + 1 if i else ""}.png'), 330)
for i, n in enumerate(T): put(n, crisp(Image.open(glob.glob(f'{thing}/GG003-1_CARDS_Deck1_Front_54x80mm_FR-ENG{i + 1 if i else ""}.[pj][np]g')[0])), 330)
put('myth-back', Image.open(f'{ida}/GG003-2_CARDS_Deck2_Back_54x80mm_FR.png'), 330)
put('camp-back', Image.open(f'{thing}/GG003-1_CARDS_Deck2_Back_54x80mm_FR-ENG.png'), 330)
def trim(f):
    im = Image.open(f).convert('RGBA'); return im.crop(im.split()[3].point(lambda a: 255 if a > 20 else 0).getbbox())
put('star', trim(f'{ida}/GG003-2_Jeton_ase.png'), 160); put('force', trim(f'{ida}/GG003-2_Jeton_valkyries_punch.png'), 160)
for a, b in dict(chasseur='h', explo='e', forgeron='b', guerrier='w', mineur='m').items(): put('hand-' + b, trim(f'{ida}/GG003-2_Jeton_geants_{a}.png'), 170)
camp = trim(f'{thing}/GG003-1_ENSEIGNE_CAMP.png'); put('camp', camp, 420)
w, h = camp.size
put('canvas', camp.crop((round(w * .12), round(h * .2), round(w * .235), round(h * .56))).convert('RGB'), 300)
front = Image.open(f'{thing}/GG003-1_Devant.jpg'); put('box-thingvellir', front, 640)
c = Image.open(cover).convert('RGB'); W = c.width
put('box-idavoll', c.crop((round(W * .08), round(W * .04), round(W * .9), round(W * .66))), 640)
# The boar of the Mercenaries, cut out of a card
b = Image.open(f'{thing}/GG003-1_CARDS_Deck1_Front_54x80mm_FR-ENG.png').convert('RGB').crop((455, 45, 612, 150))
a = b.convert('HSV').split()[1].point(lambda v: 255 if v > 110 else 0)
b.putalpha(a); put('pad-boar', b.crop(a.getbbox()), 160)
f = Image.open(first).convert('RGB'); W = f.width
put('home', f.crop((round(W * .17), round(W * .15), round(W * .85), round(W * .41))), 1100)
# The boxes of the loading screen. The white around the one of Thingvellir is taken away from the outside
from PIL import ImageDraw
t = Image.open(f'{thing}/GG003-1_Boite_1.jpg').convert('RGB'); k = t.width / 620
quad = [(148.5, 136), (207, 111), (493, 148.5), (493, 443.5), (207, 479), (148.5, 454)]
m = Image.new('L', t.size); ImageDraw.Draw(m).polygon([(x * k, y * k) for x, y in quad], fill=255)
t.putalpha(m); put('boite-thingvellir', t.crop(m.getbbox()), 640, 84)
put('boite-nidavellir', Image.open(repo + '/app/public/box-640.png'), 640, 84)
