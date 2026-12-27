{
// [class, points of each grade, image]. Classes: 1 blacksmith, 2 hunter, 3 miner, 4 explorer, 5 warrior, 6 neutral
const W=(n,i=1)=>[5,[n],`WarriorGrade${n}_${i}`],E=(n,i=1)=>[4,[n],`ExplorerGrade${n}_${i}`],M=(n,i=1)=>[3,[n],`MinerGrade${n}_${i}`],H=(i=1)=>[2,[0],`Hunter${i}`],B=(i=1)=>[1,[0],`Blacksmith${i}`]
const HERO={Bonfur:[1,[0,0,0]],Aegur:[1,[0,0]],Dagda:[2,[0,0,0]],Aral:[2,[0,0]],Kraal:[5,[7,0]],Tarah:[5,[14]],Lokdur:[3,[3]],Zoral:[3,[1,0,0]],Idunn:[4,[7]],Hourya:[4,[20]],Astrid:[6,[]],DwergYmir:[6,[]],DwergAesir:[6,[]],DwergSigmir:[6,[]],DwergJungir:[6,[]],DwergBergelmir:[6,[]],Thrud:[6,[13]],Ylud:[6,[]],Skaa:[6,[17]],Uline:[6,[9]],Grid:[6,[7]]}
const h=n=>[...HERO[n],n]
const CL=['','Forgerons','Chasseurs','Mineurs','Explorateurs','Guerriers'],ONE=['','Forgeron','Chasseur','Mineur','Explorateur','Guerrier']
const ORDER=[1,2,3,4,5]
const ICON=['',"M3 3h14v7h-5v11H8V10H3z","M3 4c1 9 7 14 17 15l1-4C14 15 9 11 8 3z","M2 8C7 2 16 2 21 8l-2 1c-2-2-4-3-6-3v15h-3V6C8 6 6 7 4 9z","M2 15 15 5l3 4L5 19zM17 4l3-2 3 5-3 2z","M20 2l1 4L10 16l2 2-2 2-3-2-4 4-2-2 4-4-2-3 2-2 2 2z","M12 2c6 0 8 4 8 9v8l-5 3v-7l3-3-5 1v6h-2v-6l-5-1 3 3v7l-5-3v-8c0-5 2-9 8-9z"]
const ic=(c,s=20)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="currentColor"><path d="${ICON[c]}"/></svg>`
const img=n=>`url(${IMAGES[n]})`
const G=(...a)=>a.join('')
// Players: name, gem, coins, army, command zone. "You" is always the first one.
const base=[
 {n:'Vous',gem:4,coins:[0,3,5,7,9],bid:[9,3,0],pouch:[5,7],army:[B(),B(2),H(),H(2),h('Aral'),M(1),M(2,2),E(7,2),E(9),W(6),W(8),W(5)],cz:[h('Skaa')]},
 {n:'Freya',gem:5,coins:[0,2,4,9,11],bid:[11,4,2],pouch:[0,9],army:[B(),B(2),H(),H(2),M(0),M(1,2),h('Lokdur'),E(7),E(10),E(11),W(4)],cz:[]},
 {n:'Gudrun',gem:3,coins:[0,3,4,5,12],bid:[5,12,4],pouch:[0,3],army:[B(),B(),B(2),B(2),H(),H(2),M(2),E(6),W(3),W(9),W(5,2)],cz:[h('Grid')]},
 {n:'Torvald',gem:2,coins:[0,2,5,8,8],bid:[8,5,8],pouch:[0,2],army:[H(),H(),H(),H(2),H(2),M(0,2),E(5),E(6),E(8),W(6,2),W(8,2)],cz:[]},
 {n:'Sigrid',gem:1,coins:[0,3,5,6,9],bid:[9,6,3],pouch:[0,5],army:[B(),B(2),M(0),M(1),M(1,2),M(2),E(10,2),E(11),E(12),W(10),W(7,2)],cz:[]}]
const late=[E(5,2),E(8,2),B(),B(2),B(),H(),H(2),W(9,2),M(0),M(2)]
// A hero is a single card: each player has their own ones
const LATE={Vous:[[],['DwergYmir','Astrid']],Freya:[['Tarah'],['Uline','DwergAesir']],Gudrun:[['Dagda'],[]],Torvald:[['Kraal','Zoral','Idunn'],[]],Sigrid:[['Hourya'],['DwergSigmir']]}
const TAV=[[M(2),E(11,2),H(2),B(),W(5,2)],[W(9),[0,[],'RoyalOffering5'],E(6,2),M(0),B(2)],[H(),W(10,2),M(1),E(12,2),B()]]
const SIGN=['laughing-goblin','dancing-dragon','shining-horse'],TN=['Gobelin Rieur','Dragon Dansant','Cheval Fringant']
const count=(p,c)=>p.army.filter(k=>k[0]==c).reduce((s,k)=>s+k[1].length,0),add=(p,c)=>p.army.filter(k=>k[0]==c).reduce((s,k)=>s+k[1].reduce((a,b)=>a+b,0),0)
const sum=a=>a.reduce((x,y)=>x+y,0)
const pts=(p,c,all)=>{const n=count(p,c);return c==1?n*(n+5)/2:c==2?n*n:c==3?add(p,3)*n:c==4?add(p,4)+(p.army.some(k=>k[2]=='Idunn')?2*n:0):add(p,5)+(n&&n==Math.max(...all.map(q=>count(q,5)))?Math.max(...p.coins):0)}
const zone=p=>sum(p.cz.map(k=>sum(k[1])))
const score=(p,all)=>sum(ORDER.map(c=>pts(p,c,all)))+sum(p.coins)+zone(p)
const heroes=p=>[...p.army,...p.cz].filter(k=>HERO[k[2]]).length
const card=(k,w,o='')=>`<span class="card ${o}" style="width:${w}px;height:${Math.round(w*815/550)}px;background-image:${img(k[2])}"></span>`
const coin=(v,w,o='',back)=>`<span class="coin ${o}" style="width:${w}px;height:${w}px;background-image:${img(back?'coin-back':v==='gold5'?'coin-5':v<5||v===5?'coin-b'+v:'coin-'+v)}"></span>`
const flag=(c,t,x='')=>`<span class="flag" style="background:var(--c${c});${x}">${ic(c,17)}${t}</span>`
const S={moment:'mise',n:3,mood:'dark',late:false}

function state(){
 const all=base.slice(0,S.n).map(p=>({...p,army:S.late?[...p.army,...late,...LATE[p.n][0].map(h)]:p.army,cz:S.late?[...p.cz,...LATE[p.n][1].map(h)]:p.cz}))
 const me=all[0];let cur=0
 // Each moment changes only what the rules change
 if(S.moment=='heros'){me.army=[...me.army,B(),M(1),E(8)]}
 const bids=all.map(p=>p.bid[cur]),order=all.map((p,i)=>i).sort((a,b)=>bids[b]-bids[a]||all[b].gem-all[a].gem)
 return{all,me,cur,order}
}
// The Dwerg brothers count together, Astrid gives the value of the best coin
const extra=p=>[0,13,40,81,108,135][p.cz.filter(k=>/^Dwerg/.test(k[2])).length]+(p.cz.some(k=>k[2]=='Astrid')?Math.max(...p.coins):0)
const total=(p,all)=>score(p,all)+extra(p)

function header(s,P){
 const t={mise:P?'Misez sur le Cheval Fringant':'Placez votre dernière mise, sur le Cheval Fringant',choix:P?'Prenez une carte au Gobelin Rieur':'À vous : prenez une carte au Gobelin Rieur',heros:P?'Ligne complète ! Recrutez un héros':'Une ligne complète ! Recrutez un héros',piece:P?'Améliorez une pièce de +5':'Offrande Royale : améliorez une pièce de +5',voir:'L’armée de Freya',moi:'Votre armée',bareme:'Le barème',dist:P?'Le Roi passe les troupes en revue':'Fin de l’Âge 1 : le Roi passe les troupes en revue',fin:P?'Vous partez vaincre Fafnir !':'Votre armée part vaincre Fafnir !'}[S.moment]
 return `<i class="under"></i><i class="scene"></i><i class="glow"></i><div class="head">${t}<span class="cor" style="left:0"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16v12H10l-5 4v-4H4z"/></svg></span><span class="cor" style="right:0"><svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="3"><path d="M3 6h18M3 12h18M3 18h18"/></svg></span></div>`
}
const MO=()=>['moi','bareme'].includes(S.moment)?'moi':['heros','piece','dist','fin'].includes(S.moment)?'mise':S.moment,pick=()=>S.moment=='choix'
const at=(x,y,w,h,html='',o='',st='')=>`<div class="abs ${o}" style="left:${x}px;top:${y}px;${w?`width:${w}px;`:''}${h?`height:${h}px;`:''}${st}">${html}</div>`
// The real player board, at any size. Coins on its three signs, gem in its necklace, last two coins on the pouch, points lit on its track
const SP=[[39,18.6],[32.2,42],[21.3,64.6]]
function board(p,x,y,H,{cut,me=true}={}){const k=H/968,w=514*k,z=H*.128,m=MO(),hid=!me&&m=='mise'
 const mark=(c,l,r)=>{const n=Math.min(15,count(p,c));return n&&!cut?`<i class="mark" style="left:${l*k}px;width:${(r-l)*k}px;top:${(72+56.9*(n-1))*k}px;height:${44*k}px;border-width:${Math.max(2,H/200)}px"></i>`:''}
 const coins=SP.map(([a,b],t)=>{const st=`left:${a*w/100-z/2}px;top:${b*H/100-z/2+H*.012}px;position:absolute`
  if(m=='mise'&&me&&t==2)return `<span class="slot can" style="${st};width:${z}px;height:${z}px"></span>`
  if(m=='mise'&&!me&&t==2&&p.n!='Freya')return''
  return `<span style="${st}">${coin(p.bid[t],z,'',!me&&m!='fin'&&(hid||t>0))}</span>`}).join('')
 const pouch=m=='mise'?'':[[25,83],[45,87]].map(([a,b],i)=>`<span style="position:absolute;left:${a*w/100-z/2}px;top:${b*H/100-z/2}px">${coin((p.pouch||[0,0])[i],z*.9,m=='piece'&&me?'can':'',!me)}</span>`).join('')
 return `<div class="abs brd ${cut?'cut':''}" style="left:${x}px;top:${y}px;width:${w}px;height:${H}px"><img src="${IMAGES['gem-'+p.gem]}" alt="Gemme ${p.gem}" style="position:absolute;left:${39.5*w/100}px;top:${-.075*H}px;height:${.135*H}px;transform:translateX(-50%);filter:drop-shadow(0 3px 3px #0008)"><i class="bi" style="background-image:${img('board')}"></i>${mark(2,342,440)}${mark(1,436,512)}${coins}${pouch}</div>`}
// The army hangs from the right side of the board, as on the table. Only the last card is whole.
function army(p,s,x,y,W,H,{g=6,hd=36,small}={}){const w=(W-5*g)/6,cwx=w-(small?6:20),most=Math.max(...[1,2,3,4,5,6].map(c=>(c==6?p.cz:p.army.filter(k=>k[0]==c)).length))
 // A pennant is only as long as the longest column
 H=Math.min(H,hd+4+cwx*815/550+(most-1)*cwx*.235+(small?24:44))
 return [...ORDER,6].map((c,i)=>{const cards=c==6?p.cz:p.army.filter(k=>k[0]==c),n=cards.length,cw=w-(small?6:20),ch=cw*815/550,room=H-hd-6
  const step=n>1?Math.min(cw*.235,Math.max(small?9:12,(room-ch*(small?.8:.42))/(n-1))):0
  const head=`${ic(c,small?14:24)}${c==6||w<42?'':`<span style="font-size:${small?13:21}px;margin-left:${small?1:5}px">×${count(p,c)}</span>`}<b>${c==6?zone(p)+extra(p):pts(p,c,s.all)}</b>`
  return `<div class="col" data-c="${c}" style="left:${x+i*(w+g)}px;top:${y}px;width:${w}px;height:${H}px"><span class="bg" style="--c:var(--c${c})"></span><span class="ch" style="height:${hd}px;padding:0 ${small?3:9}px;background:var(--c${c});font-size:${small?16:27}px">${head}</span>${cards.map((k,j)=>`<span style="position:absolute;left:${small?3:10}px;top:${hd+4+j*step}px">${card(k,cw)}</span>`).join('')}</div>`}).join('')}
const need=(p,P)=>{const lv=heroes(p)+1,miss=ORDER.filter(c=>count(p,c)<lv);return miss.length?`<span>Prochain héros, il manque</span> ${miss.map(c=>flag(c,'',P?'height:19px;padding:0 9px 0 4px':'height:26px')).join('')}`:'<span>Ligne complète, un héros est dû</span>'}
// What you would score with this card: shown under it, so nobody has to open the score table
const gain=(s,k)=>k[0]?total({...s.me,army:[...s.me.army,k]},s.all.map((p,i)=>i?p:{...p,army:[...p.army,k]}))-total(s.me,s.all):0
const sign=(t,w,c)=>`<span class="sign" style="display:block;position:relative;width:${w}px;height:${w*1.08}px;background-image:${img(SIGN[t])}">${c||''}</span>`
// The sign takes the coin, as on the player board
const bid=(s,t,w)=>{const z=w*.6,st=`position:absolute;left:${w*.2}px;top:${w*.29}px`;return MO()=='mise'&&t==2?sign(t,w,`<span class="slot can" style="${st};width:${z}px;height:${z}px"></span>`):sign(t,w,`<span style="${st}">${coin(s.me.bid[t],z)}</span>`)}
const inHand=(cx,y,z,g)=>{const w=3*z+2*g;return [0,5,7].map((v,i)=>`<button data-m="choix" aria-label="Miser ${v}" class="abs" style="left:${cx-w/2+i*(z+g)}px;top:${y}px">${coin(v,z,i?'':'can')}</button>`).join('')}
// Your army in one line: grades and points. It opens on a tap.
const line=(p,s,x,y,w,h,P)=>`<button class="abs mini" data-m="moi" aria-label="Voir votre armée" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">${[...ORDER,6].map(c=>`<span class="flag" data-c="${c}" style="flex:1;height:100%;background:var(--c${c});font-size:${P?18:28}px;padding:0 ${P?9:20}px 0 ${P?5:14}px">${ic(c,P?16:26)}${c<6?`<small>×${count(p,c)}</small>`:''}<b style="margin-left:auto">${c<6?pts(p,c,s.all):zone(p)+extra(p)}</b></span>`).join('')}</button>`
// Opponents: only what helps you right now. Their coins when you bid, their turn when you choose.
function rivals(s,P){const m=MO(),n=s.all.length,look=m=='voir'
 return s.all.map((p,i)=>{const r=s.order.indexOf(i),on=look?i==1:m=='moi'?i==0:pick()&&i==0,dat=`data-m="${i?'voir':'moi'}"`
  if(P){const g=4,q=(382-g*(n-1))/n;return `<button class="pl pan ${on?'on':''}" ${dat} style="left:${4+i*(q+g)}px;top:55px;width:${q}px;height:44px;padding:4px 7px"><span class="nm" style="font-size:15px;display:block">${p.n}</span><b style="font:700 18px/1.1 var(--disp)">${total(p,s.all)}</b><img src="${IMAGES['gem-'+p.gem]}" height="24" alt="Gemme ${p.gem}" style="position:absolute;right:5px;bottom:5px"></button>`}
  return `<button class="pl pan ${on?'on':''}" ${dat} style="left:1376px;top:${84+i*82}px;width:208px;height:70px;display:flex;align-items:center;gap:9px"><img src="${IMAGES['gem-'+p.gem]}" height="38" alt="Gemme ${p.gem}"><span class="nm" style="font-size:25px">${p.n}</span><b style="margin-left:auto;font:700 31px/1 var(--disp)">${total(p,s.all)}</b></button>`}).join('')}
const more=(s,P)=>`<div class="abs more" style="${P?'left:4px;right:4px;top:104px;height:36px':'left:16px;top:84px;width:168px;display:grid'}">${[['heros','Héros'],['piece','Trésor'],['dist','Distinctions']].map(([m,q])=>`<button class="tool" data-m="${m}" style="flex:1;${P?'font-size:15px':'height:52px;font-size:18px'}">${q}</button>`).join('')}</div>`

// Desktop: one wide table that never changes page. Three taverns side by side, your army in front of you; the current tavern grows.
function table(s){const night=S.mood=='dark';const n=Math.max(3,s.all.length),on=pick(),r=s.order.indexOf(0),X=on?[16,816,1096]:[16,464,912],Wd=on?[784,264,264]:[432,432,432]
 const tav=[0,1,2].map(t=>{const big=on&&t==0,small=on&&t>0,cur=big||!on&&t==2,cards=TAV[t].slice(0,big?n-r:n),w=big?(cards.length>4?138:168):small?(n==4?98:78):n==3?130:n==4?98:n==5?112:130,sw=big?112:small?92:n==5?112:128
  const list=cards.map(k=>{const v=gain(s,k);return `<button class="pick" ${on?'data-m="mise"':''} data-c="${k[0]}" data-v="${v}">${card(k,w,big?'can':'')}${big?`<b>+${v} points</b>`:''}</button>`}).join('')
  const per=n==5&&!big?3:n==4&&small?2:9,g=big?18:8,box=per<9?per*w+(per-1)*g:Wd[t]-16
  return `<div class="abs ${small?'rest':''}" style="left:${X[t]}px;top:${night?82:66}px;width:${Wd[t]}px">${big?`<div style="display:flex;gap:20px;align-items:center"><span class="hung">${sign(0,sw)}</span><div class="queue" style="flex:1;height:72px">${s.order.map((i,q)=>`<span class="who ${i?'':'me'} ${q<r?'done':''}" style="font-size:${n==5?21:26}px">${coin(s.all[i].bid[0],52)}<b>${s.all[i].n}</b></span>`).join('')}</div></div>`:`<div style="display:grid;justify-content:center"><span class="hung">${bid(s,t,sw)}</span></div>`}<div class="lane ${cur?'cur':''}" style="position:relative;margin-top:10px;padding:10px 8px;justify-content:center"><span style="display:flex;flex-wrap:wrap;justify-content:center;gap:${g}px;width:${box}px">${list}</span></div></div>`}).join('')
 const y=n==5?598:554
 const tls=[['heros','Héros'],['piece','Trésor'],['dist','Distinctions']].map(([m,q],i)=>`<button class="tool abs" data-m="${m}" style="left:1376px;top:${108+s.all.length*82+i*54}px;width:208px;height:46px;font-size:18px">${q}</button>`).join('')
 return G(rivals(s,false),tls,tav,on?at(40,y+4,104,0,'<b class="ttl" style="display:block;text-align:center;font-size:23px;margin-bottom:8px;color:#fff;background:#1c2026;padding:6px 0">Bourse</b>'+s.me.pouch.map(v=>`<span style="display:grid;justify-content:center;margin-bottom:8px">${coin(v,88)}</span>`).join('')):[0,5,7].map((v,i)=>`<button data-m="choix" aria-label="Miser ${v}" class="abs" style="left:40px;top:${y+4+i*(n==5?97:112)}px">${coin(v,n==5?88:102,i?'':'can')}</button>`).join(''),army(s.me,s,190,y,1154,900-y-4,{hd:42}))}
// Bid on a phone: three taverns, your coins. Nothing else to read.
function bidding(s,P){if(!P)return table(s);const n=Math.max(3,s.all.length),w=P?(n==3?86:n==4?63:52):122,g=P?(n<5?8:4):14,sw=P?(n<5?88:80):166
 const rw=n*w+(n-1)*g+sw+(P?14:40),x=P?4:800-rw/2-10,h=P?148:196,y0=P?152:78
 return G(rivals(s,P),more(s,P),[0,1,2].map(t=>`<div class="abs lane ${t==2?'cur':''}" style="left:${x}px;width:${P?382:rw+20}px;top:${y0+t*(h+(P?6:8))}px;height:${h}px;padding-left:${P?4:10}px">${bid(s,t,sw)}<span style="display:flex;gap:${g}px;margin-left:${P?10:28}px">${TAV[t].slice(0,n).map(k=>card(k,w)).join('')}</span></div>`).join(''),
  P?inHand(195,626,96,18):inHand(800,702,104,26),P?line(s.me,s,4,776,382,44,1):line(s.me,s,290,832,1020,52))}
// Choose: one tavern, huge. Your army opens below because that is where the card goes.
function choosing(s,P){if(!P)return table(s);const n=Math.max(3,s.all.length),r=s.order.indexOf(0),cards=TAV[0].slice(0,n-r)
 const c=(k,w)=>{const v=gain(s,k);return `<button data-m="mise" class="pick">${card(k,w,'can')}<b>+${v}${P?'':' points'}</b></button>`},m=cards.length
 const queue=s.order.map((i,q)=>`<span class="who ${i?'':'me'} ${q<r?'done':''}" style="font-size:${P?(n==5?13:16):25}px;${P?'flex-direction:column;gap:3px':''}">${coin(s.all[i].bid[0],P?34:54)}<b>${s.all[i].n}</b></span>`).join('')
 if(P){const w=m<4?112:84;return G(rivals(s,P),`<div class="abs" style="left:10px;top:110px">${sign(0,76)}</div><div class="abs queue" style="left:94px;right:6px;top:118px;height:62px">${queue}</div><div class="abs lane cur" style="left:4px;width:382px;top:200px;height:${w*1.48+62}px;justify-content:center;gap:${m<4?11:8}px">${cards.map(k=>c(k,w)).join('')}</div>`,army(s.me,s,4,446,382,390,{g:3,hd:28,small:1}))}
 }
// Look at an army, yours or another player's
function look(s,P){const mine=MO()=='moi',p=s.all[mine?0:1],hid=!mine
 const coins=z=>[...p.bid.map((v,t)=>coin(v,z,'',hid&&t>0)),...(p.pouch||[]).map(v=>coin(v,z,'',hid))].join('')
 return P?G(rivals(s,P),at(4,106,382,102,`<span style="display:flex;align-items:center;justify-content:space-between"><b class="ttl" style="font-size:27px">${mine?'Votre armée':p.n}</b><button class="act" data-m="mise">Revenir</button></span><span style="display:flex;gap:6px;align-items:center;margin-top:9px">${coins(36)}<button class="tool" data-m="bareme" style="margin-left:auto;height:36px;padding:0 13px;font-size:15px">Barème</button></span>`,'txt'),at(4,214,382,32,need(p,1),'needs'),army(p,s,4,252,382,584,{g:3,hd:30,small:1})):
 G(rivals(s,P),at(190,76,1150,66,`<b class="ttl" style="font-size:44px">${mine?'Votre armée':'L’armée de '+p.n}</b><span style="display:flex;gap:7px">${coins(52)}</span><button class="tool" data-m="bareme" style="height:46px;padding:0 18px;margin-left:auto">Barème</button><button class="act" data-m="mise" style="padding-top:14px;padding-bottom:14px">Revenir à la table</button>`,'txt row0'),at(190,150,1150,38,need(p),'needs'),army(p,s,190,200,1150,690,{hd:48}))}
// The printed board, only when you ask how a class scores
const scale=(s,P)=>`<div class="veil"></div><div class="abs" style="z-index:20;inset:0">${P?board(s.me,16,150,660):board(s.me,590,136,740)}<button class="x" data-m="moi" aria-label="Fermer" style="top:${P?50:56}px">×</button></div>`
const LIST=Object.keys(HERO),mine=s=>s.all.flatMap(p=>[...p.army,...p.cz]).map(k=>k[2])
function hall(s,P){
 const gone=mine(s),open=S.moment=='heros',left=LIST.length-LIST.filter(k=>gone.includes(k)).length
 if(!P){const n=Math.max(3,s.all.length),x=14+TW(n)+14,wd=1312-x,w=n>4?73:n==4?86:82,side=n==3,big=[coin(12,46),coin(18,46)].join('')
  const med=['KingsHand','HuntingMaster','CrownJeweler','KingsGreatArmorer','PioneerOfTheKingdom'].map(d=>`<span class="card" style="width:${side?20:27}px;height:44px;background:${img(d)} 78% 45%/250%"></span>`).join('')
  const tw=n==4?80:w
  return G(`<div class="slab ${open?'gold':''}" style="left:${x}px;top:70px;width:${wd}px;height:472px;padding:12px 14px;${open?'z-index:21':''}"><span style="display:flex;align-items:baseline;gap:12px"><b class="ttl">Les héros</b><span>${left} à recruter</span></span><div style="display:grid;grid-template-columns:repeat(7,${tw}px);width:${side?616:wd-28}px;justify-content:space-between;row-gap:${side?7:6}px;margin-top:9px">${LIST.map(k=>gone.includes(k)?`<span style="width:${tw}px;height:${side||n>4?Math.round(tw*815/550):112}px;background:var(--well);border-radius:4px"></span>`:side||n>4?card(h(k),tw,open?'can':''):`<span class="card ${open?'can':''}" style="width:${tw}px;height:112px;background-image:${img(k)};background-position:top"></span>`).join('')}</div>`,`<div class="abs" style="${side?'right:14px;top:47px;width:96px;bottom:14px;flex-direction:column':'left:14px;right:14px;bottom:11px;height:62px'};display:flex;gap:8px"><button class="tool" data-m="piece" style="flex:1.1;${side?'flex-direction:column':''}">${big}Trésor</button><button class="tool" data-m="dist" style="flex:1.5;${side?'flex-direction:column':''}"><span style="display:flex;gap:4px;flex-wrap:wrap;justify-content:center;${side?'width:72px':''}">${med}</span>Distinctions</button></div></div>`)}
 if(S.moment=='choix'||S.moment=='voir'||S.moment=='mise'||S.moment=='fin'||S.moment=='dist')return `<div class="abs" style="left:4px;top:371px;width:382px;height:36px;display:${S.moment=='choix'?'none':'flex'};gap:4px">${[['heros',`Héros ${left}`],['piece','Trésor'],['dist','Distinctions']].map(([m,t])=>`<button class="tool" data-m="${m}" style="flex:1;font-size:15px;height:36px">${t}</button>`).join('')}</div>`
 return''
}
function heroSheet(s,P){const gone=mine(s),groups=[[1,['Bonfur','Aegur']],[2,['Dagda','Aral']],[3,['Lokdur','Zoral']],[4,['Idunn','Hourya']],[5,['Kraal','Tarah']],[6,LIST.slice(10)]]
 if(!P)return `<div class="veil"></div><div class="slab" style="--tint:1;z-index:20;left:70px;top:76px;width:1460px;height:800px;padding:24px 28px"><button class="x" data-m="mise" aria-label="Fermer">×</button><b class="ttl" style="font-size:42px">Choisissez votre héros</b><div style="display:grid;grid-template-columns:repeat(7,146px);gap:14px 8px;margin-top:16px">${LIST.map(k=>gone.includes(k)?`<span class="hole" style="width:146px;height:216px"></span>`:card(h(k),146,'can')).join('')}</div><div class="abs" style="right:28px;top:86px;width:290px">${card(h('Bonfur'),290)}<b class="ttl" style="display:block;font-size:38px;margin:18px 0 6px">Bonfur</b><p style="line-height:1.35">3 grades de Forgeron. En échange, défaussez la dernière carte d’une autre colonne.</p><p style="margin:8px 0 14px"><b>${'Vos Forgerons passent de '+pts(s.me,1,s.all)+' à '+((n)=>n*(n+5)/2)(count(s.me,1)+3)+' points.'}</b></p><span class="act">Recruter Bonfur</span></div></div>`
 return `<div class="veil"></div><div class="slab" style="--tint:1;z-index:20;left:0;right:0;top:50px;bottom:0;padding:13px 9px"><button class="x" data-m="mise" aria-label="Fermer">×</button><b class="ttl" style="font-size:25px">Choisissez votre héros</b><p style="font-size:14px;margin:4px 0 10px">Touchez une carte pour la lire, puis « Recruter ».</p><div style="display:grid;grid-template-columns:repeat(5,70px);gap:7px 5px">${groups.flatMap(([c,l])=>l).map(k=>gone.includes(k)?`<span style="width:70px;height:104px;background:var(--well);border-radius:4px"></span>`:card(h(k),70,'can')).join('')}</div><div class="abs" style="left:0;right:0;bottom:0;height:182px;background:var(--ink);color:var(--on);display:flex;gap:12px;padding:12px">${card(h('Bonfur'),107)}<div><b class="ttl" style="font-size:25px">Bonfur</b><p style="font-size:14.5px;margin:6px 0 13px">3 grades de Forgeron. En échange, défaussez la dernière carte d’une autre colonne. <b>Vos Forgerons passent de ${pts(s.me,1,s.all)} à ${(n=>n*(n+5)/2)(count(s.me,1)+3)} points.</b></p><span class="act">Recruter Bonfur</span></div></div></div>`}
const TRE=['gold5',6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25]
function coinSheet(s,P){const opts=[[3,8],[5,10],[7,12],[9,14]]
 const z=P?58:74,row=opts.map(([a,b])=>`<button data-m="mise" style="display:flex;align-items:center;justify-content:center;gap:${P?5:7}px;padding:${P?9:16}px 0;background:var(--well);box-shadow:0 0 0 3px var(--gold)">${coin(a,z)}<b style="font:700 26px/1 var(--disp)">+5</b>${coin(b,z+(P?4:10))}</button>`).join('')
 return `<div class="veil"></div><div class="slab" style="--tint:1;z-index:20;${P?'left:0;right:0;top:auto;bottom:0;height:500px;padding:14px 10px':'left:330px;top:150px;width:940px;height:510px;padding:26px 30px'}"><button class="x" data-m="mise" aria-label="Fermer">×</button><b class="ttl" style="font-size:${P?25:38}px">Quelle pièce améliorer ?</b><p style="margin:6px 0 14px;${P?'font-size:14.5px':''}">Votre 0 ne s’améliore jamais. La pièce améliorée revient à la même place.</p><div style="display:grid;grid-template-columns:repeat(${P?2:4},1fr);gap:${P?9:16}px">${row}</div><b class="ttl" style="display:block;margin:${P?18:28}px 0 10px">Le Trésor royal</b><div style="display:grid;grid-template-columns:repeat(${P?7:11},1fr);gap:${P?5:9}px;justify-items:center">${TRE.map(v=>coin(v,P?46:66,opts.some(o=>o[1]==v)?'':'')).join('')}</div></div>`}
function final(s,P){const rows=[...ORDER.map(c=>[flag(c,P?'':CL[c],P?'':'width:182px;height:32px'),p=>pts(p,c,s.all)]),[P?flag(6,''):flag(6,'Héros neutres','width:182px;height:32px'),p=>zone(p)+extra(p)],[coin(12,P?28:36),p=>sum(p.coins)],['',p=>total(p,s.all)]]
 const best=Math.max(...s.all.map(p=>total(p,s.all)))
 return `<div class="abs dusk" style="inset:0;top:${P?50:56}px;z-index:18;background:var(--ground) ${img('scene')} ${P?'50% -20px/905px':'0 -60px/1010px'} no-repeat"></div><div class="slab" style="--tint:.95;z-index:20;${P?'left:6px;right:6px;top:270px;bottom:8px;padding:16px 8px':'left:800px;top:84px;width:770px;height:790px;padding:26px 30px'}"><button class="x" data-m="mise" aria-label="Fermer">×</button><b class="ttl" style="font-size:${P?26:42}px">Valeur de Bravoure</b><table class="led" style="margin-top:12px;color:inherit"><tr><th style="width:${P?54:200}px"></th>${s.all.map(p=>`<th>${p.n}</th>`).join('')}</tr>${rows.map(([a,f],i)=>`<tr><td style="text-align:left">${a}</td>${s.all.map(p=>{const v=f(p),top=i==7?v==best:v==Math.max(...s.all.map(f));return `<td style="${i==7&&top?'background:var(--gold);color:#17120a':top?'':'opacity:.62'}">${v}</td>`}).join('')}</tr>`).join('')}</table></div>`}
const DIS=[['KingsHand','La Main du Roi',5,'Une pièce gagne +5'],['HuntingMaster','Maître de Chasse',2,'Le 0 devient un 3 spécial'],['CrownJeweler','Joaillier de la Couronne',3,'La gemme 6, qui gagne toutes les égalités'],['KingsGreatArmorer','Armurier du Roi',1,'Un Forgeron à 2 grades'],['PioneerOfTheKingdom','Pionnier du Royaume',4,'3 cartes de l’Âge 2, gardez-en une']]
function dist(s,P){return `<div class="abs back" style="inset:0;top:${P?50:56}px;z-index:18;background:radial-gradient(#dfe5e8,#7d8c95 45%,#4d5a63)"></div><div class="abs crown" style="z-index:18;top:${P?50:56}px;${P?'left:0;right:0;height:560px':'left:275px;width:1050px;height:800px'};background:${img('crown')} ${P?'50% -60px/560px':'50% -215px/1050px'} no-repeat;-webkit-mask:linear-gradient(90deg,transparent,#000 ${P?0:30}%,#000 ${P?100:70}%,transparent);mask:linear-gradient(90deg,transparent,#000 ${P?0:30}%,#000 ${P?100:70}%,transparent)"></div><button class="x" data-m="mise" aria-label="Fermer" style="top:${P?50:56}px;z-index:22">×</button><div class="abs" style="z-index:20;display:${P?'grid':'flex'};${P?'left:8px;right:8px;top:272px;gap:9px':'left:50px;right:50px;top:380px;gap:20px'}">${DIS.map(([k,t,c,e])=>{const v=s.all.map(p=>count(p,c)),mx=Math.max(...v),w=v.filter(x=>x==mx).length==1?s.all[v.indexOf(mx)]:null
 const bars=`<span style="display:flex;gap:${P?9:12}px;flex-wrap:wrap;${P?'':'justify-content:center;'}font-size:${P?13.5:17}px">${s.all.map((p,i)=>`<span style="${v[i]==mx?'font-weight:700':'opacity:.65'}">${p.n} ${v[i]}</span>`).join('')}</span>`
 return `<div class="slab ${w?'gold':''}" style="--tint:1;position:relative;flex:1;${P?'display:flex;gap:10px;align-items:center;height:103px;padding:7px 9px':'height:470px;padding:18px 14px;text-align:center'}">${P?card([0,0,k],60):`<span style="display:grid;justify-content:center">${card([0,0,k],138)}</span>`}<span style="display:block"><b class="ttl" style="display:block;font-size:${P?20:27}px;margin:${P?0:'13px 0 4px'}">${t}</b><span style="display:block;margin:3px 0 7px;font-size:${P?14:17}px;${P?'':'min-height:40px'}">${e}</span>${bars}<b style="display:block;margin-top:${P?4:12}px;font:700 ${P?17:25}px/1.05 var(--disp)">${w?(w.n=='Vous'?'Pour vous':'Pour '+w.n):'Égalité, pour personne'}</b></span></div>`}).join('')}</div>`}
function screen(P){const s=state(),m=S.moment
 return G(header(s,P),m=='voir'||m=='moi'||m=='bareme'?look(s,P):pick()?choosing(s,P):bidding(s,P),m=='bareme'?scale(s,P):'',m=='heros'?heroSheet(s,P):'',m=='piece'?coinSheet(s,P):'',m=='fin'?final(s,P):'',m=='dist'?dist(s,P):'')}
const NOW={mise:'Passez la souris sur une carte pour voir où elle irait et ce qu’elle rapporte. Sur téléphone, l’armée tient sur une ligne qu’on touche pour l’ouvrir.',
choix:' Sous chaque carte, ce qu’elle vous rapporte tout de suite.',
heros:'Les héros n’apparaissent que quand vous pouvez en prendre un, ou quand vous les demandez.',
piece:'Chaque pièce montre ce qu’elle va devenir.',
moi:'Votre armée, seule à l’écran, avec vos pièces et ce qui manque pour le prochain héros.',
voir:'Le même écran pour un adversaire. Ses pièces cachées restent cachées.',
bareme:'Le plateau joueur ne sort que pour lire le barème des Chasseurs et des Forgerons.',
dist:'À la fin du premier Âge : qui a la majorité, et ce qu’il gagne.',
fin:'L’illustration de la couverture revient en grand pour le décompte.'}
function draw(){for(const n of['scene','stone','wood'])document.documentElement.style.setProperty('--'+n,img(n))
 for(const b of document.querySelectorAll('.box')){const P=b.classList.contains('p'),w=P?390:1600,H=P?844:900,k=b.clientWidth/w;if(!k)continue;b.style.height=H*k+'px';b.innerHTML=`<div class="g ${P?'P':'L'} ${S.mood}" style="transform:scale(${k})">${screen(P)}</div>`}
 document.querySelector('.now').textContent=NOW[S.moment]
 for(const b of document.querySelectorAll('.ctl button'))b.setAttribute('aria-pressed',String(S[b.dataset.k])==b.dataset.v)}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return
 if(b.dataset.k){const v=b.dataset.v;S[b.dataset.k]=v=='true'?true:v=='false'?false:b.dataset.k=='n'?+v:v}else if(b.dataset.m)S.moment=b.dataset.m;else return
 draw()})
// Hovering a card shows the column it would join
document.addEventListener('mouseover',e=>{for(const c of document.querySelectorAll('.aim')){c.classList.remove('aim');c.querySelector('.plus').remove()}
 const k=e.target.closest('.L .pick');if(!k||k.dataset.c=='0')return
 const c=k.closest('.g').querySelector(`[data-c="${k.dataset.c}"]:not(.pick)`);if(!c)return
 c.classList.add('aim');(c.querySelector('.ch,.tag')||c).insertAdjacentHTML('beforeend',`<i class="plus">+${k.dataset.v}</i>`)})
window.MOCK=(o)=>{Object.assign(S,o);draw()}
new ResizeObserver(draw).observe(document.querySelector('.stage'));document.fonts&&document.fonts.ready.then(draw)
}
