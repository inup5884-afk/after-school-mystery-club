"use strict";
const Bell=(()=>{
 const B=BellFiles,files=B.cases,senses=['くんくん嗅ぐ','耳を澄ます','すき間に潜る'];
 const labels={intro:'始まり',field:'中庭を歩く',search:'絵を調べる',found:'発見',meet:'ふたりに伝える',team:'相棒と一緒に',puzzle:'仕掛けを解く',solved:'ひらめき',proof:'証拠を示す',reply:'わかった！',last:'最後の推理',reveal:'真相',done:'結末'};
 let y,api,id,c,f,shelf=false,gallery=-1,after=-1;
 const select=n=>{id=n;c=files[n];f=y.bell.files[n]};
 function bind(state,bridge){
  y=state;api=bridge;B.migrate(y);
  shelf=false;gallery=after=-1;
  if(y.cat){y.mode=0;y.node=8;y.cat=null}
 }
 const buttons=html=>`<div class="blButtons">${html}</div>`;
 const pick=(a,i,t,off=false)=>bt(a+':'+i,t,'','blPick',off);
 const mark=(n,yes)=>yes?'✓':String(n).padStart(2,'0');
 const panel=(n,k)=>{
  const index=k<6?k:k===8?5:n;
  return `background-image:url(assets/${k<6?'bellCase'+(n+1):k===6?'kitTales':'kitFriends'}.webp);background-position:${index%2*100}% ${Math.floor(index/2)*50}%`;
 };
 const art=(n,k)=>`<span class="blArt" style="${panel(n,k)}"></span>`;
 const track=()=>after>=0||f?.phase==='done'&&!shelf?'friends':shelf?'sunset':f?.phase==='proof'?'trial':id===3?'moonrise':f?.phase==='puzzle'?'study':'mystery';
 const active=()=>shelf||!!y.cat;
 const field=()=>!shelf&&!!y.cat&&f.phase==='field';
 function open(){
  if(y.story){(y.paused??={})[y.story.key]=y.story;y.story=null}
  if(y.chase){y.suspended=y.chase;y.chase=null}
  shelf=true;gallery=after=-1;y.cat=null;y.mode=0;api.paint();
 }
 function begin(n){
  select(n);shelf=false;gallery=after=-1;
  y.cat={id};y.mode=id===3?1:0;y.node=f.node??8;y.bell.last=id;
  orchestra.cue('chirp');api.paint();
 }
 function stage(phase){
  f.phase=phase;f.page=0;f.hint=false;f.miss=0;
  api.paint();
 }
 const top=(t,b)=>`<header class="blTop"><h2>${icon('paw')}${t}</h2><nav>${b}${soundButton()}${chip('ygExit',api.fromMain?'戻る':'タイトル','home')}</nav></header>`;
 function menu(){
  const done=y.cats.length,ending=y.bell.files.reduce((a,r)=>a+r.ends.length,0);
  const rows=files.map((book,n)=>{
   const r=y.bell.files[n],ok=y.cats.includes(n),progress=r.phase!=='intro'||r.page>0;
   return bt('ygKit:'+n,art(n,0)+`<span><small>第 ${n+1} 話　${progress?labels[r.phase]:ok?'解決済み':'未読'}</small><b>${book.title}</b></span><em>${r.phase==='done'?'余韻へ':progress?'つづき':ok?'再読':'読む'} ›</em>`,'','blTicket'+(y.bell.last===n?' recent':''));
  }).join('');
  draw(null,`<section class="blHome">
    ${top('特別編',chip('ygHuman','中庭へ','map'))}
    <div class="blStack"><div class="blLogo"><small>THE KITTEN DETECTIVE CLUB</small><h1>猫の目探偵団</h1></div>
    <p>ぼくにしか、見つけられないものがある。</p>
    <div class="blBooks">${rows}</div>
    ${buttons(chip('blAlbum:0','写真帳','book')+(done===5?gold('blAfter','春の後日談','paw'):`<span>解決 ${done} / 5　◆　結末 ${ending} / 10</span>`))}
    <small>このブラウザに各話を自動保存　・　どの話からでも遊べます</small></div></section>`,'blCover');
 }
 function album(){
  const r=y.bell.files[gallery],book=files[gallery];
  const all=y.bell.files.reduce((v,l)=>v+l.seen.length,0);
  draw(null,`<section class="blAlbum">${top('写真帳　'+all+' / 30',chip('ygCats','一覧','book'))}
    <nav>${files.map((_,n)=>bt('blAlbum:'+n,'第'+(n+1)+'話','','blTab'+(n===gallery?' current':''))).join('')}</nav>
    <h2>${book.title}${r.ends.length?'　／　'+book.keepsake:''}</h2>
    <div class="blPrints">${['始まり',...book.clues.map(a=>a[2]),'解決'].map((name,k)=>bt('blZoom:'+k,(r.seen.includes(k)?art(gallery,k):`<span class="blArt">${icon('paw')}</span>`)+`<span>${r.seen.includes(k)?name:'未発見'}</span>`,'','blPrint',!r.seen.includes(k))).join('')}</div>
    ${buttons([0,1].map(n=>chip('blEnd:'+n,cast[n]+(r.ends.includes(n)?'の結末　✓':'の結末'))).join('')+chip('blBonus',B.extra(r)&&r.ends.length?'小話　✓':'小話の条件'))}
    ${buttons(gold('ygKit:'+gallery,'第'+(gallery+1)+'話へ','play')+(y.cats.length===5?chip('ygKitPhoto','記念写真','heart'):''))}</section>`,'blBackdrop');
 }
 function zoom(n,k){
  const book=files[n],names=['始まり',...book.clues.map(a=>a[2]),'解決','中庭の記憶','ふたりとぼく','春の記念写真'];
  modal(book.title+'　／　'+names[k],`<div class="blZoom">${art(n,k)}</div>`+(k>0&&k<5&&y.bell.files[n].found.includes(k-1)?`<p class="leadline">${book.clues[k-1][5]}</p>`:''));
 }
 function bonus(n){
  const r=y.bell.files[n],book=files[n];
  modal('小話　／　'+book.title,(B.extra(r)&&r.ends.length?art(n,7)+`<p class="leadline">${B.bonus[n]}</p>`:
    `<p class="leadline">このお話を解決し、中庭で三つの寄り道をしよう。解決後でも「寄り道」から集められます。</p>
    <p>${[0,1].map(i=>mark(i+1,r.visits.includes(i))+' '+cast[i]+'と遊ぶ').join('　')}　${mark(3,r.detour)} ${api.names[book.detour[0]]}</p>`)+buttons(chip('close','閉じる')));
 }
 function endCard(i){
  const r=y.bell.files[gallery],book=files[gallery],line=book.ends[i];
  if(!r.ends.includes(i))return toast('第'+(gallery+1)+'話で'+cast[i]+'を相棒にして解決しよう');
  modal(line[0],art(gallery,5)+`<p class="leadline">${line[1]}</p><p class="leadline">${line[2]}</p>`);
 }
 function clueList(){
  return f.found.map(i=>`<details class="blMemo"><summary>${api.names[c.clues[i][0]]}　${c.clues[i][2]}</summary>${art(id,i+1)}<p>${c.clues[i][5]}</p><p>${c.clues[i][6]}「${c.clues[i][7]}」</p></details>`).join('');
 }
 function note(){
  const next=B.nextClues(f);
  modal('肉球メモ　'+f.found.length+' / 4',`<p class="leadline">${c.question}</p>`+
   (field()?`<div class="list">${next.map(i=>pick('ygGo',c.clues[i][0],`${c.clues[i][3]}　›`)).join('')}</div>`:'')+
   clueList()+
   (field()?`<p class="leadline">寄り道　／　${f.detour?c.detour[1]:c.detour[2]}</p>${buttons([0,1].map(i=>chip('ygVisit:'+i,cast[i]+(f.visits.includes(i)?' ✓':'と遊ぶ'))).join('')+chip('ygGo:'+c.detour[0],'寄り道へ'))}`:'')+
   `<p class="dim">集めた項目を押すと、写真と証言を読み返せます。</p>${buttons(chip('close','戻る'))}`);
 }
 function marked(n){return f.found.some(i=>c.clues[i][0]===n)||f.detour&&n===c.detour[0]}
 const spot=n=>B.nextClues(f).some(i=>c.clues[i][0]===n)?' blLead':!f.detour&&n===c.detour[0]?' blSide':'';
 const goal=()=>`第${id+1}話　${f.found.length}/4　${f.found.length===4?'☆ 寄り道・ふたりと遊ぶ':B.nextClues(f).map(i=>api.names[c.clues[i][0]]).join('・')+'を調べよう'}`;
 function inspect(n){
  if(n===c.detour[0]){
   f.detour=true;api.paint();orchestra.cue('purr');
   return modal('寄り道　／　'+c.detour[1],art(id,6)+`<p class="leadline">${c.detour[3]}</p>`+buttons(chip('close','中庭へ')));
  }
  const i=c.clues.findIndex(a=>a[0]===n);
  if(f.found.includes(i))return zoom(id,i+1);
  if(!B.nextClues(f).includes(i))return modal(api.names[n],`<p class="leadline">${i<0?'ここは静か。ソルやセレナのところにも遊びに行けるよ。':'ここにも何かありそう。先に金色の印の場所を調べよう。'}</p>`+buttons(chip('ygKitClue','肉球メモ','book')+chip('close','戻る')));
  f.index=i;f.sense=false;stage('search');
 }
 const petting=[
  [
   ['指に鼻を近づける','「あっ、冷たい。僕の手、ちゃんと覚えてた？」','その匂いは、絵を描くときの鉛筆の匂い。ぼくの似顔絵、しっぽがちょっと短かったけど。'],
   ['ソルのひざに乗る','「今ちょっと……あ、いいよ。ノートならあとで書けるから」','ひざの上の事件簿が閉じた。ぼくが乗れる大きさの、温かい場所がひとつできた。']
  ],[
   ['手のひらに頭をすり寄せる','「そこが好きなの？　もう一回？」','耳のうしろ。もうちょっと右。……そう。喉が勝手に返事をしてしまう。'],
   ['セレナのリボンをちょいと触る','「あ、それはだめ。……一回だけだよ」','一回。もう一回。人間の数え方は、ぼくにちょうどいい。']
  ]
 ];
 function visit(i){
  const a=B.nextClues(f),j=a[i%a.length],target=c.clues[j];
  modal(cast[i]+'のそばで',art(id,7)+`<p class="leadline">${target?`${cast[i]}「${target[3]}が気になるの？　一緒に行こうか」`:'「がんばったね。ちょっと休んでいく？」'}</p>`+
   buttons(gold('blPlay:'+i,i?'手の中で丸まる':'膝に飛び乗る','heart')+(target?chip('ygGo:'+target[0],senses[target[1]]+'　›'):'')+chip('blCuddle:'+i,petting[i][(y.strokes?.[i]||0)%2][0])+chip('close','離れる')));
 }
 function play(i,cuddle=false){
  ClubRoom.pat(i);ClubRoom.pat(2);
  const treat=petting[i][(y.strokes?.[i]||0)%2];
  if(!f.visits.includes(i))f.visits.push(i);
  y.strokes??=[0,0];y.strokes[i]++;api.save();orchestra.cue('purr');
  modal(cast[i]+'とぼく',ClubRoom.art(i?0:1)+`<p class="leadline">${cuddle?treat[1]+'　'+treat[2]:B.visits[id][i]}</p>`+buttons(chip('close','中庭へ')));
 }
 const tunes=['ド','ミ','ソ'],tone=[523,659,784],pictures=['鈴','椅子','昼寝','足跡'];
 function mirrors(m){
  const ray=B.trace(m),coord=([x,z])=>[50+100*(x+1),40+90*z].join(',');
  return `<div class="blRay"><svg viewBox="0 0 400 170" aria-hidden="true"><polyline points="${ray.points.map(coord).join(' ')}" fill="none" stroke="#60e4ff" stroke-width="5"/></svg>
   <span>光</span>${m.map((v,i)=>bt('blMove:'+i,`<span class="blRead">${['左上','右上','左下','右下'][i]}の鏡 </span>${v?'＼':'／'}`,'','blMirror m'+i+(ray.hit.includes(i)?' lit':''))).join('')}<span>ポスト</span></div>
   <small aria-live="polite">${ray.ok?'四枚の鏡からポストまで光が届いた！':`光の通り道　${ray.hit.map(i=>['左上','右上','左下','右下'][i]).join(' → ')}　／　${ray.hit.length}枚`}</small>`;
 }
 function puzzle(){
  const m=f.moves,names=id===0?c.clues.map(a=>api.names[a[0]]):id===1?tunes:pictures;
  let board;
  if(id===2)board=`<div class="blDials">${m.map((v,i)=>pick('blMove',i,`<small>${['左の花','中の輪','右の歯'][i]}</small><b>${v}</b>▲`)).join('')}</div>`;
  else if(id===3)board=mirrors(m);
  else board=`<div class="blOrder">${B.patterns[id].map((_,i)=>`<span>${names[m[i]]||'・'}</span>`).join('')}</div>
   <div class="blKeys">${names.map((s,i)=>pick('blMove',i,s,id!==1&&m.includes(i)||m.length===B.patterns[id].length)).join('')}</div>`;
  return board+buttons((id===1?chip('blListen','お手本','sound'):'')+chip('blUndo',id===2||id===3?'リセット':'一つ戻す')+gold('blTest','確かめる','paw',id!==3&&m.length<B.patterns[id].length));
 }
 function clueCards(){
  return `<div class="blCards">${c.clues.map((a,i)=>pick('blProof',i,art(id,i+1)+a[2])).join('')}</div>`;
 }
 function dialogue(){
  const a=c.team[f.ally],b=c.clues[f.index];
  switch(f.phase){
   case 'intro':return c.intro;
   case 'found':return [['ぼく',b[5],f.index+1],[b[6],b[7],f.index+1]];
   case 'team':return [[cast[f.ally],a[1],7],['ぼく',a[2],7],[cast[f.ally],a[3],7]];
   case 'solved':return [['ぼく',c.puzzle[3],id===1?4:6]];
   case 'reply':return [['ぼく',c.challenge[f.round][4],c.challenge[f.round][3]+1]];
   case 'reveal':return [...c.reveal,...c.ends[f.ally].slice(1).map(t=>[id===4?'ベル':'ぼく',t,5])];
  }
 }
 function screen(){
  if(shelf&&after<0)return gallery<0?menu():album();
  const finale=after>=0,p=finale?'after':f.phase,j=finale?after:f.page;
  const lines=finale?B.epilogue:dialogue(),b=c.clues[f.index];
  const oldScroll=window.scrollY;
  let sceneIndex=7,heading='',text='',controls='',sub='',caption='',extra='',hint='',progress='';
  if(lines){
   [heading,text,sceneIndex=0]=lines[j];
   const end=j===lines.length-1;
   const next={intro:'中庭へ',found:f.found.length===2&&!Number.isInteger(f.ally)?'伝える':f.found.length===4?'仕掛けへ':'中庭へ',team:f.found.length===4?'仕掛けへ':'中庭へ',solved:'推理へ',reply:'次の推理',reveal:'解決',after:'一覧へ'};
   progress=`${j+1} / ${lines.length}`;
   if(p==='intro'&&j===0)sub=c.tag;
   if(p==='intro'&&end)sub=c.question;
   if(p==='found')sub='発見　◆　'+b[2];
   if(p==='reveal'&&j>=lines.length-2)sub=c.ends[f.ally][0];
   if(p==='reply')sub='証言をくつがえした！';
   controls=buttons((j?chip('blPrev','‹ 前へ'):'')+gold('blNext',end?next[p]:'次へ','play'));
  }else if(p==='search'){
   sceneIndex=f.index+1;heading=api.names[b[0]];text=b[4];
   sub=f.sense?senses[b[1]]+'　／　絵の中をタップ':'猫のしぐさを選ぶ';
   if(f.sense){
    const [x,z,w,h]=B.targets[id][f.index];
    extra=`<button class="blTarget${f.hint?' show':''}" aria-label="手がかりを調べる" data-act="blHit" style="left:${x}%;top:${z}%;width:${w*2}%;height:${h*2}%">${icon('paw')}</button>`;
    controls=buttons(chip('blBack','中庭')+(f.hint?gold('blHit','印を調べる','lens'):chip('blHint','場所のヒント','lens')));
   }else controls=`<div class="blChoices">${senses.map((s,i)=>pick('blSense',i,s)).join('')}</div>`+buttons(chip('blBack','中庭に戻る'));
  }else if(p==='meet'){
   heading='誰に伝えよう？';text='言葉の代わりに、ぼくにできること。選んだ相棒と、この事件の最後まで一緒にいよう。';
   controls=`<div class="blChoices">${c.team.map((a,i)=>pick('blTeam',i,face(i)+a[0])).join('')}</div>`;
  }else if(p==='puzzle'){
   [heading,text,hint]=c.puzzle;
   sceneIndex=[2,4,0,3,1][id];
   controls=puzzle()+buttons(chip('blHint','ヒント','lens')+chip('blBack','寄り道','map'));
  }else if(p==='proof'){
   const r=c.challenge[f.round];
   heading=r[0]+'の証言';text='「'+r[1]+'」';sub=r[2];progress=(f.round+1)+' / 2';controls=clueCards();
  }else if(p==='last'){
   heading='最後の推理';text=c.last[0];sceneIndex=6;
   controls=`<div class="blChoices">${c.last[1].map((v,i)=>pick('blLast',i,v)).join('')}</div>`;
  }else if(p==='done'){
   sceneIndex=5;heading=c.ends[f.ally][0];sub='解決　◆　'+cast[f.ally]+'との結末';text='思い出の品「'+c.keepsake+'」を写真帳に残した。';
   const n=files.findIndex((_,i)=>!y.cats.includes(i));
   controls=buttons(n<0?gold('blAfter','春の後日談','paw'):gold('ygKit:'+n,'第'+(n+1)+'話へ','play'))+
    buttons(chip('blAlbum:'+id,'写真帳')+chip('blBonus',B.extra(f)?'小話 ✓':'小話の条件')+chip('blBack','寄り道'))+
    buttons(chip('blSwitch','相棒を変える')+chip('blReset','最初から'));
  }
  const k=sceneIndex;
  if(!finale&&k<6&&p!=='search'&&!f.seen.includes(k)){f.seen.push(k);api.save()}
  if(!finale&&f.miss){
   if(p==='search')caption=f.sense?'惜しい。もう少し近くを調べよう。':['花の匂いばかりだ。','遠くでチャイムが鳴った。','鼻の頭に砂がついた。'][f.tried]+'　'+(f.miss>=2?senses[b[1]]+'を試そう。':'別のしぐさも試そう。');
   if(p==='proof')caption='「'+c.clues[f.tried][2]+'」では説明がつかない。'+(f.miss>=2?api.names[c.clues[c.challenge[f.round][3]][0]]+'を思い出して。':'メモで証言を読み返そう。');
   if(p==='last')caption=c.last[3];
   if(p==='puzzle')caption='まだ合わない。'+(id===3?'光がどこへ抜けるか見てみよう。':'手がかりをもう一度。');
  }
  draw(null,`<section class="blStage bl-${p}">${top(finale?'春の後日談':'第'+(id+1)+'話　'+c.title,chip('ygCats','一覧','book')+(finale?'':chip('ygKitClue','メモ '+f.found.length+'/4','paw')))}
   <div class="blPair"><div class="blFrame">
   <div class="blPicture${extra?' seek':''}">${art(id,k)}${p==='reply'?'<b class="blFlash">そこだ、にゃっ！</b>':p==='found'&&!j?'<b class="blFlash">見つけた！</b>':''}${extra||bt('blZoom:'+k,'拡大','lens','blMagnify')}</div></div>
   <div class="blPage"><div class="blOver"><span>${finale?'一周年':labels[p]}</span><i></i>${progress}</div>
    <h2>${heading.startsWith('ソル')||heading.startsWith('セレナ')?Players.expression(heading.startsWith('セレナ')?1:0,text,p==='proof'?2:undefined):''}${heading}</h2><p aria-live="polite">${text}</p>${sub?`<strong>${sub}</strong>`:''}
    ${caption?`<small class="blWarn" role="status">${caption}</small>`:''}${f.hint&&hint?`<small>${hint}</small>`:''}
    ${controls}</div></div>
   <footer>${icon('paw')}${finale?'猫の目探偵団':p==='intro'?c.tag:c.question}</footer></section>`,'blBackdrop');
  $('#scene').innerHTML=`<div class="blFog" style="${panel(id,k)}"></div>`;
  if(['puzzle','proof','last'].includes(p)&&oldScroll)window.scrollTo(0,oldScroll);
  if(extra)$('.blPicture').addEventListener('click',e=>{if(!e.target.closest('button'))wrong()});
 }
 function next(){
  if(after>=0){if(++after===B.epilogue.length)open();else api.paint();return}
  if(++f.page<dialogue().length){
   if(f.phase==='intro'&&f.page===1)orchestra.cue('shock');
   else if(f.phase==='intro'&&id===1&&f.page===4)orchestra.phrase([1047,1047,1047],.34);
   else orchestra.cue('paper');
   return api.paint();
  }
  switch(f.phase){
   case 'intro':return stage('field');
   case 'team':case 'found':return stage(f.found.length>=2&&f.ally==null?'meet':f.found.length===4?'puzzle':'field');
   case 'solved':f.round=0;return stage('proof');
   case 'reply':return stage(++f.round>=2?'last':'proof');
   case 'reveal':
    if(!y.cats.includes(id))y.cats.push(id);
    if(!f.ends.includes(f.ally))f.ends.push(f.ally);
    y.parts[id]=0;y.hello[id]=null;
    api.news('猫の目探偵団　'+c.title,c.ends[f.ally].slice(1).join('　'),8+id);
    return stage('done');
  }
 }
 function wrong(i){
  f.miss++;f.tried=i;orchestra.cue('alert');
  if(f.miss>=2&&(f.phase==='puzzle'||f.sense&&f.phase==='search'))f.hint=true;
  api.paint();
 }
 function act(a,i){
  switch(a){
   case 'ygCats':return open();
   case 'ygKit':return begin(i);
   case 'ygKitClue':return note();
   case 'ygHuman':shelf=false;y.cat=null;y.mode=0;y.node=8;return api.paint();
   case 'blAlbum':shelf=true;gallery=i;after=-1;return api.paint();
   case 'blAfter':shelf=true;select(4);gallery=-1;after=0;return api.paint();
   case 'blZoom':return zoom(gallery<0?id:gallery,i);
   case 'blBonus':return bonus(gallery<0?id:gallery);
   case 'blEnd':return endCard(i);
   case 'blNext':return next();
   case 'blPrev':if(after>=0)after--;else f.page--;break;
   case 'blBack':if(f.found.length===4)f.returnTo=f.phase;return stage('field');
   case 'blReturn':return stage(f.returnTo||'puzzle');
   case 'blPlay':return play(i);
   case 'blCuddle':return play(i,true);
   case 'blSense':
    if(i!==c.clues[f.index][1])return wrong(i);
    f.sense=true;f.miss=0;orchestra.cue('chirp');break;
   case 'blHint':f.hint=true;break;
   case 'blHit':
    if(!f.found.includes(f.index))f.found.push(f.index);
    orchestra.cue('clue');return stage('found');
   case 'blTeam':f.ally=i;orchestra.cue('purr');return stage('team');
   case 'blListen':return orchestra.phrase(B.patterns[1].map(j=>tone[j]),.4);
   case 'blMove':
    f.moves=B.move(id,f.moves,i);f.miss=0;
    if(id===1)orchestra.phrase([tone[i]]);else orchestra.cue(id===3?'chirp':'step');break;
   case 'blUndo':
    if(id===2||id===3)f.moves=B.initial(id);else f.moves.pop();f.miss=0;break;
   case 'blTest':
    if(!B.solved(id,f.moves))return wrong();
    orchestra.cue('clue');return stage('solved');
   case 'blProof':
    if(c.challenge[f.round][3]!==i)return wrong(i);
    orchestra.cue('clash');return stage('reply');
   case 'blLast':
    if(c.last[2]!==i)return wrong(i);
    orchestra.cue('warm');return stage('reveal');
   case 'blSwitch':f.ally=1-f.ally;f.moves=B.initial(id);return stage('team');
   case 'blReset':return modal('第'+(id+1)+'話を読み直す？','写真帳と結末、寄り道の記録は残ります。'+buttons(gold('blAgain','最初から読む')+chip('close','戻る')));
   case 'blAgain':
    y.bell.files[id]={...B.fresh(id),ends:f.ends,seen:f.seen,detour:f.detour,visits:f.visits};
    return begin(id);
  }
  api.paint();
 }
 const snapshot=()=>({slot:'yard',chapter:0,round:0,stage:shelf?'catMenu':'cat'+id,label:'猫の目探偵団・'+(shelf?after>=0?'春の後日談':gallery>=0?'写真帳':'事件一覧':c.title+'・'+labels[f.phase]),clues:shelf?0:f.found.length,total:4});
 const checkpoint=()=>{if(field())f.node=y.node};
 return {bind,active,field,open,screen,track,snapshot,goal,spot,marked,inspect,act,visit,checkpoint};
})();
