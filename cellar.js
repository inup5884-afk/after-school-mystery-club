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
  '#.......#.....#...#T..#',
  '#######################'
];
const w=grid[0].length,h=grid.length,tiles=grid.join(''),start=tiles.indexOf('S');
 const offsets=[-w,-1,w,1];
 const foes=[
  {name:'コモリネズミ',hp:15,power:4,strong:9,move:'しっぽ回し'},
  {name:'ランプネズミ',hp:21,power:5,strong:12,move:'まぶしい光'},
  {name:'月冠のマウス王',hp:96,power:10,strong:32,move:'王様の大行進'}
 ];
 const rank=p=>tiles[p]==='B'?2:p%w>=12?1:0;

const gear=[
  {name:'入部の鈴',power:0,guard:0,magic:0},
  {name:'星くずの鈴',power:1,guard:0,magic:5},
  {name:'雲のねこ手',power:2,guard:2,magic:0},
  {name:'虹の毛糸玉',power:5,guard:0,magic:1},
  {name:'月灯りの鈴',power:5,guard:2,magic:6}
 ];
 const spells=[
  {name:'星のしずく',text:'星明かりで相手の元気を減らす',mp:3,level:1,id:'star'},
  {name:'月のミルク',text:'自分の元気を回復する',mp:3,level:2,id:'heal'},
  {name:'まもり星',text:'使ったターンから２回、受けるダメージが１に',mp:2,level:3,id:'ward'},
  {name:'天の川',text:'たくさんの流れ星を呼び寄せる大魔法',mp:6,level:5,id:'nova'}
 ];
 const consumables=[
  {name:'たい焼き',text:'元気を22回復',id:'food'},
  {name:'星空ラムネ',text:'MPを８回復',id:'soda'},
  {name:'金平糖',text:'元気とMPを全回復',id:'candy'}
 ];
 const thresholds=[0,8,20,36,56,80,108,140,176,216];
 const level=d=>thresholds.filter(v=>v<=d.xp).length;
 const progress=d=>level(d)===10?0:thresholds[level(d)]-d.xp;
 const maxHp=d=>26+level(d)*6;
 const maxMp=d=>6+level(d)*2;
 const power=d=>5+level(d)*2+gear[d.equip].power;
 const guard=d=>Math.floor(level(d)/3)+gear[d.equip].guard;
 const magic=d=>level(d)*2+gear[d.equip].magic;
 const fresh=()=>({pos:start,hp:32,mp:8,xp:0,equip:0,owned:[0],food:2,soda:1,candy:0,wins:[],cleared:[],found:[],fight:null,victory:false,msg:'ネズミに勝って星を３つ集めよう。金色の王冠がゴールだ。'});
 const log=(d,msg)=>{d.msg=msg;return msg};
 const restore=d=>{d.hp=maxHp(d);d.mp=maxMp(d)};
 function gain(d,amount){
  const l=level(d);d.xp=Math.min(216,d.xp+amount);
  if(l!==level(d)){
   restore(d);
   const skill=spells.find(s=>s.level===level(d));
   return `Lv.${level(d)}にアップ！　全回復。${skill?'「'+skill.name+'」を覚えた！':''}`;
  }
  return '';
 }
 function training(d){
  if(d.fight)return false;
  d.cleared=[];d.pos=start;d.victory=false;restore(d);
  log(d,'ネズミたちが集合！　同じ相手との再戦でも経験値を獲得。星は１匹につき１つ。');return true;
 }
function path(from,to){
  if(!tiles[to]||tiles[to]==='#')return [];
  const queue=[from],previous=new Map([[from,null]]);
  for(const pos of queue){
   if(pos===to)break;
   for(const dir of offsets){
    const p=pos+dir;
    if(tiles[p]!=='#'&&!previous.has(p)){previous.set(p,pos);queue.push(p)}
   }
  }
  if(!previous.has(to))return [];
  const result=[];
  for(let p=to;p!==from;p=previous.get(p))result.unshift(p);
  return result;
 }
 function move(d,to){
  if(d.fight||d.victory||!offsets.includes(to-d.pos)||!tiles[to]||tiles[to]==='#')return false;
  const tile=tiles[to];
  if(tile==='B'&&d.wins.length<3){log(d,`王様「挑戦状には星が３つ必要だよ。あと${3-d.wins.length}つ！」`);return 'gate'}
  if((tile==='m'||tile==='B')&&!d.cleared.includes(to)){
   const e=foes[rank(to)];
   d.fight={at:to,hp:e.hp,focus:0,turn:1};
   log(d,e.name+'が勝負を申し込んだ！');return 'fight';
  }
  d.pos=to;
  if(tile==='T'&&!d.found.includes(to)){
   d.found.push(to);d.food++;d.soda++;restore(d);
   const id=d.found.length;
   if(id<4)d.owned.push(id);else d.candy++;
   log(d,`宝箱に「${id<4?gear[id].name:'金平糖'}」とたい焼き、ラムネ！　全回復。${id<4?'ステータスから装備しよう。':''}`);return 'loot';
  }
  if(tile==='S'){restore(d);log(d,'階段でひと休み。元気が全回復した。');return 'rest'}
  if(!d.wins.length)log(d,'ネズミに近づいて勝負。宝箱と階段で元気が回復する。');
  else log(d,d.wins.length>=3?'王冠のところへ行くと、マウス王に挑める。':'星をあと'+(3-d.wins.length)+'つ集めてマウス王に挑もう。');
  return 'step';
 }

const strong=f=>f.turn%3===0;
 function usable(d,action){
  const f=d.fight,s=spells.find(s=>s.id===action);
  if(d.victory)return false;
  if(s&&(d.mp<s.mp||level(d)<s.level))return false;
  if(consumables.some(item=>item.id===action)&&!d[action])return false;
  if(action==='heal'||action==='food')return d.hp<maxHp(d);
  if(action==='soda')return d.mp<maxMp(d);
  if(action==='candy')return d.mp<maxMp(d)||d.hp<maxHp(d);
  if(!f)return false;
  if(action==='dash')return f.focus>=2;
  if(action==='ward')return !f.shield;
  return ['paw','guard','run','star','nova'].includes(action);
 }
 function play(d,action){
  if(!usable(d,action))return false;
  const f=d.fight,spell=spells.find(s=>s.id===action),item=consumables.find(i=>i.id===action);
  if(action==='run'){d.fight=null;log(d,'そっと引き返した。階段や宝箱でひと休みしよう。');return 'run'}
  if(spell)d.mp-=spell.mp;
  if(item)d[item.id]--;
  const block=action==='guard';
  let note='';
  if(item||action==='heal'){
   const hp=d.hp,mp=d.mp;
   if(action==='soda')d.mp=Math.min(maxMp(d),d.mp+8);
   else if(action==='candy')restore(d);
   else d.hp=Math.min(maxHp(d),d.hp+(action==='food'?22:19+magic(d)));
   note=`${(item||spell).name}！　`+(d.hp>hp?`元気 +${d.hp-hp} `:'')+(d.mp>mp?`MP +${d.mp-mp}`:'');
   if(!f){log(d,note);return 'rest'}
  }else if(block){
   f.focus=2;note='身をかがめて集中！';
  }else if(action==='ward'){
   f.shield=2;note='星の光が包み込む！';
  }else{
   const points=spell?(action==='nova'?31:14)+magic(d):action==='dash'?power(d)+9+level(d):power(d);
   if(!spell)f.focus=action==='dash'?0:Math.min(2,f.focus+1);
   f.hp=Math.max(0,f.hp-points);
   note=(spell?.name||(action==='dash'?'流星ジャンプ':'ねこパンチ'))+'！　'+points+'点！';
  }
  const enemy=foes[rank(f.at)];
  if(!f.hp){
   d.fight=null;d.pos=f.at;d.cleared.push(f.at);
   const amount=[8,12,24][rank(f.at)],message=gain(d,amount);
   if(tiles[f.at]==='B'){
    d.victory=true;
    if(!d.owned.includes(4))d.owned.push(4);
    log(d,`マウス王に勝利！　経験値 +24。${message}`);return 'prize';
   }
   const first=!d.wins.includes(f.at);
   if(first)d.wins.push(f.at);
   d.hp=Math.min(maxHp(d),d.hp+5);
   log(d,`${enemy.name}と握手！　${first?'星を獲得。':''}経験値 +${amount}。${message||'元気が５回復。'}`);
   return first?'win':'practice';
  }
  const big=strong(f),loss=block||f.shield?1:Math.max(1,(big?enemy.strong:enemy.power)-guard(d));
  if(f.shield)f.shield--;
  f.turn++;d.hp=Math.max(0,d.hp-loss);
  log(d,`${note}　相手の${big?enemy.move:'体当たり'}で元気 −${loss}。`);
  if(!d.hp){
   d.fight=null;d.pos=start;restore(d);
   log(d,'ひと休みして階段から再出発。星とレベルはそのまま！');return 'retry';
  }
  return 'turn';
 }
 return {grid,w,h,start,tiles,offsets,foes,rank,level,maxHp,maxMp,power,guard,magic,progress,gear,spells,consumables,usable,training,fresh,path,move,strong,play};
})();
if(typeof module!=='undefined')module.exports=Cellar;
