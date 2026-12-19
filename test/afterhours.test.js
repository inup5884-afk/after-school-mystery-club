const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const A=require('../afterhours');

test('Room placements swap without losing furniture, clearing only affects the selected place',()=>{
 const base=A.initial().layout;
 const next=A.place(base,0,2);
 assert.deepEqual(base,[1,3,2]);
 assert.deepEqual(next,[2,3,1]);
 assert.deepEqual(A.place(next,1,3),next);
 assert.deepEqual(A.place(A.place(next,0,-1),1,-1),[-1,-1,1]);
 assert.deepEqual(A.place([2,-1,1],1,2),[-1,2,1]);
});
test('Malformed or old room records cannot create duplicate objects or unknown photo entries',()=>{
 assert.deepEqual(A.restore(null),A.initial());
 const s=A.restore({layout:[1,1,2],seen:[1,1,20,-1,false,0],pats:[-1,1,0.1],last:8});
 assert.deepEqual(s,{layout:[1,3,2],seen:[1,0],pats:[0,1,0],last:0});
 assert.deepEqual(A.restore(JSON.parse(JSON.stringify(s))),s);
});
test('Twelve distinct illustrated episodes each have a question, three choices and a hint',()=>{
 assert.equal(new Set(A.moments.map(m=>m[0])).size,12);
 for(const [title,teaser,line1,line2,q,options,answer,hint,line3,line4] of A.moments){
  assert.ok(title&&teaser&&line1&&line2&&q&&options[answer]&&hint&&line3&&line4);
  assert.equal(new Set(options).size,3);
 }
});
test('Every secret and object can be opened without a story save or dungeon run',()=>{
 const r=A.initial();
 assert.equal(A.available(8,r,true),true);
 assert.equal(A.available(8,r,false),false);
 assert.equal(A.available(7,r,false),false);
 r.seen=[3,1,0];assert.equal(A.ready(4,r),false);
 r.seen.push(2);assert.equal(A.ready(4,r),true);
 r.seen.push(4);assert.equal(A.available(7,r,false),true);
 r.pats=[1,1,2];assert.equal(A.ready(5,r),false);r.pats[2]++;
 for(const [i,layout] of [[5,[1,3,2]],[6,[1,3,2]],[7,[1,6,4]],[8,[5,6,4]],[9,[5,6,0]],[10,[5,6,7]],[11,[1,6,7]]]){
  assert.ok(layout.every(n=>A.available(n,r,false)));
  r.layout=layout;assert.equal(A.ready(i,r),true);r.seen.push(i);
 }
 assert.equal(A.available(8,r,false),true);
 assert.equal(new Set(r.seen).size,12);
});
test('Bundled animation frames cover both students and keep reduced-motion poses grounded',()=>{
 const window={};
 vm.runInNewContext(fs.readFileSync(require.resolve('../sol-serena/sol-serena.js'),'utf8'),window);
 const art=window.SolSerena;
 for(const sheet of Object.keys(art.files))assert.ok(fs.existsSync(require.resolve('../sol-serena/'+sheet+'.webp')));
 for(const who of [0,1])for(const direction of [0,1,2,3])for(const motion of Object.keys(art.durations)){
  const frame=art.frame({who,motion,direction,reduced:true,time:.3});
  assert.equal(frame.row,1-who);
  assert.equal(frame.rise,0);assert.equal(frame.tilt,0);
 }
 assert.equal(art.frame({motion:'place',time:.22}).sheet,'emote');
 assert.equal(art.frame({motion:'run',direction:'left'}).flip,true);
 assert.ok(art.frame({motion:'jump',time:.4}).rise>0);
});
