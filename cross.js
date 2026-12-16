"use strict";
const Cross=(()=>{
 // The first card is the disputed assertion. The other two establish context.
 const personal=[
  '昔は、連弾の右側が私の席だったの。','本を直す日は、手袋を持ってくるんだ。',
  '目を閉じて、見たものを思い出していたの。','写真は、撮ってからもよく見返すんだ。',
  '表彰台に立つと、一番後ろの列まで見えるぞ。','時計に小窓をつけようって言ったのは僕だよ。',
  '僕も、あの部屋ができるのを楽しみにしてた。','お昼はいつも、青いベンチの端っこに座るの。',
  '八枚目は見学の子に見せたかったんだ。','初めて来た日、すぐには部室に入れなかったわ。'
 ];
 const observations=[
  [
   ['曲は二日とも、最後の一音の手前で途切れたよ。','最後だけ、二人で同じ鍵盤を押す約束だったの。弾き終わると、いつも指がぶつかった。'],
   ['ピアノの前の椅子、空っぽだったでしょ。','背もたれの向こうに窓が見えてた。あそこに誰か座れば、顔が見えるはずだよ。'],
   ['音は五時のチャイムとほとんど同時だったよ。','チャイムの最後の音と、連弾の最初の音が重なって、少し濁って聞こえたの。']
  ],[
   ['黒い帯の言葉なら、覚えてるよ。','「わたしを忘れないで」。あの本の登場人物が最後に言う言葉と同じだった。'],
   ['机の上で、白い文字がふっと浮かんだんだ。','紙をまっすぐに戻すと、何も読めなくなったよ。角度を変えてみて。'],
   ['読書灯の下で初めて文字が見えたよ。','そのとき、紙を持つ指先までほんのり温かくなった。']
  ],[
   ['二人目が見えたのは、姿見の右のほうよ。','右端に寄っていたの。左のほうには、私の耳しか映っていなかったわ。'],
   ['舞台袖からなら、持ち手まで手が届くわ。','袖幕に隠れていても、腕を少し伸ばせばいいの。'],
   ['青いマントは衣装係から一着だけ借りたわ。','返すときに数えたもの。もう一人分のマントなんてなかった。']
  ],[
   ['看板の前には、制服のままの子がいたよ。','ペンキで袖が汚れたまま。着替えたら、合図に間に合わなかったんだ。'],
   ['青い涙は、もともと看板に描いてあった。','青いところをこすっても指は汚れない。もう乾いていたよ。'],
   ['門の裏の小窓は、正面からだと見えないよ。','窓が小さいんだ。裏に回って初めて、しずくの形までわかる。']
  ],[
   ['台の真ん中に、金色の星が描かれていた。','星が目立つからさ。みんな、飾りの上ばっかり見てたよ。'],
   ['床に白線を引いたのは、式の準備のときだ。','粉がまだ新しくて、ちょっと靴でこすっただけでも跡がついた。'],
   ['俺が見張ってたのは、舞台の後ろからだ。','外側の枠はよく見えた。台の真上を見るには、背伸びしても足りないよ。']
  ],[
   ['小窓をのぞくと、札の星印まで見えたよ。','端に描いた小さい星なんだ。あんなものまで映るなんて、弟も驚くと思った。'],
   ['つまみは、一度に一目盛りずつ回した。','一回ごとに色が切り替わる。札を引いた後に次の目盛りに合わせていたよ。'],
   ['小窓が光ったあと、十秒待って札を見せた。','十秒の間に手を振ってみせるんだ。その方が予言っぽいだろう？']
  ],[
   ['僕が机で開いたのは、今月のファイルだよ。','背の三日月の傷を確かめた。古い月のものとは間違えないよ。'],
   ['今、目印の端は二つに折られてる。','小さな耳みたいな形さ。急いでいても指をかけやすいんだ。'],
   ['窓際の机に、雨が吹き込んできたんだ。','当番日誌の上までぬれた。書類をどかすには十分な理由だよ。']
  ],[
   ['青いベンチの絵なら、三年前からあったよ。','二人でパンを分ける絵。片方のパンが、ほんの少し大きいんだ。'],
   ['手紙が箱に入ったのは午後四時だよ。','投函の時刻は残るよ。あの子、時間まで気にしてた。'],
   ['放送と同じ二行は、去年の写真にもある。','写真の裏側に書いてあるの。新しい手紙だけの言葉じゃないよ。']
  ],[
   ['額の中、白いところの奥に金色が見えたよ。','横からのぞいたときだけ。金の線が、まだ残ってたの。'],
   ['額の裏の封印、破れてなかったよ。','先生が貼ったものだよ。裏から開けたら、絶対にわかる。'],
   ['八枚目の角、最初から少し破れてた。','写真を大きくすると、角だけ形が違うの。布を外す前の写真だよ。']
  ],[
   ['廊下の小窓からは、カーテンの奥は見えないわ。','布が厚いの。あそこに何か隠れていても、影すら出ないわね。'],
   ['椅子の背に、三日月の形の傷があったわ。','二脚目の傷は左側。そこだけは、私も確かめたの。'],
   ['写真は小窓の印に合わせて撮ったの。','ほんの半歩でもずれると、三脚目が急に細く見えたわ。']
  ]
 ];
 // Later cases require a second, independent piece of evidence.
 const counters=[
  [
   ['底が透けても、小窓まで見えるはずないよ。二つをつなぐものは？',0,'台の下と小窓の間を、鏡と筒がつないでいる。'],
   ['色の帯があっただけじゃ偶然だよ。予言が外れる条件を示せる？',1,'札を二枚入れ替えたときだけ外れた。順番が鍵だ。'],
   ['白い札でも、色が塗られたのかも。光の外に出したらどうなった？',1,'光の外に出た部分だけが白い。札そのものの色は変わらない。']
  ],[
   ['表紙を使ったとしても、机のファイルごと別の月のものだったら？',0,'三日月の傷が一致する。机のファイルは今月のものだ。'],
   ['付箋の位置だけじゃ、もう一つの予約と関係があるかどうかはわからないよ。',2,'同じ日時と同じ部屋。二つの申請が重なってる。'],
   ['机にある糸の色だけで、それが見本と決められるの？',0,'棚の札が、赤い糸は練習用、白い糸は原本だと示している。']
  ],[
   ['番号だけじゃわからないよ。「０３」が誰だか、どう確かめたの？',2,'当番表の０３はフィオナ。この絵も三年前からあった。'],
   ['音が流れたのはわかった。でも、それがお昼の番組の予告だとわかる？',2,'時刻も、二つの鈴の合図も、試聴会の案内と一致する。'],
   ['手紙を出してないなら、あの二行は何を読み上げたの？',1,'読み取り窓に残った写真の裏に、同じ二行がある。']
  ],[
   ['どこから切り取った紙かまでわかるの？',2,'切り残しのぎざぎざが、紙の浮いた角と合っている。'],
   ['ライトがついても、白い四角そのものが光だって言える？',0,'見る位置を変えると四角がずれる。固定された紙じゃない。'],
   ['すき間があるだけで、台紙を直そうとした人までわかるの？',2,'補修用のりの貸出欄に、ミシェルの名前と台紙の角を直す目的が残っていた。']
  ],[
   ['車輪があったのなら、三脚目はどこに隠してあったの？',0,'カーテンの裏に、車輪の間隔とぴったり合う跡が四つある。'],
   ['鏡があっても、同じ椅子が二つに見えたという証明にはならないわ。',1,'一脚を覆ったら二脚が青くなった。しかも傷の向きが逆だ。'],
   ['借りただけなら演奏に使ったのかも。椅子の形と結びつくの？',1,'三脚目の下にはスタンド、背には厚紙の縁が見えている。']
  ]
 ];
 function storyTrial(c,v,episode,question){
  const [line,after]=observations[c][v],data=episode.variants[v];
  return {cards:[[data.say[0],data.detail],[line,after],[personal[c],question.voices[0][1]]],
   disputed:0,proof:data.proof,facts:data.facts,retort:question.variants[v][4],counter:counters[c-5]?.[v],requires:c>=3};
 }
 const create=order=>({order,index:0,pressed:[],reading:false,phase:'testimony',trust:3,misses:0});
 function judge(state,trial,id){
  if(state.phase==='counter')return trial.counter&&id===trial.counter[1]?'answer':'wrong';
  if(state.phase!=='testimony'||!trial.facts[id])return 'invalid';
  const card=state.order[state.index];
  if(trial.requires&&!state.pressed.includes(card))return 'press';
  return card!==trial.disputed?'statement':id===trial.proof?'strike':'wrong';
 }
 const special=()=>view==='love'?Love:view==='rain'?Rain:view==='chamber'?Chamber:null;
 const game=()=>special()?.record()??g;
 function setting(){
  if(special())return special().trial();
  const t=storyTrial(g.c,g.v,current(),fieldCases[g.c]);
  return {...t,name:cast[anchor()],theme:'第'+(g.c+1)+'話　'+ep[g.c],art:[1+Math.floor(g.c/2),g.c%2]};
 }
 function refresh(){
  if(special())special().update();else commit();
 }
 function art(n,cl){
  return `<div class="challenger ${cl}"><i class="newPose" style="background-image:url(assets/rebuttal.webp);background-position:${n%2*100}% ${n<2?0:100}%"></i></div>`;
 }
 function show(){
  const r=game(),t=setting(),s=r.cross??=create(deal(3));
  const id=s.order[s.index],phase=s.phase,hit=phase==='strike'||phase==='answer',counter=phase==='counter',talk=!counter&&!hit;
  const words=hit?(phase==='strike'?t.retort:t.counter[2]):counter?t.counter[0]:t.cards[id][+s.reading];
  const tag=hit?'反証成立':counter?'反論':s.reading?'追加証言':'証言 '+(s.index+1)+' / 3';
  const mode=hit?'impactTurn':counter?'counterPose':s.reading?'second':'';
  const player=hit?art(r.lead,'heroic'):expression(0,1-r.lead,counter?1:0,'heroic');
  const other=t.art?expression(t.art[0],t.art[1],hit||s.reading?1:0,'accused'):art(hit||s.reading?3:2,'accused');
  const heart=talk&&view==='love'&&r.round<2;
  const tabs=s.order.map((n,i)=>bt('xLine:'+i,`${i+1}${heart&&n===0?r.hearts.includes(r.round)?' ♥':' ♡':s.pressed.includes(n)?' ✓':''}`,'','lineTab'+(s.index===i?' chosen':''))).join('');
  const top=special()?special().header('証言対決'):header('証言対決');
  const aide=hit?'提示　'+t.facts[phase==='strike'?t.proof:t.counter[1]][0]:counter?'別の証拠で反論をくつがえそう':t.requires?'気になる証言を揺さぶり、証拠を示そう':'証拠と食い違う証言を選ぼう';
  const controls=hit?gold('xNext',phase==='strike'&&t.counter?'相手の反論を聞く':'返事を聞く','play'):counter?gold('xEvidence','反論に証拠を示す','lens'):`${bt('xPress',s.reading?'元の証言':s.pressed.includes(id)?'追加証言':'揺さぶる','book')}${gold('xEvidence','証拠を示す','lens')}${special()?bt('xAdvice','相談する','heart'):bt('empathy','共感する','heart')}`;
  const arrow=(n,to,label)=>talk?`<button data-act="xLine:${to}" class="quoteArrow" aria-label="${label}">${n}</button>`:'';
  draw(special()?still('hall0',0):pics[g.c],top+`<section class="debate hearingDesk ${mode}">
   <div class="courtRibbon"><b>${t.theme}</b><div class="confidence" aria-label="説得力 ${s.trust} / 3">説得力　${'◆'.repeat(s.trust)}<span>${'◇'.repeat(3-s.trust)}</span></div></div>
   <div class="showFaces ${r.lead?'swap':''}">${player}${other}<div class="divide"></div>
   <div class="opNames"><span>${cast[r.lead]}</span><span>${t.name}</span></div>
   ${hit||counter||s.reading?`<strong class="shout">${hit?(phase==='answer'?'話がつながった！':'そこが矛盾だ！'):counter?'まだ、説明がつかない！':'待って、その話……！'}</strong>`:''}</div>
   <div class="courtQuote">${arrow('‹',(s.index+2)%3,'前の証言')}<div aria-live="polite"><div class="whoLine"><b>${hit?cast[r.lead]:t.name}</b><small>${tag}</small>${talk?`<div class="numbered">${tabs}</div>`:''}</div><p>${words}</p></div>${arrow('›',(s.index+1)%3,'次の証言')}</div>
   <div class="courtTip">${aide}</div>
   <div class="actions">${controls}</div>
   <div class="minor">${heart&&id===0&&s.pressed.includes(id)?chip('loveWhisper','内緒の証言','heart'):''}${talk&&!special()?chip('investigate','現場へ戻る')+(g.c<3?chip('reason','今の情報で推理へ'):''):''}${!hit?chip('xNotes','証言記録','book'):''}</div>
  </section>`,'dusk stand');
 }
 function register(state,t){
  const rows=state.order.map((id,i)=>`<div class="item"><span><b>証言 ${i+1}</b>${t.cards[id][0]}${state.pressed.includes(id)?`<div class="amended">追記　${t.cards[id][1]}</div>`:''}</span></div>`).join('');
  modal(t.name+'の証言記録',`<div class="list">${rows}</div><p class="dim">証言を切り替えて揺さぶると記録が増えます。証拠の読み比べや質問で説得力は減りません。</p><div class="actions">${gold('close','戻る')}</div>`);
 }
 function exhibit(i){
  const s=game().cross,t=setting(),n=s.order[s.index],counter=s.phase==='counter';
  const tabs=t.facts.map(([name],k)=>bt('xLook:'+k,name,'','slip'+(i===k?' selected':''))).join('');
  const text=counter?t.counter[0]:t.cards[n][0];
  modal('証拠の照合',`<div class="proofDesk"><h3>${t.name}　／　${counter?'反論':'証言 '+(s.index+1)}</h3>
   <div class="evidenceClaim">${text}${!counter&&s.pressed.includes(n)?`<div class="amended">追記　${t.cards[n][1]}</div>`:''}</div>
   <div class="slips">${tabs}</div><div class="item excerpt">${i==null?'記録を選んで内容を確認しよう。':`<span><b>${t.facts[i][0]}</b>${t.facts[i][1]}</span>`}</div>
   <div class="actions">${bt('close','戻る')}${gold('xShow:'+(i??-1),'この証拠を提示','lens',i==null)}</div></div>`);
 }
 function respond(i){
  const r=game(),s=r.cross,t=setting(),result=judge(s,t,i);
  if(result==='invalid')return;
  if(result==='press'){
   modal('証言をもう少し聞こう',`<p class="leadline">この発言はまだ揺さぶっていないよ。何を見てそう思ったのか、本人に聞いてから検証しよう。</p><div class="actions">${bt('close','戻る')}${gold('xPress','揺さぶる')}</div>`);return;
  }
  if(result==='strike'||result==='answer'){
   s.phase=result;s.reading=false;
   orchestra.cue('clash');refresh();return;
  }
  s.misses++;s.trust--;
  const support=s.trust===0;
  if(support)s.trust=3;
  const partner=cast[1-r.lead];
  const hint=s.phase==='counter'?t.counter[0]:t.cards[t.disputed][0];
  const feedback=result==='statement'?'その資料と今の発言は両立するよ。別の発言に同じ証拠を当ててみたら？':'「'+t.facts[i][0]+'」だけでは、今の言葉を否定できないよ。何を確かめる資料か、もう一度見てみよう。';
  orchestra.cue('alert');refresh();
  modal(support?'相棒と作戦会議':'その指摘には反対！',`<div class="item">${face(1-r.lead)}<span><b>${partner}</b>${feedback}</span></div>${support?`<p class="leadline">一度ここに絞ろう。「${hint}」</p><p class="dim">相棒と整理して説得力が戻った。集めた証拠や記録はそのままです。</p>`:''}<div class="actions">${bt('xNotes','証言記録')}${gold('close','対決に戻る')}</div>`);
 }
 function act(a,i){
  if(!a.startsWith('x'))return false;
  if(!(special()?special().record()?.phase==='trial':view==='play'&&g?.stage==='battle')||pop.open&&a==='xLine')return true;
  const r=game(),s=r.cross,t=setting();
  if(!s)return true;
  switch(a){
   case 'xLine':if(s.phase==='testimony'&&s.order[i]!=null){s.index=i;s.reading=false;orchestra.cue('paper');refresh()}break;
   case 'xPress':{
    if(s.phase!=='testimony')break;
    const id=s.order[s.index];s.reading=!s.reading;
    if(!s.pressed.includes(id))s.pressed.push(id);
    if(id===t.disputed&&!special())g.detail=true;
    orchestra.cue(s.reading?'press':'paper');refresh();break;
   }
   case 'xEvidence':exhibit(null);break;
   case 'xLook':exhibit(i);break;
   case 'xShow':respond(i);break;
   case 'xNotes':register(s,t);break;
   case 'xAdvice':modal('相棒のひとこと',`<div class="item">${face(1-r.lead)}<span><b>${cast[1-r.lead]}</b>${t.hint}</span></div><div class="actions">${gold('close','戻る')}</div>`);break;
   case 'xNext':
    if(s.phase==='strike'&&t.counter){s.phase='counter';orchestra.cue('shock');refresh();break}
    if(s.phase!=='strike'&&s.phase!=='answer')break;
    if(special())special().won();else{orchestra.cue('warm');commit({heard:true,verify:false,method:'proof',pressed:false,objection:false})}
    break;
  }
  return true;
 }
 if(typeof document!=='undefined')document.addEventListener('keydown',e=>{
  if(pop.open||Family.visible()||e.ctrlKey||e.metaKey||e.altKey||!document.querySelector('.hearingDesk'))return;
  const s=game().cross;
  if(!s||s.phase!=='testimony'||!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();act('xLine',(s.index+(e.key==='ArrowLeft'?2:1))%3);
 });
 return {create,storyTrial,judge,show,act};
})();
if(typeof module!=='undefined')module.exports=Cross;
