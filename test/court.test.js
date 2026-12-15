const {test}=require('node:test');
const assert=require('node:assert/strict');
const {cases}=require('../cases.js');
const {fieldCases}=require('../fieldwork.js');
const {create,judge,storyTrial}=require('../cross.js');
const {trials,records}=require('../love.js');

function checkTrial(t){
 assert.equal(t.cards.length,3);
 assert.equal(new Set(t.cards.map(c=>c[0])).size,3);
 for(const [line,detail] of t.cards)assert.ok(line&&detail);
 assert.ok(t.retort&&t.facts[t.proof]);
 for(const order of [[2,0,1],[1,0,2],[0,1,2]]){
  const s=create(order);
  let strikes=0;
  for(s.index=0;s.index<3;s.index++){
   if(t.requires)assert.equal(judge(s,t,t.proof),'press');
   s.pressed.push(order[s.index]);
   for(let i=0;i<t.facts.length;i++){
    const result=judge(s,t,i);
    if(result==='strike')strikes++;
    assert.equal(result,order[s.index]!==t.disputed?'statement':i===t.proof?'strike':'wrong');
   }
  }
  assert.equal(strikes,1);
  s.index=order.indexOf(t.disputed);
  s.phase='strike';
  assert.equal(judge(s,t,t.proof),'invalid');
  if(t.counter){
   const [retort,proof,answer]=t.counter;
   assert.ok(retort&&answer&&t.facts[proof]);
   assert.notEqual(proof,t.proof);
   s.phase='counter';
   assert.equal(judge(s,t,t.proof),'wrong');
   assert.equal(judge(s,t,proof),'answer');
  }
 }
}
test('全30真相で証言順が変わっても、矛盾を示す組み合わせは一つ。後半は別の証拠で再反論',()=>{
 cases.forEach((episode,c)=>episode.variants.forEach((_,v)=>{
  const t=storyTrial(c,v,episode,fieldCases[c]);
  assert.equal(Boolean(t.counter),c>=5);
  assert.equal(t.requires,c>=3);
  checkTrial(t);
 }));
});
test('第8話の番組は実際の再生から、案内との照合に進む',()=>{
 const t=storyTrial(7,1,cases[7],fieldCases[7]);
 assert.equal(t.proof,1);
 assert.equal(t.counter[1],2);
});
test('恋文裁判ではその審議までの証拠だけで解決でき、第三審は再反論が必要',()=>{
 assert.equal(records.length,8);
 assert.equal(trials.length,3);
 trials.forEach((t,i)=>{
  assert.equal(Boolean(t.counter),i===2);
  checkTrial({...t,requires:true,facts:records.slice(0,[3,5,8][i])});
 });
});
