"use strict";
// Underground expedition. Map positions and each turn are part of the player's save.
const Cellar=(()=>{
 const grid=[
  '#######################',
  '#S...#....#....#....B.#',
  '#.##.#.##.#.##.#.###..#',
  '#..#..m.#...#..#...#..#',
  '##.####.#####.####.####',
  '#..#T.#...#...#T.#....#',
  '#.###.###.#.####.###..#',
  '#...#...#m..#..m...#..#',
  '###.###.#####.##.#.##.#',
  '#..m..#...#...#..#..m.#',
  '#.###.###.#.###.###.#.#',
  '#.#T..#...#..m..#...#.#',
  '#.#.###.#.###.###.###.#',
  '#....G..#.....#...#T..#',
  '#######################'
];
const w=grid[0].length,h=grid.length,tiles=grid.join(''),start=tiles.indexOf('S');
 const offsets=[-w,-1,w,1];
 const fields=[grid,
  [
   '#######################',
   '#B........m....T......#',
   '#.###################.#',
   '#.........#.........#.#',
   '#####.###...#####.#.#.#',
   '#.....#T..#.M.....#..m#',
   '#M#######.####.##.###.#',
   '#.................#.#.#',
   '#.###.#.###.#######.#.#',
   '#...#M#.#G..#.R...#m..#',
   '###.#.#.###.#.###.##.##',
   '#T#.#.#...#.#...#.#...#',
   '#.#.#.#.#.#####.#.#.#.#',
   '#......T#.......#...#S#',
   '#######################'
  ],
  [
   '#######################',
   '#........T#.........#S#',
   '#.#####.###.#####.#.#.#',
   '#...#..........T#.....#',
   '#R#.#####.###.#########',
   '#.#.#...#..M#.......#G#',
   '#.#.#.#.###.#.###.#.#.#',
   '#.#...#M......#...#.m.#',
   '#.########.##.#M###.#.#',
   '#...#.........#.#.#...#',
   '#.#.#.###.##.##.#.###.#',
   '#.#...#.#..T....#.#...#',
   '#.#####.#.#######.#.###',
   '#B....m.........m....T#',
   '#######################'
  ],
  [
   '#######################',
   '#...#T.......T#......B#',
   '#.#.#####.#.###.#.#.#.#',
   '#.........#...........#',
   '#.#.###.###.#####.###.#',
   '#.#...#...#m..#...#G#.#',
   '#m#.#.#.#.###.#.###.#.#',
   '#...#.#.#...#.#.#T#...#',
   '#.###.#.###.#.#.#.#.#.#',
   '#.#.M.#..R..#.#.#...#.#',
   '#.#.#######.#.#...###M#',
   '#.#.......#.#.#.#...#.#',
   '#########.#.#.#.###.#.#',
   '#S....m.....M...#T....#',
   '#######################'
  ],
  [
   '#######################',
   '#..T#.....#B........m.#',
   '#.###.#M###.##.######.#',
   '#.#...#.....#.........#',
   '#.#.#########.#######.#',
   '#.......#...#.#R......#',
   '#.#.###.#.#.#.#####.###',
   '#T#.....M.#.#.....#..T#',
   '###.#.#.###.#.###.###.#',
   '#............M#...#...#',
   '#.###.#####.###.###.#.#',
   '#.#.......#.....#T#...#',
   '#.#.#####.#######.###.#',
   '#...m..G#..S#........m#',
   '#######################'
  ]
 ];
const floors=[
  ['月灯りの迷路',3,1,'月冠の約束','君たちが鳴らした鈴、ずっと下で誰かが聞いていた。噴水の音をたどるといいよ。'],
  ['水鏡の洞窟',3,5,'深海の歌声','わたしの歌に返ってくるのは、いつも半拍遅れの拍手。あの子、まだ書庫の下にいるのね。'],
  ['こだまの書庫',4,10,'千頁の魔法','古い日誌の最終行にこうある。「ひとりでも拍手をくれたなら、幕は下ろさない」'],
  ['逆さ時計塔',4,15,'真夜中の舞踏会','この時計は、最後の観客が帰るまで夜を止める。止めた針を今、きみに託そう。'],
  ['星降る庭',5,20,'夜明けの星祭り','あの拍手は、ずっと一人で舞台を守っていた彼女のものだった。今度はみんなで、星の庭が明るくなるまで手をたたいた。']
 ].map(([name,need,min,phase,ending],i)=>({name,need,min,phase,ending,tiles:fields[i].join(''),start:fields[i].join('').indexOf('S'),count:i?7:6}));
 const foes=[
  ['コモリネズミ',15,4,9,'しっぽ回し',8],['ランプネズミ',21,5,12,'まぶしい光',12],['月冠のマウス王',96,10,32,'王様の大行進',24],
  ['シェルドラム',41,9,19,'波の太鼓',19],['クラゲの歌い手',49,10,24,'しびれる歌声',22],['真珠のミルル',63,12,26,'泡のカーテン',46],['潮騒の歌姫ネリネ',192,14,40,'満ち潮の輪唱',52],
  ['見習い司書ココ',65,12,29,'ページの嵐',32],['折り鶴のアカネ',78,13,33,'千羽の風',38],['夜墨のフデマル',99,16,38,'夜の落書き',78],['大司書グリム',305,18,53,'禁書の朗読',93],
  ['歯車職人のピコ',92,17,41,'ぜんまい回し',48],['機巧のチクタク',108,20,46,'十時のチャイム',54],['金時計のトキ',147,23,50,'時の砂',115],['時計塔の指揮者',515,25,70,'十二時の鐘',154],
  ['星集めのコヨイ',135,23,53,'星くずの雨',68],['流れ星のフレア',155,26,59,'彗星の尾',74],['極光のルミナ',210,29,72,'虹色の波',169],['星詠みの女王リラ',760,32,94,'星空の終曲',235]
 ].map(([name,hp,power,strong,move,xp],id)=>({id,name,hp,power,strong,move,xp,rare:id>=3&&id%4===1,boss:id===2||id%4===2&&id>=6,weak:id%2?'magic':'paw'}));
 const floor=d=>floors[d?.floor??0];
 const rank=(pos,d)=>!d?.floor?(tiles[pos]==='B'?2:pos%w>=12?1:0):4*d.floor-1+'mMRB'.indexOf(floor(d).tiles[pos]);
 const enemy=d=>foes[rank(d.fight.at,d)];
 const gear=[
  ['入部の鈴',0,0,0,'普通','部員のしるし。勝負のあと元気をさらに３回復'],
  ['星くずの鈴',1,0,5,'上質','星のしずくの消費MPが１減る'],
  ['雲のねこ手',2,2,0,'上質','まもると元気を５回復'],
  ['虹の毛糸玉',5,0,1,'希少','勝負開始時に集中が１たまる'],
  ['月灯りの鈴',5,2,6,'王冠','通常攻撃でMPを１回復'],
  ['潮騒のブローチ',7,4,10,'王冠','回復呪文の効果が1.5倍'],
  ['夕映えの魔導書',9,5,16,'王冠','呪文の消費MPが２減る'],
  ['時渡りの砂時計',15,7,10,'王冠','３ターンごとに集中が１たまる'],
  ['星空のティアラ',19,9,22,'伝説','勝負開始時に守護と集中が満タン']
 ].map(([name,power,guard,magic,rarity,effect])=>({name,power,guard,magic,rarity,effect}));
 const charms=[
  ['肉球のお守り','守備力が２上がる','ふわふわの肉球の裏に、マウス王と小さな猫の足跡が並んでいる。'],
  ['さざ波の髪飾り','勝つたびにMPを４回復','耳に近づけると波音の合間に、小さな拍手が聞こえる。'],
  ['紅羽のしおり','勝負の経験値が20％増える（端数切り上げ）','「いつかこの物語を、君の声で読んでほしい」インクの乾いた小さな文字。'],
  ['暁の懐中時計','勝負開始時に集中が１増える（最大２）','針が真夜中を指すと、裏蓋の小さな舞台でネズミの人形がお辞儀する。'],
  ['星翼のペンダント','攻撃力と魔力が８ずつ上がる','星明かりに透かすと、羽の中に劇場が見えた。客席はもう、空っぽじゃない。']
 ].map(([name,effect,story])=>({name,effect,story}));
 const hasGold=d=>!!d.charms?.includes(d.floor);
 const chestCount=d=>d.found.length+Number(hasGold(d));
 const chestTotal=d=>floor(d).tiles.match(/[TG]/g).length;
 const defeated=d=>d.victory||d.cleared.includes(floor(d).tiles.indexOf('B'));
 function exploreAfterWin(d){
  if(d.fight||!defeated(d))return false;
  delete d.target;d.victory=!d.victory;
  if(!d.victory)d.pos=floor(d).start;
  log(d,d.victory?'この階の主と握手を交わした。':'勝った相手はそのまま。残りの宝箱を探そう！');
  return true;
 }
 function wearCharm(d,i){
  if(d.fight||!d.charms?.includes(i))return false;
  d.charm=d.charm===i?null:i;
  return true;
 }
 const spells=[
  ['星のしずく','星明かりを集めて放つ',3,1,'star'],
  ['月のミルク','自分の元気を回復',3,2,'heal'],
  ['まもり星','使ったターンから２回、受けるダメージが１に',2,3,'ward'],
  ['天の川','たくさんの流れ星を呼ぶ',6,5,'nova'],
  ['三日月のワルツ','月の光で攻撃しつつ、元気を回復',8,10,'waltz'],
  ['星座大行進','仲間が多いほど強くなる星の合奏',11,18,'zodiac'],
  ['夜明けの鐘','最大の光を放ち、集中を満タンにする',14,25,'dawn']
 ].map(([name,text,mp,level,id])=>({name,text,mp,level,id}));
 const consumables=[
  {name:'たい焼き',text:'元気を22回復',id:'food'},
  {name:'星空ラムネ',text:'MPを８回復',id:'soda'},
  {name:'金平糖',text:'元気とMPを全回復',id:'candy'}
 ];
 const skills=[
  ['先読み','集中を満タンにし、次の一撃を強化'],
  ['桜の祈り','元気を半分とMPを６回復'],
  ['応援の旋律','３ターン、攻撃と魔法を強化'],
  ['古代文字の解読','古い書の加護で３回守護。宝箱から追加のラムネ'],
  ['弱点分析','弱点を見抜き、この勝負中ずっと弱点への効果を1.5倍に'],
  ['影の手品','相手を２ターン足止め。宝箱の位置と、中に隠れた金平糖を発見'],
  ['全力応援','次の一撃を２倍にして集中を満タンに'],
  ['ひらめき','集中を満タンにし、MPを10回復'],
  ['鏡写し','２ターン足止めし、次の一撃を強化'],
  ['やすらぎ','元気を全回復'],
  ['光の調整','集中を１増やし、３ターン攻撃を強化'],
  ['息を合わせて','元気を３分の１回復。集中を満タンに'],
  ['休憩許可','MPを全回復し、１回守護'],
  ['星の計算','２回守護し、次の一撃を２倍に']
 ].map(([name,text])=>({name,text}));
 const thresholds=[0,8,20,36,56,80,108,140,176,216,260,308,362,422,488,560,638,722,812,908,1010,1118,1232,1352,1478,1610,1748,1892,2042,2200];
 const level=d=>thresholds.filter(v=>v<=d.xp).length;
 const progress=d=>(thresholds[level(d)]??d.xp)-d.xp;
 const maxHp=d=>26+level(d)*6;
 const maxMp=d=>6+level(d)*2;
 const power=d=>5+level(d)*2+gear[d.equip].power+(d.charm===4?8:0)+(d.lead===0?1+Math.floor(level(d)/3):0);
 const guard=d=>Math.floor(level(d)/3)+gear[d.equip].guard+(d.charm===0?2:0);
 const magic=d=>level(d)*2+gear[d.equip].magic+(d.charm===4?8:0)+(d.lead===1?2+Math.floor(level(d)/3):0);
 const heal=d=>Math.floor((19+magic(d))*(d.equip===5?1.5:1));
 const cost=(d,s)=>Math.max(1,s.mp-(d.equip===6?2:d.equip===1&&s.id==='star'?1:0));
 const log=(d,msg)=>{d.msg=msg;return msg};
 const restore=d=>{d.hp=maxHp(d);d.mp=maxMp(d)};
 const local=i=>({pos:floors[i].start,encounter:null,direction:2,cleared:[],wins:[],found:[],victory:false});
 const fresh=()=>({...local(0),floor:0,history:{},unlocked:0,charms:[],charm:null,party:[],hp:32,mp:8,xp:0,equip:0,owned:[0],food:2,soda:1,candy:0,fight:null,msg:'歩くとネズミが現れるよ。勝って星を３つ集めたら王冠へ！'});
 // Old saves already contain all B1 positions, inventory and any unfinished turn.
 function prepare(d,lead,members){
  d.floor??=0;d.direction??=2;d.history??={};d.charms??=[];d.charm??=null;
  d.unlocked??=(d.victory||d.owned.includes(4)?1:0);
  if(d.lead!==lead){d.lead=lead;d.party=[1-lead]}
  d.party=(d.party||[]).filter(id=>id!==lead&&members.includes(id)&&skills[id]).slice(0,2);
  if(d.fight){d.fight.used??=[];d.fight.phase??=1}
  else if(d.encounter===undefined)d.encounter=schedule(d);
  return d;
 }
 function toggle(d,n,members){
  if(d.fight||!members.includes(n)||n===d.lead||!skills[n])return false;
  if(d.party.includes(n))d.party=(d.party||[]).filter(i=>i!==n);
  else if(d.party.length<2)d.party.push(n);else return false;
  return true;
 }
 function travel(d,i){
  if(!floors[i]||i===d.floor||i>d.unlocked||d.fight)return false;
  const {pos,wins,found,cleared,victory,encounter,direction}=d;
  d.history[d.floor]={pos,wins,found,cleared,victory,encounter,direction};
  Object.assign(d,local(i),d.history[i]);delete d.history[i];
  delete d.target;d.floor=i;restore(d);pauseEncounters(d);
  log(d,`地下${i+1}階　${floor(d).name}。${d.victory?'この階の主とはもう友達だ。':'星を'+floor(d).need+'つ集めて、階の主に挑もう。'}`);
  return true;
 }
 function gain(d,amount){
  const l=level(d);d.xp=Math.min(thresholds.at(-1),d.xp+amount);
  if(l===level(d))return '';
  restore(d);
  const skill=spells.find(s=>s.level>l&&s.level<=level(d));
  return `Lv.${level(d)}にアップ！　全回復。${skill?'「'+skill.name+'」を覚えた！':''}`;
 }
 function training(d){
  if(d.fight)return false;
  delete d.target;d.cleared=[];d.pos=floor(d).start;d.direction=2;d.victory=false;restore(d);d.encounter=schedule(d);
  log(d,'ネズミたちが集合！　同じ相手との再戦でも経験値を獲得。星は１匹につき１つ。');return true;
 }
 function path(from,to,d){
  const row=floor(d).tiles;
  if(!row[to]||row[to]==='#')return [];
  const queue=[from],previous=new Map([[from,null]]);
  for(const pos of queue){
   if(pos===to)break;
   for(const dir of offsets){
    const p=pos+dir;
    if(row[p]!=='#'&&(!d?.floor||row[p]!=='B'||p===to)&&!previous.has(p)){previous.set(p,pos);queue.push(p)}
   }
  }
  if(!previous.has(to))return [];
  const result=[];
  for(let p=to;p!==from;p=previous.get(p))result.unshift(p);
  return result;
 }
 // The old m / M / R tile indices identify individual mice in saves.
 // They no longer have any connection to where a fight starts.
 function schedule(d){
  if(defeated(d))return null;
  const tiles=floor(d).tiles;
  const available=Array.from(tiles,(ch,i)=>'mMR'.includes(ch)?i:-1).filter(i=>i>=0&&!d.cleared.includes(i));
  if(!available.length)return null;
  const unseen=available.filter(i=>!d.wins.includes(i));
  const pool=unseen.length?unseen:available;
  let choices=pool;
  if(d.cleared.length===0){
   const common=pool.filter(i=>rank(i,d)===(d.floor?4*d.floor-1:0));
   if(common.length)choices=common;
  }
  const at=choices[Math.floor(Math.random()*choices.length)];
  const steps=d.cleared.length===0?6+Math.floor(Math.random()*3):7+Math.floor(Math.random()*6);
  return {at,steps};
 }
 function pauseEncounters(d){
  if(d.encounter)d.encounter.steps=Math.max(4,d.encounter.steps);
 }
 function startFight(d,at,spot){
  const e=foes[rank(at,d)];
  d.fight={at,spot,hp:e.hp,focus:d.equip===8?2:Number(d.equip===3)+Number(d.charm===3),shield:d.equip===8?2:0,phase:1,turn:1,used:[]};
  d.encounter=null;
  log(d,(e.boss?'':e.rare?'珍しい影が飛び出した！　':'ガサッ！　')+e.name+'が勝負を申し込んだ！');
  return 'fight';
 }
 function allChests(d){
  return !!d&&floors.every((room,i)=>{
   const state=i===d.floor?d:d.history?.[i];
   return d.charms?.includes(i)&&state?.found.length===room.tiles.split('T').length-1;
  });
 }
 function move(d,to){
  const room=floor(d),tile=room.tiles[to];
  if(d.fight||d.victory||!offsets.includes(to-d.pos)||!tile||tile==='#')return false;
  d.direction=offsets.indexOf(to-d.pos);
  if(tile==='B'&&d.wins.length<room.need){log(d,`「挑戦には星が${room.need}つ必要だよ。あと${room.need-d.wins.length}つ！」`);return 'gate'}
  if(tile==='B'&&!d.cleared.includes(to))return startFight(d,to,to);
  d.pos=to;
  if(tile==='G'&&!hasGold(d)){
   d.charms.push(d.floor);restore(d);pauseEncounters(d);
   log(d,'金の宝箱から「'+charms[d.floor].name+'」を発見！　元気・MPが全回復した。');
   return 'gold';
  }
  if(tile==='T'&&!d.found.includes(to)){
   d.found.push(to);d.food++;d.soda++;restore(d);pauseEncounters(d);
   const id=[1,2,3].find(i=>!d.owned.includes(i));
   if(id)d.owned.push(id);else d.candy++;
   let bonus='';
   if(d.party.includes(3)){d.soda++;bonus+='ミシェルが文字を解読。ラムネ＋１。'}
   if(d.party.includes(5)){d.candy++;bonus+='ノワールが二重底を発見。金平糖＋１。'}
   log(d,`「${id?gear[id].name:'金平糖'}」とたい焼き、ラムネ！　全回復。${bonus|| (id?'ステータスから装備しよう。':'')}`);return 'loot';
  }
  if(tile==='S'){restore(d);pauseEncounters(d);log(d,'階段でひと休み。元気とMPが全回復した。');return 'rest'}
  if(!defeated(d)){
   d.encounter??=schedule(d);
   if(d.encounter&&--d.encounter.steps===0)return startFight(d,d.encounter.at,to);
  }
  log(d,defeated(d)?(chestCount(d)===chestTotal(d)?'この階の宝箱は全部開けた！':'残りの宝箱を探そう。') : d.wins.length>=room.need?'この階の主に挑戦できる。大技の予告を見逃さないで。':'星をあと'+(room.need-d.wins.length)+'つ集めよう。階段と宝箱で全回復。');
  return 'step';
 }
function aid(d,id){
  const f=d.fight;
  if(!f||!skills[id]||!d.party.includes(id)||f.used.includes(id))return false;
  f.used.push(id);
  const energy=fraction=>d.hp=Math.min(maxHp(d),d.hp+Math.ceil(maxHp(d)*fraction));
  const refill=amount=>d.mp=Math.min(maxMp(d),d.mp+amount);
  const protect=turns=>f.shield=Math.max(f.shield||0,turns);
  switch(id){
   case 0:f.focus=2;f.echo=1.65;break;
   case 1:energy(.5);refill(6);break;
   case 2:f.song=3;break;
   case 3:protect(3);break;
   case 4:f.scan=true;break;
   case 5:f.stun=2;break;
   case 6:f.echo=2;f.focus=2;break;
   case 7:f.focus=2;refill(10);break;
   case 8:f.stun=2;f.echo=1.5;break;
   case 9:energy(1);break;
   case 10:f.focus=Math.min(2,f.focus+1);f.song=3;break;
   case 11:energy(1/3);f.focus=2;break;
   case 12:refill(maxMp(d));protect(1);break;
   case 13:protect(2);f.echo=2;break;
  }
  log(d,skills[id].name+'！　'+(id===4?'弱点は'+(enemy(d).weak==='magic'?'呪文':'打撃')+'。弱点への効果が1.5倍。':skills[id].text.split('。')[0]));
  return true;
 }
 const strong=f=>f.phase===2?f.turn%2===0:f.turn%3===0;
 // Explicit telegraphs. Even resisted attacks do damage if the player runs out of MP.
 function stance(d){
  const f=d.fight;
  if(!f||!enemy(d).boss||d.floor<2)return null;
  if(d.floor===2){
   if(!f.last)return {hint:'魔導書は直前の攻撃を覚える'};
   return {resist:f.last,hint:'魔導書が'+(f.last==='magic'?'呪文':'打撃')+'を半減'};
  }
  if(d.floor===3){
   if(f.turn===1||strong(f))return {hint:'大技の直後がチャンス'};
   if(strong({...f,turn:f.turn-1}))return {bonus:'all',hint:'時計が止まった！　威力1.5倍'};
   return {resist:'all',hint:'歯車の盾で全攻撃を半減'};
  }
  const beats=Math.floor((f.turn-1)/(f.phase===2?2:3));
  return beats%2?{resist:'magic',hint:'星の幕が呪文を半減'}:{resist:'paw',hint:'月の幕が打撃を半減'};
 }
 function usable(d,action){
  const f=d.fight,s=spells.find(s=>s.id===action);
  if(d.victory)return false;
  if(s&&(d.mp<cost(d,s)||level(d)<s.level))return false;
  if(consumables.some(item=>item.id===action)&&!d[action])return false;
  if(action==='heal'||action==='food')return d.hp<maxHp(d);
  if(action==='soda')return d.mp<maxMp(d);
  if(action==='candy')return d.mp<maxMp(d)||d.hp<maxHp(d);
  if(!f)return false;
  if(action==='dash')return f.focus>=2;
  if(action==='ward')return !f.shield;
  return ['paw','guard','run','star','nova','waltz','zodiac','dawn'].includes(action);
 }
 function victory(d,e){
  const f=d.fight,room=floor(d);
  d.fight=null;d.pos=f.spot??f.at;d.cleared.push(f.at);
  const amount=Math.min(d.charm===2?Math.ceil(e.xp*1.2):e.xp,thresholds.at(-1)-d.xp),message=gain(d,amount);
  if(d.charm===1)d.mp=Math.min(maxMp(d),d.mp+4);
  const xp=amount?`経験値 +${amount}。`:'Lv.MAX。';
  if(e.boss){
   d.victory=true;d.unlocked=Math.max(d.unlocked,Math.min(floors.length-1,d.floor+1));
   const id=d.floor+4;
   if(!d.owned.includes(id))d.owned.push(id);
   log(d,`${e.name}に勝利！　${xp}${message}`);return 'prize';
  }
  const first=!d.wins.includes(f.at);
  if(first)d.wins.push(f.at);
  d.encounter=schedule(d);
  if(e.rare)d.candy++;
  const amountHP=5+(d.equip===0?3:0);
  d.hp=Math.min(maxHp(d),d.hp+amountHP);
  log(d,`${e.name}と握手！　${first?'星を獲得。':''}${e.rare?'金平糖＋１。':''}${xp}${message||'元気＋'+amountHP+'。'}`);
  return first?'win':'practice';
 }
 function attack(d,action){
  const f=d.fight,e=enemy(d);
  const base={star:14,nova:31,waltz:22,zodiac:48+12*d.party.length,dawn:95};
  const type=Object.hasOwn(base,action)?'magic':'paw';
  const raw=type==='magic'?base[action]+magic(d):action==='dash'?power(d)+9+level(d):power(d);
  const form=stance(d),resisted=form?.resist===type||form?.resist==='all';
  const factor=resisted?0.5:form?.bonus?1.5:1;
  const weak=f.scan&&e.weak===type;
  return {type,resisted,points:Math.floor(raw*factor*(weak?1.5:1)*(f.echo||1)*(f.song?1.35:1))};
 }
 function incoming(d,block=false){
  const f=d.fight,e=enemy(d);
  const hit=(strong(f)?e.strong:e.power)+(f.phase===2?d.floor+1:0);
  return f.stun>0?0:block||f.shield?1:Math.max(1,hit-guard(d));
 }
 function equipmentChange(d,slot,id){
  const next={...d,[slot]:id};
  return [power,guard,magic].map(stat=>stat(next)-stat(d));
 }
 function play(d,action){
  if(!usable(d,action))return false;
  const f=d.fight,spell=spells.find(s=>s.id===action),item=consumables.find(i=>i.id===action);
  if(action==='run'){d.fight=null;d.encounter=schedule(d);log(d,'そっと引き返した。階段や宝箱でひと休みしよう。');return 'run'}
  if(spell)d.mp-=cost(d,spell);
  if(item)d[item.id]--;
  const block=action==='guard';
  let note='',changed=false;
  if(item||action==='heal'){
   const hp=d.hp,mp=d.mp;
   if(action==='soda')d.mp=Math.min(maxMp(d),d.mp+8);
   else if(action==='candy')restore(d);
   else d.hp=Math.min(maxHp(d),d.hp+(action==='food'?22:heal(d)));
   note=`${(item||spell).name}！　`+(d.hp>hp?`元気 +${d.hp-hp} `:'')+(d.mp>mp?`MP +${d.mp-mp}`:'');
   if(!f){log(d,note);return 'rest'}
  }else if(block){
   if(d.equip===2)d.hp=Math.min(maxHp(d),d.hp+5);
   f.focus=2;note='身をかがめて集中！';
  }else if(action==='ward'){
   f.shield=2;note='星の光が包み込む！';
  }else{
   const e=enemy(d);
   const {type,resisted,points}=attack(d,action);
   f.last=type;f.echo=0;
   if(!spell)f.focus=action==='dash'?0:Math.min(2,f.focus+1);
   if(action==='paw'&&d.equip===4)d.mp=Math.min(maxMp(d),d.mp+1);
   if(action==='waltz')d.hp=Math.min(maxHp(d),d.hp+Math.ceil(points*.35));
   if(action==='dawn')f.focus=2;
   f.hp=Math.max(0,f.hp-points);
   note=(spell?.name||(action==='dash'?'流星ジャンプ':'ねこパンチ'))+'！　'+points+'点！'+(resisted?'（半減）':'');
   if(e.boss&&f.phase===1&&f.hp<=e.hp/2){
    f.phase=2;f.hp=Math.max(1,f.hp);f.turn=1;changed=true;
   }
  }
  const e=enemy(d);
  if(!f.hp)return victory(d,e);
  // Transformations telegraph the next attack. Never take an unannounced power hit.
  const big=strong(f),lost=f.stun>0||changed;
  const loss=changed?0:incoming(d,block);
  if(f.shield&&!lost)f.shield--;
  if(f.stun&&!changed)f.stun--;
  if(f.song)f.song--;
  if(!changed)f.turn++;
  if(d.equip===7&&!changed&&(f.turn-1)%3===0)f.focus=Math.min(2,f.focus+1);
  d.hp=Math.max(0,d.hp-loss);
  log(d,note+(changed?`　第二形態「${floor(d).phase}」！`:lost?'　相手は足止め中。':`　${big?e.move:'体当たり'}で元気 −${loss}。`));
  if(!d.hp){
   d.fight=null;d.pos=floor(d).start;d.direction=2;restore(d);d.encounter=schedule(d);
   log(d,'ひと休みして階段から再出発。星とレベルはそのまま！');return 'retry';
  }
  return changed?'change':'turn';
 }
 return {grid,w,h,start,tiles,offsets,floors,floor,foes,enemy,rank,level,maxHp,maxMp,power,guard,magic,heal,cost,progress,gear,charms,wearCharm,hasGold,chestCount,chestTotal,allChests,defeated,exploreAfterWin,skills,spells,consumables,usable,training,fresh,prepare,travel,toggle,aid,path,move,strong,stance,incoming,attack,equipmentChange,play};
})();
if(typeof module!=='undefined')module.exports=Cellar;
