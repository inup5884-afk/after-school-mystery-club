"use strict";
const Love=(()=>{
 const key='afterschool.mystery.letter.v1';
 const phases=['intro','search','trial','question','scene','decision','ending','done','extra'];
 const titles=['締切を過ぎた返事？','青い封筒の行方','七番の受取人'];
 const ends=['ふたりぶんの星空','追伸は、声で'];
 const records=[
  ['星見祭の規則','星見席は二人一組。返信の受付は午後４時まで。午後５時までに二人の参加を確認できなければ、席は次の組に回る。'],
  ['レオの参加証','レオの参加番号は１７。正午、ミオへ招待状を送った。返信は名前を書かず、招待した人の番号を宛先にする。'],
  ['時計係の連絡','旧校舎の大時計は、午後３時から５時まで正しい時刻より８分進んでいる。時報は正しい。'],
  ['受付台の写真','受け付けた直後の青い封筒。宛先に読める数字は「７」だけ。７のすぐ左には、大きな金色の星が貼ってある。'],
  ['当番の作業メモ','宛先を書いたあと、当番が金の星を貼る。封筒の右上を避ける決まりだが、今日は小さい封筒も混じっていた。'],
  ['仕分けの控え','宛先７番、桃色の封筒１通。次の行も宛先７番、青い封筒１通。１７番の欄は空白。'],
  ['受取票の原本','７番の生徒の署名は１件。「桃色、１通を受領」。青い封筒の欄には署名も受取時刻もない。'],
  ['保留箱の記録','同じ番号が二つあったら、未配達の分は保留箱へ。中身を開けず、差出人の立ち会いで外側だけを確かめる。']
 ];
 const trials=[
  {
   name:'レオ',art:[3,0],disputed:1,proof:2,
   cards:[
    ['昼休みに、ミオに星見席の招待状を送ったんだ。','「好きだ」って三文字、書くのに昼休みをほとんど使った。紙も消し跡だらけでさ。……そこ、議事録に残さないでくれ。'],
    ['ミオが手紙を渡したときには、もう締切を過ぎていた。','旧校舎の大時計で４時３分。あの時計を見たんだ。チャイムはまだ聞いてないけど。'],
    ['俺の参加番号は１７番。さっきも確認した。','７がかすれてると思って、受付で書き直してもらったから覚えてる。']
   ],
   retort:'その大時計、８分進んでいたんだ。時計の針だけで、ミオが遅れたとは決められない！',
   hint:'どの時計を見たのか聞いてみよう。締切と同じ基準で時刻を比べないとね。'
  },{
   name:'ミオ',art:[5,0],disputed:2,proof:3,
   cards:[
    ['封筒は、いちばん小さい青いのを選んだの。','便箋は大きかったから、四つに折って、もう一回折ったよ。たった一行なのにね。'],
    ['当番さんが星を貼ったのは、私が宛先を書いたあとだよ。','手を離すのが惜しくてさ。星を貼るところまで見てた。'],
    ['番号なら、最後までちゃんと読めたはずだよ。','星を貼ったあとも「１７」の二桁とも、見えてた。……貼る前の記憶と混じってるかな。']
   ],
   retort:'写真の宛先は一桁しか読めない。１７と書いたとしても、当番には違う番号に見えたかもしれない！',
   hint:'書いた直後と、受付が終わった直後。どちらの瞬間の証拠を見ればいいかな。'
  },{
   name:'書記 アオイ',art:null,disputed:0,proof:5,
   cards:[
    ['７番の手紙は配り終えました。もう残っていません。','７番宛ては初めから一通だけです。受取人も一人。署名も一つ。きちんと合っているでしょう？'],
    ['１７番の仕分け欄は空白のままです。','少なくとも、私の手元に１７番と読めるものは来ていません。'],
    ['番号が重複したら、保留箱を使う決まりです。','開封はしません。差出人を呼んで確かめる。それが私たちの仕事です。']
   ],
   retort:'控えには、同じ７番が二行ある。宛先は一つでも、手紙は二通あったんです！',
   counter:['ならば、二通まとめて渡した可能性もあります。何色の手紙を渡したか、証明できますか？',6,'受取票には「桃色、１通」。青い一通には、まだ誰の署名もない！'],
   hint:'番号の数と手紙の数は同じかな。仕分けの行数と、実際に受け取った色は別の記録にあるよ。'
  }
 ];
 const intro=[
  ['午後４時３２分　生徒会室','今日だけ屋上に並ぶ、二人がけの星見席。空を見上げる約束が、一通の返事と一緒に消えた。',1],
  ['レオ','昼に、好きだって書いた。返事がないのが答えなら、もういいよ。……もう、いいから。',1],
  ['ミオ','よくない！　ちゃんと渡したよ。四時の締切より前に、あの青い封筒を。',0],
  ['議長 ユズ','午後五時に二人の席を次の組へ回します。その前に、二人の希望で非公開の審議を始めます。',1],
  ['書記 アオイ','でも１７番、レオさん宛ての返信はありません。届かなかった手紙を、どうやって証明するの？',1],
  ['lead','確かめるのは、返事がどこへ行ったかだけ。ミオが何て書いたかは、証拠にしない。',1],
  ['mate','よし。まず、レオの見た時刻からだね。受付の記録を一緒に調べよう。',0]
 ];
 const scenes=[
  [
   ['レオ','まだ五分もあったのか。俺、あの子のこと、勝手に諦めかけてた。',0],
   ['ミオ','番号だって間違えるもんですか。１７。去年の星見祭で、初めてレオと話した日も、十七日だよ。',0],
   ['書記 アオイ','それなら、当番の撮った写真で確かめましょう。封を開ける必要はありません。',1]
  ],[
   ['ミオ','あ……金の星の下、青いインクが少しだけはみ出してる！',0],
   ['lead','シールで「１」が隠れたとしたら、手紙は７番の束に紛れたはず。',1],
   ['書記 アオイ','お待ちなさい。７番なら配達済みです。受け取った生徒の署名もあります。',1],
   ['レオ','じゃあ、ほかの誰かがあの手紙を……？',1]
  ],[
   ['書記 アオイ','保留箱に、青い封筒が一通。ミオさん、あなたの手で星の端を持ち上げてもらえますか？',1],
   ['ミオ','……ほら。「１」が出てきた。宛先は１７番。ほんとに、ずっとレオだったんだよ。',0],
   ['議長 ユズ','受付は午後３時５５分。返信は期限内に提出され、宛先の読み違いで保留されました。席の取り消しを止めます。',1],
   ['書記 アオイ','一人に一通と思い込んでいました。ごめんなさい。封は、そのままです。',1],
   ['レオ','よかった。……いや、待って。ここからがいちばん怖いんだけど。',1],
   ['ミオ','ねえ、探偵さん。手紙、まだ私が持ってていい？　今度は自分で伝えたいの。',0]
  ]
 ];
 const endings=[
  [
   ['lead','二人に一つずつ、聞かせて。今夜、誰のとなりで星を見たい？',1],
   ['レオとミオ','「ミオ」「レオ」',1],
   ['午後６時４０分　屋上','一つめの流れ星が屋根を越えた。二人とも望遠鏡を反対にのぞいていた。',2],
   ['ミオ','こっちから見ると、隣にいるのに、ずいぶん遠く見えるね。',2],
   ['レオ','それ、外してよ。……さっきから、ずっと近くにいるんだから。',2],
   ['ミオ','うん。あのね、返事は一行だけ。「私も好き。来年の十七日も、となりにいて」',2]
  ],[
   ['lead','廊下で少しだけ、ふたりきりにしてもらおう。席の返事は、二人が戻ってからでいいよね。',1],
   ['放課後の廊下','ミオは封筒を差し出して、それから、すぐに引っ込めた。',3],
   ['レオ','え、今のも、締切過ぎた？',3],
   ['ミオ','違うよ。追伸、書き忘れた。ペン、持ってる？',3],
   ['レオ','……耳なら、ふたつある。',3],
   ['ミオ','じゃあ、両方で聞いて。私も好き。明日、いっしょに帰ろう。……それと、今夜の星もね。',3]
  ]
 ];
 const privateLines=[
  {question:'議事録に残さないで、か。レオに小声で何と聞く？',choices:['告白の言葉をもう一度言って','三文字の前に、何か消したの？'],right:1,
   miss:'やだよ！　……ごめん。何度も言えるくらいなら、手紙にしなかった。',
   reply:'「来年も」って、先に書いたんだ。まだ今年の返事も聞いてないくせにさ。消しゴム、半分なくなったよ。'},
  {question:'大きな便箋に、たった一行。ミオの視線が揺れた。',choices:['残りの余白は、誰のため？','じゃあ、その一行だけ教えて'],right:0,
   miss:'その一行だけは、私がレオに伝えたいの。ここで言ったら、レオが二番目になっちゃう。',
   reply:'去年の星見祭、二人で星を線でつないで、猫の絵を描いたの。今夜も一緒に描けたらなって。だから広く空けといた。'}
 ];
 const extra=[
  ['翌朝　ミステリークラブ','議事録には載っていない一枚の星図が、部室のドアの下から滑り込んできた。',2],
  ['mate','星を線でつなぐと……あ、猫が二匹。こっちの耳、消しゴムで何度も直してある。',2],
  ['レオの追伸','「来年も一緒に描こう」って、今度は消さずに書けました。',3],
  ['ミオの追伸','訂正をお願いします、議長。来年の分まで、もう席は予約済みです。',2],
  ['議長 ユズ','そんなに先の予約、受け付けてません！　……二人の間の約束なら、もちろん有効です。',2]
 ];
 function whisper(i,answer){
  const data=privateLines[i],who=trials[i].name;
  const heard=state.hearts.includes(i);
  const miss=answer!=null&&answer!==data.right;
  if(!heard&&answer===data.right){
   orchestra.cue('warm');update({hearts:[...state.hearts,i],postscript:state.postscript||state.hearts.length===1});
  }
  const got=state.hearts.includes(i);
  const line=got?data.reply:miss?data.miss:trials[i].cards[0][1];
  const actions=got?gold('close','胸にしまう','heart'):data.choices.map((text,k)=>bt('loveReply:'+k,text,'','item')).join('');
  modal(who+'の内緒の証言',`<div class="over">休廷中　／　議事録には残さない</div>
   <div class="item">${face(i?7:6)}<span><b>${who}</b>${line}</span></div>
   <p class="leadline">${got?'心の声　'+state.hearts.length+' / 2　◆　二人の本音を聞くと、結末のあとに追伸が届きます。':data.question}</p>
   <div class="${got?'actions':'list'}">${actions}</div>`);
 }
 function dialogue(){
  const {phase,round,end}=state;
  return phase==='intro'?intro:phase==='scene'?scenes[round]:phase==='extra'?extra:endings[end];
 }
 let state=null;
 const record=()=>state;
 const art=n=>`<div class="loveArt shot${n}" style="background-position:${n%2*100}% ${n<2?0:100}%"></div>`;
 const opened=()=>[3,5,8][state.round];
 function load(){
  try{
   const saved=JSON.parse(localStorage.getItem(key));
   if(saved&&phases.includes(saved.phase)&&trials[saved.round]&&[0,1].includes(saved.lead)&&Array.isArray(saved.seen)&&Array.isArray(saved.ends))return {...saved,hearts:Array.isArray(saved.hearts)?saved.hearts:[]};
  }catch{}
  return null;
 }
 function save(){
  try{localStorage.setItem(key,JSON.stringify(state))}
  catch{toast('番外編を保存できません。ブラウザの保存設定をご確認ください。')}
 }
 function header(caption){
  return `<div class="top letterHead"><span class="label">${icon('heart')}${caption}</span><div class="row">${state?chip('loveBook','記録','book'):''}${chip('sound','音量','sound')}${chip('loveExit',state?'中断':'戻る','home')}</div></div>`;
 }
 function track(){
  if(!state)return 'love';
  if(state.phase==='trial')return state.cross.phase==='testimony'?'trial':'pursuit';
  if(['search','question'].includes(state.phase))return 'mystery';
  return 'love';
 }
 function cover(){
  view='love';state=null;pop.close();
  const saved=load();
  draw(null,header('特別編')+`<section class="loveCover">
   ${art(1)}<div class="loveCopy"><small>生徒会　非公開審議</small><h1>恋文裁判</h1><h2>きみに届く前に</h2>
   <p>「好きだ」への返事が消えた。<br>手紙を開けずに、二人のすれ違いを解こう。</p>
   <div class="actions">${saved?gold('loveResume',saved.phase==='done'?'事件記録を開く':'つづきから','book'):''}${bt('lovePick',saved?'最初から':'開廷する','heart',saved?'btn':'btn gold')}</div>
   <p class="letterNote">本編とは別に自動保存　◆　結末 ${saved?.ends.length||0} / 2</p></div>
  </section>`,'dusk loveStage');
 }
 function update(changes={}){
  pop.close();Object.assign(state,changes);save();renderLove();
 }
 function trial(){
  const n=state.round;
  return {...trials[n],theme:`第${n+1}審　${titles[n]}`,requires:true,facts:records.slice(0,opened())};
 }
 function won(){
  update({phase:'question',cross:null});
 }
 function notebook(){
  const list=state.seen.slice().sort((a,b)=>a-b).map(i=>`<div class="item"><span><b>${records[i][0]}</b>${records[i][1]}</span></div>`).join('');
  const findings=['大時計が指す４時３分は、実際には午後３時５５分。','金の星の下に「１」が隠れた可能性がある。','青い封筒は保留箱で発見。宛先は１７番。'];
  const n=state.round+Number(['scene','decision','ending','done','extra'].includes(state.phase));
  modal('恋文裁判の記録',`<p class="note">議長 ユズ　／　手紙の中身は審議の対象外です。</p>
   ${n?`<div class="evidenceClaim">${findings.slice(0,n).join('<br>')}</div>`:''}<div class="list">${list||'これから調べた証拠をここに記録します。'}</div>
   <div class="actions">${gold('close','閉じる')}</div>`);
 }
 function lineScene(){
  const {phase,page,round,lead}=state;
  const lines=dialogue();
  const [speaker,words,n]=lines[page],name=speaker==='lead'?cast[lead]:speaker==='mate'?cast[1-lead]:speaker;
  const final=page===lines.length-1;
  const next=phase==='ending'||phase==='extra'?'事件記録へ':phase==='scene'&&round===2?'二人に答える':'証拠を調べる';
  const bubble=words==='「ミオ」「レオ」'?'二人同時に！':words.includes('「１」が出て')?'宛先、判明！':'';
  draw(null,header(phase==='extra'?'二人の追伸':'恋文裁判')+`<section class="letterNovel">
   <div class="sceneCrop">${art(n)}${bubble?`<strong class="shout">${bubble}</strong>`:''}</div>
   <button data-act="loveNext" class="letterLine"><span><b>${name}</b>${words}</span><small>▼</small></button>
   <div class="spread">${bt('loveBack','戻る','','chip',page===0)}<span>${page+1} / ${lines.length}</span>${gold('loveNext',final?next:'次へ','play')}</div>
  </section>`,'dusk loveStage');
 }
 const atRound=n=>[0,3,5][n];
 function search(){
  const start=atRound(state.round);
  const newDocs=records.slice(start,opened()).map(([name],i)=>{
   const seen=state.seen.includes(start+i);
   return bt('loveExamine:'+(start+i),`<span>${seen?'✓':'0'+(i+1)}</span><b>${name}</b><small>${seen?'確認済み':'調べる'}</small>`,'','caseFile'+(seen?' read':''));
  }).join('');
  draw(still('hall0',0),header('審議の準備')+`<section class="paper panel evidenceStack"><div class="over">恋文裁判　／　第${state.round+1}審</div>
  <h2>${titles[state.round]}</h2>
  <p class="leadline">${['本当に締切を過ぎていた？　ミオが手紙を渡した時刻を確かめよう。','ミオが書いた番号と、当番に見えた番号は同じだろうか。','青い封筒はどこへ消えた？　仕分けと受け取りの記録を比べよう。'][state.round]}</p>
  <div class="list">${newDocs}</div>
  <p class="dim">証言は３つ。気になる言葉を揺さぶってから、矛盾を示す証拠を選ぼう。${state.round<2?'♡の証言を揺さぶると、内緒の話も聞けます。':''}</p>
  <div class="actions">${gold('loveBegin',trials[state.round].name+'に質問する','play',state.seen.length<opened())}</div></section>`);
 }
 function question(){
  const n=state.round;
  const envelope=`<div class="envelope" aria-label="受付の写真を調べる"><div class="flap"></div>
   ${bt('loveAnswer:0','７','','inkNumber')}${bt('loveAnswer:1','★','','sealStar')}${bt('loveAnswer:2','♥','','sealWax')}</div>`;
  const rows=n===0?['午後４時１１分','午後４時３分','午後３時５５分']:['ミオに星の端を上げてもらう','手紙をみんなの前で開ける','７番の子に送り直す'];
  const qs=['大時計の針は４時３分。実際に受け付けたのは何時？','「１７」が「７」に見えた理由は？　写真の気になる印を押そう。','保留箱に青い封筒があった。中身を読まずに宛先を確かめるには？'];
  draw(still('hall0',1),header('議長からの質問')+`<section class="paper panel letterQuestion"><div class="over">議長　ユズ</div><h2>${qs[n]}</h2>
   ${n===1?envelope:'<div class="list">'+rows.map((s,i)=>bt('loveAnswer:'+i,s,'','item')).join('')+'</div>'}
   <div class="actions">${chip('loveBook','証拠を読み返す','book')}</div></section>`);
 }
 function verdict(){
  const done=state.phase==='done';
  draw(null,header(done?'恋文裁判　事件記録':'二人への提案')+`<section class="letterNovel finishLetter">
   <div class="sceneCrop">${art(done?2+state.end:1)}</div>
   <div class="paper"><div class="over">${done?'結末　'+state.ends.length+' / 2':'判決　／　受付は有効'}</div>
   <h2>${done?ends[state.end]:'どんな伝え方を提案する？'}</h2>
   <p>${done?'午後３時５５分に受け付けた１７番の返事は、星に一桁隠され、７番宛てとして保留されていた。':'恋の答えを決めるのは二人。クラブにできる、最後のお手伝いは……。'}</p></div>
   <div class="actions">${done?(state.postscript?bt('loveExtra','二人の追伸','heart'):'')+bt('loveReplay','別の結末を選ぶ','heart')+gold('loveExit',g?'部室へ':'タイトルへ','home'):bt('loveEnd:0','星を見たい相手を聞く','heart')+bt('loveEnd:1','二人きりの時間を作る','heart')}</div></section>`,'dusk loveStage');
 }
 function renderLove(){
  if(['intro','scene','ending','extra'].includes(state.phase))lineScene();
  else if(state.phase==='search')search();
  else if(state.phase==='trial')Cross.show();
  else if(state.phase==='question')question();
  else verdict();
 }
 function next(){
  const {phase,page,round,end}=state;
  const lines=dialogue();
  if(page+1<lines.length){orchestra.cue('paper');update({page:page+1});return}
  if(phase==='extra'){update({phase:'done'});return}
  if(phase==='ending'){
   orchestra.cue('join');update({phase:'done',ends:[...new Set([...state.ends,end])]});return;
  }
  if(phase==='scene'&&round===2){update({phase:'decision'});return}
  update({phase:'search',round:phase==='intro'?0:round+1,page:0});
 }
 function act(a,i){
  if(a==='loveOpen'){cover();return true}
  if(!a.startsWith('love')||view!=='love')return false;
  switch(a){
   case 'loveExit':state=null;pop.close();if(g)render();else title();break;
   case 'loveResume':state=load();if(state)renderLove();else cover();break;
   case 'lovePick':modal('弁論する主人公を選ぶ',`<p>${load()?'選ぶと番外編の進行を最初から始めます。発見済みの結末は残ります。':'どちらを選んでも、もう一人が相棒として支えます。'}</p><div class="pick">${[1,0].map(n=>bt('loveStart:'+n,face(n)+`<b>${cast[n]}</b>`,'','chooseCounsel')).join('')}</div>`);break;
   case 'loveStart':state={lead:i,phase:'intro',round:0,page:0,seen:[],hearts:[],cross:null,postscript:!!load()?.postscript,ends:load()?.ends||[]};update();break;
   case 'loveNext':next();break;
   case 'loveBack':if(state.page>0)update({page:state.page-1});break;
   case 'loveExamine':{
    if(i<atRound(state.round)||i>=opened())break;
    if(!state.seen.includes(i)){state.seen.push(i);orchestra.cue('clue');update()}
    modal(records[i][0],`<div class="evidenceClaim">${records[i][1]}</div><div class="actions">${gold('close','記録に戻る','book')}</div>`);break;
   }
   case 'loveBegin':if(state.seen.length===opened()){orchestra.cue('clash');update({phase:'trial',cross:Cross.create([0,1,2])})}break;
   case 'loveBook':notebook();break;
   case 'loveWhisper':whisper(state.round);break;
   case 'loveReply':whisper(state.round,i);break;
   case 'loveExtra':if(state.postscript)update({phase:'extra',page:0});break;
   case 'loveAnswer':if(i!==[2,1,0][state.round]){
    orchestra.cue('alert');
    modal('もう一度確かめよう',`<p>${['時計のほうが８分先に進んでいるよ。針を８分戻してみよう。','青い封筒に、あとから貼られたものはどれかな。７の左をよく見て。','封を切らずに、隠れた数字だけを見られるはずだよ。'][state.round]}</p><div class="actions">${gold('close','考え直す')}</div>`);
   }else{orchestra.cue('clue');update({phase:'scene',page:0})}break;
   case 'loveEnd':update({phase:'ending',page:0,end:i});break;
   case 'loveReplay':update({phase:'decision',page:0});break;
  }
  return true;
 }
 return {act,record,update,trial,won,header,track,records,trials,load};
})();
if(typeof module!=='undefined')module.exports=Love;
