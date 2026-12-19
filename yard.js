"use strict";
const Yard=(()=>{
 const S=YardStories,key='afterschool.mystery.yard.v1',names=['掲示板','本館前','藤棚の門','ベンチ','噴水','ポスト','古井戸','日時計'];
 const where=[[18,17],[50,12],[85,19],[13,43],[50,39],[88,40],[16,77],[84,75]];
 const era=['放課後','夜の学園','十五年前'];
 const clue=['本編で１話解決','放課後審議室で１話読了','顧問の挑戦状で１勝','地下迷路で宝箱を１個開ける'];
 const fresh=()=>({cats:[],cat:null,parts:[0,0,0,0,0],hello:[],mode:0,node:8,lead:0,dir:2,step:0,melody:0,bonds:[0,0,0,0],ghosts:[],past:0,done:{},seals:[false,false,false,false],news:[],story:null,chase:null});
 let y,busy=false,serial=0,ticker,notes=[],last=0,fromMain=false;
 const on=()=>view==='yard',count=()=>y.bonds.filter(Boolean).length;
 const at=a=>`left:${a[0]}%;top:${a[1]}%`;
 const action=(a,t,off=false)=>bt('yg'+a,t,'','item',off);
 const detail=t=>`<p class="leadline">${t}</p>`;
 const options=s=>`<div class="actions">${s}</div>`;
 const list=s=>`<div class="list">${s}</div>`;
 const stamp=yes=>yes?'✓　':'';
 const season=()=>Campus.seasons[y.season].name;
 const track=()=>Bell.active()?Bell.track():y.story?(y.story.step>=6?'friends':({league:'pursuit',council:'trial',suspect:'trial',night:'moonrise',past:'study'})[y.story.key]||'mystery'):y.chase?'pursuit':['sunset','moonrise','study'][y.mode];
 const snapshot=()=>Bell.active()?Bell.snapshot():({slot:'yard',chapter:0,round:0,stage:y.story?.key||(y.chase?'chase':'yard'+y.mode),label:y.story?S.episodes[y.story.key][0]:y.chase?'怪盗を追跡':'中庭・'+era[y.mode]});
 const art=k=>`<div class="yardCG" style="background-image:url(assets/${k<4?'challengers':'legends'}.webp);background-position:${k%2*100}% ${k%4>1?100:0}%"></div>`;
 const photo=k=>`<div class="yardPhoto">${art(k)}</div>`;
 const textNames=i=>S.pairs[i].ids.map(n=>cast[n]).join('と');
 function storeState(){
  Bell.checkpoint();
  try{localStorage.setItem(key,JSON.stringify(y))}catch{toast('中庭の記録を保存できませんでした')}
 }
 function load(){
  try{
   const r=JSON.parse(localStorage.getItem(key));
   if(r&&S.route[r.node]&&[0,1,2].includes(r.mode)&&[0,1].includes(r.lead)&&['bonds','news','ghosts','seals'].every(k=>Array.isArray(r[k])))return {...fresh(),...r};
  }catch{}
  return fresh();
 }
 function seals(){
  const saves=slots.map(read).filter(s=>s&&!s.error);
  const got=[saves.some(s=>[...s.results||[],...s.album||[]].some(r=>r.end==='GOOD'||r.end==='TRUE')),
   Chamber.slots.some((_,i)=>Chamber.load(i+1)?.ends?.length),Mentor.slots.some((_,i)=>Mentor.load(i+1)?.won),
   saves.some(s=>s.cellar&&(s.cellar.floor>0||s.cellar.unlocked>0||s.cellar.found?.length||Cellar.hasGold(s.cellar)))];
  y.seals=got.map((ok,i)=>!!(ok||y.seals[i]));
 }
 function news(title,body,pic){
  y.news.unshift({title,body,pic});if(y.news.length>50)y.news.pop();
  ClubTracker.update(null,'中庭・'+title);orchestra.cue('join');
 }
 function start(cats=false){
  fromMain=view==='play';view='yard';y=load();
  if(!y.story&&!y.chase&&fromMain)y.lead=g.lead;
  y.season=fromMain?(g.walk?.season??Campus.seasonFor(g.c)):(y.season??0);
  Bell.bind(y,{paint,news,names,save:storeState,fromMain});
  seals();if(cats)Bell.open();else paint();
 }
 function leave(){
  if(!on())return;
  serial++;busy=false;stopClock();storeState();pop.close();$('#alert').className='';if(fromMain)render();else title();
 }
 function caption(){
  const s=load();
  if(s.cats.length===5)return '全５話 解決';
  if(s.bell?.last!=null)return '第'+(s.bell.last+1)+'話　'+s.cats.length+'/5';
  return '特別編 全５話';
 }
 function header(){
  const label=y.cat?'猫の目探偵団':y.story?S.episodes[y.story.key][0]:y.chase?'怪盗の予告状':`${y.mode?era[y.mode]:season()+'の中庭'}`;
  return `<header class="ygHead"><h2>${icon(y.story?'book':'paw')}${label}</h2>
   <div class="row">${y.chase?.timed||y.story?.timed?'<span class="yardTime"></span>':''}${!y.story?chip('ygGuide',y.cat?'事件一覧':'手帳','book'):chip('ygBreak','中断')}${soundButton()}${chip('ygExit',fromMain?'戻る':'タイトル','home')}</div></header>`;
 }
 function paint(){
  pop.close();serial++;busy=false;stopClock();storeState();
  if(Bell.active()&&!Bell.field())Bell.screen();else if(y.story)story();else map();
  startClock();
 }
 function goal(){
  if(y.cat)return Bell.goal();
  if(y.chase)return y.chase.guards.length<2?`仲間を配置　${y.chase.guards.length}/2　予告を確認`:'赤いポストで怪盗の正体を指摘しよう';
  if(y.mode===1)return y.ghosts.length===7?'藤棚の門に八つ目の窓が開いた':`光を当てて七不思議を調べよう　${y.ghosts.length}/7`;
  if(y.mode===2)return 'トキの足どり　／　'+(['掲示板の募集を読む','ベンチの下を調べる','古井戸で待ち合わせ'][y.past]||'日時計から今へ戻ろう');
  if(!y.done.suspect)return '本館前に呼び出し状が届いた';
  if(!y.done.council)return '本館前で部室の使用停止をくつがえそう';
  if(!y.done.league)return '掲示板に全国推理大会の招待状';
  if(!y.done.thief)return 'ポストに銀色の予告状が届いた';
  if(y.ghosts.length<7)return '藤棚の門から夜の七不思議へ';
  if(y.past<3)return '日時計でトキ先生の記憶をたどろう';
  if(!y.done.room)return '古井戸に集まる四つの印を確かめよう';
  return '掲示板の学園新聞で思い出を振り返ろう';
 }
 function sprite(n,dir=2){
  if(n<2)return Players.figure(n,'idle',[0,3,2,1][dir]);
  const who=n===2?'トキ':n===3?'子猫':cast[n];
  return `<i role="img" aria-label="${who}" class="ygSprite" style="background-image:url(assets/${['solWalk','serenaWalk','tokiWalk','kitWalk'][n]}.webp);background-position-x:${[2,1,0,3][dir]*100/3}%"></i>`;
 }
 function marked(i){
  if(y.cat)return Bell.marked(i);
  if(y.chase)return y.chase.guards.includes(i);
  if(y.mode===2)return S.past.slice(0,y.past).some(a=>a[0]===i);
  if(y.mode===1)return y.ghosts.includes(i);
  return [y.done.league,y.done.council,y.ghosts.length===7,count()===4,y.melody===4,y.done.thief,y.done.room,y.past===3][i];
 }
 function label(i){
  if(y.cat)return names[i];
  if(y.chase)return i===5?'予告状':names[i];
  if(y.mode===1)return i===2?'門へ':names[i];
  if(y.mode===2)return i===7?'今へ戻る':names[i];
  return i===1&&!y.done.suspect?'呼び出し状':S.entries[i];
 }
 function map(){
  const spots=where.map((p,i)=>{
   const quiet=y.mode===2&&i!==7&&S.past[y.past]?.[0]!==i;
   return `<button data-act="ygGo:${i}" style="${at(p)}" class="ygSpot${y.cat?Bell.spot(i):''}${y.node===i?' current':''}${quiet?' quiet':''}${marked(i)?' solved':''}" aria-label="${names[i]}　${label(i)}"><span>${marked(i)?'✓ ':''}${label(i)}</span></button>`;
  }).join('');
  const light=y.mode===1?Array.from({length:14},(_,i)=>`<i style="${at([15+i*41%74,32+i*17%55])};animation-delay:-${i*.33}s"></i>`).join(''):'';
  const trail=!y.cat&&y.step<S.paws.length&&!y.mode&&!y.chase?`<button class="ygTrack" aria-label="光る足跡 ${y.step+1}" style="${at(S.route[S.paws[y.step]])}" data-act="ygFoot">${icon('paw')}</button>`:'';
  const cursor=at(S.route[y.node]);
  const free=!y.mode&&!y.chase;
  const friends=y.cat?[0,1]:free?[1-y.lead]:[];
  const wander=friends.map(n=>`<button data-act="ygVisit:${n}" data-friend="${n}" class="ygFriend friend${n}" aria-label="${cast[n]}と話す">${sprite(n)}<small>${cast[n]}</small></button>`).join('');
  const stray=free&&!y.cat&&y.step<S.paws.length?bt('ygBloom',sprite(3),'','ygStray'):'';
  const pet=!y.cat&&y.step===S.paws.length?`<div class="ygKit" style="${cursor}">${sprite(3,y.dir)}</div>`:'';
  draw(null,`<section class="ygShell ${y.cat?'catPlay':''} m${y.mode} season${y.season}">${header()}
   <div class="ygField" tabindex="0" aria-label="中庭を移動。行き先を選択、矢印キーで移動、決定で調べる">
    <img alt="${era[y.mode]}の中庭" src="assets/${y.mode===1?'vesper':'garden'}.webp" draggable="false">
    <div class="ygLight" style="--x:${S.route[y.node][0]}%;--y:${S.route[y.node][1]}%">${light}</div>
    ${spots}${trail}${wander}${stray}${pet}<div class="ygWalker" style="${cursor}">${sprite(y.cat?3:y.mode===2?2:y.lead,y.dir)}</div>
    ${!y.cat&&!y.mode&&!y.chase&&y.node!==3?`<button class="ygDuo" aria-label="ベンチで話を聞く" data-act="ygGo:3">${S.pairs[count()%4].ids.map(face).join('')}</button>`:''}
   </div>
   ${free||y.cat?`<div class="ygStroll">${chip('ygBloom',season()+'の寄り道','paw')}${chip('ygSalon','部室へ','home')}${chip('ygLinks','相関図','heart')}</div>`:''}
   <div class="ygFoot"><button data-act="${y.cat?'ygKitClue':y.chase?'ygOrder':'ygGuide'}">${icon(y.chase?'lens':'book')}<span>${goal()}</span></button>
   ${y.cat?(y.bell.files[y.cat.id].found.length===4?chip('blReturn','事件に戻る'):chip('ygKitClue','肉球メモ')):y.mode?chip('ygDay','昼に戻る'):y.chase?chip('ygOrder','予告状'):chip('ygCats','猫モード','paw')}
   ${gold('ygCheck',y.node<8?'調べる':'見回す','lens')}</div></section>`,'grounds ygbg');
  const field=$('.ygField');Players.yard(field,y);
  field.addEventListener('click',e=>{
   if(e.target.closest('button'))return;
   const rect=field.getBoundingClientRect(),x=(e.clientX-rect.left)*100/rect.width,z=(e.clientY-rect.top)*100/rect.height;
   const near=points=>points.map(([a,b],i)=>[i,Math.hypot((a-x)*1.5,b-z)]).sort((a,b)=>a[1]-b[1])[0];
   const [n,d]=near(where);if(d<12)travel(n,true);else travel(near(S.route)[0],false);
  });
  field.addEventListener('pointermove',e=>{
   if(y.mode!==1)return;
   const r=field.getBoundingClientRect(),light=$('.ygLight');
   light.style.setProperty('--x',(e.clientX-r.left)*100/r.width+'%');light.style.setProperty('--y',(e.clientY-r.top)*100/r.height+'%');
  });
 }
 async function travel(n,inspect,foot=false){
  if(busy||y.story||!S.route[n])return;
  pop.close();busy=true;
  const id=++serial,el=$('.ygWalker'),pet=$('.ygKit');el.classList.add('moving');
  for(const next of S.path(y.node,n)){
   const [x,z]=S.route[next],[a,b]=S.route[y.node],dx=x-a,dy=z-b;
   y.dir=Math.abs(dx)>Math.abs(dy)?dx>0?3:1:dy>0?2:0;
   if(y.cat||y.mode===2)el.innerHTML=sprite(y.cat?3:2,y.dir);
   else Players.pose(el,S.path(y.node,n).length>1?'run':'walk',[0,3,2,1][y.dir]);
   const to={left:x+'%',top:z+'%'};
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    orchestra.cue('step');
    const time=Math.max(260,Math.hypot(dx*1.25,dy)*14);
    if(pet){pet.innerHTML=sprite(3,y.dir);pet.classList.add('moving');pet.animate([{},to],{delay:65,duration:time,fill:'forwards'})}
    await el.animate([{},to],{duration:time,easing:'linear'}).finished.catch(()=>{});
   }
   if(!on()||id!==serial||!el.isConnected)return;
   Object.assign(el.style,to);y.node=next;
  }
  if(pet&&!matchMedia('(prefers-reduced-motion: reduce)').matches)await new Promise(r=>setTimeout(r,65));
  if(id!==serial||!on())return;
  orchestra.cue('step');busy=false;
  if(foot&&S.paws[y.step]===n){
   y.step++;if(y.step===S.paws.length)news('足跡の主は小さな新入部員','光る肉球を五つたどると、青い首輪の子猫がついてくるようになった。ベンチの二人が交代でお世話係に。');
  }
  paint();$('.ygField').focus({preventScroll:true});
  if(foot)toast(y.step===S.paws.length?'子猫が仲間になった！':'小さな足跡　'+y.step+' / 5');
  else if(inspect)check();
 }
 function guide(){
  const spots=names.map((n,i)=>action('Go:'+i,stamp(marked(i))+n+'　／　'+label(i))).join('');
  modal('中庭の手帳',detail(goal())+`<div class="ygList">${spots}</div>`+
   detail('行き先をタップ、または矢印・WASDで移動。EnterかXで調べる。昼は光る肉球を順番に追ってみよう。')+
   `<p class="dim">足跡 ${y.step}/5　◆　噴水 ${y.melody}/4　◆　絆 ${count()}/4　◆　七不思議 ${y.ghosts.length}/7<br>中庭の記録はこのブラウザで本編とは別に自動保存されます。</p>`+
   options((!y.chase&&!y.mode?chip('ygLead',cast[1-y.lead]+'に交代')+chip('ygSeason','季節　'+season()):'')+chip('ygPaper','学園新聞')+chip('ygExit','中庭を出る')));
 }
 function paper(i=0){
  const reports=slots.map(read).filter(s=>s&&!s.error&&s.results?.length).map(s=>{
   const r=s.results.at(-1);return {title:'本編通信　'+ep[r.c],body:`${cast[s.lead]}たちの調査は${r.end==='TRUE'?'動機まで解明。部室に新しい出会いが生まれた。':r.end==='BAD'?'再検討へ。生徒会は追加の聞き込みを呼びかけている。':'事件を解決。次の謎に挑む。'}　部員は現在${s.members.length}人。`};
  });
  const issues=[...y.news,...reports,{title:'中庭に届いた召喚状',pic:0,body:'昨日の音楽室を巡り、生徒会がミステリークラブを招集。目撃者は五人。本人は当時、噴水前にいたと話している。'}];
  const r=issues[i];
  modal('学園新聞',`<article class="ygPress"><small>放課後通信　◆　${i+1} / ${issues.length}　◆　${season()}の紙面</small><h2>${esc(r.title)}</h2>${r.pic>=8?kitArt(r.pic-8):r.pic!=null?photo(r.pic):''}<p>${esc(r.body)}</p><aside>次の取材　／　${goal()}</aside></article>`+
   options(bt('ygPaper:'+(i-1),'新しい号','','chip',!i)+bt('ygPaper:'+(i+1),'前の号','','chip',i===issues.length-1)+gold('close','閉じる')));
 }
 function openCase(i,timed=false){
  const k=Object.keys(S.episodes)[i];
  if(y.paused?.[k]){y.story=y.paused[k];delete y.paused[k]}
  else y.story={key:k,step:0,miss:0,read:false,timed,ms:90000};
  paint();
 }
 function story(){
  const a=y.story,rows=S.pages(y),r=rows[a.step],pic=r.pic??S.episodes[a.key][1];
  const proof=r.choices&&!a.read;
  const tiles=r.tiles?.map(v=>`<div class="ygTiles">${v.map(b=>`<span>${b}</span>`).join('')}</div>`).join('')||'';
  const opts=proof?list(r.choices.map((t,i)=>action('Proof:'+i,t)).join('')):options(gold('ygNext',r.hide?'札を伏せる':a.step===rows.length-1?'中庭へ':'次へ','play'));
  const assist=proof&&count()?chip('ygAssist','仲間と推理','heart'):'';
  draw(null,`<section class="ygEvent">${header()}<div class="ygDuoCard"><div>${art(pic)}<div class="ygSub">◆ ${a.step+1} / ${rows.length}　${a.read?'証明成功！':proof?'根拠を選ぼう':S.episodes[a.key][0]}</div></div>
   <article class="paper"><div class="over">${a.read?cast[1-y.lead]:r.who}</div><h2>${a.read?r.result:r.msg}</h2>${proof?`<p class="ygClue">${r.clue}</p>`:''}${tiles}${opts}${assist?options(assist):''}</article></div></section>`,'dusk ygbg');
 }
 function advance(){
  const a=y.story;
  if(a.step+1<S.pages(y).length){a.step++;a.read=false;paint();return}
  const k=a.key;
  if(k==='night')y.mode=1;
  else if(k==='past')y.mode=2;
  else{
   y.done[k]=true;
   const headlines={suspect:['五人の証言、窓に盲点',`${cast[1-y.lead]}が${cast[y.lead]}の疑いを晴らした。${a.miss?'証拠を何度も調べ直した粘りが決め手に。':'証言を一度も取り違えず、招待状の謎まで解決した。'}`],council:['部室使用停止案を撤回',`五つの席を越えてクラブ存続。傍聴席では${count()?count()+'組の友人':'かつての目撃者たち'}が立ち上がった。`],league:['全国大会で二校に特別推理賞',`決勝で得点表示が逆転。両校が手を結んで不具合を発見した。${a.timed?'制限時間内に全問を解決。':''}`],room:['十五年ぶり、初代部室に灯り','止まっていた時計がまた動きだした。次のお便りを届けるのは、青い首輪の小さな配達員だ。']};
   news(...headlines[k],k==='room'?7:S.episodes[k][1]);
  }
  y.story=null;paint();if(y.mode===0)paper();
 }
 function proof(i){
  const a=y.story,row=S.pages(y)[a.step];
  if(i===row.answer){orchestra.cue('clash');a.read=true;paint()}
  else{a.miss++;storeState();orchestra.cue('alert');modal('異議あり！',detail(row.clue)+detail('その答えでは、まだ説明がつかないよ。')+options(gold('close','考え直す')))}
 }
 function assist(){
  const a=y.story,row=S.pages(y)[a.step],k=y.bonds.findIndex(Boolean);
  modal(S.pairs[k].skill,detail(textNames(k)+'「二人で確かめたよ。少なくとも『'+row.choices[(row.answer+1)%3]+'』は違う」')+options(gold('close','対決に戻る')));
 }
 function clockTarget(){return y.chase||y.story}
 function stopClock(){clearInterval(ticker)}
 function startClock(){
  const a=clockTarget();if(!a?.timed)return;
  last=Date.now();
  function tick(){
   const now=Date.now();
   if(!on()||a!==clockTarget())return;
   if(!document.hidden&&!Family.visible()&&(!pop.open||$('.ygPursuit'))&&(!y.story||!y.story.read))a.ms-=Math.min(1200,now-last);
   last=now;
   const t=Math.ceil(Math.max(a.ms,0)/1000)+'秒';
   document.querySelectorAll('.yardTime').forEach(el=>el.textContent=t);
   if(a.ms<=0){
    stopClock();a.timed=false;storeState();
    modal('時間切れ！',detail('時計を止めました。同じ手がかりで時間を気にせず続けるか、もう一度挑戦できます。')+
     options(bt('ygRetry','再挑戦')+gold('ygStay','時間なしで続ける')));
   }
  }
  ticker=setInterval(tick,250);tick();
 }
 function pursuit(){
  y.chase={target:(y.lastThief==null?Math.floor(Math.random()*3):(y.lastThief+1+Math.floor(Math.random()*2))%3),guards:[],ms:90000,timed:false};
 }
 function order(){
  const c=y.chase,t=S.targets[c.target],both=c.guards.length===2,correct=both&&c.guards.includes(t[0])&&c.guards.includes(2);
  const patrol=c.guards.map((n,i)=>[cast[4],cast[6]][i]+' → '+names[n]).join('　／　');
  const intro=detail(`「月のしおりを頂戴する。${t[1]}　逃げるときには、必ず藤の下をくぐろう」`);
  const message=correct?detail(`アイリスとレオが挟み撃ち！　${t[2]}に「${t[3]}」が残った。三人の変装を調べ、怪盗を指摘しよう。`)+list(S.targets.map((u,i)=>action('Accuse:'+i,u[5]+'　／　'+u[4])).join('')):
   both?detail('通り道を一つ見落としている。盗む場所と逃げる場所の二か所を押さえよう。'):detail('地図で盗みに来る場所と逃げ道を選び、アイリスとレオを一人ずつ配置しよう。二人を置いたらポストへ。');
  modal('銀の予告状',`<div class="ygPursuit">${photo(2)}${intro}<b>${patrol||'配置 0 / 2'}</b>${message}${c.timed?'<b class="yardTime"></b>':''}</div>`+options(chip('ygCancel','捜査をやめる')+(c.guards.length?chip('ygClear','配置し直す'):'')+gold('close','地図へ')));
 }
 function acc(i){
  const c=y.chase,t=S.targets[c.target];
  if(c.target!==i){orchestra.cue('alert');modal('仮面の下は……',detail('持ち物に合う痕跡がない。現場の落とし物を見直そう。')+options(gold('ygOrder','予告状へ')));return}
  y.lastThief=i;y.done.thief=true;
  news('怪盗、月のしおりを返す',`${t[5]}「${t[6]}」　${t[3]}が決め手。二人の連携で${c.timed?'時間内に':''}予告を阻止した。`,2);
  y.chase=null;paint();paper();
 }
 function pair(i){
  const p=S.pairs[i],v=y.bonds[i];
  modal(p.title,`<div class="ygFriends">${p.ids.map(n=>face(n)+cast[n]).join('　')}</div>`+
   detail(p.talk)+(v?detail(p.reply[v-1])+`<p class="ygClue">${p.skill}　◆　${p.secret}</p>`:list(p.choices.map((c,j)=>action('Bond:'+(i*2+j),c)).join('')))+options(chip('ygCheck','ほかの二人')));
 }
 function bond(i){
  const k=Math.floor(i/2),p=S.pairs[k];y.bonds[k]=i%2+1;
  news(p.title+'　小さな仲直り',`${textNames(k)}に「${p.choices[i%2]}」と提案した。${p.reply[i%2]}　これからは対決で二人に相談できる。`);paint();pair(k);
 }
 function song(replay=true){
  const n=Math.min(y.melody,3),song=S.songs[n],keys=['ド','ミ','ソ'];
  if(replay){notes=[];orchestra.phrase(song.map(i=>[523,659,784][i]),.36)}
  modal('噴水のオルゴール　'+(n+1)+' / 4',detail('石の肉球を左から順に鳴らそう。音がなくても遊べます。')+
   `<div class="ygTiles">${song.map((v,j)=>`<span class="${j<notes.length?'tuned':''}">${keys[v]}</span>`).join('')}</div>`+
   options(keys.map((v,i)=>gold('ygNote:'+i,v)).join(''))+options(chip('ygRepeat','もう一度聴く')+chip('ygCheck','噴水に戻る')));
 }
 function playNote(i){
  const songNow=S.songs[Math.min(y.melody,3)];
  orchestra.phrase([[523,659,784][i]]);
  if(i!==songNow[notes.length]){notes=[];song(false);toast('もう一度、最初の音から');return}
  notes.push(i);if(notes.length<songNow.length){song(false);return}
  if(y.melody<4){
   y.melody++;
   if(y.melody===4)news('四つの水音に隠された合図','噴水の猫がくるりと回り、古い井戸を向いた。昔の投函口は、今も噴水の下にあるらしい。');
  }
  paint();if(y.melody===4)paper();else{song();toast('次の旋律を発見！')}
 }
 const kitArt=i=>`<div class="kitArt" style="background-position:${i%2*100}% ${Math.floor(i/2)*50}%"></div>`;
 const friendsPic=k=>`<div class="kitArt kitFriends" style="background-position:${k%2*100}% ${Math.floor(k/2)*50}%"></div>`;
 function enigma(idx){
  const row=y.mode===1?S.ghosts[idx]:S.past[y.past].slice(1);
  const [title,line,hint,opts]=row;
  modal(title,detail(line)+`<p class="ygClue">${hint}</p>`+list(opts.map((t,i)=>action('Solve:'+i,t)).join('')));
 }
 function solve(i){
  const dark=y.mode===1,k=y.node,row=dark?S.ghosts[k]:S.past[y.past].slice(1);
  if(i!==row[4]){orchestra.cue('alert');modal('もう一度考えよう',detail(row[2])+options(gold('ygCheck','推理に戻る')));return}
  if(dark)y.ghosts.push(k);else y.past++;
  const final=dark?y.ghosts.length===7:y.past===3;
  if(final)news(dark?'七不思議を解明、壁に窓が出現':'十五年前の地図を復元',dark?'夜の門に七つの光が集まり、地下の初代部室を照らした。':'井戸の脇から届いた古い手紙。卒業の日に待ち合わせた二人がいた。',dark?4:5);
  orchestra.cue('clue');paint();modal(row[0],detail(row[5])+detail(goal())+options(gold('close','歩き続ける')));
 }
 function well(){
  seals();storeState();
  const need=[...clue,'夜の七不思議を解く','トキの記憶をたどる'];
  const have=[...y.seals,y.ghosts.length===7,y.past===3];
  modal('失われた初代部室',photo(6)+detail('古井戸と地下迷路を結ぶ通路に、四つの印と二つの記憶が必要だ。以前の冒険も印に変わる。')+
   `<div class="ygSeals">${need.map((s,i)=>`<p class="${have[i]?'done':''}">${have[i]?'◆':'◇'} ${i<4?S.glyphs[i]+'　':''}${s}</p>`).join('')}</div>`+
   options(have.every(Boolean)?gold('ygCase:6','地下の扉を開く','play'):chip('ygGuide','手帳に戻る'))+
   detail('本編の部室や学園マップから中庭に入ると、噴水から地下探索を始められます。'));
 }
 async function visit(i){
  await travel(i===0?11:12,false);
  if(!on()||!$('.ygField')||busy||pop.open)return;
  const friend=$('.ygFriend[data-friend="'+i+'"]');
  if(Bell.field()){
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const atArrival=serial;
    await new Promise(r=>setTimeout(r,420));
    if(!on()||atArrival!==serial||busy||pop.open)return;
   }
   Bell.visit(i);
  }else if(friend){
   ClubRoom.pat(i);
   modal(cast[i]+'と中庭で',`<div class="item">${face(i)}<span>${i?'「さっきから、ベルが同じ場所に何度も戻ってるの。二人で見に行こうよ」':'「ベルを呼ぶときは、しゃがんで待ってみて。目を合わせてくれたら、捜査開始だ」'}</span></div>`+options(gold('ygBloom',season()+'の寄り道へ','paw')+chip('close','中庭へ')));
  }
 }
 function check(){
  const i=y.node;
  if(!y.mode&&!y.cat&&!y.chase&&S.paws[y.step]===i)return travel(i,false,true);
  if(i>=8)return y.cat?Bell.act('ygKitClue'):guide();
  if(y.cat)return Bell.inspect(i);
  if(y.chase){
   const c=y.chase;
   if(i===5||c.guards.length===2)return order();
   if(c.guards.includes(i))return toast('この場所はすでに張り込み中です');
   modal(names[i]+'に張り込む',detail(S.targets[c.target][1])+detail('もう一か所は藤棚の門。')+options(bt('close','戻る')+gold('ygGuard',cast[c.guards.length?6:4]+'を配置')));return;
  }
  if(y.mode===1){
   if(i===2){
    const all=y.ghosts.length===7;
    modal(all?'八番目の窓':'藤棚の門',photo(all?6:4)+detail(all?'七つの光が照らした扉の向こうに、古い部室が見えた。地下迷路の地図に、存在しないはずの窓だ。井戸からも行けるかもしれない。':goal())+options(chip('close','続ける')+gold('ygDay','昼に戻る')));return;
   }
   if(y.ghosts.includes(i))return modal(S.ghosts[i][0],detail(S.ghosts[i][5])+options(chip('close','戻る')));
   return enigma(i);
  }
  if(y.mode===2){
   if(i===7)return act('ygDay');
   if(S.past[y.past]?.[0]===i)return enigma(i);
   const m=S.past.slice(0,y.past).find(v=>v[0]===i);
   return modal('トキの記憶',detail(m?m.at(-1):'いまはまだ、ここに記憶の糸がつながっていない。')+detail(goal())+options(chip('close','戻る')));
  }
  if(i===0)return modal('探偵部からの招待状',photo(3)+detail('記憶、間違い探し、暗号、模擬裁判。全国大会の決勝戦で、思わぬ事件が起きる。')+options(chip('ygPaper','学園新聞')+bt('ygRace:0','時間なし')+gold('ygRace:1','90秒に挑む')));
  if(i===1)return modal('本館前の呼び出し状',photo(y.done.suspect?1:0)+detail(y.done.suspect?'今度はミステリークラブの部室がなくなる？　生徒会五人との公開審議に挑もう。':'「昨日、音楽室にいたね？」仲間五人があなたを指さしている。')+options(bt('ygCase:0',stamp(y.done.suspect)+'五人の目撃者')+(y.done.suspect?gold('ygCase:1',stamp(y.done.council)+'部室を守れ！'):'')));
  if(i===2)return modal('夜の学園',photo(4)+detail('藤棚の奥、夜の巡回に同行する。調査した七不思議は次の夜も覚えている。')+options(gold('ygCase:4','夜を歩く','lens')));
  if(i===3)return modal('ベンチでひと休み',detail('どの二人と話そう？　相談に乗ると、公開審議や推理大会で力を貸してくれる。')+list(S.pairs.map((p,j)=>action('Pair:'+j,p.ids.map(face).join('')+`<span>${textNames(j)}<small>${y.bonds[j]?stamp(true)+p.skill:p.mood}</small></span>`)).join('')));
  if(i===4)return modal('猫の噴水',detail('台座に三つの肉球。水の音に合わせて、違う高さの音が鳴る。')+options(gold('ygRepeat','旋律を弾く　'+y.melody+'/4')+(fromMain?bt('ygBelow','地下迷路へ'):chip('ygHow','地下への行き方'))));
  if(i===5&&y.suspended){y.chase=y.suspended;y.suspended=null;paint();return order()}
  if(i===5)return modal('怪盗からの予告状',photo(2)+detail('怪盗が月のしおりを狙っている。二人を配置して変装を見破ろう。予告は三種類。')+options(bt('ygHunt:0','時間なし')+gold('ygHunt:1','90秒で防ぐ')));
  if(i===6)return well();
  modal('日時計の記憶',photo(5)+detail('針の下から、トキ先生の懐中時計。卒業式の前日へ針を戻してみよう。')+options(gold('ygCase:5','トキの視点で歩く')));
 }
 function act(a,i){
  if(a==='garden'||a==='kittens'){
   start(a==='kittens');
   return true;
  }
  if(on()&&a.startsWith('bl')){if(!busy)Bell.act(a,i);return true}
  if(!on()||!a.startsWith('yg'))return false;
  if(a==='ygExit'){leave();return true}
  if(busy)return true;
  switch(a){
   case 'ygGuide':y.cat?Bell.open():guide();break;
   case 'ygCheck':check();break;
   case 'ygLead':y.lead=1-y.lead;paint();break;
   case 'ygSeason':y.season=(y.season+1)%4;paint();break;
   case 'ygGo':travel(i,true);break;
   case 'ygPaper':paper(Number.isInteger(i)?i:0);break;
   case 'ygFoot':travel(S.paws[y.step],false,true);break;
   case 'ygDay':y.mode=0;paint();break;
   case 'ygCase':openCase(i);break;
   case 'ygBreak':(y.paused??={})[y.story.key]=y.story;y.story=null;paint();toast('同じ場所から再開できます');break;
   case 'ygNext':advance();break;
   case 'ygProof':proof(i);break;
   case 'ygAssist':assist();break;
   case 'ygRace':openCase(2,!!i);break;
   case 'ygRetry':if(y.story)openCase(2,true);else act('ygHunt',1);break;
   case 'ygStay':paint();if(y.chase)order();break;
   case 'ygHunt':pursuit();y.chase.timed=!!i;paint();order();break;
   case 'ygOrder':order();break;
   case 'ygGuard':y.chase.guards.push(y.node);paint();if(y.chase.guards.length===2)order();else toast('もう一か所に仲間を配置しよう');break;
   case 'ygClear':y.chase.guards=[];paint();break;
   case 'ygCancel':y.chase=null;paint();break;
   case 'ygAccuse':acc(i);break;
   case 'ygPair':pair(i);break;
   case 'ygBond':bond(i);break;
   case 'ygRepeat':song();break;
   case 'ygNote':playNote(i);break;
   case 'ygBelow':stopClock();view='play';g.stair=true;Burrow.act('burEnter');break;
   case 'ygHow':modal('噴水の下の階段',detail('本編の部室か学園マップから中庭へ入ると、ここから地下迷路へ降りられます。見つけた宝箱は古井戸の印になります。')+options(chip('close','戻る')));break;
   case 'ygSolve':solve(i);break;
   case 'ygCats':case 'ygKit':case 'ygKitClue':case 'ygHuman':Bell.act(a,i);break;
   case 'ygSalon':ClubRoom.open('room');break;
   case 'ygLinks':ClubRoom.open('links');break;
   case 'ygBloom':ClubRoom.open('season',y.season);break;
   case 'ygVisit':visit(i);break;
   case 'ygKitPhoto':modal('小さな探偵に、ありがとう',friendsPic(5)+detail('肩から肩へ、ぼくは飛ぶ。二人の間の距離が、こんなに短くなっていたのを、ぼくだけが知ってる。')+options(gold('close','中庭へ')));break;
  }
  return true;
 }
 document.addEventListener('keydown',e=>{
  if(!on()||pop.open||Family.visible()||busy||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
  if(e.key==='Escape'){leave();return}
  if(y.story||Bell.active()&&!Bell.field())return;
  const k=({ArrowUp:0,ArrowLeft:1,ArrowDown:2,ArrowRight:3,KeyW:0,KeyA:1,KeyS:2,KeyD:3})[e.code];
  if(k!=null){e.preventDefault();const n=S.step(y.node,k);if(n!==y.node)travel(n,false,!y.cat&&!y.mode&&!y.chase&&S.paws[y.step]===n)}
  else if(e.code==='KeyX'||(['Enter',' '].includes(e.key)&&!e.target.closest('button'))){e.preventDefault();check()}
 });
 window.addEventListener('pagehide',()=>{if(on())storeState()});
 return {act,start,track,snapshot,caption,repaint:paint,progress:load};
})();
