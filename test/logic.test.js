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
const {fieldCases}=require('../fieldwork');
const {perspectives}=require('../another');
test('追加の現場・質問・再証言・反論が全30真相に対応する',()=>{
 assert.equal(fieldCases.length,cases.length);
 assert.equal(new Set(fieldCases.map(d=>d.map)).size,10);
 for(const [i,data] of fieldCases.entries()){
  assert.equal(data.objects.length,2);
  assert.equal(data.voices.length,cases[i].ids.length);
  for(const [q,a] of data.voices)assert.ok(q&&a);
  assert.equal(data.variants.length,3);
  for(const [trace,index,q,a,rebuttal] of data.variants){
   assert.ok(trace&&q&&a&&rebuttal);
   assert.ok(cases[i].ids[index]);
  }
 }
});
test('会話、対決、事件、外伝の挿絵を全て読み込める',()=>{
 const names=['hall0','hall1','side'];
 for(const [name,n] of [['duel',6],['panel',10],['chapter',11],['area',3]]){
  for(let i=0;i<n;i++)names.push(name+i);
 }
 for(const name of names)assert.ok(fs.statSync(require.resolve('../assets/'+name+'.jpg')).size>5000);
});
test('本編後の短編には独立した3人の視点と選択による6つの結末がある',()=>{
 assert.deepEqual(perspectives.map(s=>s.id),[14,2,7]);
 const titles=new Set();
 for(const s of perspectives){
  assert.equal(s.clues.length,3);assert.ok(s.options[s.correct]);
  assert.equal(s.choices.length,2);assert.equal(s.ends.length,2);
  for(const [title,a,b] of s.ends){assert.ok(title&&a&&b);titles.add(title)}
 }
 assert.equal(titles.size,6);
});