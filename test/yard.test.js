const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const S = require('../yard-stories');
const {summarize} = require('../stats');
const browser = {window:{addEventListener(){}},document:{addEventListener(){}},YardStories:S};
const yard = vm.runInNewContext(fs.readFileSync(require.resolve('../yard'),'utf8')+'\nYard',browser);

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

test('Five kitten investigations each have three field observations and a resolution',()=>{
 assert.equal(yard.kittens.length,5);
 for(const [title,intro,steps,q,choices,solution,result] of yard.kittens){
  assert.ok(title&&intro&&q&&result);
  assert.equal(new Set(steps.map(s=>s[0])).size,3);
  steps.forEach(([spot,sense,hint,found])=>{
   assert.ok(S.entries[spot]&&[0,1,2].includes(sense)&&hint&&found);
  });
  assert.equal(new Set(choices).size,3);
  assert.ok(choices[solution]);
 }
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
