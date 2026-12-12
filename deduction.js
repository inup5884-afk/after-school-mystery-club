"use strict";
// Each entry is a causal sequence followed by two incompatible hypotheses.
// The order shown to the player is independently shuffled, then saved once.
const timelines=[
 [
  ['札を混ぜ直して台に置く','一番下の色が鏡を通って小窓に映る','十秒後、同じ札を引き抜く','札の順を紙の帯に合わせる','台の照明で白い札を染める'],
  ['色の帯を見て札の順をそろえる','つまみを回して次の色を見せる','検証で二枚の順を替えると外れる','光が白紙の両面を照らす','一番下の札を混ぜても必ず当たる'],
  ['実演用の白い札を六枚重ねる','時計の小窓の電球が光る','十秒後、台の光で札に色がつく','札の片面だけに色を印刷する','光の外に出しても青いまま残る']
 ],
 [
  ['相談者の名前を議事録に書き込む','机のメモから白い表紙を破る','署名のある紙の手前に白紙を入れる','白い表紙に承認印を押す','付箋を十三番に移す'],
  ['四時十二分、十二番の付箋が写る','十二番の糊を残して付箋をはがす','隣の未使用ポケットに付箋を貼る','撮影した時点で十三番に印がある','署名済みの紙を十三番に移す'],
  ['窓から当番机に水が垂れる','白い糸の原本を袋に入れて棚へ運ぶ','赤い糸の見本を机に置く','机で白い糸の原本を開いて読む','練習用だけを防水袋に入れる']
 ],
 [
  ['青いベンチの絵に合言葉が残る','一年生が相談箱に手紙を入れる','当番の０３がその場で二行を打つ','朝、音声ファイルを予約する','放送前に星の封を切る'],
  ['朝八時、昔の音源を予約する','四時に一年生が手紙を入れる','鈴が二度鳴り、七秒の予告が流れる','手紙の投函後に音声を登録する','四時半に新しい原稿を打ち込む'],
  ['去年、写真の裏に二行が書かれる','四時に相談箱へ手紙が届く','写真の文字を下にして機械に読ませる','放送直前に相談箱を開く','七秒の予告を朝に予約する']
 ],
 [
  ['八つの印と署名が写真に残る','撮った写真に写った名前に気づく','名札用の紙でガラスの外を覆う','布を外すと、印まで隠れている','額の裏を開けて署名を消す','額の内側に紙の角を押し込む'],
  ['八つの印を記念撮影する','予行練習で撮影灯が点く','正面から見ると八つ目が白く光る','横へ一歩動くと白い四角がずれる','予行練習の間、照明を切る','ガラスについた糊を拭き取る'],
  ['撮影の時点で台紙の角が破れている','補修のために赤い帯を引く','台紙が下の枠の中に滑り込む','布の下から白い裏板だけが現れる','布を外した拍子に初めて角が破れる','ガラスの表に白い紙を貼る']
 ],
 [
  ['朝、予備の椅子をカーテンの裏に置く','最初の二脚だけが窓から見える','廊下で青いリボンを引く','三脚目が転がり、床に筋が残る','見学直前、廊下から椅子を運ぶ','同じ木の脚を三組そろえる'],
  ['部室に椅子を二脚置く','床の印まで衝立を回し、鈴を鳴らす','二人が呼ばれ、左右逆の傷を見つける','検証で一脚に布を掛けると二脚が青くなる','三脚目をカーテンの裏から引く','背の傷が二脚とも左に見える'],
  ['音楽室から台を一台借りる','台に背もたれを描いた厚紙を立てる','小窓の印から三脚に見える構図で撮る','横に動いて確かめると一線になる','小窓から半歩ずれても形は変わらない','三脚目の木の脚を床に固定する']
 ]
];
const sequenceFor=(c,v)=>timelines[c-5]?.[v];
function deal(size){
 const a=Array.from({length:size},(_,i)=>i);
 for(let i=size-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a;
}
function prepareSequence(){
 const rows=sequenceFor(g.c,g.v);
 if(!rows||g.rebuilt)return commit({stage:'reason',answers:[],edit:null});
 commit({stage:'timeline',chain:g.chain||[],mix:g.mix||deal(rows.length),miss:false});
}
function timeline(){
 const rows=sequenceFor(g.c,g.v),goal=rows.length-2;
 const list=g.chain.map((id,k)=>bt('removeEvent:'+id,`<b>${k+1}</b><span>${rows[id]}</span><span class="untie">外す</span>`,'','event filled')).join('');
 const blanks=Array.from({length:goal-g.chain.length},(_,i)=>`<div class="event blank"><b>${g.chain.length+i+1}</b>${i?'……':'次の出来事を選ぶ'}</div>`).join('');
 const pick=g.mix.filter(id=>!g.chain.includes(id)).map(id=>bt('placeEvent:'+id,rows[id],'','event possible',g.chain.length>=goal)).join('');
 draw(pics[g.c],header('時系列推理')+`<section class="paper panel timeline">
 <div class="over">RECONSTRUCTION　／　第${g.c+1}話</div><h2>何が、どの順で起きた？</h2>
 <p class="note">${rows.length}枚から${goal}枚を選び、古い順に並べよう。証拠と合わない仮説が2枚あるよ。</p>
 <div class="columns"><div><h3>事件の流れ　${g.chain.length} / ${goal}</h3>${list+blanks}</div><div><h3>残った仮説</h3>${pick}</div></div>
 ${g.miss?`<p class="wine">${g.chain.some(id=>id>=goal)?'手帳の記録と両立しない仮説が混じっているよ。':'選んだ出来事は合っているよ。原因が結果より後になっていないかな？'}</p>`:''}
 <div class="actions">${bt('undoEvent','一つ戻す','','btn',!g.chain.length)}${chip('book','手帳','book')}${gold('checkOrder','順番を確かめる','lens',g.chain.length!==goal)}</div>
 </section>`);
}
function checkOrder(){
 const len=sequenceFor(g.c,g.v).length-2;
 if(g.chain.length===len&&g.chain.every((n,i)=>n===i)){
  orchestra.cue('clue');commit({stage:'reason',rebuilt:true,answers:[],edit:null});toast('時系列がつながった！　手帳に記録しました');
 }else{orchestra.cue('alert');commit({miss:true})}
}
function matchProof(w=0,item=null){
 const v=variant(),ids=current().ids;
 const tabs=ids.map((id,i)=>bt('statement:'+i,cast[id],'','slip'+(i===w?' selected':''))).join('');
 const scraps=v.facts.map(([title],i)=>bt('inspect:'+i,title,'','slip'+(i===item?' selected':''))).join('');
 modal('証言と証拠を照合',`<div class="juxtapose" data-w="${w}" data-item="${item??-1}">
 <div class="over">証言　／　${cast[anchor()]}の話を検証中</div><div class="slips">${tabs}</div>
 <div class="item">${face(ids[w])}<span>「${v.say[w]}」</span></div>
 <div class="over">証拠　／　選んで内容を読む</div><div class="slips">${scraps}</div>
 <div class="item excerpt">${item===null?'食い違う点を見つけよう。確認中は何度でも切り替えられます。':v.facts[item][1]}</div>
 <div class="actions">${w===0?bt('detail','詳しく聞く')+gold('proof:'+item,'この証拠を提示','lens',item===null):gold('statement:0',cast[anchor()]+'の証言に戻る')}</div></div>`);
}
function revision(){
 return [
 ['あの日の雑音、もう一度ちゃんと聴いてみて。ミオが帰ってしまう気がして、言い出せなかった。','鍵盤が動いたのは本当だよ。あの子の最後のチャンスだったから、黙っていたの。','あっ、見ていたのは向かいの窓の反射だ。言い切っちゃったのが恥ずかしくて。'],
 ['貼ったよ。あの棚の前で、誰かが立ち止まるのをずっと待ってた。','紙は一枚だけじゃない。あの子が自分で話すまでは、黙っている約束だったの。','暗いところでも、試したら字が出た。返すのを忘れたのは、わたしなのに。'],
 ['鏡の数は隠していたわ。昨日みんなが何を見たのか、確かめてもらいたかった。','糸を渡したのは私よ。あの子が初めて舞台に立つ日だったから。','幕のことを知っていたわ。二人だけでお別れする時間がほしいって、頼まれたの。'] ,
 ['撮ったよ。この一枚に、みんなの顔がやっとそろったんだ。','紙は溶けるよ。明日を楽しみにしてる子たちに、種明かしなんてできなくて。','五時にも光ったよ。でも、その理由は、あの子の口から聞いてほしい。'],
 ['底板はないよ。まだ名前を呼ばれていない仲間がいるんだ。','車輪は通ったよ。弟がひとりで責められると思ったら、つい……。','俺が見ていたのは外枠か！　中まで動かないって勝手に決めつけてた。'],
 ['下からなら見えるよ。弟に見せるまでは、内緒にしたかったんだ。','まだテープがある……。僕、今日こそ謝るつもりだったのに。','めくったから色がついたと思ってた。また去年と同じ勘違いをしたのかな。'],
 ['表紙は破った。僕がうっかり書いた一行を、みんなに聞かせるわけにはいかなかった。','写真のときは十二番だったよ。あの子だけ悪者にしたくなかったんだ。','白い糸は、雷が鳴る前に見たんだ。今も同じだと思い込んでた。'],
 ['キーボードの音、したよ。あの二行だけで、明日も会えると思ったのに。','中止なんて嘘。今朝、わたしも懐かしい鈴の音を聴いたよ。','箱は開けてないの。わたしのせいにすれば、誰も疑わなくて済むと思った。'],
 ['何もないなんて嘘。あの子がやっと書けた名前、守るって約束したんだ。','ライトはついてた。印の秘密を一緒に見つけて、あの子を驚かせたくて。','すき間に赤い帯が消えたの。わたしが壊したのかと思って……。'],
 ['車輪があるの、知ってた。ほんとはただ、向かいに座ってほしかったの。','光る面はあるわ。見学の子を笑顔にしたくて、ずっと準備してたんだよ。','譜面台は届いたわ。あの子の「ありがとう」、本人の声で聞いてあげて。']
 ][g.c][g.v];
}
if(typeof module!=='undefined')module.exports={sequenceFor,deal};
