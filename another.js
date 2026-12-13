"use strict";
const sideKey='afterschool.mystery.extra1.';
let sideGame=null;
const perspectives=[
 {
  id:14,title:'写らなかった三人目',when:'序章の少し前',area:10,art:['side',0,1,2,3],
  intro:['写真係のわたしにだって、一枚だけ自分で撮れない写真がある。','空き教室の前に、赤い封ろうの手紙が落ちていた。拾うと、扉の中から先生の声。「スミレ、お願いがあるんだ」','「最初の一枚を撮ってくれないか。あの子たちには、まだ内緒でね」','試し撮りを現像して、指が止まった。誰もいなかったはずなのに、窓に三人目の耳が写ってる。'],
  goal:'誰もいないはずの窓辺に写ったのは誰？',
  clues:[['試し撮りのネガ','耳の横に白い結び目。印画紙を裏から見ると、わたしのリボンと同じ形になる。'],['レンズ','ピントは奥の椅子に合わせた。手前のガラスに近い影だけ、ふんわりとぼけている。'],['別の一枚','半歩右へ寄った写真では、椅子は同じ場所なのに、耳だけ画面の右端まで移動していた。']],
  prompt:'耳の正体は？',options:['窓辺に隠れた先生','ガラスに映ったわたし','椅子の背に描いた絵'],correct:1,
  hint:'わたしが動いた分だけ、耳も一緒に動いた。どこを見れば、自分と目が合う？',
  turn:'自分の耳だ。……わたしもあの部屋に入りたかったんだ。扉が開く。カメラを構えて、いつもの台詞を言いかけた。',
  choices:['「二人の写真、撮ってもいい？」','「わたしも入って、いいかな」'],
  ends:[
   ['窓の中の特等席','二人が笑った瞬間、シャッターを切る。セレナが写真の端を指でなぞった。「ここにスミレがいる！」','窓の中で、わたしも笑ってた。三人の写真は、最初から、ちゃんと撮れていた。'],
   ['十秒だけの勇気','「じゃあ僕が押すよ」「ソルが写らないでしょ！」。笑いながら、古い机にカメラを置いた。','タイマーは十秒。三歩で二人のところへ駆け込んだ。あと七秒、肩が触れたまま、ずっと笑っていた。']]
 },
 {
  id:2,title:'二小節ぶんの手紙',when:'第1話の翌日',area:0,art:['chapter1',0,0,3,1],
  intro:['わたしはエトワール。音楽室を通り過ぎるとき、つい足音を四拍子にしてしまう。','昨日の騒ぎは収まった。なのに今日も、扉の奥から小さな音が二つ。「トン、トン」。','入ってみると、ピアノの椅子に古い譜面が置いてあった。二小節だけ、音符がぜんぶ消えている。','わたしとミオしか知らない曲だ。五線を指で追う。消しゴムの跡がない。……これ、消したんじゃない。'],
  goal:'空白の二小節で、私に何をしてほしいの？',
  clues:[['録音の頭','かすかに机を二回たたく音。そのあと八拍ぶん、左手の低い音だけが続く。'],['書き込み','譜面の端に、子どもっぽい二匹の猫。一匹は座っていて、もう一匹は今にも駆け出しそう。'],['練習ノート','昔の私の字で「トントンは交代。右手は、その日好きな音を選ぶこと」。下にミオの花丸。']],
  prompt:'あの合図が聞こえたら？',options:['楽譜を最初から弾き直す','二小節、二人とも手を止める','低い音に合わせて自由に弾く'],correct:2,
  hint:'お休みなら、左手の音が八拍も続くのは変だよね。あのノート、もう一度だけ読もう。',
  turn:'そうだ。あの子が低い音、わたしが高い音。八拍ぶん、どんな返事をしてもよかった。廊下の足音が止まる。',
  choices:['すぐに返事の八拍を弾く','扉を開けて、隣の席をたたく'],
  ends:[
   ['たった八拍の返事','一音目で指が震えた。三音目で扉が開いた。八音目で、違う声がわたしの旋律を歌っていた。','次の二小節は白いままにした。明日も、同じ返事になるとは限らないから。'],
   ['おかえり、左手','「そこ、まだわたしの席？」。ミオはいつもの三倍くらい、小さな声で言った。','わたしは椅子を半分あけて答えた。トン、トン。二人のひじが、久しぶりにぶつかった。']]
 },
 {
  id:7,title:'ライバルの招待状',when:'第10話の夕暮れ',area:9,art:['chapter10',0,0,2,1],
  intro:['ソルとセレナには、いつか絶対に勝つ。そう決めたわたし、ミオの下駄箱に、一通の挑戦状が届いた。','「七人が座ったあと、ひとつ空いてる席はどこ？」。差出人の名前はない。','ルオの字だ。あの子、わたしと勝負したいなら、直接言えばいいのに。','扉の向こうで椅子が鳴る。ポケットの中を探った。さっきまであった青いしおりも、ない。'],
  goal:'ルオがわたしに見つけてほしい席は？',
  clues:[['扉の小窓','室内の名札は七枚。窓の手前の机には、名札の代わりに青い紙の端が見える。'],['しおり','扉のすき間に、なくしたと思った青いしおりが半分だけ挟まってる。切れ目が、挑戦状の下のぎざぎざとぴったり。'],['招待状の裏','斜めにすると筆圧が残っている。「となりなら、次の謎も同じ速さで見つけられるよね」']],
  prompt:'青い紙は、何を置く代わり？',options:['わたしの席を示す名札','勝負の残り時間','七人の得点表'],correct:0,
  hint:'窓から見える名札は七つ。ほかに一つだけ、わたしにしかわからない目印がある。',
  turn:'窓の手前。ルオの隣。あの子ったら、口で言えないから、こんな回りくどいことを。……人のこと言えないか。',
  choices:['「謎、解けたよ！」と飛び込む','こっそり返事の挑戦状を書く'],
  ends:[
   ['次は出題係','「正解！」ルオの声が裏返った。見学の一年生が、こらえきれずに笑った。','わたしも笑って、席を半分あけた。「次はこっち。あなたが解く番だよ」'],
   ['青いしおりを半分こ','「この先、わたしが何度勝っても、ずっと隣にいる人は誰でしょう？」','ルオは答えの代わりに、しおりを二つに切った。わたしたちの手帳に、今日から同じ色の目印がある。']]
 }
];
function sideUnlocked(){
 const clear=slots.some(i=>{const r=read(i);return r&&!r.error&&((r.stage==='final'&&r.results?.length>=10)||(r.round>1&&new Set((r.album||[]).map(a=>a.c)).size>=10))});
 try{if(clear)localStorage.setItem(sideKey+'open','1');return clear||localStorage.getItem(sideKey+'open')==='1'}catch{return clear}
}
function sideRead(i){
 try{const save=JSON.parse(localStorage.getItem(sideKey+i));if(save?.id===i&&Array.isArray(save.seen)&&Array.isArray(save.ends))return save}catch{}
 return {id:i,phase:'intro',page:0,ends:[],seen:[]};
}
function sideList(){
 if(!sideUnlocked())return;
 pop.close();sideGame=null;view='another';
 draw(locationArt(11),`<div class="top">${chip('leaveSide',g?'終章へ':'タイトルへ','home')}${soundButton()}</div><div class="panel paper arrive"><div class="over">ANOTHER STORY</div><h2>もうひとつの放課後</h2><p class="note">あの日の謎を、別の誰かの席から。短編ごとに自動保存します。</p><br><div class="list">${perspectives.map((story,i)=>{
 const s=sideRead(i);return bt('side:'+i,face(story.id)+`<span><b>${cast[story.id]}　／　${story.title}</b><small>${story.when}　◆　結末 ${s.ends.length} / 2　${s.phase==='end'?'読了':s.page||s.phase!=='intro'?'つづきから':'未読'}</small></span>`,'','item')
 }).join('')}</div></div>`);
 warm('side','chapter1','chapter10');
}
function sideCommit(changes={}){
 Object.assign(sideGame,changes);
 try{localStorage.setItem(sideKey+sideGame.id,JSON.stringify(sideGame))}catch{toast('このブラウザでは保存できません。')}
 pop.close();sideView();
}
function sideView(){
 const s=sideGame,d=perspectives[s.id],art=d.art,phase=s.phase;
 const top=`<div class="top"><span class="label">${cast[d.id]}の視点</span><div class="row">${chip('sideList','短編一覧')}${soundButton()}</div></div>`;
 const seen=d.clues.map(([name,txt],i)=>bt('sideFind:'+i,(s.seen.includes(i)?'✓ ':'')+name,'lens','chip')).join('');
 if(phase==='investigate'||phase==='deduce'){
  const solve=phase==='deduce';
  draw(locationArt(d.area),top+`<div class="panel paper sideQuiz"><h2>${d.title}</h2><p class="leadline">${solve?d.prompt:d.goal}</p>
  <div class="actions">${seen}</div><br>
  ${solve?`<div class="list">${d.options.map((x,i)=>bt('sideAnswer:'+i,x,'','item')).join('')}</div>`:gold('sideSolve',s.seen.length===3?'推理する':'調べた場所　'+s.seen.length+' / 3','play',s.seen.length!==3)}</div>`);
  orchestra.score('mystery');return
 }
 const intro=phase==='intro',end=phase==='end',decide=phase==='choose',story=d.ends[s.choice];
 const pic=still(art[0],art[intro?s.page<2?1:2:s.choice===1?4:3]);
 const body=intro?d.intro[s.page]:decide?d.turn:story[s.page+1];
 const actions=decide?d.choices.map((x,i)=>gold('sidePick:'+i,x)).join(''):end&&s.page===1?bt('sideAgain','もう一度')+gold('sideList','短編一覧へ','book'):gold('sideNext',intro&&s.page===d.intro.length-1?'調べに行く':'次へ','play');
 draw(pic,top+`<div class="novel"><div class="spread"><b>${d.title}</b><span>${end?story[0]:d.when}</span></div><div class="line paper">${face(d.id)}<span><b>${cast[d.id]}</b>${body}</span></div><div class="actions">${actions}</div></div>`,'storyScene');
 orchestra.score(end?'friends':decide?'trial':'sunset');
}
function anotherAct(a,i){
 if(a==='another'){sideList();return true}
 if(view!=='another')return false;
 const s=sideGame,d=perspectives[s?.id];
 switch(a){
 case 'leaveSide':sideGame=null;g?render():title();break;
 case 'side':sideGame=sideRead(i);sideView();break;
 case 'sideList':sideList();break;
 case 'sideNext':if(s.phase==='intro'&&s.page===d.intro.length-1)sideCommit({phase:'investigate',page:0});else sideCommit({page:s.page+1});break;
 case 'sideFind':if(!s.seen.includes(i)){s.seen.push(i);sideCommit();orchestra.cue('clue')}modal(d.clues[i][0],`<p class="leadline">${d.clues[i][1]}</p><div class="actions">${gold('close','戻る')}</div>`);break;
 case 'sideSolve':sideCommit({phase:'deduce'});break;
 case 'sideAnswer':if(i!==d.correct){orchestra.cue('alert');modal('もう一度、思い出そう',`<p class="leadline">${d.hint}</p><div class="actions">${gold('close','考え直す')}</div>`)}else{sideCommit({phase:'choose'});orchestra.cue('clue')}break;
 case 'sidePick':sideCommit({choice:i,phase:'end',page:0,ends:[...new Set([...s.ends,i])]});orchestra.cue('warm');break;
 case 'sideAgain':sideCommit({phase:'intro',page:0,choice:null,seen:[]});break;
 }
 return true;
}
if(typeof module!=='undefined')module.exports={perspectives};
