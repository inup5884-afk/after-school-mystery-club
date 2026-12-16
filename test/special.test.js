const test = require('node:test');
const assert = require('node:assert/strict');
const Chamber = require('../chamber.js');
const cases = require('../testimony.js');
const Cross = require('../cross.js');
const Mentor = require('../mentor.js');
const {summarize} = require('../stats.js');

function orders(values, size=values.length) {
  if (!size) return [[]];
  return values.flatMap(v=>orders(values.filter(x=>x!==v),size-1).map(rest=>[v,...rest]));
}

test('Nine neutral case titles, three stories per theme and two legacy save keys', () => {
  assert.equal(new Set(Chamber.titles).size,9);
  const group = Chamber.titles.map((t,i)=>{
    assert.doesNotMatch(t,/恋|愛|友情|同性|異性|告白|親友|友達/);
    return Chamber.theme(i+1);
  });
  for(const theme of ['恋愛','同性の友情','異性の友情'])assert.equal(group.filter(t=>t===theme).length,3);
  assert.equal(Chamber.slots[1],'love');
  assert.equal(Chamber.slots[6],'rain');
  assert.deepEqual(Object.keys(cases).map(Number),[1,3,4,5,6,8,9]);
});

test('Every new file has one contradiction for every testimony order, then a different proof', () => {
  for(const c of Object.values(cases)){
    assert.equal(c.facts.length,4);
    assert.equal(c.facts.filter(f=>f.length===5).length,2);
    assert.equal(c.cards.length,3);
    assert.equal(c.ends.length,2);
    assert.ok(c.ends.every(e=>e.length>=5));
    assert.ok(c.puzzle[3][c.puzzle[4]]);
    assert.notEqual(c.proof,c.counter[1]);
    for(const order of orders([0,1,2])){
      const state=Cross.create(order),trial={...c,requires:true},answers=[];
      for(let j=0;j<3;j++){
        state.index=j;
        assert.equal(Cross.judge(state,trial,c.proof),'press');
        state.pressed.push(order[j]);
        c.facts.forEach((_,i)=>{if(Cross.judge(state,trial,i)==='strike')answers.push([order[j],i])});
      }
      assert.deepEqual(answers,[[c.disputed,c.proof]]);
      state.phase='counter';
      const matches=c.facts.map((_,i)=>i).filter(i=>Cross.judge(state,trial,i)==='answer');
      assert.deepEqual(matches,[c.counter[1]]);
    }
  }
});

test('Each mentor challenge has a follow-up and a resolution', () => {
  assert.equal(Mentor.rounds.length,9);
  for(const r of Mentor.rounds){
    assert.ok(r.task && r.ask && r.replies[r.proof] && r.reason && r.close && r.hint);
    assert.equal(r.replies.length,3);
  }
  assert.deepEqual([0,1,2].filter(i=>Mentor.solve(1,[i])),[2]);
  const seats=orders([0,1,2,3]);
  assert.deepEqual(seats.filter(p=>Mentor.solve(2,p)),[[3,0,1,2]]);
  assert.deepEqual([0,1,2,3].filter(i=>Mentor.solve(4,[i])),[2]);
  assert.equal(Mentor.solve(6,[3,0]),true);
  assert.equal(Mentor.solve(6,[0,2]),false);
});

test('All nine hidden medals are distinguishable in two weighings', () => {
  for(let coin=0;coin<9;coin++) {
    const codes=['左が軽い','右が軽い','つり合う'];
    const n=3*codes.indexOf(Mentor.weigh([0,1,2,3,4,5],coin));
    const result=n+codes.indexOf(Mentor.weigh([n,n+1],coin));
    assert.ok(Mentor.solve(3,[result],coin));
  }
});

test('Exactly one code in 60 and one unique set of three final constraints', () => {
  const codes=orders([1,2,3,4,5],3).filter(p=>Mentor.solve(5,p));
  assert.deepEqual(codes,[[2,4,1]]);
  const candidates=orders([0,1,2,3],3);
  for(const p of candidates) {
    assert.ok(Mentor.options(p).some(row=>row[0]==='月'));
    assert.equal(Mentor.solve(9,p),!p.includes(2));
  }
  for(const p of orders([0,1,2,3],2))assert.ok(Mentor.options(p).length>=2);
});

test('Opponent punishes a wrong opening, and one forced win is available', () => {
  function win(n) {
    return [1,2,3].some(k=>k===n||k<n&&win(n-k-Mentor.take(n-k)));
  }
  assert.deepEqual([1,2,3].map(k=>win(14-k-Mentor.take(14-k))),[false,true,false]);
});

test('No bridge crossing under 17 minutes, both optimal return orders are accepted', () => {
  const moves=[[0],[1],[2],[3],[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];
  const wins=[];
  function visit(pos,side,time){
    if(time>17)return;
    if(pos.every(Boolean)){wins.push(time);return}
    for(const pick of moves){
      const next=Mentor.bridge(pos,side,pick);
      if(next)visit(next.pos,next.side,time+next.time);
    }
  }
  visit([0,0,0,0],0,0);
  assert.deepEqual(wins,[17,17]);
});

test('All eighteen slots aggregate separately in family statistics', () => {
  const slots=[...Chamber.slots,...Mentor.slots],now=new Date(2026,11,16,15).getTime();
  const segments=slots.map((slot,i)=>({session:'a',slot,chapter:0,round:0,start:now-(18-i)*1000,end:now-(17-i)*1000}));
  const stats=summarize({segments,events:[]},{days:1,now});
  assert.equal(stats.totalMs,18000);
  assert.equal(new Set(stats.chapters.map(c=>c.slot)).size,18);
  for(const s of slots)assert.ok(Chamber.slotTitle(s)||Mentor.slotTitle(s));
});
