"use strict";
const Family=(()=>{
 const root=document.getElementById('parents');
 const visible=()=>root.open;
 const pinKey='afterschool.mystery.parent.pin.v1';
 const labels={
  prologue:'序章を開始',first:'最初の推理に挑戦',founding:'クラブ結成',hub:'部室で準備',
  intro:'事件の始まり',brief:'依頼を確認',explore:'現場を調査',outpost:'別の場所へ移動',
  question:'追加の聞き込み',witness:'証言を聞く',probe:'仮説を検証',compare:'証言と証拠を比較',
  battle:'証言対決',hearing:'生徒会の公開審議',timeline:'時系列を整理',reason:'推理をまとめる',
  after:'解決編に到達',end:'事件の結末を記録',final:'終章に到達'
 };
 const shortLabels={intro:'短編の始まり',investigate:'現場を調査',deduce:'推理に挑戦',choose:'結末を選択',end:'短編の結末に到達'};
 const slotName=s=>s==='yard'?'中庭・猫の目探偵団・部室':Chamber.slotTitle(s)||Mentor.slotTitle(s)||(s.startsWith('side')?'短編・'+cast[perspectives[Number(s.slice(-1))].id]:'記録 0'+s);
 const chapterName=(c,s)=>s==='yard'?'中庭・猫の目探偵団・部室':Chamber.slotTitle(s)||Mentor.slotTitle(s)||(s.startsWith('side')?perspectives[Number(s.slice(-1))].title:
  c===0?'序章　クラブ結成':c===11?'終章　放課後の部室':`第${c}話　${ep[c-1]}`);
 let previous=null;
 function snapshot(){
  if(view==='clubhouse')return ClubRoom.snapshot();
  if(view==='yard')return Yard.snapshot();
  if(view==='chamber')return Chamber.snapshot();
  if(view==='mentor')return Mentor.snapshot();
  if(view==='rain'){
   const r=Rain.record();
   return r?{slot:'rain',round:0,chapter:0,stage:r.phase,clues:r.seen.length,label:Rain.phases[r.phase]}:null;
  }
  if(view==='love'){
   const r=Love.record();
   return r?{slot:'love',round:0,chapter:0,stage:r.phase,clues:r.seen.length,
    label:({intro:'特別編の始まり',search:'証拠を調査',trial:'証言を検証',question:'議長の質問',scene:'事実を確認',decision:'結末を選択',ending:'後日談',extra:'二人の追伸',done:'特別編をクリア'})[r.phase]}:null;
  }
  if(view==='another'&&sideGame){
   return {slot:'side'+sideGame.id,chapter:0,round:0,stage:sideGame.phase,
    label:shortLabels[sideGame.phase],clues:sideGame.seen.length};
  }
  if(view!=='play'||!g)return null;
  const chapter=['prologue','first','founding'].includes(g.stage)?0:g.stage==='final'?11:g.c+1;
  return {slot:String(slot+1),chapter,round:g.round||1,stage:Burrow.active()?'cellar':Walk.shown()?'campus':g.stage,
   label:Burrow.active()?'地下迷路を探索':Walk.shown()?'学園マップ・'+Campus.seasons[g.walk.season].name:g.stage==='end'?`事件の結末　${g.end} END`:labels[g.stage],
   clues:g.got?.length||0,asked:g.asked?.length||0,heard:g.heard,extra:g.followed,
   inspected:g.inspected?.length||0,joined:g.members.length};
 }
 // Use game milestones only. Never persist typed text, dialogue or the scenario answer.
 function sync(){
  const next=snapshot(),prev=previous;
  previous=next;
  if(prev&&prev.slot!==next?.slot)ClubTracker.stop('プレイを終了');
  if(!next)return;
  if(prev?.slot!==next.slot){
   ClubTracker.start(next,'プレイ開始');
   return;
  }
  let action='';
  if(next.round!==prev.round)action='新しい周を開始';
  else if(next.joined>prev.joined)action=`仲間が加入・部員${next.joined}人`;
  else if(next.chapter!==prev.chapter||next.stage!==prev.stage)action=next.label;
  if(next.chapter===prev.chapter&&next.round===prev.round){
   if(next.asked>prev.asked)action=`証言を記録（${next.asked}/3）`;
   else if(next.clues>prev.clues)action=`手がかりを発見（${next.clues}/${next.total??(next.slot==='rain'?7:next.slot==='love'?8:3)}）`;
   else if(next.extra&&!prev.extra)action='再証言を記録';
   else if(next.inspected>prev.inspected)action='追加の現場を調査';
   else if(next.heard&&!prev.heard)action='対決で本音を聞いた';
  }
  if(action)ClubTracker.update(next,action);
 }
 const formatDate=ms=>new Date(ms).toLocaleString('ja-JP',{hour12:false});
 function exportCsv(stats,slot){
  const filter=slot==='all'?'すべての記録':slotName(slot);
  const rows=[['種類','日付・日時','記録','話','周回','活動','時間（秒）']];
  rows.push(['合計',stats.daily[0].date+' ～ '+stats.daily.at(-1).date,filter,'','',`プレイ${stats.sessionCount}回`,stats.totalMs/1000]);
  const {clues,statements,solved}=stats.counts;
  rows.push(['集計','',filter,'','',`手がかり${clues}件、証言${statements}件、本編解決${solved}回`,'']);
  for(const d of stats.daily)rows.push(['日別',d.date,filter,'','','',d.ms/1000]);
  for(const c of stats.chapters)rows.push(['話別','',filter,chapterName(c.chapter,c.slot),'','',c.ms/1000]);
  for(const e of stats.events)rows.push(['活動',formatDate(e.at),slotName(e.slot),chapterName(e.chapter,e.slot),e.round||'',e.action,'']);
  const cell=v=>'"'+String(v).replace(/^(\s*[=+@-])/,"'$1").replaceAll('"','""')+'"';
  const blob=new Blob(['\uFEFF'+rows.map(row=>row.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download=`放課後の記録_${stats.daily.at(-1).date}.csv`;
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
 }

 // A local gate for the parents' view. The browser's site storage itself is not encrypted.
 const bytesToHex=bytes=>Array.from(bytes,n=>n.toString(16).padStart(2,'0')).join('');
 async function derive(pin,salt){
  const encoder=new TextEncoder();
  const key=await crypto.subtle.importKey('raw',encoder.encode(pin),'PBKDF2',false,['deriveBits']);
  const hash=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:encoder.encode(salt),iterations:600000},key,256);
  return bytesToHex(new Uint8Array(hash));
 }
 let timer,revision=0,unmount,unlocked=false;
 function keepAlive(){
  clearTimeout(timer);
  if(visible()&&unlocked)timer=setTimeout(lock,180000);
 }
 function reset(){
  revision++;clearTimeout(timer);
  if(unmount)unmount();
  unmount=null;
  root.replaceChildren();root.scrollTop=0;
 }
 function leave(){
  unlocked=false;reset();
  root.close();
  if(location.hash==='#parents')try{history.replaceState(null,'',location.pathname+location.search)}catch{}
  orchestra.syncPause();
  ClubTracker.resume();
 }
 function dashboard(){
  reset();unlocked=true;
  unmount=ParentView.mount(root,{read:ClubTracker.read,summarize:ClubStats.summarize,slotName,chapterName,leave,lock,
   changePin:()=>gate('change'),clear:()=>gate('clear'),exportCsv});
  keepAlive();
  root.querySelector('button')?.focus({preventScroll:true});
 }
 function lock(){
  unlocked=false;gate('login');
 }
 function gate(mode){
  reset();
  const token=revision;
  let saved=null;
  try{saved=localStorage.getItem(pinKey);if(!window.crypto?.subtle)throw Error()}
  catch{
   root.innerHTML=`<div class="family-center"><section class="paper family-gate"><h2>保護者の手帳</h2><p>このブラウザでは手帳を開けません。サイトの保存設定を確認して、公開版のページをお試しください。</p><button class="btn" type="button">ゲームへ戻る</button></section></div>`;
   root.querySelector('button').onclick=leave;return;
  }
  if(!saved)mode='setup';
  const setup=mode==='setup',changing=mode==='change',clear=mode==='clear',login=mode==='login';
  const heading=setup?'保護者用PINを決める':changing?'PINを変更':clear?'プレイの記録を削除':'保護者の手帳';
  const description=setup?'保護者の方が、このブラウザ専用の数字4〜8桁を設定してください。忘れたPINは復元できません。':
   changing?'現在のPINと、新しい数字4〜8桁を入力してください。':clear?'全期間・全保存枠と短編のプレイ時間、活動ログを削除します。ゲームのセーブとPINは残ります。削除した記録は元に戻せません。':
   'このブラウザに保存したプレイ時間と、物語の進み具合を確認できます。';
  const field=(id,label)=>`<label>${label}<input id="${id}" type="password" inputmode="numeric" autocomplete="off" minlength="4" maxlength="8" pattern="[0-9]{4,8}" required></label>`;
  root.innerHTML=`<div class="family-center"><form class="paper family-gate" autocomplete="off">
   <div class="over">${icon('family')}　保護者用管理画面</div><h2>${heading}</h2><p>${description}</p>
   ${setup?'':field('family-pin',changing?'現在のPIN':'保護者用PIN')}
   ${setup||changing?field('family-new','新しいPIN')+field('family-confirm','もう一度入力'):''}
   <p class="family-error" role="alert"></p>
   <div class="actions"><button class="btn gold" type="submit">${clear?'時間とログを削除':login?'手帳を開く':changing?'PINを変更':'設定して開く'}</button>
   <button type="button" class="family-back">${unlocked?'キャンセル':'ゲームへ戻る'}</button></div>
   <small>この端末の同じブラウザでのみ使えます。PINは画面を簡易ロックします。記録は外部に送信しません。</small>
  </form></div>`;
  const form=root.querySelector('form'),message=form.querySelector('[role=alert]'),submit=form.querySelector('button[type=submit]');
  const current=form.querySelector('#family-pin'),next=form.querySelector('#family-new');
  form.querySelector('.family-back').onclick=unlocked?dashboard:leave;
  form.onsubmit=async e=>{
   e.preventDefault();
   if(submit.disabled)return;
   message.textContent='';
   const newValue=next?.value;
   if(next&&newValue!==form.querySelector('#family-confirm').value){
    message.textContent='新しいPINが一致しません。';return;
   }
   submit.disabled=true;
   try{
    if(current){
     const record=JSON.parse(saved);
     const hash=await derive(current.value,record.salt);
     if(token!==revision)return;
     if(hash!==record.hash){
      current.value='';current.focus();message.textContent='PINが違います。もう一度お試しください。';return;
     }
    }
    let newRecord;
    if(next){
     const salt=bytesToHex(crypto.getRandomValues(new Uint8Array(16)));
     newRecord=JSON.stringify({salt,hash:await derive(newValue,salt)});
    }
    if(token!==revision)return;
    if(localStorage.getItem(pinKey)!==saved){lock();return}
    if(newRecord)localStorage.setItem(pinKey,newRecord);
    if(clear){
     ClubTracker.clear();
     if(!ClubTracker.read().available){message.textContent='記録の削除を確認できませんでした。';return}
    }
    dashboard();
   }catch{
    message.textContent='手続きができませんでした。ブラウザの保存設定をご確認ください。';
   }finally{submit.disabled=false}
  };
  root.querySelector('input')?.focus({preventScroll:true});keepAlive();
 }
 function open(){
  if(visible())return;
  ClubTracker.pause();
  root.showModal();orchestra.syncPause();lock();
 }
 root.addEventListener('cancel',e=>{e.preventDefault();leave()});
 for(const type of ['pointerdown','keydown','wheel','scroll','input'])root.addEventListener(type,keepAlive,{capture:true,passive:true});
 document.addEventListener('visibilitychange',()=>{if(visible()&&document.hidden)lock()});
 window.addEventListener('pagehide',()=>{if(visible())lock()});
 window.addEventListener('storage',e=>{if(visible()&&(e.key===pinKey||e.key===null||e.key==='afterschool.mystery.activity.v1.generation'))lock()});
 window.addEventListener('hashchange',()=>{if(location.hash==='#parents')open()});
 return {sync,open,visible};
})();
