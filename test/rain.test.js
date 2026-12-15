const {test}=require('node:test');
const assert=require('node:assert/strict');
const Rain=require('../rain.js');
const Cross=require('../cross.js');
const {summarize}=require('../stats.js');

test('二人の録音の前後関係を確定できる証言は九組のうち一組だけ',()=>{
 const wins=[];
 for(let a=0;a<3;a++)for(let b=0;b<3;b++){
  if(Rain.pairMatch([a,b]))wins.push([a,b]);
 }
 assert.deepEqual(wins,[[1,0]]);
 assert.ok(!Rain.pairMatch([-1,-1]));
});
test('各音源は一つだけ一致し、波形も字幕も区別できる',()=>{
 for(let round=0;round<2;round++){
  const clips=Rain.clips[round];
  assert.equal(clips.length,3);
  assert.equal(new Set(clips.map(c=>c[0])).size,3);
  const matches=clips.map((_,i)=>i).filter(i=>Rain.matches(round,i));
  assert.deepEqual(matches,[round===0?0:2]);
  const audio=clips.map((_,i)=>Rain.signal(round,i));
  for(const [i,a] of audio.entries()){
   assert.equal(a.length,37600);
   assert.ok(a.every(v=>Math.abs(v)<=1)&&a.some(v=>v>.25));
   for(const b of audio.slice(i+1))assert.ok(a.some((v,k)=>Math.abs(v-b[k])>.2));
  }
 }
});
test('音源の許可とボタンの接続には、別の証拠が必要',()=>{
 const trial=Rain.trial(),cross=Cross.create([0,1,2]);
 cross.index=2;
 assert.equal(Cross.judge(cross,trial,5),'press');
 cross.pressed.push(2);
 assert.equal(Cross.judge(cross,trial,5),'strike');
 cross.phase='counter';
 assert.equal(Cross.judge(cross,trial,5),'wrong');
 assert.equal(Cross.judge(cross,trial,6),'answer');
});
test('再開には有効な場面と、審議中なら対決の状態が必要',()=>{
 const s=Rain.fresh(0,[1]);
 assert.ok(Rain.valid(s));
 assert.ok(!Rain.valid({...s,phase:'trial'}));
 assert.ok(!Rain.valid({...s,phase:'ending'}));
 assert.ok(!Rain.valid({...s,page:500}));
 assert.ok(!Rain.valid({...s,seen:[14]}));
 assert.ok(Rain.valid({...s,phase:'trial',cross:Cross.create([0,1,2])}));
 assert.ok(Rain.valid({...s,phase:'ending',end:1,umbrella:true,page:9}));
 assert.ok(!Rain.valid({...s,phase:'ending',end:1,umbrella:false,page:9}));
});
test('第Ⅰ話と第Ⅱ話の時間を別に集計する',()=>{
 const now=+new Date(2026,11,15,12);
 const segments=['love','rain'].map((slot,i)=>({slot,session:slot,chapter:0,round:0,start:now-60000+i*30000,end:now-30000+i*30000}));
 const result=summarize({segments},{now,slot:'rain'});
 assert.equal(result.totalMs,30000);
 assert.deepEqual(result.chapters,[{chapter:0,slot:'rain',ms:30000}]);
});
