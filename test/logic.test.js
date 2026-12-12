const {test}=require('node:test');
const assert=require('node:assert/strict');
const {cases,outcome,chooseTruth}=require('../cases.js');
test('十の事件と各三つの真相に必要な証拠、証言、推理候補がそろう',()=>{
 assert.equal(cases.length,10);
 for(const c of cases){
  for(const key of ['places','ids','who','how','why','care','variants'])assert.equal(c[key].length,3);
  for(const v of c.variants){assert.equal(v.facts.length,3);assert.equal(v.say.length,3);assert.ok(v.facts[v.proof]);assert.ok(v.reveal&&v.truth&&v.scene)}
 }
});
test('人物、仕掛け、動機、本音の全組み合わせで判定する',()=>{
 for(let v=0;v<3;v++)for(let a=0;a<3;a++)for(let b=0;b<3;b++)for(let m=0;m<3;m++)for(const heard of [false,true]){
  const end=outcome(v,[a,b,m],heard);
  if(a===v&&b===v)assert.equal(end,m===v&&heard?'TRUE':'GOOD');
  else assert.equal(end,'BAD');
 }
});
test('未体験の真相を優先し、全三十種類を三周で遊べる',()=>{
 const album=[];
 for(let n=0;n<3;n++)for(let c=0;c<10;c++){
  const v=chooseTruth(c,album);
  assert.ok(!album.some(r=>r.c===c&&r.v===v));album.push({c,v});
 }
 for(let c=0;c<10;c++)assert.ok(cases[c].variants[chooseTruth(c,album)]);
});

const fs=require('node:fs');
const {sequenceFor,deal}=require('../deduction.js');
test('前半と後半の時系列パズルの段階と候補数が正しい',()=>{
 for(let c=0;c<cases.length;c++)for(let v=0;v<3;v++){
  const row=sequenceFor(c,v);
  if(c<5){assert.equal(row,undefined);continue}
  assert.equal(row.length,c<8?5:6);
  assert.equal(new Set(row).size,row.length);
  const order=deal(row.length);
  assert.deepEqual(order.sort().map(id=>row[id]),row);
 }
});
test('各事件の挿絵、手がかり、検証、和解の場面がそろう',()=>{
 cases.forEach((c,i)=>{
  for(const img of ['key'+Math.floor(i/2),i>=3?'field'+Math.floor((i-3)/4):['music','library','mirror'][i]]){
   assert.ok(fs.existsSync(require.resolve('../assets/'+img+'.jpg')));
  }
  assert.ok(c.goal&&c.mainQuestion);
  assert.ok(c.lines.some(l=>l[2]));
  for(const v of c.variants){
   assert.equal(v.probe.length,5);
   assert.equal(v.before.length,3);assert.equal(v.reaction.length,3);
   assert.ok(v.epilogue.length>=3);
  }
 });
});