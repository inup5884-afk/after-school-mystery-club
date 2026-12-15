'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {cases}=require('../cases.js');
const map=require('../campus.js');
const D=require('../cellar.js');

test('六つの目的地はクリック、十字移動の両方で行き来できる',()=>{
 for(let i=0;i<map.points.length;i++){
  const reached=new Set([i]);
  for(const pos of reached)for(let dir=0;dir<4;dir++)reached.add(map.step(pos,dir));
  assert.equal(reached.size,map.points.length);
  for(let to=0;to<6;to++){
   let n=i;
   for(const next of map.route(i,to)){
    assert.ok(map.edges.some(edge=>edge.includes(n)&&edge.includes(next)));
    n=next;
   }
   assert.equal(n,to);
  }
 }
});
test('全話にスミレ、事件の三人、前話の中心人物がいて、季節の依頼を完了できる',()=>{
 assert.deepEqual(cases.map((_,i)=>map.seasonFor(i)),[0,0,1,1,1,2,2,2,3,3]);
 for(const [c,cs] of cases.entries()){
  for(let season=0;season<4;season++){
   const before=cases[c-1]?.ids[0],q=map.seasons[season];
   const people=map.roster(c,cs.ids,before,season,2);
   assert.equal(people[4],14);assert.equal(new Set(people).size,6);
   assert.ok(people.every(n=>Number.isInteger(n)&&map.voices[n]));
   for(const n of cs.ids)assert.ok(people.includes(n));
   if(before)assert.ok(people.includes(before));
   assert.notEqual(q.find,4);assert.notEqual(q.source,4);assert.notEqual(q.find,q.source);
  }
 }
});
const all=ch=>[...D.tiles].map((c,i)=>c===ch?i:-1).filter(i=>i>=0);
test('地下迷路の全通路、宝箱とボスに到達でき、壁と王の門を飛び越せない',()=>{
 const d=D.fresh();assert.equal(D.move(d,d.pos-1),false);
 assert.equal(D.move(d,d.pos+2),false);
 assert.equal(all('m').length,6);assert.equal(all('T').length,4);
 for(let to=0;to<D.tiles.length;to++){
  if(D.tiles[to]==='#'||to===D.start)continue;
  const route=D.path(d.pos,to);let p=d.pos;
  for(const cur of route){assert.ok(D.offsets.includes(cur-p));assert.notEqual(D.tiles[cur],'#');p=cur}
  assert.equal(p,to);
 }
 const boss=all('B')[0];d.pos=boss-1;
 assert.equal(D.move(d,boss),'gate');assert.equal(d.fight,null);
});
test('敗北や再戦で星と経験値を失わず、同じ相手は星を重複付与しない',()=>{
 const d=D.fresh(),index=all('m')[0];
 const meet=()=>{d.pos=D.start;d.encounter={at:index,steps:1};D.move(d,D.start+1)};
 meet();assert.equal(D.play(d,'nova'),false);assert.equal(d.mp,D.maxMp(d));
 assert.equal(D.play(d,'star'),'win');assert.equal(D.level(d),2);
 assert.ok(D.training(d));meet();d.hp=1;assert.equal(D.play(d,'paw'),'retry');
 assert.equal(d.pos,D.start);assert.equal(D.level(d),2);
 for(let i=0;i<280;i++){D.training(d);meet();assert.equal(D.play(d,'star'),'practice')}
 assert.equal(D.level(d),30);assert.equal(D.progress(d),0);assert.deepEqual(d.wins,[index]);
});
test('宝箱は一度きり。武器、道具、呪文、装備品の数値が戦闘に反映される',()=>{
 const d=D.fresh();
 for(const i of all('T')){
  d.pos=i+1;assert.equal(D.move(d,i),'loot');
  const items=d.food;d.pos=i+1;D.move(d,i);assert.equal(d.food,items);
 }
 assert.deepEqual(d.owned,[0,1,2,3]);
 const m=D.magic(d),g=D.guard(d),p=D.power(d);
 d.equip=1;assert.ok(D.magic(d)>m);d.equip=2;assert.ok(D.guard(d)>g);d.equip=3;assert.ok(D.power(d)>p);
 d.xp=20;d.hp=1;d.mp=0;assert.equal(D.play(d,'heal'),false);
 D.play(d,'soda');assert.equal(d.mp,8);
 D.play(d,'heal');assert.ok(d.hp>1);assert.equal(d.mp,5);
 D.play(d,'candy');assert.equal(d.hp,D.maxHp(d));assert.equal(d.mp,D.maxMp(d));assert.equal(d.candy,0);
});
test('ボス戦の途中でセーブをはさんでも大技の予告と守護が続き、報酬を持ち越せる',()=>{
 let d=D.fresh();d.wins=all('m').slice(0,3);d.xp=56;d.equip=2;D.training(d);
 const boss=all('B')[0];d.pos=boss-1;D.move(d,boss);
 D.play(d,'paw');D.play(d,'ward');
 d=JSON.parse(JSON.stringify(d));assert.ok(D.strong(d.fight));assert.equal(d.fight.shield,1);
 const hp=d.hp;assert.equal(D.play(d,'nova'),'change');
 assert.equal(d.hp,hp);assert.equal(d.fight.phase,2);assert.equal(d.fight.shield,1);
 D.play(d,'paw');assert.equal(d.hp,hp-1);assert.ok(D.strong(d.fight));
 for(let i=0;i<20&&d.fight;i++)D.play(d,D.strong(d.fight)?'guard':D.usable(d,'dash')?'dash':'paw');
 assert.equal(d.victory,true);assert.ok(d.owned.includes(4));
 const xp=d.xp;D.training(d);assert.ok(d.owned.includes(4));assert.equal(d.xp,xp);
});
