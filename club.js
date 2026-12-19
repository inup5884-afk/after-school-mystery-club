"use strict";
const ClubRoom=(()=>{
 const A=AfterHours,key='afterschool.mystery.club.v1',titles={room:'放課後の部室',links:'人物相関図',book:'ひみつの写真帖',story:'放課後のひとこま',season:'ベルの四季'};
 let state,origin,tab,season,index,page,wrong,editing,desk,choice,record,slotIndex,returnTo,focusId;
 function readRoom(){
  try{return A.restore(JSON.parse(localStorage.getItem(key)))}catch{return A.initial()}
 }
 function persist(data=state){
  try{localStorage.setItem(key,JSON.stringify(data));return true}
  catch{toast('部室の記録を保存できませんでした。');return false}
 }
 function pat(i){
  const data=view==='clubhouse'?state:readRoom();
  data.pats[i]++;persist(data);
 }
 const snapshot=()=>({slot:'yard',chapter:0,round:0,stage:'room-'+tab,label:tab==='story'?A.moments[index][0]:titles[tab]});
 const cut=(n)=>`background-image:url(assets/${n<6?'courtyardTales':'clubLetters'}.webp);background-position:${n%2*100}% ${Math.floor(n%6/2)*50}%`;
 const art=n=>`<span class="clArt" style="${cut(n)}"></span>`;
 const prize=()=>slots.some(i=>{const a=read(i);return a?.cellar?.found?.length||a?.moonBell||a?.starMedal});
 function open(target,n){
  origin=view;state=readRoom();season=n??state.last;
  slotIndex=g&&slot>=0?slot:slots.filter(i=>read(i)?.members).sort((a,b)=>read(b).time-read(a).time)[0];
  record=slotIndex==null?null:read(slotIndex);
  view='clubhouse';focusId=15;desk=-1;editing=false;choice=0;tab=target;
  pop.close();
  if(tab==='season')start(season,'season');
  else paint();
 }
 function leave(){
  pop.close();view=origin;
  if(origin==='yard')Yard.repaint();
  else if(origin==='play')render();
  else title();
 }
 const backName=()=>origin==='yard'?'中庭へ':origin==='play'?'本編へ':'タイトル';
 const button=(a,t,current=false)=>bt('cl'+a,t,'','clButton'+(current?' chosen':''));
 const name=n=>n===15?'ベル':cast[n];
 const portrait=n=>n===15?'<span class="clBell"></span>':face(n);
 const piece=i=>i<0?'<i class="clNothing">＋</i>':`<i class="clPiece cp${i}" style="background-position:${i%3*50}% ${Math.floor(i/3)*50}%"></i>`;
 const baseLabel=()=>['春','夏','秋','冬'][season];
 const sheet=()=>`<div class="clTabs">${button('Room','部室',tab==='room')}${button('Links','相関図',tab==='links')}${button('Book','写真帖 '+state.seen.length+'/12',tab==='book')}${button('Tour','ベルの四季',tab==='season')}</div>`;
 function frame(body){
  const head=`<div class="clHeading"><h2>${icon('paw')}${tab==='story'?A.moments[index][0]:titles[tab]}</h2><nav>${soundButton()}${chip('clExit',backName(),'home')}</nav></div>`;
  draw(null,`<section class="clSalon cl-${tab}">${head}${tab==='story'?buttons(chip('clBack','‹ 一覧に戻る','book')):sheet()}${body}</section>`,'salonBG');
 }
 const buttons=s=>`<div class="clActions">${s}</div>`;
 function world(){
  const prop=state.layout.map((v,i)=>`<button data-act="clDesk:${i}" aria-label="${A.position[i]}　${A.pieces[v]||'空き'}" class="clFurniture loc${i} ${editing?'placing':''} ${editing&&desk===i?'active':''}">${piece(v)}${editing?`<b>${A.position[i]}</b>`:''}</button>`).join('');
  const cats=[0,1,2].map(i=>bt('clPat:'+i,(i<2?Players.figure(i):'<i class="ygSprite" style="background-image:url(assets/kitWalk.webp)"></i>')+`<span class="clWhisper"></span><b>${i===2?'ベル':cast[i]}</b>`,'','clResident res'+i)).join('');
  return `<div class="clWorld">${prop}${editing?'':cats}</div>`;
 }
 function room(){
  const gate=prize(),tip=state.layout[desk];
  const edit=`<aside class="clShelf"><h3>${A.position[desk]}　<span>${A.pieces[tip]||'空き'}</span></h3>
   <p>部屋の場所を選び、置きたい家具を押そう。置いてある家具を選ぶと位置を交換できます。</p>
   <div class="clGoods">${A.pieces.map((label,i)=>bt('clSet:'+i,piece(i)+`<small>${A.available(i,state,gate)?label:'◇ '+label}</small>`,'',`clItem${tip===i?' chosen':''}${A.available(i,state,gate)?'':' locked'}`)).join('')}</div>
   ${buttons(chip('clSet:-1','片づける')+gold('clDone','飾り終える','paw'))}<small>変更はこのブラウザの部室に自動保存</small></aside>`;
  const text=state.seen.includes(11)?'次は、誰がこの部屋に来るだろう。':state.seen.includes(4)?'星のオルゴールが届いたよ。模様替えで飾ってみよう。':'家具を調べたり、歩いている二人やベルに話しかけてみよう。';
  frame(`<div class="clRoomGrid${editing?' edit':''}">${world()}${editing?edit:''}</div>`+(editing?'':`<div class="clFoot"><p id="clSpeech" role="status">${text}</p>${buttons(chip('clTour','四季の謎','paw')+gold('clEdit','模様替え','home'))}</div>`));
  if(!editing)Players.room($('.clWorld'));
 }
 function cuddle(i){
  const speech=[
   ['ソル「おかえり。今日の推理、どこから聞かせてくれる？」','ソル「ベルの寝床、ソファのそばがいいかな」','ソル「三人の写真、いい場所に飾ろうね」'],
   ['セレナ「いま、ドって聞こえなかった？　ピアノのところ、見てきて」','セレナ「望遠鏡はカーテンの前なら月が見えるよ」','セレナ「ベルの寝顔、今日も一枚だけ……」'],
   ['にゃっ！　ベルが前足でとん、と机を指した。','ごろごろ……。ベルは、喉を鳴らしてころんとひっくり返った。','みゃあ！　青い首輪の鈴が、三回鳴った。']
  ];
  const was=A.ready(5,state);
  pat(i);orchestra.cue(i===2?'purr':'chirp');
  const now=A.ready(5,state),line=speech[i][(state.pats[i]-1)%3];
  const el=$('.res'+i);
  if(i<2)Players.pose(el,['wave','smile','cheer'][state.pats[i]%3]);
  el.classList.remove('hello');void el.offsetWidth;el.classList.add('hello');
  el.querySelector('.clWhisper').textContent=i===2?'♪':'♡';
  $('#clSpeech').textContent=now&&!was?'三人で記念写真を撮れるようになった！':line;
  if(now&&!state.seen.includes(5))$('#clSpeech').insertAdjacentHTML('beforeend',button('Read:5','写真を撮る'));
 }
 function inspect(i){
  if(editing){desk=i;return room()}
  const item=state.layout[i],n=({0:9,1:11,3:6,4:7,5:8,7:10})[item];
  if(item<0){editing=true;desk=i;return room()}
  if(n!=null&&A.ready(n,state))return start(n,'room');
  const notes=[
   'この位置からだと本棚しか見えないな。右のカーテンの前に運んでみよう。',
   'ボードには小さな星と、三人分の写真を留めるピン。裏の紙に「黒板の前にボード、窓ぎわに青い寝床」。',
   '葉っぱを一枚なでたら、指先までレモンの香り。ソルとセレナが一日交代で水をあげている。',
   '湯気の向こうに、小さな影が見えた。','座面に猫の毛がいっぱい。青いリボンの寝床も並べてみよう。','高いドの鍵盤だけ、ほんの少しあたたかい。',
   'ベルの大切な青いリボン。寝床を窓ぎわに置くと、お昼寝の時間が延びそうだ。','小さな星形の鍵穴がある。',
   'いちばん底に、何度も直した木の剣。裏に「きょうは、こわくても一歩進めた」。初めての冒険の記念品だ。'
  ];
  modal(A.pieces[item],`<div class="clStill">${piece(item)}</div><p class="leadline">${notes[item]}</p>`+buttons(chip('close','戻る')+gold('clEdit:'+i,'ここを模様替え','home')));
 }
 function book(){
  const rows=A.moments.map((m,n)=>{
   const done=state.seen.includes(n),ready=n<4||A.ready(n,state);
   return bt('clRead:'+n,(done?art(n):`<span class="clArt unopened">${icon(ready?'paw':'lens')}</span>`)+`<span><small>${String(n+1).padStart(2,'0')}　${done?'読了':ready?'読めます':'手がかり'}</small><b>${done||ready?m[0]:'？？？'}</b></span>`,'','clPrint');
  }).join('');
  frame(`<div class="clPrints">${rows}</div><p class="clNote">写真を選ぶと読み返せます。まだ白いページには、見つけ方のヒントがあります。</p>`);
 }
 function seasons(){
  frame(`<div class="clSeasons">${[0,1,2,3].map(n=>bt('clSeason:'+n,art(n)+`<small>${['春','夏','秋','冬'][n]}の中庭　${state.seen.includes(n)?'✓':''}</small><b>${A.moments[n][0]}</b>`,'','clPrint')).join('')}</div>
   ${buttons(button('Read:4','花壇の伝言　'+state.seen.filter(n=>n<4).length+' / 4')+button('Read:5','三人の記念写真'))}
   <p class="clNote">ベルと一緒に、写真に残った小さな謎を解こう。好きな季節から始められます。</p>`);
 }
 const groups=[[15,2,10,3,14,6,5],[4,8,7,9,11,12,13]];
 function links(){
  const r=record||{members:[0,1],friends:[],results:[]},yard=Yard.progress();
  const people=groups[choice],pts=[[50,13],[79,23],[85,57],[66,85],[34,85],[15,57],[21,23]];
  const course=n=>(r.results||[]).find(a=>castFor(a.c).includes(n));
  function relation(n){
   if(n===15)return yard.cats.includes(4)?['小さな探偵','member']:state.pats[2]||yard.cats.length?['なかよし','friend']:['中庭の猫','new'];
   if(r.members.includes(n))return [n<2?'創設メンバー':'部員','member'];
   if(r.friends?.includes(n)||course(n)?.end==='GOOD')return ['協力者','friend'];
   if(course(n)?.end==='BAD')return ['すれ違い','apart'];
   return [n===14?'学園の友人':course(n)?'顔見知り':'学園の生徒','new'];
  }
  function line(a,b,style){return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="${style}"/>`}
  const ties=YardStories.pairs;
  const edges=people.map((n,i)=>line([50,50],pts[i],relation(n)[1])).join('')+ties.map(({ids:[a,b]},i)=>people.includes(a)&&people.includes(b)?line(pts[people.indexOf(a)],pts[people.indexOf(b)],yard.bonds[i]?'tied':'dashed'):'').join('');
  function pin(n,i){
   const x=n<2?50:pts[i][0],y=n<2?49:pts[i][1];
   return `<button style="left:${x}%;top:${y}%" data-act="clFocus:${n}" class="clPin ${relation(n)[1]}${focusId===n?' chosen':''}">${n<2?Players.expression(0,'',0)+Players.expression(1,'',0):portrait(n)}<b>${n<2?'ソルとセレナ':name(n)}</b></button>`;
  }
  const n=focusId,incident=course(n),pair=ties.findIndex(t=>t.ids.includes(n)),bond=yard.bonds[pair],other=pair>=0?ties[pair].ids.find(i=>i!==n):-1;
  const what=n===0?'二人でクラブを結成。調査を通じて新しい席を増やそう。':n===15?`猫の目探偵団　${yard.cats.length} / 5 話解決。部室や猫編でふれあった回数は ${state.pats[2]} 回。`:n===14?'学園マップで、季節ごとに写真の謎を持ってくる。':incident?`第${incident.c+1}話「${ep[incident.c]}」で出会った。${r.members.includes(n)&&incident.end!=='TRUE'?'その後、手紙をきっかけに入部した。':incident.end==='BAD'?'まだ話し足りないことがある。':'一緒に事件の真相を追った。'}`:'本編で事件を解決すると、この欄にふたりとの関係が記される。';
  const pairCard=pair<0?'':`<div class="clTie">${button('Focus:'+other,portrait(other)+name(other)+'　›')}<b>${bond?ties[pair].skill:'ベンチで相談'}</b><p>${bond?ties[pair].reply[bond-1]:'ふたりの間には、まだ聞いていない話がある。中庭のベンチを訪ねてみよう。'}</p></div>`;
  const saves=slots.filter(i=>read(i)?.members);
  frame(`<div class="clRelations"><div class="clDiagram"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${edges}</svg>${pin(0)}${people.map(pin).join('')}</div>
   <aside class="clProfile"><div class="clSub">${button('Group:0','仲間 Ⅰ',!choice)}${button('Group:1','仲間 Ⅱ',!!choice)}</div>
   <h3>${n===0?'ソルとセレナ':name(n)}<small>${relation(n)[0]}</small></h3>
   <p>${what}</p>${pairCard}
   <div class="clKey"><span>部員</span><span>協力者・友人</span><span>すれ違い</span><span>仲間の絆</span></div>
   <div class="clSub">${saves.length?saves.map(k=>button('Record:'+k,'記録 0'+(k+1),slotIndex===k)).join(''):'本編を始めると記録が追加されます'}</div></aside></div>`);
 }
 function start(n,back){
  editing=false;returnTo=back;index=n;page=0;wrong=false;tab='story';
  if(n<4){season=n;state.last=n;persist()}
  paint();
 }
 function reveal(){
  if(!state.seen.includes(index)){state.seen.push(index);persist()}
  orchestra.cue('clue');page=3;wrong=false;paint();
 }
 function story(){
  const m=A.moments[index],q=page===2,done=page===4;
  const line=[m[2],m[3],m[4],m[8],m[9]][page];
  const controls=q?`<div class="clAnswers">${m[5].map((a,i)=>button('Answer:'+i,a)).join('')}</div>`:
   done?buttons((index<4?gold('clNextSeason',A.ready(4,state)?'花壇の伝言':'次の季節','paw'):gold('clRoom','部室へ','home'))+chip('clBook','写真帖')):gold('clNext','次へ','play');
  frame(`<div class="clMoment"><button class="clPainting" data-act="clZoom" aria-label="絵を拡大">${art(index)}<span>${icon('lens')} 拡大</span></button>
   <article><small>${index<4?baseLabel()+'の中庭':index<6?'ベルとふたり':'部室のひみつ'}　／　${page+1} / 5</small>
   <h3>${Players.expression(line.startsWith('セレナ')?1:line.startsWith('ソル')?0:index%2,line,wrong?1:q?2:done?3:undefined)}${wrong?'もう一度':q?'どうしてだろう？':page===3?'ひらめいた！':done?'そのあとで':m[0]}</h3>
   <p aria-live="polite">${line}</p>${wrong?`<p class="clHint">${m[7]}</p>`:''}
   ${controls}${page>0&&page<3?buttons(chip('clPrev','‹ 前へ')):''}</article></div>`);
 }
 function paint(){
  pop.close();
  switch(tab){
   case 'room':return room();
   case 'book':return book();
   case 'season':return seasons();
   case 'story':return story();
   case 'links':return links();
  }
 }
 function act(a,i){
  if(a==='clOpen'||a==='clChart'){open(a==='clOpen'?'room':'links');return true}
  if(view!=='clubhouse'||!a.startsWith('cl'))return false;
  switch(a){
   case 'clExit':leave();break;
   case 'clBack':tab=returnTo;paint();break;
   case 'clRoom':case 'clLinks':case 'clBook':tab=a.slice(2).toLowerCase();editing=false;desk=-1;paint();break;
   case 'clTour':editing=false;tab='season';paint();break;
   case 'clSeason':start(i,'season');break;
   case 'clNextSeason':start(A.ready(4,state)?4:[1,2,3,4].map(j=>(season+j)%4).find(n=>!state.seen.includes(n)),'season');break;
   case 'clRead':
    if(state.seen.includes(i)||i<4||A.ready(i,state))start(i,tab);
    else modal('写真帖の余白',`<p class="leadline">${A.moments[i][1]}。</p>`+
      (i===5?`<p>ソル ${Math.min(state.pats[0],1)}/1　セレナ ${Math.min(state.pats[1],1)}/1　ベル ${Math.min(state.pats[2],3)}/3</p>`:'')+
      buttons(i===4?gold('clSeason:'+([0,1,2,3].find(k=>!state.seen.includes(k))??0),'中庭の謎へ','paw'):gold('clRoom','部室へ','home')));
    break;
   case 'clNext':page++;wrong=false;if(page===2&&index===8)orchestra.cue('piano');paint();break;
   case 'clPrev':page--;wrong=false;paint();break;
   case 'clZoom':modal(A.moments[index][0],`<div class="clZoom">${art(index)}</div>`);break;
   case 'clAnswer':
    if(i===A.moments[index][6])reveal();
    else{wrong=true;orchestra.cue('alert');paint()}
    break;
   case 'clFocus':focusId=i;paint();break;
   case 'clGroup':choice=i;focusId=groups[i][0];paint();break;
   case 'clRecord':slotIndex=i;record=read(i);paint();break;
   case 'clDesk':inspect(i);break;
   case 'clPat':cuddle(i);break;
   case 'clEdit':desk=Number.isInteger(i)?i:0;editing=true;paint();break;
   case 'clSet':
    if(!A.available(i,state,prize())){
     modal(A.pieces[i],`<p class="leadline">${i===7?'四季の中庭の謎を解いて「花壇の伝言」を読んでみよう。':'本編の地下迷路で宝箱を開けるか、部室で「三つ目の合鍵」を見届けると飾れます。'}</p>`+buttons(chip('close','戻る')+chip('clBook','写真帖へ')));
     break;
    }
    state.layout=A.place(state.layout,desk,i);state.furnished=true;persist();orchestra.cue('step');paint();break;
   case 'clDone':editing=false;desk=-1;orchestra.cue('warm');paint();break;
  }
  return true;
 }
 document.addEventListener('keydown',e=>{
  if(view!=='clubhouse'||pop.open||Family.visible()||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='Escape'){e.preventDefault();if(editing)act('clDone');else if(tab==='story')act('clBack');else leave()}
 });
 function backdrop(){
  const room=readRoom();
  if(!room.furnished)return;
  const decor=room.layout.map((n,i)=>n<0?'':`<div class="clFurniture loc${i}">${piece(n)}</div>`).join('');
  scene.innerHTML=`<div class="clWorld clDeskBack" aria-hidden="true">${decor}</div>`;
 }
 function description(){
  const room=readRoom();
  if(!room.furnished)return '';
  const lines=['望遠鏡の先に、気の早い一番星。','調査ボードには、次の事件のための空白がある。','レモンの木に、小さな白い花が咲いた。','机の上の紅茶は、まだあたたかい。','ソファに残った、まるい寝跡。','ピアノの上で、楽譜が風にめくれた。','青いリボンの寝床から、寝息が聞こえる。','星のオルゴールが、放課後を知らせる。','宝箱には、あの日の冒険が詰まっている。'];
  return lines[room.layout.slice().reverse().find(n=>n>=0)]||'広くなった部室。何を置こうか、みんなで相談しよう。';
 }
 return {open,act,pat,art,snapshot,backdrop,description};
})();
