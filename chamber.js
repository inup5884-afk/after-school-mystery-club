"use strict";
const Chamber=(()=>{
 const titles=['四小節の空白','青い封筒の行方','二本目のバトン','一枚多い写真','九秒早い幕','消えた設計者','雨音の切れ目','午前零時の貸出','雪上の一筋'];
 const hooks=['演奏の途中で、歯車の音だけが残った。','締切までに届いたはずの返事が見つからない。','スタートとゴール。二枚の写真で棒の色が違う。','六枚撮った写真が、暗室から出ると七枚に。','合図より先に舞台の幕が下りた。','原画にはあった署名が、展示台から消えた。','閉会式までに、校内放送の真偽を確かめよう。','閉館中の図書室で本が一冊、貸し出された。','雪像は動いた。残ったのは一列の靴跡。'];
 const themes=['異性の友情','恋愛','同性の友情','同性の友情','恋愛','異性の友情','恋愛','同性の友情','異性の友情'];
 const slots=titles.map((_,i)=>i===1?'love':i===6?'rain':'file'+(i+1));
 const theme=n=>themes[n-1];
 const number=n=>String(n).padStart(2,'0');
 const slotTitle=s=>slots.includes(s)?'審議室 '+number(slots.indexOf(s)+1)+'　'+titles[slots.indexOf(s)]:null;
 const phaseNames={intro:'事件発生',survey:'現場の調査',trial:'証言対決',puzzle:'再現実験',reveal:'真相を確認',choice:'提案を選択',ending:'後日談',done:'事件の結末を記録'};
 const storage=n=>'afterschool.mystery.chamber.v1.'+n;
 const legacy=n=>n===2?Love:n===7?Rain:null;
 let n=0,state=null;
 const current=()=>Testimony[n];
 const record=()=>state;
 const label=()=>number(n)+'　'+titles[n-1];
 function load(id){
  if(legacy(id))return legacy(id).load();
  try{
   const r=JSON.parse(localStorage.getItem(storage(id)));
   if(r&&Object.hasOwn(phaseNames,r.phase)&&[0,1].includes(r.lead)&&Array.isArray(r.seen)&&Array.isArray(r.ends)&&
    r.seen.every(k=>Number.isInteger(k)&&k>=0&&k<4)&&r.ends.every(k=>[0,1].includes(k))&&
    (r.phase!=='trial'||r.cross?.order?.length===3)&&(!['done','ending'].includes(r.phase)||[0,1].includes(r.end)))return r;
  }catch{}
  return null;
 }
 function snapshot(){
  return state?{slot:slots[n-1],round:0,chapter:0,stage:state.phase,clues:state.seen.length,total:4,label:phaseNames[state.phase]}:null;
 }
 function track(){
  if(!state)return 'sunset';
  if(state.phase==='trial')return state.cross.phase==='testimony'?'trial':'pursuit';
  if(['choice','ending','done','reveal'].includes(state.phase))return 'friends';
  return 'mystery';
 }
 function update(changes={}){
  pop.close();Object.assign(state,changes);
  try{localStorage.setItem(storage(n),JSON.stringify(state))}catch{toast('保存できません。ブラウザの設定を確認してください。')}
  display();
 }
 function header(text){
  return `<div class="top letterHead"><span class="label">${icon('book')}${text}</span><div class="row">${state?chip('dcBook','記録','book'):''}${soundButton()}${chip(n?'chamber':'dcLeave',n?(state?'中断':'一覧'):(g?'部室へ':'戻る'),'home')}</div></div>`;
 }
 const screen=(text,body)=>draw(null,header(text)+body,'dusk studio20');
 const stillLife=id=>`<span class="fileArt" style="background-position:${(id-1)%3*50}% ${Math.floor((id-1)/3)*50}%"></span>`;
 function shelf(){
  view='chamber';state=null;n=0;pop.close();
  const saved=titles.map((_,i)=>load(i+1));
  const count=saved.filter(r=>r?.ends.length).length;
  const grid=titles.map((s,i)=>{
   const r=saved[i];
   const status=r?.ends.length?`読了 ${r.ends.length}/2`:r?'再開':'';
   return bt('dcOpen:'+(i+1),`${stillLife(i+1)}<span class="caseNo">${number(i+1)}</span><b>${s}</b>${status?`<small>${status}</small>`:''}`,'','fileCard');
  }).join('');
  screen('放課後審議室',`<section class="fileRoom"><div class="fileIntro"><h2>事件ファイル</h2><span>読了 ${count} / 9　◆　結末 ${saved.reduce((sum,r)=>sum+(r?.ends.length||0),0)} / 18</span></div>
    <div class="fileGrid">${grid}</div><p>気になる事件を選んで開廷しよう。進行は一話ずつ自動保存されます。</p></section>`);
 }
 function open(id){
  view='chamber';n=id;state=null;pop.close();
  const r=load(id);
  screen('放課後審議室',`<section class="fileCover"><div>${stillLife(id)}</div><div class="fileCopy">
   <small>FILE　${number(id)}　／　09</small><h1>${titles[id-1]}</h1><p>${hooks[id-1]}</p>
   <div class="actions">${r?gold('dcResume',r.phase==='done'?'事件記録':'つづきから','book'):''}${bt('dcPick',r?'最初から':'開廷する','play',r?'btn':'btn gold')}</div>
   <div class="fileFoot">結末 ${r?.ends.length||0} / 2　◆　この話に自動保存</div></div></section>`);
 }
 function scene(happy=false,idx=current().image){
  const name=idx<4?(happy?'caseLight':'caseDusk'):(happy?'caseSun':'caseFrost');
  return `<div class="loveArt" style="background-image:url(assets/${name}.webp);background-position:${idx%2*100}% ${idx%4>1?100:0}%"></div>`;
 }
 const artMap={2:[1,0],3:[1,1],4:[2,0],5:[2,1],6:[3,0],10:[3,1],12:[4,0],9:[4,1],7:[5,0],8:[5,1]};
 function trial(){
  const c=current(),w=c.people[0];
  return {...c,name:cast[w],theme:label(),art:artMap[w],requires:true};
 }
 const won=()=>update({phase:'puzzle',cross:null});
 const lines=()=>state.phase==='ending'?current().ends[state.end].slice(2):current()[state.phase];
 const speaker=k=>k==='lead'?cast[state.lead]:k==='mate'?cast[1-state.lead]:typeof k==='number'?cast[k]:k;
 function novel(){
  const {phase,page}=state,rows=lines(),[name,msg,flash]=rows[page];
  const next=page<rows.length-1?'次へ':({intro:'調査を始める',reveal:'提案を選ぶ',ending:'事件記録へ'})[phase];
  screen('放課後審議室',`<section class="letterNovel">
   <div class="sceneCrop">${scene(phase==='ending')}${flash?`<strong class="shout">${flash}</strong>`:''}</div>
   <button class="letterLine" data-act="dcNext"><span><b>${speaker(name)}</b>${msg}</span><small>▼</small></button>
   <div class="spread">${bt('dcBack','戻る','','chip',page===0)}<span>${page+1} / ${rows.length}</span>${gold('dcNext',next,'play')}</div>
  </section>`);
 }
 function next(){
  if(state.page+1<lines().length){
   orchestra.cue(lines()[state.page+1][2]?'shock':'paper');update({page:state.page+1});return;
  }
  if(state.phase==='ending'){
   if(!state.ends.includes(state.end))state.ends.push(state.end);
   orchestra.cue('join');
  }
  update({page:0,phase:({intro:'survey',reveal:'choice',ending:'done'})[state.phase]});
 }
 function survey(){
  const c=current(),list=c.facts.map(([name,,who],i)=>bt('dcExamine:'+i,`<span>${state.seen.includes(i)?'✓':number(i+1)}</span><b>${name}</b><small>${who?cast[who]+'に聞く':'調べる'}</small>`,'','caseFile'+(state.seen.includes(i)?' read':''))).join('');
  screen('現場調査',`<section class="desk20"><div class="deskArt">${stillLife(n)}<p>${label()}</p></div><div class="paper"><div class="over">調査　${state.seen.length} / 4</div><h2>${c.issue}</h2>
    <div class="list">${list}</div><div class="actions">${gold('dcTrial',cast[c.people[0]]+'の証言を聞く','play',state.seen.length!==4)}</div></div></section>`);
 }
 function inspect(i){
  if(!state.seen.includes(i)){state.seen.push(i);orchestra.cue('clue');update()}
  const [title,body,who,ask,reply]=current().facts[i];
  modal(title,`${who?`<div class="sceneCrop">${scene()}</div><p class="leadline">${cast[state.lead]}「${ask}」</p><div class="item">${face(who)}<span><b>${cast[who]}</b>${reply}</span></div>`:''}
    <p class="evidenceClaim">${body}</p><div class="actions">${gold('close','調査に戻る','book')}</div>`);
 }
 function notebook(){
  const c=current(),items=state.seen.map(i=>`<div class="item"><span><b>${c.facts[i][0]}</b>${c.facts[i][1]}</span></div>`).join('');
  modal(label(),`<p class="leadline">${c.issue}</p><div class="list">${items||'証拠は現場で集めよう。'}</div>
   ${state.ends.length?`<p class="evidenceClaim">読了した記録　◆　${theme(n)}<br>${state.ends.map(i=>c.ends[i][0]).join(' ／ ')}</p>`:''}<div class="actions">${gold('close','閉じる')}</div>`);
 }
 function puzzle(){
  const [title,q,diagram,options]=current().puzzle;
  screen('再現実験',`<section class="panel paper reconstruct"><div class="over">${title}</div><h2>${q}</h2>
   <div class="rebuild20">${diagram.map(s=>`<b>${s}</b>`).join('')}</div>
   <div class="list">${options.map((s,i)=>bt('dcSolve:'+i,s,'','item')).join('')}</div><div class="actions">${chip('dcBook','記録を確認','book')}${chip('dcTip','相棒に相談','paw')}</div></section>`);
 }
 function verdict(){
  const c=current(),done=state.phase==='done';
  const controls=done?bt('dcAgain','別の提案をする','book')+gold('chamber','事件一覧へ','play'):c.ends.map((e,i)=>bt('dcEnd:'+i,e[1])).join('');
  screen(done?'事件記録':'最後の提案',`<section class="letterNovel finishLetter"><div class="sceneCrop">${scene(done,done?c.image:7)}</div>
   <div class="paper"><div class="over">${done?'結末 '+state.ends.length+' / 2　◆　'+theme(n):label()}</div><h2>${done?c.ends[state.end][0]:c.decision}</h2>
    ${done?`<p>${cast[c.people[0]]}と${cast[c.people[1]]}　／　${c.ends[state.end][1]}</p>`:''}</div><div class="actions">${controls}</div></section>`);
 }
 function display(){
  switch(state.phase){
   case 'intro':case 'reveal':case 'ending':return novel();
   case 'survey':return survey();
   case 'trial':return Cross.show();
   case 'puzzle':return puzzle();
   default:return verdict();
  }
 }
 function act(a,i){
  if(a==='chamber'){shelf();return true}
  if(!a.startsWith('dc')||view!=='chamber')return false;
  const old=legacy(n),prefix=n===2?'love':'rain';
  switch(a){
   case 'dcLeave':if(g)render();else title();break;
   case 'dcOpen':open(i);break;
   case 'dcPick':modal('弁論する主人公を選ぶ',`<p>${load(n)?'選ぶとこの話を最初から始めます。発見済みの結末とほかの話の記録は残ります。':'選ばなかった方が相棒になります。'}</p><div class="pick">${[1,0].map(k=>bt('dcLead:'+k,face(k)+`<b>${cast[k]}</b>`,'','chooseCounsel')).join('')}</div>`);break;
   case 'dcLead':
    if(old){old.act(prefix+'Open');old.act(prefix+'Start',i);break}
    state={phase:'intro',lead:i,page:0,seen:[],ends:load(n)?.ends||[],cross:null};update();break;
   case 'dcResume':
    if(old){old.act(prefix+'Open');old.act(prefix+'Resume');break}
    state=load(n);if(state)display();else open(n);break;
   case 'dcNext':next();break;
   case 'dcBack':if(state.page>0)update({page:state.page-1});break;
   case 'dcBook':notebook();break;
   case 'dcExamine':inspect(i);break;
   case 'dcTrial':if(state.seen.length===4){orchestra.cue('clash');update({phase:'trial',cross:Cross.create(deal(3))})}break;
   case 'dcSolve':case 'dcTip':
    if(a==='dcSolve'&&i===current().puzzle[4]){orchestra.cue('warm');update({phase:'reveal',page:0});break}
    modal(a==='dcTip'?'相棒に相談':'もう一度試そう',`<div class="item">${face(1-state.lead)}<span><b>${cast[1-state.lead]}</b>${current().puzzle[5]}</span></div><div class="actions">${gold('close','戻る')}</div>`);break;
   case 'dcEnd':update({phase:'ending',page:0,end:i});break;
   case 'dcAgain':update({phase:'choice'});break;
  }
  return true;
 }
 return {act,load,open,shelf,titles,slots,theme,slotTitle,record,track,trial,won,header,update,snapshot};
})();
if(typeof module!=='undefined')module.exports=Chamber;
