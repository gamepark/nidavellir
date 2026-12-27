// Playable mock-up of the two expansions, with the measures of the real table (app/src/locator). Nothing here is used by the game.
{
const R = 8 / 5.4, S = 1.08
const cls = ['b', 'h', 'm', 'e', 'w']
const color = { b: '#4c3a9c', h: '#0f7a45', m: '#dd7719', e: '#2585c7', w: '#a32c1f' }
const icon = { b: 'blacksmith', h: 'hunter', m: 'miner', e: 'explorer', w: 'warrior' }
const label = { b: 'Forgerons', h: 'Chasseurs', m: 'Mineurs', e: 'Explorateurs', w: 'Guerriers' }
const smith = [0, 3, 7, 12, 18, 25, 33, 42, 52, 63, 75, 88, 102, 117, 133, 150]
const D = (n, t, ...v) => [n, t, v]
// Grades of the cards that are not simply named after them
const special = { Bonfur: D('Bonfur', 'b', 0, 0, 0), Aegur: D('Aegur', 'b', 0, 0), Aral: D('Aral', 'h', 0, 0), Dagda: D('Dagda', 'h', 0, 0, 0), Kraal: D('Kraal', 'w', 7, 0), Tarah: D('Tarah', 'w', 14), Lokdur: D('Lokdur', 'm', 3), Zoral: D('Zoral', 'm', 1, 0, 0), Idunn: D('Idunn', 'e', 7), Durathor: D('Durathor', 'h', 0), Hreasvelg: D('Hreasvelg', 'b', 0), Nidhogg: D('Nidhogg', 'w', 5), Garm: D('Garm', 'e', 9, 0), Ratatosk: D('Ratatosk', 'm', 2), Vegvisir: D('Vegvisir', 'e', 13) }
const merc = { w6e8: ['w', 6, 'e', 8], w6b: ['w', 6, 'b', 0], h_e8: ['h', 0, 'e', 8], h_m1: ['h', 0, 'm', 1], b_m1: ['b', 0, 'm', 1], w9e11: ['w', 9, 'e', 11], h_b: ['h', 0, 'b', 0], w6m1: ['w', 6, 'm', 1], b_e8: ['b', 0, 'e', 8], w6h: ['w', 6, 'h', 0], e8m1: ['e', 8, 'm', 1], w9e11b: ['w', 9, 'e', 11] }
const mercOf = (n) => merc[n.slice(2)]
const card = (n, at) => {
  if (n.startsWith('M-')) { const m = mercOf(n); return D(n, at, at === m[0] ? m[1] : m[3]) }
  if (n === 'Gullinbursti' || n === 'Double') return D(n, at, 0)
  if (special[n]) return special[n]
  if (n.startsWith('Blacksmith')) return D(n, 'b', 0)
  if (n.startsWith('Hunter')) return D(n, 'h', 0)
  const [, t, v] = n.match(/^(Miner|Explorer|Warrior)Grade(\d+)/)
  return D(n, { Miner: 'm', Explorer: 'e', Warrior: 'w' }[t], +v)
}
const points = (t, cards, bonus = 0) => {
  const v = cards.flatMap((c) => c[2]), sum = v.reduce((a, b) => a + b, 0), has = (n) => cards.some((c) => c[0] === n)
  if (t === 'b') return smith[v.length]
  if (t === 'h') return v.length ** 2
  if (t === 'm') return (sum + (has('Ratatosk') ? Math.floor(v.filter((x) => !x).length / 2) : 0)) * v.length
  if (t === 'e') return sum + (has('Idunn') ? 2 * v.length : 0) + (has('Garm') ? v.length : 0)
  return sum + bonus + (has('Nidhogg') ? 2 * v.length : 0)
}
const names = ['Vous', 'Valériane', 'Serge', 'Céline', 'Léo']
const faces = ['Hunter1', 'ExplorerGrade5_1', 'WarriorGrade8_1', 'Blacksmith1', 'MinerGrade1_1']
const texts = {
  Fafnir: ['Fafnir Báleygr', 'À votre tour, vous pouvez prendre une carte du Camp si le premier joueur ne l’a pas fait.'], Draupnir: ['Draupnir', 'À la fin de la partie, 6 points pour chacune de vos pièces de 15 ou plus.'], Vegvisir: ['Vegvisir', 'Il rejoint vos Explorateurs : 1 grade à 13 points.'], Svalinn: ['Svalinn', 'À la fin de la partie, 5 points pour chacun de vos Héros.'], Vidofnir: ['Vidofnir & Vedrfölnir', 'Tout de suite, une pièce de votre bourse gagne +2 et l’autre +3. Si l’une d’elles est la pièce d’échange, l’autre gagne +5.'], Megingjord: ['Megingjord', '28 points. En contrepartie, vos lignes de grades ne vous font plus recruter de Héros.'],
  Brisingamens: ['Brísingamens', 'Tout de suite, prenez 2 cartes dans la défausse. À la fin de la partie, vous devrez défausser un Nain de votre armée.'], Mjollnir: ['Mjöllnir', 'À la fin de la partie, 2 points par grade dans une classe de votre choix.'], Hofud: ['Höfud', 'Tout de suite, chaque autre joueur défausse un de ses Guerriers.'], Hrafnsmerki: ['Hrafnsmerki', 'À la fin de la partie, 5 points pour chacun de vos Mercenaires.'], Jarnglofi: ['Járnglófi', '24 points. En contrepartie, vous perdez votre pièce d’échange. Si elle est déjà misée, vous ne prendrez pas de carte dans cette taverne.'], Gjallarhorn: ['Gjallarhorn', 'Recrutez tout de suite un Héros, même sans nouvelle ligne de grades.'],
  Jarika: ['Jarika', '8 points. Chaque fois que vous améliorez une pièce, elle gagne 2 de plus.'], Khrad: ['Khrad', '4 points. Votre plus petite pièce gagne tout de suite +10, sauf la pièce d’échange.'], Andumia: ['Andumia', '12 points. Prenez tout de suite la carte de votre choix dans la défausse.'], Holda: ['Holda', '12 points. Prenez tout de suite une carte du Camp.'], Zolkur: ['Zolkur', '10 points. À votre prochain échange, vous rendez la plus petite des deux pièces au lieu de la plus grosse.'], Olwyn: ['Olwyn', '9 points. Ses deux doubles rejoignent deux classes de votre choix : 1 grade à 0 point chacun.'],
  Loki: ['Loki', '8 points. Avant les mises, réservez une carte d’une taverne : les autres joueurs ne pourront pas la prendre.'], Freya: ['Freya', '15 points. Avant les mises, échangez deux cartes de deux tavernes différentes.'], Frigg: ['Frigg', '12 points. À votre tour, remplacez une carte de la taverne : piochez-en 3 et gardez-en 1. Impossible au dernier tour d’un Âge.'], Odin: ['Odin', '0 point. À la fin de votre tour, échangez un de vos Héros neutres contre un autre.'], Thor: ['Thor', '8 points. Quand vous devez défausser une carte, Thor peut vous l’épargner.'],
  Gymir: ['Gymir', 'S’il capture un Explorateur, vous gagnez 3 fois la valeur de cette carte à la fin de la partie.'], Surt: ['Surt', 'S’il capture un Guerrier, vous gagnez la valeur de votre plus grosse pièce à la fin de la partie.'], Thrivaldi: ['Thrivaldi', 'S’il capture un Forgeron, recrutez tout de suite un Héros, en plus de ceux de vos lignes de grades.'], Skymir: ['Skymir', 'S’il capture un Chasseur, piochez 5 cartes Mythologie et gardez-en 2.'], Hrungnir: ['Hrungnir', 'S’il capture un Mineur, chacune de vos pièces gagne tout de suite +2, sauf la pièce d’échange.'],
  Svafa: ['Svafa', 'Quand la pièce qu’il vous faut manque au Trésor, vous en recevez une plus grosse. Le jeton descend d’un cran par point gagné ainsi.'], Hildr: ['Hildr', 'Le jeton descend d’un cran par Distinction gagnée. Attention : à la troisième, elle retombe à 0 point.'], Brynhildr: ['Brynhildr', 'Le jeton descend d’un cran chaque fois que votre mise vous fait choisir en premier.'], Olrun: ['Ölrun', 'À son arrivée, choisissez une classe. Le jeton descend d’un cran chaque fois que vous recrutez une carte de cette classe.'], Sigrdrifa: ['Sigrdrífa', 'Le jeton descend d’un cran chaque fois que vous recrutez un Héros.'],
  Durathor: ['Durathor', '1 grade de Chasseur. Si vous recrutez Dagda, vous ne défaussez qu’une carte au lieu de 2.'], Garm: ['Garm', '2 grades d’Explorateur : 9 et 0 points, plus 1 point par grade de la colonne. Avec la Distinction des Explorateurs, vous choisissez parmi 6 cartes au lieu de 3.'], Hreasvelg: ['Hreasvelg', '1 grade de Forgeron. Il amène Gullinbursti, que vous placez dans la classe de votre choix.'], Nidhogg: ['Nidhogg', '1 grade de Guerrier à 5 points, plus 2 points par grade de la colonne.'], Ratatosk: ['Ratatosk', '1 grade de Mineur à 2 points. Deux grades de Mineur à 0 point en valent 1 de plus, avant la multiplication.'], Gullinbursti: ['Gullinbursti', '1 grade à 0 point, dans la classe de votre choix.'],
  Skaa: ['Skaa', '17 points.'], Astrid: ['Astrid', 'Autant de points que votre plus grosse pièce.'], Grid: ['Grid', '7 points. Une de vos pièces gagne tout de suite +7.'], Uline: ['Uline', '9 points. Vos pièces restent en main : vous misez après avoir vu les autres.'], Thrud: ['Thrud', '13 points à la fin. Elle ajoute un grade à la colonne de votre choix, et se déplace si on la recouvre.'], Ylud: ['Ylud', 'À la fin de chaque Âge, elle devient un Nain de la classe de votre choix.']
}
/** What the card is, for who has never read the rules */
const families = [
  ['Artefact', 'Un objet du Camp. Il reste à vous jusqu’à la fin de la partie.', 'Fafnir Draupnir Vegvisir Svalinn Vidofnir Megingjord Brisingamens Mjollnir Hofud Hrafnsmerki Jarnglofi Gjallarhorn'],
  ['Ase', 'Son pouvoir sert une seule fois. L’étoile montre qu’il est encore disponible.', 'Loki Freya Frigg Odin Thor'],
  ['Géant', 'Il attend votre prochaine carte de sa classe, prise dans une taverne. Donnez-la-lui pour déclencher son pouvoir, ou gardez-la et renoncez à ce pouvoir.', 'Gymir Surt Thrivaldi Skymir Hrungnir'],
  ['Valkyrie', 'À la fin de la partie, elle rapporte le nombre en face du jeton.', 'Svafa Hildr Brynhildr Olrun Sigrdrifa'],
  ['Animal mythique', 'Il rejoint votre armée comme un Nain.', 'Durathor Garm Hreasvelg Nidhogg Ratatosk Gullinbursti'],
  ['Héros', '', 'Jarika Khrad Andumia Holda Zolkur Olwyn Skaa Astrid Grid Uline Thrud Ylud']
]
const mercText = (n) => { const w = { b: 'Forgeron', h: 'Chasseur', m: 'Mineur', e: 'Explorateur', w: 'Guerrier' }, [a, x, b, y] = mercOf(n), one = (c, v) => w[c] + (v ? ` à ${v} point${v > 1 ? 's' : ''}` : ''); return `${one(a, x)}, ou ${one(b, y)}.` }
// Notches of the Valkyries, from the top of the card
const tracks = { Svafa: [[0, .3], [4, .485], [8, .67], [16, .86]], Hildr: [[0, .3], [8, .485], [16, .67], [0, .86]], Brynhildr: [[0, .255], [3, .415], [6, .58], [10, .735], [16, .9]], Olrun: [[0, .255], [3, .415], [6, .58], [10, .735], [16, .9]], Sigrdrifa: [[0, .3], [0, .485], [8, .67], [16, .86]] }

const mid = (s) => ({
  army: ['Blacksmith1', 'Blacksmith2', 'Hunter1', 'MinerGrade1_1', 'ExplorerGrade8_1', 'WarriorGrade7_1', ...(s.i ? ['Durathor'] : ['Hunter2'])].map((n) => card(n)),
  heroes: ['Skaa'], ext: [...(s.i ? ['Loki', 'Gymir'] : []), ...(s.t ? ['Draupnir', 'M-w6b'] : [])], cmd: 17 + (s.i ? 8 : 0), force: {}, coins: ['0-bronze', '2-bronze', '3-bronze', '5-gold', '7-gold'], scores: [0, 71, 66, 58, 62]
})
const late = (s) => ({
  army: [...['Blacksmith1', 'Blacksmith2', 'Aegur', 'Blacksmith1', 'Hunter1', 'Hunter2', 'Hunter1', 'Hunter2', 'MinerGrade1_1', 'MinerGrade2_1', 'Zoral', 'MinerGrade0_1', 'ExplorerGrade8_1', 'ExplorerGrade11_1', 'ExplorerGrade6_1', 'WarriorGrade7_1', 'WarriorGrade5_1', 'WarriorGrade10_1', 'WarriorGrade9_1'].map((n) => card(n)), ...(s.i ? [card('Hreasvelg'), card('Gullinbursti', 'e'), card('Garm')] : [card('ExplorerGrade9_1')]), ...(s.t ? [card('Vegvisir'), card('M-h_b', 'h')] : [])],
  heroes: s.t ? ['Jarika', 'Holda'] : ['Skaa', 'Uline'], ext: [...(s.i ? ['Loki', 'Gymir', 'Brynhildr', 'Olrun'] : []), ...(s.t ? ['Svalinn', 'M-e8m1', 'M-w6m1'] : [])],
  cmd: (s.t ? 20 + 5 * 4 : 26) + (s.i ? 8 + 33 + 10 + 6 : 0), force: { Brynhildr: 3, Olrun: 2 }, captured: 'ExplorerGrade11_2', used: true, coins: ['0-bronze', '9-gold', '12-gold', '17-gold', '21-gold'], scores: [0, 318, 297, 305, 276], bonus: 21
})
const deal = {
  1: ['WarriorGrade6_1', 'ExplorerGrade9_1', 'Blacksmith1', 'Hunter2', 'MinerGrade2_1'], 2: ['Hunter1', 'WarriorGrade9_1', 'ExplorerGrade5_1', 'Blacksmith2', 'MinerGrade0_1'],
  3: ['ExplorerGrade11_1', 'MinerGrade1_2', 'RoyalOffering3', 'WarriorGrade4_1', 'Hunter1'], myth: ['Nidhogg', 'Freya', 'Svafa', 'Hrungnir', 'Thor']
}
const deal2 = { 1: ['WarriorGrade8_2', 'ExplorerGrade12_2', 'Blacksmith2', 'RoyalOffering5', 'MinerGrade2_2'], 2: ['Hunter2', 'WarriorGrade10_2', 'ExplorerGrade7_2', 'Blacksmith1', 'MinerGrade0_2'], 3: ['ExplorerGrade10_2', 'MinerGrade1_2', 'Hunter1', 'WarriorGrade6_2', 'Hunter2'] }
const camp1 = ['M-w9e11', 'Fafnir', 'M-h_m1', 'Vidofnir', 'Vegvisir'], camp2 = ['M-w9e11b', 'Mjollnir', 'M-b_e8', 'Hofud', 'Gjallarhorn']

// ---------- pieces
const st = (x, y, w, h) => `left:${x}em;top:${y}em;width:${w}em;height:${h}em;`
const box = (c, x, y, w, h, inner = '', more = '') => `<div class="${c}" style="${st(x, y, w, h)}${more}">${inner}</div>`
const btn = (c, x, y, w, h, act, inner, more = '', attr = '') => `<button class="${c}" data-do="${act}" ${attr} style="${st(x, y, w, h)}${more}">${inner}</button>`
/** From the center */
const face = (n, x, y, w, o = {}) => `<div class="card ${o.c || ''}" data-do="${o.act || 'help ' + n}" role="button" aria-label="${texts[n]?.[0] || n}" style="${st(x - w / 2, y - (w * R) / 2, w, w * R)}background-image:url(img/${n.replace(/^M-/, 'M-')}.webp);z-index:${o.z || 1}">${o.in || ''}</div>`
const coin = (id, x, y, s, o = {}) => `<div class="coin ${o.c || ''}" ${o.act ? `data-do="${o.act}" role="button"` : ''} style="${st(x - s / 2, y - s / 2, s, s)}background-image:url(img/coin-${id}.webp);z-index:${o.z || 3}"></div>`
const token = (n, x, y, w, h, more = '') => `<div class="tok" style="${st(x, y, w, h)}background-image:url(img/${n}.webp);${more}"></div>`
const cross = '<svg viewBox="0 0 20 20"><path d="M4 4 16 16M16 4 4 16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>'
const slab = (x, y, w, h, P, x0 = true) => box('slab', x, y, w, h) + (x0 ? btn('x', x + w - (P ? 6.6 : 6), y + 1, P ? 5.6 : 5, P ? 5.6 : 5, 'close', cross, 'z-index:5', 'aria-label="Fermer"') : '')
/** A title placed in the em of the table, whatever its own size */
const title = (x, y, t, small) => `<div class="a" style="left:${x}em;top:${y}em"><div class="${small ? 't2' : 't1'}">${t}</div></div>`
const para = (x, y, w, html) => `<div class="tx" style="left:${x}em;top:${y}em;width:${w}em">${html}</div>`
/** What lies on a card, by its own width */
const onCard = (n, w, s) => {
  const f = s.me.force, t = tracks[n]
  if (t) { const [, y] = t[f[n] || 0]; return token('force', w * .07, w * R * y - w * .09, w * .19, w * .19, 'transform:rotate(-90deg)') }
  if (['Loki', 'Freya', 'Frigg', 'Odin', 'Thor'].includes(n) && !(s.me.used && n === 'Loki') && !(s.star && n === 'Loki')) return token('star', w * .36, w * .55, w * .3, w * .3)
  return ''
}

// ---------- layouts
const L = { W: 177.8, H: 100, main: 149, m: 1.8 }
const land = (s) => {
  const n = Math.max(3, s.n), g = { ...L, P: false }
  g.x = s.t || s.i
  g.armyX = 21.1
  g.cw = g.x ? 17.2 : 20.3
  g.cmdX = g.armyX + 5 * g.cw + 2.8 + (g.x ? 2.6 : 5)
  g.cmdW = g.x ? 150.8 - g.cmdX : 20.3
  g.cardW = g.cw - 2.2
  g.panel = (i) => [152.9, 9.3 + i * 9.1, 23.1, 7.8]
  const by = 9.3 + s.n * 9.1 + 1.3
  g.button = (i) => [152.9, by + i * 6, 23.1, 5.1]
  g.taverns = (open, first) => {
    const t = {}
    if (open === undefined) {
      const camp = s.t && !s.b, cw = 32.8, w = camp ? (L.main - cw - 3 * L.m) / 3 : (L.main - 2 * L.m) / 3, x0 = L.m + (camp ? cw + L.m : 0)
      const two = n === 5 || (camp && n === 4), sw = two ? 11.4 : n === 4 ? 17 : camp ? 14 : 15, card = two ? (camp ? 11.2 : 12.4) : n === 4 ? 11.1 : camp ? 11.2 : 14.4
      ;[1, 2, 3].forEach((k) => { const x = x0 + (k - 1) * (w + L.m); t[k] = lay(x, w, sw, card, two ? 3 : n, n, two ? 1.2 : 2.2, .8, 1) })
      if (camp) t.camp = { ...lay(L.m, cw, 17, 9.9, 3, 5, 1.4, .8, 1), sign: [L.m + (cw - 17) / 2, 7.4, 17, 12] }
      if (camp) { t.camp.top = 21.2; t.camp.area = [L.m, 20, cw, 2 * 9.9 * R + 3.2] }
      g.mid = x0 + (3 * w + 2 * L.m) / 2
      g.tray = two ? [58.6, 11.6, 9.4] : n === 4 ? [50.8, 17.4, 14.2] : camp ? [46.5, 16.6, 13.4] : [52.8, 16.6, 13.4]
    } else {
      const small = s.t ? 14.6 : 29.5, cw = s.t ? (first ? 32.4 : 14.6) : 0
      const w = L.main - 2 * small - 2 * L.m - (cw ? cw + L.m : 0), card = Math.min(n === 5 ? 15.3 : 19.2, (w - (n - 1) * 1.6 - 1.6) / n)
      let x = L.m + (cw ? cw + L.m : 0)
      ;[1, 2, 3].forEach((k) => { const o = k === open; t[k] = { ...lay(x, o ? w : small, o ? 12.4 : 10.2, o ? card : s.t ? 6.5 : n === 4 ? 10.8 : 8.6, o ? n : 2, n, 2.6, 1, o ? 5 : 0, o), open: o, behind: !o }; x += (o ? w : small) + L.m })
      if (cw) t.camp = first ? { sign: [L.m, 8.4, 14, 9.9], card: 9.4, per: 3, count: 5, top: 21.4, gap: [10.6, 9.4 * R + 5.9], cx: L.m + cw / 2, area: [L.m, 20.2, cw, 2 * (9.4 * R + 5.9) + .8] } : { sign: [L.m, 9.8, 14.6, 10.35], shut: true }
    }
    return t
  }
  const lay = (x, w, sw, card, per, count, top, gy, pad, left) => {
    const sign = [left ? x : x + (w - sw) / 2, 9.2, sw, sw * S], y = 9.2 + sw * S + top, lines = Math.ceil(count / per)
    return { sign, card, per, count, top: y, gap: [card + (left ? 1.6 : 1), card * R + gy], cx: x + w / 2, area: [x, y - 1, w, (card * R + gy) * (lines - 1) + card * R + 1 + pad] }
  }
  g.armyY = s.armyY ?? (s.scene === 'mise' && !s.doneBids ? (n === 5 || (s.t && !s.b && n > 3) ? 71.6 : n === 4 ? 70.2 : s.t && !s.b ? 64.6 : 71.4) : n === 5 ? 66.4 : 61.6)
  return g
}
const port = (s) => {
  const n = Math.max(3, s.n), H = s.H, g = { W: 56, H, P: true, m: .8, main: 54.4 }
  g.cw = (54.4 - 2.8 - 2.4) / 6; g.armyX = .8; g.cmdX = .8 + 5 * (g.cw + .7) + 1.7; g.cmdW = g.cw; g.cardW = g.cw - 1.1
  g.panel = (i) => { const w = (54.4 - (s.n - 1) * .6) / s.n; return [.8 + i * (w + .6), 7.9, w, 8.4] }
  g.button = (i) => [.8 + i * 15.3, 17.1, 14.6, 4.7]
  const top = 22.8, foldTop = H - 6, handH = 10.2 + .8 + 8.8, handTop = foldTop - handH - .9
  g.handTop = handTop
  g.taverns = (open, first) => {
    const t = {}
    if (open === undefined) {
      const camp = s.t && !s.b, k0 = camp ? 1 : 0, lane = (handTop - .8 - top) / (3 + k0)
      const mk = (i, count, ratio = S, sw0 = 11) => { const y = top + i * lane, sw = Math.min(sw0, (lane - 2) / ratio), cx = .8 + .8 + sw + 1.2, cw = 55.2 - .8 - cx, card = Math.min((cw - (count - 1) * .8) / count, (lane - 2.4) / R)
        return { sign: [1.6, y + (lane - .8 - sw * ratio) / 2, sw, sw * ratio], card, per: count, count, top: y + (lane - .8 - card * R) / 2, gap: [card + .8, 0], cx: cx + cw / 2, area: [.8, y, 54.4, lane - .8] } }
      ;[1, 2, 3].forEach((k) => (t[k] = mk(k - 1 + k0, n)))
      if (camp) t.camp = mk(0, 5, .71, 10)
    } else {
      const card = Math.min(17, (52.4 - (n - 1) * 1.1) / n), c2 = s.t && first ? Math.min(card, 14) : card, qt = top + 9, bt = qt + 9.4 * S + .9
      t[open] = { sign: [.8, qt, 9.4, 9.4 * S], card: c2, per: n, count: n, top: bt + 1, gap: [c2 + 1.1, 0], cx: 28, area: [.8, bt, 54.4, c2 * R + 6.2], open: true }
      const others = [1, 2, 3].filter((k) => k !== open), w = s.t && !first ? 17.6 : 26.8
      const m = s.t && !first ? 3 : 2
      others.forEach((k, i) => { const x = .8 + i * (w + .8), card = Math.min(5.2, (w - 7.2 - (n - 1) * .3) / n); t[k] = { sign: [x, top + .3, 6.6, 6.6 * S], card, per: n, count: n, top: top + 4 - (card * R) / 2, gap: [card + .3, 0], cx: x + 7.2 + (w - 7.2) / 2, area: [x, top, w, 9], behind: true } })
      if (s.t) { const y = bt + c2 * R + 7.2; t.camp = first ? { sign: [.8, y, 11, 7.8], text: [13.2, y + 2.2], card: 9.7, per: 5, count: 5, top: y + 8.6, gap: [10.6, 0], cx: 28, area: [.8, y + 7.7, 54.4, 9.7 * R + 6.4] } : { sign: [.8 + 2 * (w + .8) + 3, top + .6, 10, 7.1], shut: true } }
      g.bottom = bt + c2 * R + 7.2 + (s.t && first ? 9.7 * R + 15 : 0)
    }
    return t
  }
  g.armyY = s.armyY ?? (s.scene === 'mise' ? foldTop : 60)
  g.fold = s.scene === 'mise' && !s.armyOpen
  return g
}

const cardAt = (t, i) => { const line = Math.floor(i / t.per), inLine = Math.min(t.per, t.count - line * t.per); return [t.cx + ((i % t.per) - (inLine - 1) / 2) * t.gap[0], t.top + (t.card * R) / 2 + line * t.gap[1]] }
const signs = { 1: 'laughing-goblin', 2: 'dancing-dragon', 3: 'shining-horse' }

const drawTaverns = (s, g, t, o = {}) => {
  let h = ''
  const all = [1, 2, 3], anyOpen = all.some((k) => t[k].open)
  if (t.camp) {
    const c = t.camp
    if (!g.P) h += [.12, .88].map((k) => box('chain', c.sign[0] + c.sign[2] * k - .3, 5.7, .6, c.sign[1] - 4.6)).join('')
    if (!c.shut) h += box('canvas', ...c.area)
    h += `<div class="sign" data-do="help Camp" role="button" aria-label="Le Camp" style="${st(...c.sign)}background-image:url(img/camp.webp);z-index:2;${c.shut ? 'opacity:.85' : ''}"></div>`
    if (c.text) h += box('steel plain', c.text[0], c.text[1] - 1, 28, 4.4, '<span>Ou une carte du Camp</span>')
    if (!c.shut) s.camp.forEach((n, i) => { if (!n) return; const [x, y] = cardAt(c, i); h += face(n, x, y, c.card, { c: x < 15 && !g.P ? 'edgel' : '', z: 2 }); if (o.take) h += btn('take', x - c.card / 2, y + (c.card * R) / 2 + .5, c.card, 4.5, `take camp ${i}`, `<span style="font-size:2.2em">Prendre</span>`) })
  }
  all.forEach((k) => {
    const v = t[k], [sx, sy, sw, sh] = v.sign
    if (!g.P) h += [.24, .76].map((q) => box('chain', sx + sw * q - .3, 5.7, .6, sy - 4.5)).join('')
    if (!v.behind) h += box('halo', sx - sw, sy - 6, sw * 3, sh * 2.2)
    if (!v.behind) h += box('wood', ...v.area)
    h += `<div class="sign" style="${st(...v.sign)}background-image:url(img/${signs[k]}.webp);z-index:2;${v.behind ? 'opacity:.85' : ''}"></div>`
    const cs = sw * .6, cx = sx + sw / 2, cy = sy + sw * .29 + cs / 2
    if (o.bids) { const b = s.bids[k]; if (b !== undefined) h += coin(s.me.coins[b], cx, cy, cs, { act: 'back ' + k }); else h += btn('ring', cx - cs / 2, cy - cs / 2, cs, cs, 'bid ' + k, '', 'z-index:4', 'aria-label="Miser ici"') }
    if (anyOpen && !v.open) h += coin('back', cx, cy, cs)
    s.tav[k].slice(0, s.n < 3 ? 3 : s.n).forEach((n, i) => {
      if (!n) return
      const [x, y] = cardAt(v, i), star = s.star === `${k} ${i}`
      const c = o.pick ? (s.picked === `${k} ${i}` ? 'pick' : 'gold') : ''
      h += face(n, x, y, v.card, { c: c + (x < 15 && !g.P ? ' edgel' : ''), z: 2, act: o.pick ? `power ${k} ${i}` : undefined, in: star ? token('star', v.card * .25, v.card * .5, v.card * .5, v.card * .5) : '' })
      if (v.open && o.take) h += btn('take', x - v.card / 2, y + (v.card * R) / 2 + .5, v.card, 4.8, `take ${k} ${i}`, `<span style="${v.card < 10 ? 'font-size:2.2em' : ''}">Prendre</span>`)
    })
    if (v.open) {
      const q = o.queue || [], x = sx + sw + (g.P ? 1 : 2), w = v.area[0] + v.area[2] - x
      h += `<div class="q steel" style="${st(x, sy + (sh - 10.4) / 2, w, 10.4)}">${q.map((p, i) => `<div class="${i === o.turn ? 'on' : i < o.turn ? 'done' : ''}"><div class="c" style="background-image:url(img/coin-${p[1]}.webp)"></div><span style="${g.P && q.length > 4 ? 'font-size:1.95em' : ''}">${names[p[0]]}</span></div>`).join('')}</div>`
    }
  })
  return h
}

const drawArmy = (s, g, o = {}) => {
  let h = ''
  const me = ui.m === 'enrole' ? { ...s.me, ext: s.me.ext.filter((n) => !n.startsWith('M-')) } : s.me, y = g.armyY, by = Object.fromEntries(cls.map((c) => [c, me.army.filter((a) => a[1] === c)]))
  const counts = cls.map((c) => by[c].flatMap((a) => a[2]).length), step = Math.min(g.cardW * .235, o.step || 9)
  cls.forEach((c, i) => {
    const x = g.armyX + i * (g.cw + .7), H = g.fold ? 5.5 : 4 + (counts[i] ? .4 + g.cardW * R + (counts[i] - 1) * step : 6) + 3.7
    h += `<div class="col ${g.fold ? 'fold' : ''}" style="${st(x, y, g.cw, H)}background:linear-gradient(${color[c]} 4em,color-mix(in srgb,${color[c]} 60%,transparent) 4em)"><button class="hd" data-do="${g.fold ? 'army' : 'cols'}"><img src="img/${icon[c]}-icon.webp" alt="${label[c]}"><small>×${counts[i]}</small><b>${points(c, by[c], me.bonus)}</b></button></div>`
    if (g.fold) return
    let k = 0
    by[c].forEach((a, j) => { const cy = y + 4.4 + (g.cardW * R) / 2 + k * step; k += a[2].length; const allowed = o.ring && o.ring(a); h += face(a[0], x + g.cw / 2, cy, g.cardW, { z: j + 1, c: (allowed ? 'gold' : '') + ' edgeb', act: allowed ? 'discard ' + s.me.army.indexOf(a) : undefined }) })
  })
  const lines = Math.min(...counts), x = g.cmdX
  if (lines && !g.fold) h += box('line', g.armyX - .4, y + 4.4 + lines * step - .15, 5 * g.cw + 3.6, .3)
  const wide = !g.P && g.x, list = [me.heroes, me.ext], longest = Math.max(...(wide ? list.map((l) => l.length) : [me.heroes.length + me.ext.length]))
  const room = (o.bottom || g.H) - y - 5 - g.cardW * R * .45, st2 = Math.min(g.cardW * .3, room / Math.max(1, longest - 1))
  h += `<div class="col cmd" style="${st(x, y, g.cmdW, g.fold ? 5 : Math.min(g.H - y + 3, 5 + g.cardW * R + (longest - 1) * st2 + .8))}"><button class="hd" data-do="cmd"><img src="img/command-icon.webp" class="raw" alt="Commandement">${wide ? '<small>Commandement</small>' : ''}<b>${me.cmd}</b></button></div>`
  if (!g.fold) (wide ? list : [[...me.heroes, ...me.ext]]).forEach((l, c) => l.forEach((n, j) => {
    const cx = wide ? x + g.cmdW / 2 + (c ? 1 : -1) * (g.cardW / 2 + .9) : x + g.cmdW / 2, cy = y + 4.8 + (g.cardW * R) / 2 + j * st2
    h += face(n, cx, cy, g.cardW, { z: j + 1, c: 'edgeb', act: s.i || s.t ? 'cmd' : undefined, in: tracks[n] || j < l.length - 1 ? '' : onCard(n, g.cardW, s) })
    if (tracks[n]) h += `<div class="chip" style="${st(cx + g.cardW * (g.P ? .02 : .1), cy - (g.cardW * R) / 2 + g.cardW * .06, g.cardW * .2 + (g.P ? .6 : 0), g.cardW * .18 + (g.P ? .5 : 0))}z-index:${j + 1}"><span>${tracks[n][me.force[n] || 0][0]}</span></div>`
  }))
  return h
}

const drawPanels = (s, g, on) => {
  const my = s.me.scores.slice(); my[0] = cls.reduce((a, c) => a + points(c, s.me.army.filter((x) => x[1] === c), s.me.bonus), 0) + s.me.cmd + s.me.coins.reduce((a, c) => a + parseInt(c), 0)
  let h = names.slice(0, s.n).map((n, i) => { const w = g.panel(i)[2]; return `<button class="panel steel ${on.includes(i) ? 'on' : ''}" data-do="see" style="${st(...g.panel(i))}"><span class="av" style="background-image:url(img/${faces[i]}.webp)"></span><span class="nm" style="font-size:${g.P ? Math.min(1.9, (w - 1) / (n.length * .56)) : 2.3}em">${n}</span><b>${my[i]}</b><small>12:40</small><img class="gem" src="img/gem-${[3, 5, 1, 4, 2][i]}.webp" alt=""></button>` }).join('')
  const b = ['Héros', 'Trésor', 'Distinctions'], acts = ['heros', 'close', 'close']
  if (s.t && s.b) b.unshift('Camp'), acts.unshift('camp')
  h += b.map((n, i) => { let r = g.button(i); if (g.P && b.length > 3) r = [.8 + i * 11.5, 17.1, 10.9, 4.7]; return btn('plain steel', ...r, acts[i], `<span style="${g.P ? `font-size:${b.length > 3 ? 1.85 : 2.35}em` : ''}">${n}</span>`) }).join('')
  if (!g.P) h += face(s.late ? 'age2-back' : 'age1-back', 159, 91.6, 8.6)
  else h += face(s.late ? 'age2-back' : 'age1-back', b.length > 3 ? 50 : 49.3, 19.45, 3.5) + (b.length > 3 ? '' : face('RoyalOffering3', 53.6, 19.45, 3.5))
  if (!g.P) h += face('RoyalOffering3', 170, 91.6, 8.6, { act: 'defausse', c: 'edgeb' })
  return h
}
const coinsLeft = (s, g) => {
  const y = g.armyY, u = [2, 3]
  if (g.P) return ''
  return box('steel plain', 4.4, y, 12, 3.4, '<span style="font-size:2.3em">Bourse</span>') + u.map((c, i) => coin(s.me.coins[c + 1] || 'back', 10.4, y + 3.4 + 1 + 5.8 + i * 12.6, 11.6)).join('')
}

// ---------- moments
const V = {}
V.mise = (s, g) => {
  const t = g.taverns(), done = [1, 2, 3].every((k) => s.bids[k] !== undefined)
  s.doneBids = done
  let h = drawTaverns(s, g, t, { bids: true }) + drawArmy(s, g) + drawPanels(s, g, [0, 1, 2].filter((i) => i || !done))
  const hand = s.me.coins.map((c, i) => i).filter((i) => !Object.values(s.bids).includes(i))
  if (g.P) {
    hand.forEach((i, k) => (h += coin(s.me.coins[i], 28 + (k - (hand.length - 1) / 2) * 10.7, g.handTop + 5.1, 10.2, { act: 'coin ' + i, c: s.sel === i ? 'sel' : 'gold' })))
    h += box('steel plain', 7, g.handTop + 11 + 2.6, 12, 3.6, '<span style="font-size:2.3em">Bourse</span>') + [0, 1].map((i) => box('coin', 27.6 + i * 10.4 - 4.4, g.handTop + 11, 8.8, 8.8, '', 'background:#0006;')).join('')
  } else {
    const [y, H, c] = g.tray, w = 5 * (c + 2.6) + 4
    h += box('steel', g.mid - w / 2, y, w, H, '', 'border-radius:1em;box-shadow:0 .6em 2em #000c,0 0 4em #f0b93c40,inset 0 0 0 .2em #a58a5c')
    hand.forEach((i, k) => (h += coin(s.me.coins[i], g.mid + (k - (hand.length - 1) / 2) * (c + 2.6), y + H / 2, c, { act: 'coin ' + i, c: s.sel === i ? 'sel' : 'gold' })))
    h += box('steel plain', 4.4, g.armyY, 12, 3.4, '<span style="font-size:2.3em">Bourse</span>') + [0, 1].map((i) => box('coin', 10.4 + (i ? 4.8 : -4.8) - 4.6, g.armyY + 4.4, 9.2, 9.2, '', 'background:#0008;')).join('')
  }
  if (s.b && s.campOpen) {
    const w = g.P ? 54.4 : 76, x = g.P ? .8 : 76.3 - w / 2, c = g.P ? 9.6 : 12, y = g.P ? 22.6 : 23.4, H = c * R + 9
    h += `<div class="stage" style="pointer-events:none"><div style="pointer-events:auto">${slab(x, y, w, H, g.P)}${title(x + 1.8, y + 2, 'Le Camp', 1)}${s.camp.map((n, i) => face(n, x + w / 2 + (i - 2) * (c + 1), y + 7.4 + (c * R) / 2, c)).join('')}</div></div>`
  }
  return [done ? 'Les autres joueurs misent' : 'Placez une pièce sur chaque taverne', h]
}
const queue = (n) => [[0, '7-gold'], [1, '6-gold'], [2, '5-bronze'], [3, '4-bronze'], [4, '3-bronze']].slice(0, n)
V.choix = (s, g) => {
  const first = s.step !== 1, t = g.taverns(1, first)
  if (g.P) g.armyY = g.bottom + 1
  const camp = s.t && first
  return [first ? (s.t ? 'Prenez une carte dans la taverne ou au Camp' : 'Prenez une carte dans la taverne') : 'Valériane doit prendre une carte', drawTaverns(s, g, t, { take: first, queue: queue(s.n), turn: first ? 0 : 1 }) + coinsLeft(s, g) + drawArmy(s, g) + drawPanels(s, g, [first ? 0 : 1]), camp]
}
V.dieux = (s, g) => {
  const t = g.taverns(), n = s.god
  let h = drawTaverns(s, g, t, { pick: !s.star && !s.swapped }) + drawArmy(s, g) + drawPanels(s, g, [0])
  const lines = { Loki: ['Loki peut réserver une carte', 'Touchez celle que vous voulez : les autres ne pourront pas la prendre. Ce pouvoir sert une seule fois.'], Freya: ['Freya peut échanger deux cartes', s.picked ? 'Touchez maintenant une carte d’une autre taverne.' : 'Touchez deux cartes de deux tavernes différentes. Ce pouvoir sert une seule fois.'] }[n]
  const done = s.star || s.swapped
  if (g.P) {
    const y = g.handTop - .4
    h += box('steel', .8, y, 54.4, 20) + face(n, 7.6, y + 10, 11.8, { in: done ? '' : token('star', 4.2, 6.4, 3.5, 3.5) }) + para(15.2, y + 1.6, 38.6, `<h3 style="font-size:2.7em">${done ? 'C’est fait' : lines[0]}</h3><p>${done ? 'Les mises commencent.' : lines[1]}</p>`) + (done ? '' : btn('plain steel', 15.2, y + 13.6, 25, 5.2, 'keep', '<span>Garder pour plus tard</span>'))
  } else {
    const [y0] = g.tray, y = y0 - .2, H = g.armyY - y - .8, w = 104, x = g.mid - w / 2 - 0, cw = Math.min(10, (H - 1.6) / R)
    h += box('steel', x, y, w, H, '', 'border-radius:.6em') + face(n, x + 1.2 + cw / 2, y + H / 2, cw, { in: done ? '' : token('star', cw * .35, cw * .55, cw * .3, cw * .3) }) + para(x + cw + 3.6, y + H / 2 - 4.8, 60, `<h3 style="font-size:3.4em">${done ? 'C’est fait' : lines[0]}</h3><p>${done ? 'Les mises commencent.' : lines[1]}</p>`) + (done ? '' : btn('plain steel', x + w - 27.4, y + H / 2 - 2.8, 26, 5.6, 'keep', '<span>Garder pour plus tard</span>'))
  }
  return [done ? 'Placez une pièce sur chaque taverne' : `Vous pouvez utiliser ${n}`, h]
}
const base = (s, g, open = 1) => { const t = g.taverns(open, false); if (g.P) g.armyY = g.bottom + 1; return drawTaverns(s, g, t, { queue: queue(s.n), turn: 0 }) + coinsLeft(s, g) + drawArmy(s, g) + drawPanels(s, g, [0]) }
const staged = (s, g, html, open) => base(s, g, open) + '<div class="veil"></div><div class="stage">' + html + '</div>'
V.geant = (s, g) => {
  let h
  if (g.P) {
    const y = g.H - 79, w = 18
    h = slab(0, y, 56, 79, 1) + title(1.8, y + 2, 'Donner la carte à Gymir ?') + [['Gymir', 14.4, 'La donner', 'À la fin de la partie, elle vous rapporte <b>3 fois sa valeur</b>. Elle ne compte pas dans votre armée.'], ['ExplorerGrade9_1', 41.6, 'La garder', 'Elle rejoint vos Explorateurs. <b>Gymir perd son pouvoir.</b>']].map(([n, x, b, t], i) => (i ? face(n, x, y + 24.4 + 2, w, { c: 'big' }) : face('ExplorerGrade9_1', x, y + 22.4, w, { c: 'big' }) + face('Gymir', x, y + 22.4 + 4.4, w, { c: 'big', z: 2 })) + para(x - 12.4, y + 43.6, 24.8, `<p>${t}</p>`) + btn('go', x - 12.4, y + 59, 24.8, 6.6, 'geant ' + i, `<span>${b}</span>`)).join('') + token('hand-e', 1.8, y + 68.6, 6, 7.4) + para(9.6, y + 69.6, 40, '<p>Ce jeton rappelle que Gymir attend un Explorateur.</p>')
  } else {
    const x = 27, y = 9, w = 24
    h = slab(x, y, 120, 82) + title(x + 3.3, y + 2.9, 'Donner la carte à Gymir ?') + [['Gymir', x + 34, 'La donner', 'À la fin de la partie, elle vous rapporte <b>3 fois sa valeur</b>. Elle ne compte pas dans votre armée.'], ['e', x + 86, 'La garder', 'Elle rejoint vos Explorateurs. <b>Gymir perd son pouvoir.</b>']].map(([n, cx, b, t], i) => (i ? face('ExplorerGrade9_1', cx, y + 30 + 1.6, w, { c: 'big' }) : face('ExplorerGrade9_1', cx, y + 28.6, w, { c: 'big' }) + face('Gymir', cx, y + 28.6 + 5.8, w, { c: 'big', z: 2 }) + token('hand-e', cx - 21, y + 22, 7.4, 9)) + `<div style="text-align:center">${para(cx - 20, y + 55.4, 40, `<p>${t}</p>`)}</div>` + btn('go', cx - 15, y + 66, 30, 7.6, 'geant ' + i, `<span>${b}</span>`)).join('') + box('', x + 60, y + 14, .15, 58, '', 'position:absolute;background:#fff3')
  }
  return ['Donnez la carte à Gymir ou gardez-la', staged(s, g, h)]
}
V.pioche = (s, g) => {
  const five = ['Ratatosk', 'Odin', 'Sigrdrifa', 'Surt', 'Hreasvelg'], n = s.keep.length
  let h
  if (g.P) { const y = g.H - 92, c = 16.6; h = slab(0, y, 56, 92, 1) + title(1.8, y + 2, 'Gardez 2 cartes sur 5') + para(1.8, y + 7.6, 46, '<p>Skymir a capturé un Chasseur : voici sa récompense.</p>') + five.map((f, i) => face(f, i < 3 ? 10.4 + i * 17.6 : 19.2 + (i - 3) * 17.6, i < 3 ? y + 28 : y + 54.4, c, { act: 'keep2 ' + i, c: s.keep.includes(i) ? 'pick big' : 'gold big' })).join('') + `<button class="go" ${n === 2 ? '' : 'disabled'} data-do="done" style="${st(10, y + 72, 36, 7)}"><span>${n === 2 ? 'Garder ces 2 cartes' : `Choisissez encore ${2 - n}`}</span></button>` }
  else { const x = 13, y = 14, c = 26.6; h = slab(x, y, 151.8, 66) + title(x + 3.3, y + 2.9, 'Gardez 2 cartes sur 5') + para(x + 3.3, y + 8.6, 90, '<p>Skymir a capturé un Chasseur : voici sa récompense.</p>') + five.map((f, i) => face(f, x + 75.9 + (i - 2) * 28.6, y + 33.6, c, { act: 'keep2 ' + i, c: s.keep.includes(i) ? 'pick big' : 'gold big' })).join('') + `<button class="go" ${n === 2 ? '' : 'disabled'} data-do="done" style="${st(x + 56, y + 55.8, 40, 7.4)}"><span>${n === 2 ? 'Garder ces 2 cartes' : `Choisissez encore ${2 - n}`}</span></button>` }
  return ['Gardez 2 cartes Mythologie', staged(s, g, h)]
}
const heroes = ['Bonfur', 'Aegur', 'Dagda', 'Aral', 'Lokdur', 'Zoral', 'Idunn', 'Hourya', 'Kraal', 'Tarah', 'Astrid', 'DwergYmir', 'DwergAesir', 'DwergSigmir', 'DwergJungir', 'DwergBergelmir', 'Thrud', 'Ylud', 'Skaa', 'Uline', 'Grid'], newHeroes = ['Jarika', 'Khrad', 'Andumia', 'Holda', 'Zolkur', 'Olwyn']
V.heros = (s, g) => {
  const list = s.t ? [...heroes, ...newHeroes] : heroes, read = s.read || 'Holda', [nm, tx] = texts[read] || [read, 'Le texte d’aujourd’hui, inchangé.'], gone = ['Skaa']
  let h, per, c, x0, y0, gx, gy
  if (g.P) { const bottom = g.H - 27; [per, c] = [5, 9]; for (const p of [5, 6, 7]) { const l = Math.ceil(list.length / p), w = Math.min((53.4 - (p - 1) * .8) / p, ((bottom - 16) / l - .8) / R); if (w > c || p === 5) { per = p; c = w } } gx = c + .8; gy = c * R + .8; x0 = 28 - ((per - 1) / 2) * gx; y0 = 16 + (c * R) / 2 } else { per = list.length > 21 ? 9 : 7; c = per === 9 ? 12.6 : 16.2; gx = per === 9 ? 13.4 : 17.1; gy = per === 9 ? 23.4 : 25.4; x0 = 19 - (per === 9 ? 1.8 : 0); y0 = 30 }
  h = (g.P ? slab(0, 5.7, 56, g.H - 5.7, 1) : slab(7.8, 8.4, 162.2, 89)) + title(g.P ? 1.6 : 10.9, g.P ? 7.6 : 11.1, 'Choisissez un Héros') + list.map((n, i) => { const x = x0 + (i % per) * gx, y = y0 + Math.floor(i / per) * gy; return gone.includes(n) ? box('hole', x - c / 2, y - (c * R) / 2, c, c * R) : face(n, x, y, c, { act: 'read ' + n, c: (read === n ? 'pick' : '') + (g.P ? ' big' : '') }) }).join('')
  if (g.P) h += box('', 0, g.H - 26, 56, 26, '', 'position:absolute;background:#1c2026;box-shadow:0 -.3em 1.2em #000a') + face(read, 9.3, g.H - 13, 15.2, { c: 'big' }) + para(18.6, g.H - 24.4, 36, `<h3>${nm}</h3><p>${tx}</p>`) + btn('go', 18.6, g.H - 9, 32, 6.4, 'done', `<span>Recruter ${nm}</span>`)
  else h += face(read, 150.8, 41.3, 30, { c: 'big' }) + para(135.8, 65, 30, `<h3>${nm}</h3><p>${tx}</p>`) + btn('go', 135.8, 87, 30, 7, 'done', `<span>Recruter ${nm}</span>`)
  return ['Recrutez un Héros', staged(s, g, h)]
}
V.defausse = (s, g) => {
  const pile = { b: ['Blacksmith1', 'Blacksmith2'], h: ['Hunter1', 'Hunter2', 'Hunter1'], m: ['MinerGrade2_1', 'MinerGrade0_1'], e: ['ExplorerGrade12_1', 'ExplorerGrade5_1', 'ExplorerGrade7_1'], w: ['WarriorGrade10_1', 'WarriorGrade8_1', 'WarriorGrade3_1'], o: ['RoyalOffering5', 'RoyalOffering3', 'RoyalOffering3'] }
  const keys = [...cls, 'o'], P = g.P, x = P ? 0 : 20, y = P ? 5.7 : 8.4, w = P ? 56 : 137, H = P ? g.H - 5.7 : 88, cw = P ? 8.4 : 19.4, gap = P ? .7 : 1.6, c = P ? 7.8 : 16.4, sx = x + (w - 6 * cw - 5 * gap) / 2, top = y + (P ? 15 : 16)
  let h = slab(x, y, w, H, P) + title(x + (P ? 1.6 : 3.3), y + (P ? 1.9 : 2.9), 'Prenez une carte') + para(x + (P ? 1.6 : 3.3), y + (P ? 7.4 : 8.6), P ? 46 : 100, '<p>Un Nain rejoint votre armée, une Offrande royale améliore une de vos pièces.</p>')
  keys.forEach((k, i) => { const cx = sx + i * (cw + gap), st2 = P ? 12 : c * .62; h += `<div class="col" style="${st(cx, top, cw, 5.4 + c * R + (pile[k].length - 1) * st2 + 3)}background:${color[k] || '#8a6a2a'}99"></div><div class="hd" style="position:absolute;${st(cx, top, cw, 4)}background:${color[k] || '#8a6a2a'}"><img ${k === 'o' ? 'class="raw"' : ''} src="img/${k === 'o' ? 'treasure' : icon[k]}-icon.webp" alt="${label[k] || 'Offrandes'}"></div>` + pile[k].map((n, j) => face(n, cx + cw / 2, top + 4.6 + (c * R) / 2 + j * st2, c, { z: j + 1, act: `disc ${k}${j}`, c: s.disc === k + j ? 'pick' : 'gold' })).join('') })
  h += `<button class="go" ${s.disc ? '' : 'disabled'} data-do="done" style="${P ? st(12, g.H - 10, 32, 6.8) : st(x + w / 2 - 17, y + H - 10, 34, 7.2)}"><span>${s.disc ? 'Prendre cette carte' : 'Touchez une carte'}</span></button>`
  return ['Prenez une carte de la défausse', staged(s, g, h)]
}
V.enrole = (s, g) => {
  const P = g.P, order = s.last ? [[1, 1], [3, 1], [0, 2], [2, 0], [4, 0]] : [[0, 2], [1, 1], [3, 1], [2, 0], [4, 0]], left = s.me.ext.filter((n) => n.startsWith('M-'))
  let h = ''
  if (P) g.armyY = 74
  h += drawArmy(s, g) + coinsLeft(s, g) + drawPanels(s, g, [0])
  const x = P ? .8 : 1.8, y = P ? 22.8 : 8.6, w = P ? 54.4 : 149, H = (P ? 50 : g.armyY - 10.2)
  h += box('canvas', x, y, w, H)
  h += `<div class="sign" style="${st(x + 1.4, y + 1.2, P ? 11 : 17, P ? 7.8 : 12)}background-image:url(img/camp.webp)"></div>`
  const q = order.filter(([i]) => i < s.n), qx = x + (P ? 13.6 : 21), qw = P ? 39.4 : 60
  h += `<div class="q steel" style="${st(qx, y + 1.4, qw, P ? 7.4 : 9.6)}">${q.map(([i, c], k) => `<div class="${(s.last ? s.ready && i === 0 : !k) ? 'on' : ''}"><u style="${P ? 'font-size:2.6em' : ''}">${i ? c : left.length}<img src="img/pad-boar.webp" alt=" mercenaires"></u><span style="${P ? 'font-size:1.8em' : ''}">${names[i]}</span></div>`).join('')}</div>`
  if (!s.start) h += `<div style="${P ? '' : ''}">${para(x + (P ? 2 : 86), y + (P ? 11 : 1.8), P ? 50 : 60, '<p style="color:#1d1506;font-weight:600">Vous avez le plus de Mercenaires : placez-les d’abord, ou après avoir vu les autres.</p>')}</div>`
  const cw = P ? 13.4 : 16.6, cy = y + (P ? 17 : 14.4) + (cw * R) / 2
  left.forEach((n, i) => {
    const cx = P ? x + w / 2 + (i - (left.length - 1) / 2) * 26 : x + (s.start ? w / 2 : 42) + (i - (left.length - 1) / 2) * 38
    h += face(n, cx, cy, cw, { c: 'big' })
    if (s.start) mercOf(n).filter((_, k) => !(k % 2)).forEach((c, k) => (h += P ? btn('half', cx - 12 + k * 12.3, cy + (cw * R) / 2 + 1.4, 11.7, 6.4, `enrol ${n} ${c}`, `<img src="img/${icon[c]}-icon.webp" alt="${label[c]}">`, `background:${color[c]}`) : btn('half', cx - 17.6 + k * 18, cy + (cw * R) / 2 + 1.2, 17.2, 6, `enrol ${n} ${c}`, `<img src="img/${icon[c]}-icon.webp" alt=""><span style="font-size:2.1em">${label[c]}</span>`, `background:${color[c]}`)))
  })
  if (!s.start) h += P ? btn('go', 4, y + 40.4, 23.4, 6.4, 'first', '<span>Commencer</span>') + btn('plain steel', 29, y + 40.4, 23, 6.4, 'last', '<span>Passer en dernier</span>') : btn('go', x + 88, y + 19, 30, 7.4, 'first', '<span>Commencer</span>') + btn('plain steel', x + 88, y + 28.4, 28, 7, 'last', '<span>Passer en dernier</span>')
  if (!left.length) h += title(x + (P ? 6 : 24), y + (P ? 25 : 28), '<span style="color:#1d1506">Vos Mercenaires sont en place</span>', P)
  return [!s.start ? 'Fin de l’âge : enrôlement des Mercenaires' : left.length ? 'Choisissez la classe de chaque Mercenaire' : 'Valériane place ses Mercenaires', h]
}
V.odin = (s, g) => {
  const P = g.P, mine = ['Skaa'], out = ['Astrid', 'Grid', 'Uline', 'Thrud', 'Ylud', ...(s.t ? ['Jarika', 'Khrad', 'Andumia', 'Holda'] : ['DwergYmir', 'DwergAesir', 'DwergSigmir', 'DwergJungir'])], r = s.read && out.includes(s.read) ? s.read : 'Uline', [nm, tx] = texts[r] || [r, 'Le texte d’aujourd’hui, inchangé.']
  let h
  if (P) { const y = 5.7; h = slab(0, y, 56, g.H - y, 1) + title(1.6, y + 1.9, 'Échangez un Héros') + title(1.6, y + 9, 'Vous rendez', 1) + face('Skaa', 9.6, y + 24.6, 14.4, { c: 'pick big' }) + para(19, y + 14, 34, '<h3>Skaa</h3><p>Odin le reprend et vous en donne un autre. Ce pouvoir sert une seule fois.</p>') + title(1.6, y + 38, 'Vous recrutez', 1) + out.map((n, i) => face(n, 6.6 + (i % 5) * 10.7, y + 50.4 + Math.floor(i / 5) * 16, 10, { act: 'read ' + n, c: r === n ? 'pick big' : 'gold big' })).join('') + box('', 0, g.H - 25, 56, 25, '', 'position:absolute;background:#1c2026') + para(2, g.H - 23, 52, `<h3>${nm}</h3><p>${tx}</p>`) + btn('go', 2, g.H - 9, 26, 6.4, 'done', `<span>Échanger</span>`) + btn('plain steel', 30, g.H - 9, 24, 6.4, 'done', '<span>Garder Odin</span>') }
  else { const x = 7.8; h = slab(x, 8.4, 162.2, 85) + title(x + 3.1, 11.1, 'Échangez un Héros') + para(x + 3.1, 16.2, 110, '<p>Odin reprend un de vos Héros neutres et vous en donne un autre. Ce pouvoir sert une seule fois.</p>') + title(x + 3.1, 21, 'Vous rendez', 1) + face('Skaa', x + 14.6, 43, 23, { c: 'pick big' }) + title(x + 34, 21, 'Vous recrutez', 1) + out.map((n, i) => face(n, x + 42 + (i % 5) * 17.6, 37.6 + Math.floor(i / 5) * 25.4, 16.2, { act: 'read ' + n, c: r === n ? 'pick' : 'gold' })).join('') + para(x + 129, 24.4, 30, `<h3>${nm}</h3><p>${tx}</p>`) + btn('go', x + 129, 70, 28, 7, 'done', '<span>Échanger</span>') + btn('plain steel', x + 129, 79, 26, 6.4, 'done', '<span>Garder Odin</span>') }
  return ['Fin de votre tour : vous pouvez utiliser Odin', staged(s, g, h)]
}
V.piece = (s, g) => {
  const im = (c, w) => `<img src="img/coin-${c}.webp" style="width:${w}em;height:${w}em" alt="${parseInt(c)}">`, P = g.P, w = P ? 52.8 : 97.8, opt = [[['3-bronze', '+3', '6-gold'], ['5-gold', '+2', '7-gold']], [['3-bronze', '+2', '5-gold'], ['5-gold', '+3', '8-gold']]]
  const x = P ? 0 : 36.7, W = P ? 56 : 104.4, H = P ? 74 : 72, y = P ? g.H - H : 14, k = P ? 7 : 8.6
  let h = slab(x, y, W, H, P) + title(x + (P ? 1.6 : 3.3), y + (P ? 2 : 2.9), 'Améliorez votre bourse') + para(x + (P ? 1.6 : 3.3), y + (P ? 7.6 : 8.6), P ? 46 : 80, '<p>Une pièce gagne +3, l’autre +2. Choisissez la répartition.</p>')
  h += opt.map((o, i) => btn('choice', x + (W - w) / 2, y + (P ? 14.4 : 14) + i * (P ? 11.8 : 13.4), w, P ? 10.4 : 11.6, 'done', o.map(([a, b, c]) => im(a, k) + `<b>${b}</b>` + im(c, k + .8)).join('<i></i>'))).join('')
  const ty = y + (P ? 39.4 : 42.4), per = P ? 7 : 11, sx = P ? 7.5 : 8.9, sz = P ? 6.7 : 7.6
  h += title(x + (P ? 1.6 : 3.3), ty, 'Trésor royal', 1) + Array.from({ length: 21 }, (_, i) => coin(`${i + 5}-gold`, (P ? 5.5 : 44.4) + (i % per) * sx, ty + (P ? 9.4 : 10) + Math.floor(i / per) * (P ? 7.4 : 8.4) , sz)).join('')
  return ['Améliorez les deux pièces de votre bourse', staged(s, g, h)]
}
V.thor = (s, g) => {
  const P = g.P, done = s.blocked, y = P ? 22.8 : 8.6, H = P ? 20.6 : 17.4, x = P ? .8 : 1.8, w = P ? 54.4 : 149
  g.armyY = P ? 45 : 28
  let h = drawArmy(s, g, { ring: (a) => s.gone < (done ? 1 : 2) && a[1] !== 'h' && a[1] !== s.lost && a === s.me.army.filter((c) => c[1] === a[1]).pop() }) + drawPanels(s, g, [0]) + box('steel', x, y, w, H)
  if (P) h += face('Thor', x + 7.2, y + 10.3, 12, { in: done ? '' : token('star', 4.2, 6.6, 3.6, 3.6) }) + para(x + 15, y + 1.8, 38, `<h3 style="font-size:2.7em">${done ? 'Thor vous en épargne une' : 'Dagda vous coûte 2 cartes'}</h3><p>${done ? 'Touchez la carte à défausser.' : 'La dernière carte de deux autres classes. Thor peut vous en épargner une, une seule fois.'}</p>`) + (done ? '' : btn('go', x + 15, y + 13.6, 32, 5.6, 'thor', '<span>Utiliser Thor</span>'))
  else h += face('Dagda', x + 7, y + 8.7, 10.4) + face('Thor', x + 130, y + 8.7, 10.4, { in: done ? '' : token('star', 3.6, 5.8, 3.2, 3.2) }) + para(x + 15, y + 4, 76, `<h3>${done ? 'Thor vous en épargne une' : 'Dagda vous coûte 2 cartes'}</h3><p>${done ? 'Touchez la carte à défausser.' : 'Touchez la dernière carte de deux autres classes. Thor peut vous en épargner une, une seule fois.'}</p>`) + (done ? '' : btn('go', x + 93, y + 5, 30, 7.4, 'thor', '<span>Utiliser Thor</span>'))
  if (!P) h += box('steel plain', 4.4, 28, 12, 3.4, '<span>Bourse</span>') + [3, 4].map((c, i) => coin(s.me.coins[c], 10.4, 38.2 + i * 12.6, 11.6)).join('')
  return [done ? 'Défaussez une carte de votre armée' : 'Défaussez deux cartes de votre armée', h]
}
V.zone = (s, g) => {
  const P = g.P, { me } = s, fam = [['Héros et Distinctions', me.heroes]]
  if (s.t) fam.push(['Artefacts', me.ext.filter((n) => ['Draupnir', 'Svalinn'].includes(n))], ['Mercenaires en attente', me.ext.filter((n) => n.startsWith('M-'))])
  if (s.i) fam.push(['Ases', ['Loki']], ['Géants', ['Gymir']], ['Valkyries', ['Brynhildr', 'Olrun']])
  const val = { Skaa: 17, Uline: 9, Jarika: 8, Holda: 12, Svalinn: 20, Loki: 8, Gymir: 33, Brynhildr: 10, Olrun: 6 }
  let h = P ? slab(0, 5.7, 56, g.H - 5.7, 1) : slab(7.8, 8.4, 162.2, 85)
  h += title(P ? 1.6 : 11, P ? 7.6 : 11.2, 'Votre commandement') + (P ? title(1.6, 13, `<span style="color:#ffd15c">${me.cmd} points</span>`, 1) : `<div class="a" style="left:128em;top:12.2em"><div class="t2" style="color:#ffd15c">${me.cmd} points</div></div>`)
  const c = P ? 11.6 : 16.6, gap = c + (P ? 1.2 : 1.6)
  let x = P ? 1.6 : 11, y = P ? 20 : 20.4
  fam.filter((f) => f[1].length).forEach(([t, l]) => {
    const w = l.length * gap, need = Math.max(w, P ? t.length * 1.05 : t.length * 1.3)
    if (x + need > (P ? 56 : 168)) { x = P ? 1.6 : 11; y += P ? c * R + 9 : c * R + 11.4 }
    h += `<div class="a" style="left:${x}em;top:${y}em"><div class="t2" style="font-size:${P ? 2 : 2.7}em">${t}</div></div>`
    l.forEach((n, i) => { const cx = x + c / 2 + i * gap, cy = y + (P ? 3.4 : 4.4) + (c * R) / 2
      if (n === 'Gymir' && me.captured) h += face(me.captured, cx, cy - .4, c, { c: 'big' }) + face(n, cx, cy + c * .2, c, { z: 2, c: 'big' })
      else h += face(n, cx, cy, c, { in: onCard(n, c, s), c: 'big' })
      if (n === 'Olrun') h += box('', cx - c * .41, cy - (c * R) / 2 + c * .1, c * .22, c * .22, `<img src="img/hunter-icon.webp" alt="Chasseurs" style="width:80%;margin:10%;filter:brightness(0) invert(1)">`, `position:absolute;z-index:3;background:${color.h};border-radius:.2em`)
      h += `<div class="a" style="left:${cx - 6}em;width:12em;top:${cy + (c * R) / 2 + (n === 'Gymir' ? c * .2 : 0) + .5}em;text-align:center"><b class="n" style="font-size:${P ? 2 : 2.4}em">${val[n] !== undefined ? val[n] : 'à placer'}</b></div>` })
    x += need + (P ? 1.4 : 3)
  })
  return ['Placez une pièce sur chaque taverne', base(s, g) + '<div class="veil"></div><div class="stage">' + h + '</div>']
}
V.fin = (s, g) => V.mise(s, g)
V.score = (s, g) => {
  const n = s.n, P = g.P, { me } = s, rows = [...cls.map((c) => [`pad-${icon[c]}`, label[c], points(c, me.army.filter((a) => a[1] === c), me.bonus)]), ['pad-neutral', 'Héros', s.t ? 20 : 26], ...(s.t ? [['pad-thungvellir', 'Artefacts', 20, 1]] : []), ...(s.i ? [['pad-idavoll', 'Mythologie', 57, 1]] : []), ['pad-remaining', 'Pièces', 59]]
  const others = [[42, 49, 36, 44, 38, 34, 20, 20, 35], [25, 64, 24, 55, 30, 27, 20, 15, 37], [33, 49, 25, 50, 33, 30, 24, 24, 37], [33, 36, 40, 38, 37, 20, 15, 20, 37]]
  if (!s.t) others.forEach((o) => o.splice(6, 1))
  if (!s.i) others.forEach((o) => o.splice(s.t ? 7 : 6, 1))
  const tot = [0, 1, 2, 3, 4].map((p) => rows.reduce((a, r, i) => a + (p ? others[p - 1][i] : r[2]), 0))
  const w = P ? 55 : Math.min(150, 40 + n * 22), rh = P ? 7 : 7.4, lw = P ? 6.4 : 30, H = (rows.length + 2) * rh + 3, x = (g.W - w) / 2, y = P ? 14 : 8
  const cells = `<div class="lb"></div>` + names.slice(0, n).map((m) => `<div class="nm"><span style="${P ? `font-size:${Math.min(2.1, 42 / n / (m.length * .56))}em` : ''}">${m}</span></div>`).join('') + rows.map((r, i) => `<div class="lb ${r[3] ? 'new' : ''}" ${P ? 'style="padding:0"' : ''}><div><img src="img/${r[0]}.webp" alt="${r[1]}" style="${P ? 'height:2.6em' : ''}">${P ? '' : `<span>${r[1]}</span>`}</div></div>` + [0, 1, 2, 3, 4].slice(0, n).map((p) => `<div class="${r[3] ? 'new' : ''}"><span class="v">${p ? others[p - 1][i] : r[2]}</span></div>`).join('')).join('') + `<div class="lb tot">${P ? '' : '<div><span style="font-size:3em">Total</span></div>'}</div>` + tot.slice(0, n).map((v) => `<div class="tot"><span class="v" style="${P ? 'font-size:3.2em' : ''}">${v}</span></div>`).join('')
  return ['Vous avez gagné !', `<div class="veil" style="background:#0b0d0f80"></div><div class="res" style="${st(x, y, w, H)}z-index:54;grid-template:repeat(${rows.length + 2},${rh}em)/${lw + (P ? 1.6 : 0)}em repeat(${n},1fr);${P ? 'padding:1em .6em' : ''}">${cells}</div>`]
}
V.charge = (s, g) => {
  const P = g.P, u = P ? g.W / 100 : g.H / 100, bx = (c, x, y, w, h, more = '') => `<div class="bx ${c}" style="left:${x}em;top:${y}em;width:${w}em;height:${h}em;${more}"></div>`
  const img = (n) => `background:url(img/boite-${n}.webp) center/contain no-repeat`
  const T = P ? [s.i ? -17 : 11, 47, 38, 41] : [-42, 21, 38, 41], I = P ? [s.t ? 38 : 13, 48, 37, 38] : [67, 23, 37, 38]
  return ['', `<div class="load" style="--u:${u}em"><div class="set ${s.t || s.i ? 'two' : ''}">${bx('', 0, 0, 62, 62, img('nidavellir'))}${s.t ? bx('', ...T, img('thingvellir')) : ''}${s.i ? bx('flat', ...I) : ''}</div><b>Nidavellir</b><p>Serge Laget · Jean-Marie Minguez<br>Valériane Holley · GRRRE Games</p>${s.fail ? '<div class="er"><p>3 images n’ont pas pu être chargées.</p><button class="go" data-do="reload"><span>Recharger</span></button></div>' : `<div class="pg"><i style="width:64%"></i></div><p class="st">131 images sur 205</p>`}</div>`]
}
const check = '<svg viewBox="0 0 20 20"><path d="M4 10.5 8.5 15 16 6" fill="none" stroke="#14100a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'
V.accueil = (s) => {
  const e = (k, n, t) => `<button class="ext ${s['h' + k] ? 'sel' : ''}" data-do="ext ${k}" aria-pressed="${!!s['h' + k]}"><i style="background-image:url(img/box-${n.toLowerCase()}.webp)"></i><em>${check}</em><span>${n}</span><small>${t}</small></button>`
  const x = [s.ht && 'Thingvellir', s.hi && 'Idavoll'].filter(Boolean).join(' et ')
  return ['', `<div class="home"><section><div class="c1"><h4>Nidavellir</h4><h5>Joueurs autour de la table</h5><div class="r">${[2, 3, 4, 5].map((n) => `<button class="${s.hn === n ? 'sel' : ''}" data-do="hn ${n}" aria-label="${n} joueurs" aria-pressed="${s.hn === n}">${n}</button>`).join('')}</div><p>Les autres sont joués par l’ordinateur.</p>${'<button class="main" data-do="none">Commencer</button>'}<p>${s.hn} joueurs, ${x ? 'avec ' + x : 'jeu de base'}.</p></div><div class="c2"><h5>Extensions</h5><div class="e">${e('t', 'Thingvellir', 'Le Camp, ses Mercenaires et ses Artefacts')}${e('i', 'Idavoll', 'Dieux, Géants et Valkyries')}</div><div class="two"><button data-do="none">Apprendre à jouer</button><button data-do="none">Reprendre la partie</button></div></div></section></div>`]
}

// ---------- the page around
const moments = [
  ['Accueil', [['accueil', 'Lancer une partie', 'Combien de joueurs, et avec quoi ?', 'Le nombre, les deux extensions en images, puis un seul bouton. Rien n’est coché la première fois.', ''], ['charge', 'Écran de chargement', 'Avec quelles extensions vais-je jouer ?', 'Ton idée : les boîtes des extensions choisies se posent autour de celle de Nidavellir, dès que la partie est connue. La barre avance avec les images. S’il en manque, un bouton relance seulement celles-là. Idavoll est provisoire : c’est la couverture du livret, il me manque l’image de sa boîte.', '']]],
  ['Miser', [
    ['mise', 'Miser, avec le Camp', 'Où placer mes trois pièces, sachant que le premier de chaque taverne pourra aller au Camp ?', 'Le Camp est un quatrième lieu, à gauche des tavernes : son enseigne en toile et ses 5 cartes. Pendant les trois premiers tours, Idavoll remplit la taverne du Dragon.', 'ti'],
    ['fin', 'Miser, table chargée', 'La même, en fin de partie.', 'À vérifier : 5 joueurs et les deux extensions. Sur ordinateur, le commandement s’élargit à deux rangées. Sur téléphone, il s’ouvre d’un toucher.', 'ti'],
    ['dieux', 'Loki et Freya', 'J’utilise ce pouvoir maintenant, ou je le garde ?', 'Juste avant les mises. La question prend la place des pièces, et les tavernes restent entières. Seul le joueur qui possède ce dieu est interrogé.', 'i']]],
  ['Choisir', [
    ['choix', 'Taverne ou Camp', 'Une carte de la taverne, ou une du Camp ?', 'Le Camp ne s’ouvre que pour celui qui peut y aller. Dès que son choix est fait, il se replie et la taverne reprend toute la place. Essayez « Prendre ».', 't'],
    ['geant', 'Capturer avec un Géant', 'Je donne la carte au Géant, ou je la garde ?', 'Les deux issues côte à côte, avec ce que chacune entraîne.', 'i'],
    ['pioche', 'Garder des cartes piochées', 'Lesquelles garder ?', 'Le même écran sert à Skymir (2 cartes sur 5), à Frigg (1 sur 3) et à Garm (1 sur 6).', 'i'],
    ['heros', 'Recruter parmi 27 Héros', 'Quel Héros ?', 'Les 6 nouveaux s’ajoutent à l’écran actuel. Ils sont un peu plus petits sur ordinateur, et celui que vous lisez reste en grand.', 't'],
    ['defausse', 'Fouiller la défausse', 'Quelle carte reprendre ?', 'Rangée par classe. Le même écran sert à Andumia (1 carte) et à Brísingamens (2 cartes), et chacun peut le consulter en touchant la défausse.', 't'],
    ['piece', 'Deux pièces à améliorer', 'Quelle pièce reçoit le +3 ?', 'L’écran actuel des pièces : deux boutons montrent les deux répartitions.', 't'],
    ['odin', 'Changer de Héros avec Odin', 'Lequel rendre, lequel prendre ?', 'À la fin de votre tour. Vous pouvez aussi garder Odin pour plus tard.', 'i'],
    ['thor', 'Bloquer une défausse avec Thor', 'Je perds ces cartes, ou j’appelle Thor ?', 'Votre armée monte en grand, les cartes possibles sont cerclées. Höfud et Brísingamens utilisent le même écran.', 'i']]],
  ['Fin d’âge', [
    ['enrole', 'Enrôler les Mercenaires', 'Dans quelle classe placer chacun ?', 'Le Camp prend la place des tavernes vides. Chaque Mercenaire a ses deux boutons de classe, et votre armée reste dessous.', 't'],
    ['score', 'Décompte', 'Qui gagne, et grâce à quoi ?', 'Une ligne de plus par extension, comme sur les carnets de score.', 'ti']]],
  ['Consulter', [['zone', 'Le commandement', 'Que valent mes cartes spéciales ?', 'Touchez la colonne au casque. Chaque famille est rangée, avec ses jetons et sa valeur actuelle.', 'ti']]]
]
const all = moments.flatMap((m) => m[1])
const ui = { m: 'choix', d: innerWidth < 700 ? 'tel' : 'pc', n: 3, x: 'ti', b: false, big: false }
let s
const reset = () => {
  const m = all.find((a) => a[0] === ui.m), need = m[4]
  let t = ui.x.includes('t'), i = ui.x.includes('i')
  if (need === 't') t = true
  if (need === 'i') i = true
  const isLate = ['fin', 'score', 'zone', 'thor'].includes(ui.m), scene = ['fin', 'dieux'].includes(ui.m) ? 'mise' : ui.m
  s = { scene, n: ui.n, t, i, b: ui.b && t && ['mise', 'fin'].includes(ui.m), bids: {}, keep: [], gone: 0, god: 'Loki', late: isLate, hn: 3, ht: true, hi: false }
  s.me = isLate ? late(s) : mid(s)
  if (ui.m === 'thor') { s.me.heroes.push('Dagda') ; s.me.heroes = s.me.heroes.filter((h) => h !== 'Dagda'); s.me.army = s.me.army.filter((a) => a[0] !== 'Garm').concat([card('Dagda')]); s.me.ext.unshift('Thor'); s.me.cmd += 8 + (t ? 5 : 0) }
  if (ui.m === 'enrole') { s.me.ext = s.me.ext.filter((n) => n !== 'M-w6b').concat(['M-w6b', 'M-h_e8']) }
  if (ui.m === 'odin') { s.me.ext = ['Odin']; s.me.cmd = 17 }
  if (ui.m === 'dieux') s.me.cmd = s.me.cmd
  s.tav = isLate ? { ...deal2 } : { ...deal }
  s.tav = { 1: s.tav[1].slice(), 2: (i && !isLate ? deal.myth : s.tav[2]).slice(), 3: s.tav[3].slice() }
  if (ui.m === 'enrole') s.tav = { 1: [], 2: [], 3: [] }
  s.camp = (isLate ? camp2 : camp1).slice()
}
const size = { pc: [1600, 900], tel: [390, 844], couche: [844, 390] }
const $ = (q) => document.querySelector(q)
const render = () => {
  const host = $('#screen'), [w0, h0] = size[ui.d], P = ui.d === 'tel'
  const room = ui.big ? innerWidth : $('#hold').clientWidth, max = ui.big ? innerHeight : Math.max(420, Math.min(innerHeight * (P ? .92 : .8), 860))
  const k = Math.min(room / w0, max / h0), w = w0 * k, h = h0 * k
  const em = P ? w / 56 : Math.min(h / 100, w / 177.8)
  host.className = `screen ${P ? 'P' : 'W'} ${ui.d === 'couche' ? 'C' : ''}`
  host.style.cssText = `width:${w}px;height:${h}px;font-size:${em}px`
  s.H = h / em
  const g = P ? port(s) : land(s), [head, html] = V[ui.m](s, g)
  const off = P ? 0 : (w / em - 177.8) / 2
  if (ui.m === 'charge') { host.innerHTML = html; return }
  if (ui.m === 'accueil') { host.innerHTML = `<div style="position:absolute;left:0;top:0;width:${w0}px;height:${h0}px;transform:scale(${k});transform-origin:0 0">${html}</div>`; return }
  const fs = Math.min(3.3, (P ? 42 : 150) / (head.length * .5))
  host.innerHTML = `<div class="bar"><b style="font-size:${fs}em">${head}</b></div><div class="corner" style="left:0;border-radius:0 0 1em 0"><svg viewBox="0 0 24 24"><path d="M4 18V7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H8l-4 3z"/></svg></div><div class="corner" style="right:0;border-radius:0 0 0 1em"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg></div><div class="table" style="left:${off}em;width:${P ? 56 : 177.8}em">${html}</div>` + (s.help ? helpBox(s.help, P, w / em, h / em) : '')
}
const helpBox = (n, P, W, H) => {
  const merc = n.startsWith('M-'), fam = families.find((f) => f[2].split(' ').includes(n))
  const [nm, tx] = n === 'Camp' ? ['Le Camp', 'Si vous choisissez en premier dans une taverne, vous pouvez prendre une carte ici plutôt que dans la taverne.'] : merc ? ['Mercenaire', mercText(n)] : texts[n] || ['Aide actuelle', 'Cette carte garde la fiche qu’elle a déjà dans le jeu.']
  const more = n === 'Camp' ? 'Les cartes prises sont remplacées au début du tour suivant.' : merc ? 'Vous choisirez sa classe à la fin de l’Âge, avant les Distinctions ou le décompte.' : fam?.[1] || ''
  const w = P ? 50 : 104, c = P ? 20 : 28, h = P ? c * R + 44 : c * R + 7, x = (W - w) / 2, y = (H - h) / 2
  return `<div class="veil" data-do="close" style="z-index:70"></div><div class="stage" style="z-index:71;pointer-events:none"><div style="pointer-events:auto">${slab(x, y, w, h, P)}${n === 'Camp' ? `<div class="sign" style="${st(P ? x + 13 : x + 3, y + 5, P ? 24 : 28, P ? 17 : 20)}background-image:url(img/camp.webp)"></div>` : face(n, P ? W / 2 : x + 3.5 + c / 2, y + 3.4 + (c * R) / 2, c, { c: 'big', act: 'close' })}${para(P ? x + 4 : x + c + 8, P ? y + c * R + 6 : y + 6, P ? 42 : 60, `<h3>${nm}</h3>${fam && nm !== fam[0] ? `<p style="color:#ffd15c;margin:-.2em 0 .5em">${fam[0]}</p>` : ''}<p style="font-size:2.4em">${tx}</p>${more ? `<p style="margin-top:.8em;color:#cfd3da">${more}</p>` : ''}`)}</div></div>`
}
const acts = {
  reload: () => { s.fail = false },
  help: (n) => (s.help = n), close: () => { if (s.help) s.help = undefined; else if (s.campOpen) s.campOpen = false; else if (['heros', 'zone', 'defausse'].includes(ui.m) && s.from) go(s.from) },
  coin: (i) => (s.sel = s.sel === +i ? undefined : +i),
  bid: (k) => { const hand = s.me.coins.map((_, i) => i).filter((i) => !Object.values(s.bids).includes(i)); s.bids[k] = s.sel ?? hand[hand.length - 1]; s.sel = undefined }, back: (k) => delete s.bids[k],
  camp: () => (s.campOpen = !s.campOpen), army: () => go('zone', true), cmd: () => go('zone', true), heros: () => go('heros', true), defausse: () => go('defausse', true),
  take: (k, i) => { const list = k === 'camp' ? s.camp : s.tav[k], n = list[i]; list[i] = undefined; s.step = 1; if (k === 'camp') { if (n === 'Vegvisir') s.me.army.push(card(n)); else s.me.ext.push(n) } else if (n.startsWith('Royal')) return; else s.me.army.push(card(n)) },
  power: (k, i) => { const at = `${k} ${i}`; if (s.god === 'Loki') return (s.star = at); if (!s.picked || s.picked[0] === k) return (s.picked = at); const [a, b] = s.picked.split(' '); [s.tav[a][b], s.tav[k][i]] = [s.tav[k][i], s.tav[a][b]]; s.swapped = true },
  keep: () => { if (s.god === 'Loki') s.god = 'Freya'; else s.swapped = true },
  keep2: (i) => { i = +i; s.keep = s.keep.includes(i) ? s.keep.filter((x) => x !== i) : [...s.keep, i].slice(-2) },
  read: (n) => (s.read = n), disc: (i) => (s.disc = i), first: () => (s.start = true), last: () => { s.start = s.last = s.ready = true },
  enrol: (n, c) => { s.me.ext = s.me.ext.filter((x) => x !== n); s.me.army.push(card(n, c)) },
  thor: () => (s.blocked = true), discard: (i) => { const [c] = s.me.army.splice(i, 1); s.lost = c[1]; s.gone++ },
  geant: (i) => { if (i === '1') s.me.army.push(card('ExplorerGrade9_1')); go('choix', false, { step: 1 }) }, done: () => go('choix', false, { step: 1 }),
  ext: (k) => (s['h' + k] = !s['h' + k]), hn: (n) => (s.hn = +n)
}
const go = (m, back, more) => { const from = ui.m; ui.m = m; reset(); Object.assign(s, more); if (back) s.from = from; page() }
const page = () => {
  $('#moments').innerHTML = moments.map(([t, l]) => `<div><h3>${t}</h3>${l.map((m) => `<button data-m="${m[0]}" aria-pressed="${m[0] === ui.m}">${m[1]}</button>`).join('')}</div>`).join('')
  const m = all.find((a) => a[0] === ui.m)
  $('#say').innerHTML = `<h2>${m[1]}</h2><p class="ask">${m[2]}</p><p>${m[3]}</p>`
  document.querySelectorAll('[data-d]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.d === ui.d))
  document.querySelectorAll('[data-n]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.n === ui.n))
  document.querySelectorAll('[data-x]').forEach((b) => { b.setAttribute('aria-pressed', b.dataset.x === ui.x) })
  $('#variant').hidden = !(['mise', 'fin'].includes(ui.m) && ui.x.includes('t'))
  $('#gods').hidden = ui.m !== 'dieux'; $('#fail').hidden = ui.m !== 'charge'; $('#table').hidden = ui.m === 'accueil'
  document.querySelectorAll('[data-b]').forEach((b) => b.setAttribute('aria-pressed', (b.dataset.b === '1') === ui.b))
  document.querySelectorAll('[data-g]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.g === s.god))
  document.querySelectorAll('[data-f]').forEach((b) => b.setAttribute('aria-pressed', (b.dataset.f === '1') === !!s.fail))
  document.body.classList.toggle('big', ui.big)
  render()
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-do],[data-m],[data-d],[data-n],[data-x],[data-b],[data-g],[data-f],[data-big],[data-again]')
  if (!b) return
  const d = b.dataset
  if (d.do) { const [a, ...p] = d.do.split(' '); if (acts[a]) { const m = ui.m; acts[a](...p); if (m === ui.m) render() } return }
  if (d.m) { ui.m = d.m; if (matchMedia('(max-width:899px)').matches) $('#hold').scrollIntoView({ block: 'start' }) } else if (d.d) ui.d = d.d; else if (d.n) ui.n = +d.n; else if (d.x !== undefined) ui.x = d.x; else if (d.b) ui.b = d.b === '1'; else if (d.big) ui.big = !ui.big
  reset(); if (d.g) s.god = d.g
  if (d.f) s.fail = d.f === '1'
  page()
})
addEventListener('resize', render)
addEventListener('keydown', (e) => { if (e.key === 'Escape' && ui.big) { ui.big = false; page() } })
window.mock = { ui, set: (o) => { Object.assign(ui, o); reset(); page() }, all: all.map((a) => a[0]) }
reset(); page()
}
