'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const D=require('../cellar.js');
const founders=[0,1];
const reload=d=>D.prepare(JSON.parse(JSON.stringify(d)),d.lead,founders);
const positions=(d,chars)=>Array.from(D.floor(d).tiles,(c,i)=>chars.includes(c)?i:-1).filter(i=>i>=0);
function expedition(i=0,lead=0){
 const d=D.prepare(D.fresh(),lead,founders);
 if(i){d.unlocked=i;assert.ok(D.travel(d,i))}
 return d;
}
function encounter(d,mark){
 const at=positions(d,mark)[0];
 if('mMR'.includes(mark))d.encounter={at,steps:1};
 d.pos=at-1;
 return D.move(d,at);
}
test('旧版の未完了の勝負、取得済みの鈴、再戦中の開放状況を引き継ぐ',()=>{
 const legacy={pos:42,hp:24,mp:7,xp:70,equip:1,owned:[0,1],food:2,soda:2,candy:0,
   wins:[75,170,176],cleared:[75,170,176],found:[119],fight:{at:43,hp:54,turn:3,focus:2,shield:1},victory:false};
 const d=D.prepare(legacy,1,founders);
 assert.equal(d.floor,0);assert.equal(D.enemy(d).id,2);assert.ok(D.strong(d.fight));
 assert.deepEqual(d.party,[0]);assert.deepEqual(d.fight.used,[]);assert.equal(d.fight.phase,1);
 assert.equal(d.unlocked,0);assert.equal(D.travel(d,1),false);
 assert.equal(D.play(d,'dash'),'change');assert.equal(d.fight.shield,1);
 for(const victory of [true,false]){
  const old=D.prepare({victory,owned:[0,4],pos:43,wins:[75,170,176],found:[119],cleared:[75],xp:70},0,founders);
  assert.ok(D.travel(old,1));assert.ok(D.travel(old,0));
  assert.equal(old.pos,43);assert.deepEqual(old.found,[119]);assert.equal(old.victory,victory);
 }
});
test('地下５階の全ネズミ19種と20個の宝箱に到達可能。星の不足時は階の主に挑めない',()=>{
 const enemies=new Set();
 for(const [i,room] of D.floors.entries()){
  const d=expedition(i);
  assert.equal(room.tiles.length,D.w*D.h);
  assert.equal(positions(d,'T').length,4);
  assert.equal(positions(d,'mMR').length,room.count);
  assert.equal(positions(d,'R').length,i?1:0);
  for(const target of positions(d,'TmMRB')){
   const route=D.path(d.pos,target,d);
   assert.equal(route.at(-1),target);
   assert.ok(route.slice(0,-1).every(n=>room.tiles[n]!=='B'));
   if(room.tiles[target]!=='T'){
    const id=D.rank(target,d);enemies.add(id);
    assert.equal(D.foes[id].rare,room.tiles[target]==='R');
    assert.equal(D.foes[id].boss,room.tiles[target]==='B');
   }
  }
  assert.equal(D.travel(d,i+1),false);
  d.wins=positions(d,'mMR').slice(0,room.need-1);
  assert.equal(encounter(d,'B'),'gate');
  d.wins.push(positions(d,'mMR').at(-1));assert.equal(encounter(d,'B'),'fight');
  assert.equal(D.travel(d,(i+1)%5),false);
 }
 assert.equal(enemies.size,19);
});
test('編成は主人公と部員２人まで。古代文字と二重底は一度だけ。次の周には未加入者が残らない',()=>{
 const d=expedition(),members=[...founders,3,5];
 assert.equal(D.toggle(d,0,members),false);assert.equal(D.toggle(d,4,members),false);
 assert.ok(D.toggle(d,3,members));assert.equal(D.toggle(d,5,members),false);
 assert.ok(D.toggle(d,1,members));assert.ok(D.toggle(d,5,members));
 assert.equal(encounter(d,'T'),'loot');assert.equal(d.soda,3);assert.equal(d.candy,1);
 assert.equal(encounter(d,'T'),'step');assert.equal(d.soda,3);assert.equal(d.candy,1);
 assert.equal(encounter(d,'m'),'fight');assert.equal(D.toggle(d,5,members),false);
 assert.ok(D.aid(d,3));assert.ok(D.aid(d,5));
 assert.equal(d.fight.shield,3);assert.equal(d.fight.stun,2);
 D.prepare(d,0,founders);assert.deepEqual(d.party,[]);
 D.prepare(d,1,founders);assert.deepEqual(d.party,[0]);
});
test('全員の応援がターンを使わず発動し、保存・再開しても一度きり',()=>{
 for(const id of D.skills.keys()){
  const d=expedition(2,id===0?1:0);d.party=[id];
  encounter(d,'M');d.hp=3;d.mp=1;
  assert.ok(D.aid(d,id));assert.equal(d.fight.turn,1);
  const copy=D.prepare(JSON.parse(JSON.stringify(d)),d.lead,[...founders,id]);
  assert.equal(D.aid(copy,id),false);
  assert.ok(D.play(copy,'paw'));
 }
});
test('後半の主は攻撃属性を記憶し、時間や幕の変化を予告する',()=>{
 const bosses=[2,3,4].map(i=>{
  const d=expedition(i);d.xp=812;D.training(d);
  d.wins=positions(d,'mMR');encounter(d,'B');return d;
 });
 const [book,clock,queen]=bosses;
 D.play(book,'paw');assert.equal(D.stance(book).resist,'paw');
 const before=book.fight.hp;D.play(book,'paw');
 assert.equal(before-book.fight.hp,Math.floor(D.power(book)/2));
 D.play(book,'star');assert.equal(D.stance(book).resist,'magic');
 D.play(clock,'paw');assert.equal(D.stance(clock).resist,'all');
 D.play(clock,'paw');assert.ok(D.strong(clock.fight));
 D.play(clock,'guard');assert.equal(D.stance(clock).bonus,'all');
 assert.equal(D.stance(queen).resist,'paw');
 D.play(queen,'star');D.play(queen,'paw');D.play(queen,'guard');
 assert.equal(D.stance(queen).resist,'magic');
});
test('装備の特殊効果と呪文の消費MP、習得レベルを判定する',()=>{
 const d=expedition(4);d.xp=1610;
 d.equip=1;assert.equal(D.cost(d,D.spells[0]),2);
 d.equip=5;assert.equal(D.heal(d),Math.floor((19+D.magic(d))*1.5));
 d.equip=6;assert.equal(D.cost(d,D.spells.at(-1)),12);
 d.equip=8;D.training(d);encounter(d,'R');
 assert.equal(d.fight.focus,2);assert.equal(d.fight.shield,2);
 for(const s of D.spells){
  const copy=structuredClone(d);copy.hp-=10;copy.fight.shield=0;
  assert.ok(D.play(copy,s.id));assert.equal(copy.mp,d.mp-s.mp);
  if(s.level>1){copy.xp=0;assert.equal(D.usable(copy,s.id),false)}
 }
});
for(const lead of founders)test(`${lead?'セレナ':'ソル'}と相棒だけで、再戦せず５階まで踏破できる`,()=>{
 let d=expedition(0,lead);
 function fight(){
  let changed=false;
  const boss=D.enemy(d).boss;
  for(let k=0;k<32&&d.fight;k++){
   const f=d.fight;
   if(lead)D.aid(d,0);
   else if(d.hp<D.maxHp(d)*.7||d.mp<4)D.aid(d,1);
   const resist=D.stance(d)?.resist;
   const spell=['dawn','zodiac','nova','star'].find(id=>D.usable(d,id));
   let action='paw';
   if(!f.shield&&D.strong(f))action='guard';
   else if(d.hp<40&&D.usable(d,'candy'))action='candy';
   else if(resist!=='paw'&&D.usable(d,'dash'))action='dash';
   else if(resist!=='magic'&&spell)action=spell;
   const result=D.play(d,action);
   assert.notEqual(result,'retry',D.floor(d).name);
   if(result==='change'){assert.equal(changed,false);changed=true;d=reload(d);assert.equal(d.fight.phase,2)}
  }
  assert.equal(d.fight,null);assert.equal(changed,boss);
 }
 function visit(to){
  for(const next of D.path(d.pos,to,d)){
   const event=D.move(d,next);
   if(event==='fight')fight();
   assert.equal(d.pos,next);
  }
 }
 for(let i=0;i<5;i++){
  if(i){assert.ok(D.travel(d,i));d.equip=i+3}
  for(let n=0;n<12;n++){
   const targets=positions(d,'TG').filter(t=>D.floor(d).tiles[t]==='G'?!D.hasGold(d):!d.found.includes(t));
   if(!targets.length)break;
   targets.sort((a,b)=>D.path(d.pos,a,d).length-D.path(d.pos,b,d).length);
   visit(targets[0]);
  }
  for(let n=0;n<8&&d.wins.length<D.floor(d).count;n++){
   const target=positions(d,'.').sort((a,b)=>D.path(d.pos,b,d).length-D.path(d.pos,a,d).length)[0];
   visit(target);
  }
  assert.equal(d.wins.length,D.floor(d).count);assert.equal(d.found.length,4);
  if(!i)d.equip=3;
  visit(positions(d,'B')[0]);assert.ok(d.victory);assert.ok(d.owned.includes(i+4));
 }
 assert.ok(D.allChests(d));assert.equal(d.owned.length,9);assert.equal(d.unlocked,4);
 assert.equal(D.travel(d,5),false);assert.ok(D.travel(d,1));assert.ok(d.victory);assert.ok(D.travel(d,4));assert.ok(d.victory);
});
test('各階に金の宝箱１個。踏破済みの階も再戦せずに回収でき、再開や周回で重複しない',()=>{
 let d=expedition();d.unlocked=4;
 for(let i=0;i<5;i++){
  if(i)assert.ok(D.travel(d,i));
  const r=D.floor(d),gold=positions(d,'G');
  assert.equal(gold.length,1);assert.equal(D.chestTotal(d),5);
  const route=D.path(r.start,gold[0],d);
  assert.equal(route.at(-1),gold[0]);assert.ok(!route.includes(r.tiles.indexOf('B')));
  d.pos=r.tiles.indexOf('B');d.found=positions(d,'T');d.victory=true;
  d.cleared=positions(d,'mMRB');d.wins=positions(d,'mMR');
  assert.equal(D.wearCharm(d,i),false);
  assert.ok(D.exploreAfterWin(d));assert.ok(D.defeated(d));
  for(const step of route)assert.equal(D.move(d,step),step===gold[0]?'gold':'step');
  assert.ok(D.hasGold(d));assert.equal(D.chestCount(d),5);
  assert.ok(D.wearCharm(d,i));d=reload(d);assert.equal(d.charm,i);
  assert.ok(D.exploreAfterWin(d));assert.ok(d.victory);assert.ok(D.training(d));
  assert.equal(encounter(d,'G'),'step');assert.equal(d.charms.length,i+1);
 }
 D.prepare(d,1,founders);assert.deepEqual(d.charms,[0,1,2,3,4]);assert.equal(d.charm,4);
});
test('武器とアクセサリーを１つずつ装備でき、守備、回復、経験値、集中、攻撃と魔力に反映する',()=>{
 const d=expedition();d.equip=3;d.charms=[0,1,2,3,4];
 const guard=D.guard(d),power=D.power(d),magic=D.magic(d);
 assert.ok(D.wearCharm(d,0));assert.equal(D.guard(d),guard+2);
 assert.ok(D.wearCharm(d,4));assert.equal(D.guard(d),guard);
 assert.equal(D.power(d),power+8);assert.equal(D.magic(d),magic+8);assert.equal(d.equip,3);
 assert.ok(D.wearCharm(d,4));assert.equal(d.charm,null);
 D.wearCharm(d,3);encounter(d,'m');assert.equal(d.fight.focus,2);
 assert.equal(D.wearCharm(d,1),false);D.play(d,'run');
 d.xp=80;D.training(d);D.wearCharm(d,1);d.mp=1;
 encounter(d,'m');assert.equal(D.play(d,'paw'),'win');assert.equal(d.mp,5);
 D.training(d);D.wearCharm(d,2);encounter(d,'m');
 assert.equal(D.play(d,'paw'),'practice');assert.equal(d.xp,98);
});
test('姿のないネズミとは歩いた時だけ遭遇。次の相手と歩数は再開しても同じ',()=>{
 let d=expedition();
 const first=positions(d,'m')[0];
 d.pos=first-1;
 assert.equal(D.move(d,first),'step');
 const left=d.encounter.steps;
 assert.ok(left>=5&&left<=7);
 assert.equal(D.move(d,d.pos),false);
 assert.equal(d.encounter.steps,left);
 const pending={...d.encounter};
 d=reload(d);assert.deepEqual(d.encounter,pending);
 const pair=[D.start+1,D.start+2];
 d.pos=pair[0];
 for(let i=0;i<left;i++){
  const p=pair[(i+1)%2];
  assert.equal(D.move(d,p),i+1===left?'fight':'step');
 }
 assert.equal(d.fight.at,pending.at);assert.equal(d.fight.spot,d.pos);
 const pos=d.pos;d=reload(d);
 assert.equal(D.play(d,'star'),'win');assert.equal(d.pos,pos);
 assert.deepEqual(d.wins,[pending.at]);
 assert.ok(d.encounter.steps>=7&&d.encounter.at!==pending.at);
});
test('階段と宝箱は安全。逃げた直後は歩く猶予があり、階を移動しても待ち歩数を維持する',()=>{
 const d=expedition(1),room=D.floor(d);
 d.encounter={at:positions(d,'R')[0],steps:1};
 assert.equal(encounter(d,'T'),'loot');assert.ok(d.encounter.steps>=4);
 d.encounter.steps=1;d.pos=room.start-1;assert.equal(D.move(d,room.start),'rest');
 assert.ok(d.encounter.steps>=4);
 assert.equal(encounter(d,'R'),'fight');assert.ok(D.enemy(d).rare);
 assert.equal(D.play(d,'run'),'run');assert.ok(d.encounter.steps>=6);
 const pending={...d.encounter};
 assert.ok(D.travel(d,0));assert.ok(D.travel(d,1));
 assert.deepEqual(d.encounter,pending);
});
test('装備比較と大技予告は実際の勝負と一致する',()=>{
 const d=expedition(3);
 d.xp=1080;d.hp=D.maxHp(d);d.mp=D.maxMp(d);
 assert.deepEqual(D.equipmentChange(d,'charm',4),[8,0,8]);
 assert.deepEqual(D.equipmentChange(d,'equip',2),[2,2,0]);
 encounter(d,'M');d.fight.turn=3;
 const {hp}=d,before=d.fight.hp;
 const expected=D.attack(d,'star').points,loss=D.incoming(d);
 D.play(d,'star');
 assert.equal(d.hp,hp-loss);assert.equal(d.fight.hp,before-expected);
});
