const test = require('node:test');
const assert = require('node:assert/strict');
const B = require('../bell-cases');
const S = require('../yard-stories');
const {summarize} = require('../stats');
test('Every courtyard node is connected and reachable by keyboard',()=>{
 for(let a=0;a<S.route.length;a++){
  const reachable=new Set([a]);
  for(const b of reachable)for(let d=0;d<4;d++)reachable.add(S.step(b,d));
  assert.equal(reachable.size,S.route.length);
  for(let b=0;b<S.route.length;b++){
   let n=a;
   for(const p of S.path(a,b)){assert.ok(S.graph[n].includes(p));n=p}
   assert.equal(n,b);
  }
 }
});

test('Five kitten cases each contain four unique scenes, a detour, two partners and two challenges',()=>{
 assert.equal(B.cases.length,5);
 for(const [id,c] of B.cases.entries()){
  assert.equal(new Set([...c.clues.map(r=>r[0]),c.detour[0]]).size,5);
  assert.equal(c.clues.length,4);
  assert.equal(c.team.length,2);
  assert.equal(c.ends.length,2);
  assert.equal(c.challenge.length,2);
  assert.ok(c.last[1][c.last[2]]);
  assert.ok(B.bonus[id]&&B.visits[id].length===2);
  for(const [i,[spot,sense,label,hint,goal,line,who,quote]] of c.clues.entries()){
   assert.ok(S.entries[spot]&&[0,1,2].includes(sense)&&label&&hint&&goal&&line&&who&&quote);
   const [x,z,w,h]=B.targets[id][i];
   assert.ok(x>=w&&z>=h&&x+w<=100&&z+h<=100);
  }
  for(const row of c.challenge)assert.ok(c.clues[row[3]]&&row[4]);
  for(const first of [0,1])for(const ally of [0,1]){
   const f=B.fresh(id);
   assert.deepEqual(B.nextClues(f),[0,1]);
   f.found.push(first);
   assert.deepEqual(B.nextClues(f),[1-first]);
   f.found.push(1-first);
   assert.deepEqual(B.nextClues(f),[]);
   f.ally=ally;
   assert.deepEqual(B.nextClues(f),[2,3]);
   f.found.push(3,2);
   assert.deepEqual(B.nextClues(f),[]);
   assert.equal(B.extra(f),false);
   f.visits=[0,1];f.detour=true;
   assert.equal(B.extra(f),true);
  }
 }
});

test('The five puzzles can be solved by player inputs and have no auto-win',()=>{
 const inputs=[[0,1,3],[0,2,1,0],[0,0,0,1,1,2],[0,1,2,3],[2,0,3,1]];
 for(const [id,keys] of inputs.entries()){
  let m=B.initial(id);
  assert.equal(B.solved(id,m),false);
  for(const i of keys)m=B.move(id,m,i);
  assert.equal(B.solved(id,m),true);
  assert.equal(B.solved(id,m.slice().reverse()),false);
 }
 const setups=Array.from({length:16},(_,i)=>[0,1,2,3].map(k=>(i>>k)&1));
 assert.deepEqual(setups.filter(m=>B.trace(m).ok),[[0,1,0,1]]);
 assert.deepEqual(B.trace([0,1,0,1]).hit,[2,0,1,3]);
});

test('Legacy courtyard saves keep solved cases, preserve the chosen partner and open missing locations',()=>{
 const y={cats:[0,1],parts:[0,1,2,3,3],hello:[null,0,null,1,null]};
 const b=B.migrate(y);
 assert.equal(B.migrate(y),b);
 assert.deepEqual(y.cats,[0,1]);
 assert.equal(b.files[0].seen.length,6);
 assert.deepEqual(b.files[1].found,[0]);
 assert.equal(b.files[1].ally,0);
 assert.equal(b.files[2].phase,'meet');
 assert.deepEqual(B.nextClues(b.files[3]),[3]);
 assert.deepEqual(b.files[4].found,[0,1,3]);
 b.files[4].ally=1;
 assert.deepEqual(B.nextClues(b.files[4]),[2]);
});

test('Seven wonders, three memories, four songs and five glowing footprints',()=>{
 const puzzles=[...S.ghosts.filter(Boolean),...S.past.map(r=>r.slice(1))];
 assert.equal(puzzles.length,10);
 for(const [title,intro,proof,choices,answer,after] of puzzles)assert.ok(title&&intro&&proof&&choices[answer]&&after);
 assert.deepEqual(S.songs.map(s=>s.length),[3,4,5,6]);
 assert.ok(S.songs.flat().every(n=>[0,1,2].includes(n)));
 assert.equal(new Set(S.paws).size,5);
 assert.ok(S.paws.every(n=>S.route[n]));
});

test('Three disguises determine three different destinations with a second sentry at the gate',()=>{
 assert.equal(new Set(S.targets.map(r=>r[5])).size,3);
 assert.equal(new Set(S.targets.map(r=>r[0])).size,3);
 assert.ok(S.targets.every(([place])=>S.entries[place]&&![2,5].includes(place)));
});

test('All case questions have a proof and a reply for both leads and all levels of support',()=>{
 for(let lead=0;lead<2;lead++)for(let support=0;support<=4;support++){
  const state={lead,bonds:S.pairs.map((_,i)=>Number(i<support))};
  for(const [key,questions] of Object.entries({suspect:3,council:5,league:5,room:3,night:0,past:0})){
   const rows=S.pages({...state,story:{key}});
   assert.ok(rows.every(r=>r.who&&r.msg&&!r.msg.includes('undefined')));
   const q=rows.filter(r=>r.choices);
   assert.equal(q.length,questions);
   q.forEach(r=>assert.ok(r.choices[r.answer]&&r.clue&&r.result));
  }
 }
});

test('Play time for the courtyard does not overwrite the main save statistics',()=>{
 const now=new Date(2026,11,16,12).getTime();
 const segments=['yard','1'].map((slot,n)=>({session:'a',slot,chapter:0,round:1,start:now-(2-n)*7000,end:now-(1-n)*7000}));
 const stats=summarize({segments,events:[]},{now,days:1,slot:'yard'});
 assert.equal(stats.totalMs,7000);
});
