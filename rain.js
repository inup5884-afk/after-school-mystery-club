"use strict";
const Rain=(()=>{
 const key='afterschool.mystery.rain.v1';
 const names=['シオン','ミシェル'];
 const intro=[
  ['午後４時４０分　学園祭の中庭','雨宿りのテントで、誰かが傘を閉じた。頭上のスピーカーが、聞き慣れた声で小さく息を吸う。',1],
  ['放送のシオン','ミシェル。……僕と、つきあってください。',0],
  ['放送のミシェル','はい、喜んで！',0,'告白、成立⁉'],
  ['司会','今年の公認カップル、第１号です！　５時の閉会式でも、もう一度お聞きいただきましょう！',0],
  ['ミシェル','あのっ！　窓を開けて、今すぐ違うって言わせて！　……と、隣に本人がいるのに。',0],
  ['シオン','違うんだ。いや、違ってほしいって意味じゃ……待って。公開告白の出演、二人とも断ったよね？',0],
  ['ミシェル','うん。声は私のだよ。でもその返事、シオンにはしてない。まだ、一度も。',0],
  ['議長 ユズ','次に流れるまで２０分。生徒会で緊急の審議を開きます。二人が本当に告白を交わした録音なのか、確かめて。',0],
  ['mate','放送室で録った声なら、あのベルも入ったかな。隣の図書室、今日は４時に一度だけ閉室ベルを鳴らしたよ。',1],
  ['lead','まず二人の話を並べよう。放送の順番は「シオンが先、ミシェルが後」。本当にそうだった？',1]
 ];
 const cards=[
  [
   ['僕が呼んだのは、たしかにミシェルの名前だ。','「ミシェル」の「ル」で、ちょっと声が裏返った。あそこだけ録り直したかったよ。'],
   ['閉室ベルのときは、まだ原稿を読んでた。','ベルが鳴り終わって、やっと録音を始めた。「つきあってください」って言えたのは、一回だけだ。'],
   ['机に、水色の紙が一枚あった。','誰かが折った小さな傘の形。緊張したときは、それを見てって言われたんだ。']
  ],[
   ['私の録音のあと、図書室の当番に戻ったよ。','「はい」を録り終えて、隣の部屋に走って、自分で閉室ベルを鳴らしたの。'],
   ['私も水色の紙を見たよ。','雨がやまないから傘に折って、マイクの横に置いてきたんだ。……気づいてくれたかな。'],
   ['マイクには、白いリボンが結んであった。','目印だよ。リボンからこぶし一つぶん口を離すと、きれいに録れるんだって。']
  ]
 ];
 const records=[
  ['図書当番の日誌','午後４時、閉室ベルを一度だけ鳴らした。当番はミシェル。放送室にもはっきり聞こえる。'],
  ['二人の録音順','先にミシェルの「はい」。そのあとに閉室ベル。最後にシオンの「つきあってください」。放送とは逆の順番。'],
  ['シオンの収録原稿','放送部の練習用台本。「ミシェル。僕と、つきあってください」。拍手が入るまで一拍待つ、と指示がある。'],
  ['ミシェルの元の返事','図書室のインタビュー。「明日も、ここで絵本を読んでくれますか？」「はい、喜んで！」。原音の後ろで傘立てが鳴る。'],
  ['進行表','４時４０分、公開告白の枠。応募ゼロの場合は青のボタンで雨天案内。赤のボタンは音量テスト用。５時に閉会式。'],
  ['二人の使用許可票','音量テスト用に、二人の声をつないで使うことを許可。二人分の承諾印あり。「本放送での使用」「公開告白への参加」は両方とも不可。'],
  ['放送卓の点検票','４時３５分、雨漏りで放送卓を移動。つなぎ直したあとの試験結果は、青を押すとテスト音源、赤を押すと雨天案内。']
 ];
 const bridge=[
  ['lead','順番が逆だ！　ミシェルが返事をしたとき、シオンはまだ告白を録っていなかった。',0,'返事のほうが先！'],
  ['シオン','僕の声が流れたとたん、テントの中でみんなが僕の方を向いたんだ。……でも君だけは、下を向いてた。',0],
  ['ミシェル','うん。こんなに浮かれた声、シオンに聞かれちゃったって。……何の返事だったか、ちゃんと聞いてほしい。',1],
  ['エトワール','放送部の録音を持ってきたよ。声を抜いて、後ろで鳴ってる音だけにしてみた。元の録音は二人それぞれ三つ。',1],
  ['mate','音の数だけじゃなくて、間の長さも比べよう。同じ並びが見つかれば、そのときの原稿を確認できるよ。',1]
 ];
 const first=[
  ['シオン','……見つかったね。読み上げ練習の台本だよ。紙の上のたった一行なのに、僕、八回も水を飲んだ。',1],
  ['ミシェル','私の名前を読むの、そんなに嫌だった？',1],
  ['シオン','逆だよ。原稿から目を上げたら、あの水色の傘があったんだ。誰の折り方か、すぐにわかった。',1],
  ['lead','次はミシェルの「はい」。金属の音が似てるから、鳴った順にも注意しよう。',1]
 ];
 const second=[
  ['録音　図書室のインタビュー','「明日も、ここで絵本を読んでくれますか？」「はい、喜んで！」',1],
  ['ミシェル','小さい子に頼まれたんだ。傘立てに一生懸命、短い傘を入れながら。……ほら、その子の音。',1],
  ['シオン','よかった。いや、今の「よかった」は、君に断られたわけじゃなくてよかったっていう……。',0],
  ['議長 ユズ','はいはい、そこまで！　声をつないだ事情と、その音源が中庭に流れた理由は、分けて考えましょう。',0],
  ['エトワール','つないだのは私だよ。テストの日、拍手の大きさを合わせるためにね。でも、流したボタンは間違えてない！',1],
  ['mate','これが放送室に残った書類。どこまで許可されていたのか、次に、何が流れる設定だったのか。順に確かめよう。',1]
 ];
 const witness={
  name:'エトワール',theme:'最終審議　青いボタン',art:[1,0],requires:true,disputed:2,proof:5,facts:records,
  cards:[
   ['公開告白の枠が始まったのは４時４０分だよ。','司会は舞台の上で音を聞いて紹介するの。応募がなくて雨天案内なら、傘の貸し出しを案内するはずだった。'],
   ['マイクも放送卓も、さっき窓際から移したよ。','雨が落ちてきて、みんなで一斉に。私は原稿を守るのに必死だった。'],
   ['二人の声を放送に使えることは、確認したよ。','二人分の承諾印を見たもの。もしテスト音源が流れたとしても、中庭で聞かせていい音源のはずだよ。']
  ],
  retort:'その承諾印は音量テストだけ。本番で流していいとは、どちらも言っていない！',
  counter:['でも、応募はゼロ。私は進行表のとおり青を押したんだよ。それでテスト音源が流れるはず、ないよね？',6,'放送卓を動かしたあと、青と赤の接続が逆になっていた。青を押したからこそ、テスト音源が流れたんだ！'],
  hint:'印の数より、その印で何を許したのかを確かめよう。次は、ボタンの色と実際に鳴った音の関係だよ。'
 };
 const hearing=[
  ['エトワール','青を押したのは私。印のところしか読まなかったのも、私だ。本当にごめん。今、再放送の予約を消したよ。',1],
  ['議長 ユズ','判決。公認カップルの発表を取り消します。テスト用の録音を誤って流したと、私から訂正を入れます。',0,'再放送、停止！'],
  ['ミシェル','待って。そのとき「二人はお互いを好きじゃありません」って、言わないでくれる？',0],
  ['シオン','僕も、そこは自分で言いたい。……いまの、否定のほうじゃないからね。',0],
  ['議長 ユズ','もちろん。二人の気持ちまで、生徒会で決めるわけにはいきません。',1],
  ['エトワール','５時の枠は空いたよ。訂正だけで終えてもいいし、二人がよければ別の番組を生でやってもいい。今度は二人に、直接聞くね。',1],
  ['ミシェル','探偵さん。外で二人きりで話すか、まず二人でマイクの前に立つか。どっちなら、私たちらしく話せるかな。',1]
 ];
 const privateLines=[
  [['シオン','その折り紙、去年借りた本に挟まってたしおりと同じ。あの時も僕に？',1],['ミシェル','うん。雨の日だけ返却が遅かったから。あれを見たら、一緒に帰ろうって言ってくれないかなって。',1]],
  [['ミシェル','ところで、原稿を押さえてた水色の傘、どこにやったの？',3],['シオン','胸ポケット。お守りにしてた。君が折ってくれたって、知ってたから。',3]]
 ];
 const titles=['傘ひとつ、返事はふたつ','放送終了、ここから本音'];
 const endings=[
  [
   ['lead','訂正だけお願いしよう。この透明な傘、一本貸すよ。あとは二人で。',1],
   ['閉会式のころ　中庭','雨粒の跳ねる音で、スピーカーの声はもう聞こえない。傘がじりじりとミシェルのほうに傾いていく。',2],
   ['ミシェル','肩、ぬれてる。真ん中に持って。……私、傘は二本あるって知ってたよ。',2],
   ['シオン','僕も知ってた。……ねえ。僕と、つきあってください。',2],
   ['ミシェル','それ、台本の続き？',2],
   ['シオン','ううん。あの台本に、こんな続きはないよ。雨がやんでも、もうちょっと隣を歩きたいです。',2],
   ['ミシェル','はい、喜んで。……それから、私ともつきあってください。こっちからも言おうって決めてたの。',2],
   ['シオン','はい。……これで、どっちの返事が先でも大丈夫だね。',2]
  ],[
   ['lead','二人に新しい番組を提案しよう。マイクの前で話すことも、話さないことも、二人で決めてね。',1],
   ['シオン','僕はやりたい。今度は僕から、ちゃんと隣にいる人に聞く。ミシェル、一緒に話してくれる？',1],
   ['ミシェル','うん。……放課後ラジオ、最後の一曲です。雨の日の図書室から、隣にいてくれた人へ。',1],
   ['午後５時６分　中庭','放送終了のランプを二人で確かめてから、最後の屋台に駆け込んだ。',3],
   ['シオン','さっき、マイクが切れたあと何か言った？　僕、ヘッドホンを外すのが遅くて。',3],
   ['ミシェル','「好き」って言った。朗読が、とか、本が、とかじゃなくて。……今度は聞こえた？',3],
   ['シオン','うん。僕も好きだよ。今のところだけ、もう一度放送してほしいくらい。',3],
   ['ミシェル','再放送は禁止です。……おかわりなら、すぐ隣でどうぞ。',3]
  ]
 ];
 const encore=[
  ['一週間後　放送室','マイクの横に、水色の折り紙の傘が二つ並んでいる。一つだけ、少し不格好だ。',1],
  ['シオン','ここの折り目、左右が合わないんだよな。ミシェルのと同じにしたいのに。',1],
  ['ミシェル','私の傘だって、片側が短いでしょ。ほら、こうやって重ねると……。',1],
  ['シオン','……一つの大きい傘だ。',2],
  ['エトワール','ごほん。二人とも、今度のランプは赤。マイク、生きてるよ？',0,'放送中⁉'],
  ['エトワール','ふふ、冗談。まだコードもつないでないよ。今日は私が、二回確認しました。',1]
 ];
 const clips=[
  [
   ['紙をそろえる音　トン・トン……トン','練習台本の読み上げ',[.27,.57,1.53],[420,420,420]],
   ['紙をそろえる音　トン……トン・トン','雨天時の案内を収録',[.27,1.23,1.53],[420,420,420]],
   ['紙をそろえる音　トン、トン、トン','図書委員の紹介',[.27,.90,1.53],[420,420,420]]
  ],[
   ['傘立ての音　高い・低い・低い','本の返却をお願いする放送',[.32,1.00,1.49],[1175,698,698]],
   ['傘立ての音　低い・高い・高い','落とし物の呼び出し',[.32,1.00,1.49],[698,1175,1175]],
   ['傘立ての音　低い・高い・低い','絵本の朗読後のインタビュー',[.32,1.00,1.49],[698,1175,698]]
  ]
 ];
 const source=[0,2];
 const rate=16000,duration=2.35,cache=new Map();
 // The scope renders the same samples that are auditioned, even with effects muted.
 function signal(round,index){
  const id=round*3+index;
  if(cache.has(id))return cache.get(id);
  const [, ,at,pitch]=clips[round][index];
  const data=new Float32Array(rate*duration);
  let seed=674;
  for(let n=0;n<data.length;n++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const noise=seed/2147483648-1;
   let sample=.013*noise;
   for(let k=0;k<at.length;k++){
    const t=n/rate-at[k];
    if(t<0||t>.78)continue;
    const w=2*Math.PI*t*pitch[k];
    const note=round ? .56*Math.sin(w)+.17*Math.sin(w*2.38)+.14*Math.sin(w*1.012):
     .55*Math.sin(w*.5)+.26*Math.sin(w*.72)+.38*noise;
    sample+=note*Math.min(1,t*280)*Math.exp(-t*(round?(pitch[k]>950?12:5.3):23));
   }
   data[n]=sample*Math.min(1,(data.length-n)/100,n/100);
  }
  cache.set(id,data);return data;
 }
 function wave(round,index){
  const samples=signal(round,index);
  const bars=112,step=Math.floor(samples.length/bars);
  let path='';
  for(let i=0;i<bars;i++){
   let peak=0;
   for(let k=i*step;k<(i+1)*step;k++)peak=Math.max(peak,Math.abs(samples[k]));
   const height=Math.round(2+27*Math.sqrt(peak));
   path+='M'+(2+i*4)+' '+(30-height)+'v'+2*height;
  }
  return `<svg viewBox="0 0 448 60" preserveAspectRatio="none" aria-hidden="true"><path d="${path}" stroke="currentColor" stroke-width="2.5"/></svg>`;
 }
 function matches(round,index){
  const list=clips[round],target=list?.[source[round]],candidate=list?.[index];
  return !!candidate&&[2,3].every(k=>target[k].every((v,i)=>v===candidate[k][i]));
 }
 const folded=pair=>pair[0]===2&&pair[1]===1;
 const pairMatch=pair=>pair[0]===1&&pair[1]===0;
 const phases={intro:'放送事故',pair:'二人の証言',bridge:'順序の逆転',tapeA:'シオンの録音',first:'シオンの原稿',tapeB:'ミシェルの録音',second:'元のインタビュー',files:'放送室の調査',trial:'放送部の証言',hearing:'生徒会の判決',decision:'最後の提案',ending:'閉会式',done:'事件記録',extra:'おまけ放送'};
 const stories={intro,bridge,first,second,hearing,extra:encore};
 const after={intro:'pair',bridge:'tapeA',first:'tapeB',second:'files',hearing:'decision',ending:'done',extra:'done'};
 const nextLabel={pair:'証言を比べる',tapeA:'シオンの音へ',tapeB:'ミシェルの音へ',files:'資料を調べる',decision:'二人に提案する',done:'事件記録へ'};
 function valid(s){
  return !!s&&Object.hasOwn(phases,s.phase)&&[0,1].includes(s.lead)&&
   Array.isArray(s.seen)&&s.seen.every(n=>Number.isInteger(n)&&records[n])&&
   Array.isArray(s.ends)&&s.ends.every(n=>[0,1].includes(n))&&
   Array.isArray(s.pair)&&s.pair.length===2&&s.pair.every(n=>[-1,0,1,2].includes(n))&&
   [-1,0,1,2].includes(s.choice)&&
   (!['ending','done','extra'].includes(s.phase)||[0,1].includes(s.end))&&
   (!(stories[s.phase]||s.phase==='ending')||!!linesFor(s)[s.page])&&
   (s.phase!=='trial'||!!(s.cross?.order?.length===3&&s.cross.order[s.cross.index]!=null&&Array.isArray(s.cross.pressed)));
 }
 function fresh(lead,ends=[]){
  return {lead,phase:'intro',seen:[0],page:0,ends,pair:[-1,-1],choice:-1,umbrella:false,captions:false,cross:null};
 }
 let state=null;
 function load(){
  try{
   const raw=JSON.parse(localStorage.getItem(key));
   if(valid(raw))return raw;
  }catch{}
  return null;
 }
 function save(){
  try{localStorage.setItem(key,JSON.stringify(state))}
  catch{toast('特別編を保存できません。ブラウザの保存設定をご確認ください。')}
 }
 const record=()=>state;
 const trial=()=>witness;
 const art=n=>`<div class="loveArt rainArt" style="background-position:${n%2*100}% ${n>1?100:0}%"></div>`;
 function shelf(){
  const items=[
   ['loveOpen','Ⅰ','きみに届く前に','消えた恋文を、開封せずに捜せ。','loveScenes',Love.load()],
   ['rainOpen','Ⅱ','雨上がりの「はい」','二人の声が、恋の証拠になる？','rainScenes',load()]
  ];
  modal('恋文裁判　特別編',`<div class="radioShelf">${items.map(([action,n,title,tag,pic,saved],i)=>
   bt(action,`<span class="loveArt" style="background-image:url(assets/${pic}.webp);background-position:${i?'left':'right'} top"></span>
   <strong>第${n}話</strong><b>${title}</b><span>${tag}</span><small>${saved?(saved.phase==='done'?'事件記録':'つづきから')+'　◆　結末 '+saved.ends.length+' / 2':'はじめから'}</small>`,'','radioCase')
  ).join('')}</div><p class="dim">どちらからでも遊べます。進行は作品ごとに自動保存します。</p>`);
 }
 function header(title){
  return `<div class="top letterHead rainHead"><span class="label">${icon('heart')}${title}</span><div class="row">${state?chip('rainBook','記録','book'):''}${chip('sound','音量','sound')}${chip('rainExit',state?'中断':'戻る','home')}</div></div>`;
 }
 function screen(title,html){
  draw(null,header(title)+html,'dusk loveStage rainStage');
 }
 function track(){
  if(state?.phase==='trial')return state.cross.phase==='testimony'?'trial':'pursuit';
  return ['files','pair'].includes(state?.phase)?'mystery':'rain';
 }
 function cover(){
  view='rain';state=null;pop.close();
  const saved=load();
  screen('特別編　Ⅱ',`<section class="loveCover rainCover">
   ${art(0)}<div class="loveCopy"><small>学園祭　緊急審議</small><h1>恋文裁判<span>Ⅱ</span></h1><h2>雨上がりの「はい」</h2>
   <p>「僕と、つきあってください」「はい、喜んで！」<br>ふたりとも、本物の声。なのに、嘘。</p>
   <div class="actions">${saved?gold('rainResume',saved.phase==='done'?'事件記録を開く':'つづきから','book'):''}
   ${bt('rainPick',saved?'最初から':'開廷する','heart',saved?'btn':'btn gold')}</div>
   <p class="letterNote">独立した自動保存　◆　結末 ${saved?.ends.length||0} / 2</p></div>
  </section>`);
 }
 function update(changes={}){
  pop.close();Object.assign(state,changes);save();renderRain();
 }
 const advance=phase=>update({phase,page:0});
 function remember(i){
  if(!state.seen.includes(i))state.seen.push(i);
 }
 function won(){update({phase:'hearing',cross:null,page:0})}
 function book(){
  const list=state.seen.slice().sort((a,b)=>a-b).map(i=>`<div class="item"><span><b>${records[i][0]}</b>${records[i][1]}</span></div>`).join('');
  modal('雨上がりの「はい」',`<div class="over">${phases[state.phase]}　／　記録 ${state.seen.length} / 7</div><p class="note">争点　この録音は、公開してよい本当の告白だったのか。</p><div class="list">${list}</div>${state.umbrella?'<p class="evidenceClaim">内緒の証言　◆　水色の折り紙は、二人だけのしおり。結末に二人の会話が加わります。</p>':''}<div class="actions">${gold('close','戻る')}</div>`);
 }
 function dialogue(){
  return linesFor(state);
 }
 function linesFor(s){
  if(s.phase==='ending'&&s.umbrella){
   const lines=endings[s.end],i=s.end===0?1:4;
   return [...lines.slice(0,i),...privateLines[s.end],...lines.slice(i)];
  }
  return stories[s.phase]||endings[s.end];
 }
 function novel(){
  const {lead,page,phase}=state,lines=dialogue();
  const [who,words,pic,call]=lines[page];
  const name=who==='lead'?cast[lead]:who==='mate'?cast[1-lead]:who;
  const label=page===lines.length-1?nextLabel[after[phase]]:'次へ';
  screen(phase==='extra'?'おまけ放送':'恋文裁判Ⅱ',`<section class="letterNovel rainNovel">
   <div class="sceneCrop">${art(pic)}${call?`<strong class="shout">${call}</strong>`:''}</div>
   <button data-act="rainNext" class="letterLine"><span><b>${name}</b>${words}</span><small>▼</small></button>
   <div class="spread">${bt('rainBack','戻る','','chip',page===0)}<span>${page+1} / ${lines.length}</span>${gold('rainNext',label,'play')}</div>
  </section>`);
 }
 function next(){
  const {phase,page,end}=state;
  if(page<dialogue().length-1){
   orchestra.cue(dialogue()[page+1][3]?'shock':'paper');update({page:page+1});return;
  }
  if(phase==='ending'){
   orchestra.cue('join');
   if(!state.ends.includes(end))state.ends.push(end);
  }
  advance(after[phase]);
 }
 function note(title,text){
  modal(title,`<div class="item">${face(1-state.lead)}<span><b>${cast[1-state.lead]}</b>${text}</span></div><div class="actions">${gold('close','もう一度考える')}</div>`);
 }
 function pairs(){
  const columns=cards.map((lines,id)=>{
   const n=state.pair[id];
   const options=lines.map(([phrase],i)=>bt('rainPair:'+(id*3+i),`<span>${i+1}</span>${phrase}`,'','pairCard'+(n===i?' picked':''))).join('');
   return `<div class="pairSide"><div class="pairFace"><i style="background-image:url(assets/duel${id?1:4}.jpg);background-position:${n===-1?0:50}% ${id?100:0}%"></i><b>${names[id]}</b></div>
    <div class="pairLines">${options}</div><div class="pairDetail" aria-live="polite">${n<0?'証言を選ぶと、続きが聞ける。':'<b>追記　</b>'+lines[n][1]}</div></div>`;
  }).join('');
  screen('証言の照合',`<section class="rainBoard">
   <div class="rainTask"><small>第１審　／　放送ではシオンが先</small><h2>録った順番が逆だとわかる証言は？</h2><p>二人の証言を一つずつ選ぼう。閉室ベルは午後４時の一度きり。</p></div>
   <div class="pairColumns">${columns}</div>
   <div class="actions">${chip('rainAid','相棒に相談','heart')}${gold('rainCompare','二つを突き合わせる','lens',state.pair.includes(-1))}</div></section>`);
 }
 function compare(){
  if(folded(state.pair)){
   if(!state.umbrella){orchestra.cue('warm');update({umbrella:true})}
   modal('内緒の証言　水色の傘',`<div class="list">
    <div class="item">${face(12)}<span><b>シオン</b>その紙、開いたら本の名前とページが書いてあった。僕が好きな場面だ。</span></div>
    <div class="item">${face(3)}<span><b>ミシェル</b>開いたの⁉　……「駅まで、一緒に帰りませんか」っていう行。前はしおりにしたんだけど。</span></div>
   </div><p class="evidenceClaim">結末に会話が追加されます。録音の前後を示すには、もう一組の証言を探そう。</p><div class="actions">${gold('close','審議に戻る')}</div>`);return;
  }
  if(!pairMatch(state.pair)){
   orchestra.cue('alert');
   const clue='同じ日に録っただけだと、順番まではわからないよ。';
   note('まだ順番を決められない',clue+'　二人とも、同じ一つの出来事の前か後かを話していないかな。');return;
  }
  remember(1);orchestra.cue('clash');advance('bridge');
 }
 const tapeId=()=>state.phase==='tapeA'?0:1;
 function audioButton(round,n,label,cc){
  const id=n===-1?source[round]:n;
  const playback=bt('rainPlay:'+n,icon('play')+`<b>${label}</b><span class="rainWave">${wave(round,id)}</span><span class="rainCC">${cc?clips[round][id][0]:round?'傘立ての音':'紙をそろえる音'}</span>`,'','rainPlay');
  return `<div class="rainRow ${n===-1?'sample':state.choice===n?'tuned':''}">${playback}${n===-1?'':bt('rainSelect:'+n,state.choice===n?'✓ 選択中':'選ぶ','','chooseTape')}</div>`;
 }
 function tape(){
  const round=tapeId(),cc=state.captions||!orchestra.levels[1];
  const tag=round?'ミシェル「はい、喜んで！」':'シオン「僕と、つきあってください」';
  screen('録音の照合',`<section class="rainBoard soundBooth">
   <div class="rainTask"><small>第２審　／　音源 ${round+1} ・ 2</small><h2>放送と同じ音が入った原音は？</h2><p>${tag}</p></div>
   <div class="rainConsole">
   ${audioButton(round,-1,'放送',cc)}
   ${clips[round].map((_,i)=>audioButton(round,i,'原音 '+['Ａ','Ｂ','Ｃ'][i],cc)).join('')}
   <div class="tapeHelp"><span>▶ で背景音を再生。${round?'音の高さと順番':'音と音の間隔'}を比べよう。</span>${orchestra.levels[1]?chip('rainCC',cc?'字幕を隠す':'字幕を表示'):'字幕表示中'}</div></div>
   <div class="actions">${chip('rainAid','相談','heart')}${gold('rainMatch','この原音を照合','lens',state.choice<0)}</div>
  </section>`);
 }
 function match(){
  const n=state.choice,r=tapeId();
  if(!matches(r,n)){
   orchestra.cue('alert');
   const hint=r?(n===0?'一音目の高さが違うよ。放送のほうは低い音から始まった。':'惜しい！　最初の二音は一緒だね。最後の音は、最初と同じ高さかな？'):(n===1?'同じ三回でも、二つの音が近いのは、最初と最後のどっちかな。':'放送の三つの音には、間隔が短いところと長いところがあるよ。');
   note('違う場面の録音だよ',hint);return;
  }
  state.choice=-1;remember(2+r);orchestra.cue('clue');advance(r?'second':'first');
 }
 function play(i){
  const round=tapeId(),id=i===-1?source[round]:i;
  const btn=app.querySelector('[data-act="rainPlay:'+i+'"]');
  clearSound();
  const info=btn.querySelector('.rainWave');
  if(orchestra.listen(signal(round,id),rate,()=>btn.classList.remove('playing'))){
   void info.offsetWidth;
   btn.style.setProperty('--time',duration+'s');btn.classList.add('playing');
  }else toast('音量の「効果音」を上げると音が聞けます。字幕でも照合できます。');
 }
 function clearSound(){
  orchestra.stopMonitor();
  app.querySelector('.rainPlay.playing')?.classList.remove('playing');
 }
 function files(){
  const rows=[4,5,6].map((k,i)=>{
   const read=state.seen.includes(k);
   return bt('rainExamine:'+k,`<span>${read?'✓':'0'+(i+1)}</span><b>${records[k][0]}</b><small>${read?'確認済み':'調べる'}</small>`,'','caseFile'+(read?' read':''));
  }).join('');
  screen('放送室の調査',`<section class="paper panel evidenceStack">
   <div class="over">最終審議の準備</div><h2>誰が放送を許可した？</h2>
   <p class="leadline">テスト用に編集した二人の声が、中庭に流れてしまった。放送部のエトワールに話を聞く前に、３枚の書類を調べよう。</p>
   <div class="list">${rows}</div><p class="dim">三つの証言を切り替え、気になる証言を揺さぶってから、証拠を示そう。</p>
   <div class="actions">${gold('rainTrial','エトワールに質問する','play',state.seen.length<7)}</div></section>`);
 }
 function verdict(){
  const done=state.phase==='done',bonus=state.ends.length===2;
  const buttons=done?(bonus?bt('rainExtra','おまけ放送','heart'):'')+bt('rainReplay','別の提案をする','book')+gold('rainExit',g?'部室へ':'タイトルへ','home'):
   bt('rainEnd:0','訂正だけ流して、二人で帰る','heart')+bt('rainEnd:1','二人の生放送に切り替える','heart');
  screen(done?'事件記録':'最後の提案',`<section class="letterNovel finishLetter">
   <div class="sceneCrop">${art(done?2+state.end:1)}</div>
   <div class="paper"><div class="over">${done?'結末　'+state.ends.length+' / 2':'判決　／　公認発表を取り消す'}</div>
   <h2>${done?titles[state.end]:'５時の放送枠をどうする？'}</h2>
   <p>${done?(bonus?'二つの結末を記録。放送部からおまけの録音が届きました。':'もう一つの結末を読むと「おまけ放送」が届きます。'):'誤報の訂正は議長に頼んだ。そのあとの時間をどう過ごすか、二人に提案しよう。'}</p></div>
   <div class="actions">${buttons}</div></section>`);
 }
 function syncCaptions(){
  if(['tapeA','tapeB'].includes(state?.phase))tape();
 }
 function renderRain(){
  switch(state.phase){
   case 'pair':return pairs();
   case 'tapeA':case 'tapeB':return tape();
   case 'files':return files();
   case 'trial':return Cross.show();
   case 'decision':case 'done':return verdict();
   default:return novel();
  }
 }
 function act(a,i){
  if(a==='romance'){shelf();return true}
  if(a==='rainOpen'){cover();return true}
  if(view!=='rain'||!a.startsWith('rain'))return false;
  if(a!=='rainPlay')clearSound();
  switch(a){
   case 'rainExit':state=null;pop.close();if(g)render();else title();break;
   case 'rainPick':
    modal('弁論する主人公を選ぶ',`<p>${load()?'選ぶと第Ⅱ話の進行を最初から始めます。発見した結末は残ります。':'もう一人が相棒として審議を支えます。第Ⅰ話と本編の記録はそのままです。'}</p><div class="pick">${[1,0].map(n=>bt('rainStart:'+n,face(n)+`<b>${cast[n]}</b>`,'','chooseCounsel')).join('')}</div>`);break;
   case 'rainStart':state=fresh(i,load()?.ends);update();break;
   case 'rainResume':state=load();if(state)renderRain();else cover();break;
   case 'rainBook':book();break;
   case 'rainNext':next();break;
   case 'rainBack':if(state.page>0)update({page:state.page-1});break;
   case 'rainPair':{
    const id=Math.floor(i/3);
    state.pair[id]=i%3;orchestra.cue('paper');update();break;
   }
   case 'rainCompare':compare();break;
   case 'rainAid':note('相棒に相談',state.phase==='pair'?'時刻を書いた日誌を「記録」で見て。シオンが録り始めたときと、ミシェルが読み終えたとき、ベルはもう鳴っていたかな？':tapeId()?'傘立てが鳴ったよ。最初と最後の高さが同じものを探そう。':'紙の音が三回。放送では最初の二つが、ぎゅっと近くに並んでる。');break;
   case 'rainPlay':play(i);break;
   case 'rainCC':update({captions:!state.captions});break;
   case 'rainSelect':update({choice:i});break;
   case 'rainMatch':match();break;
   case 'rainExamine':
    if(!state.seen.includes(i)){remember(i);orchestra.cue('clue');update()}
    modal(records[i][0],`<div class="evidenceClaim">${records[i][1]}</div><div class="actions">${gold('close','戻る')}</div>`);break;
   case 'rainTrial':if(state.seen.length===7){orchestra.cue('clash');update({phase:'trial',cross:Cross.create([0,1,2])})}break;
   case 'rainEnd':update({phase:'ending',page:0,end:i});break;
   case 'rainReplay':advance('decision');break;
   case 'rainExtra':if(state.ends.length===2)advance('extra');break;
  }
  return true;
 }
 return {act,record,update,header,trial,won,track,phases,signal,clips,matches,pairMatch,fresh,valid,clearSound,syncCaptions};
})();
if(typeof module!=='undefined')module.exports=Rain;
