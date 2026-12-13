const test = require('node:test');
const assert = require('node:assert/strict');
const { summarize } = require('../stats.js');

test('clips local-day range, unions overlapping tabs, and aggregates chapters/events', () => {
  const now = new Date(2026, 5, 3, 12).getTime();
  const data = {
    segments: [
      {session:'a',slot:'1',chapter:0,round:0,start:new Date(2026,5,2,23).getTime(),end:new Date(2026,5,3,1).getTime()},
      {session:'b',slot:'2',chapter:1,round:0,start:new Date(2026,5,2,23,30).getTime(),end:new Date(2026,5,3,0,30).getTime()},
      {session:'future',slot:'side0',chapter:2,round:0,start:now+100,end:now+200}
    ],
    events: [{session:'a',slot:'1',chapter:0,round:0,at:now-10,action:'done'}]
  };
  const result = summarize(data,{days:7,now});
  assert.equal(result.totalMs, 2*60*60*1000);
  assert.equal(result.todayMs, 60*60*1000);
  assert.equal(result.sessionCount,2);
  assert.equal(result.activeDays,2);
  assert.equal(result.daily.length,7);
  assert.equal(result.chapters.reduce((n,c)=>n+c.ms,0),result.totalMs);
  assert.deepEqual(result.events.map(e=>e.action),['done']);
  assert.equal(result.lastAt,now-10);
});

test('slot filtering and empty period return all zero days', () => {
  const now = new Date(2026,0,10,9).getTime();
  const data = {segments:[{session:'s',slot:'side1',chapter:4,round:0,start:now-1000,end:now}],events:[]};
  const result = summarize(data,{slot:'1',days:1,now});
  assert.equal(result.totalMs,0);
  assert.equal(result.sessionCount,0);
  assert.equal(result.lastAt,null);
  assert.deepEqual(result.daily,[{date:'2026-01-10',ms:0}]);
});

test('counts only milestones in the selected slot and dates, including replays', () => {
  const now = new Date(2026,11,13,12).getTime();
  const steps = ['プレイ開始', '手がかりを発見（2/3）', '証言を聞く', '証言を記録（2/3）',
    '再証言を記録', '事件の結末　BAD END', '事件の結末　GOOD END', '事件の結末　TRUE END'];
  const events = steps.map((action,i)=>({session:'cat',slot:'1',chapter:1,round:1,at:now-1000+i,action}));
  events.push({...events[1],slot:'side2'}, {...events[1],at:now-86400000});
  assert.deepEqual(summarize({events},{days:1,slot:'1',now}).counts, {clues:1, statements:2, solved:2});
  assert.deepEqual(summarize({events},{days:7,now}).counts, {clues:3, statements:2, solved:2});
});