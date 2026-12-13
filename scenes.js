"use strict";
// Illustrated sequences. Coordinates are cells within a borderless art sheet.
function frame(file,n,cl='still'){
 return `<div class="${cl}" style="background-image:url(assets/${file}.jpg);background-position:${n%2*100}% ${Math.floor(n/2)*100}%"></div>`;
}
const still=(file,n)=>'@'+file+'/'+n;
const locationArt=c=>still('area'+Math.floor(c/4),c%4);
function unpack(pic,cl){
 const [file,index]=pic.slice(1).split('/');
 return frame(file,Number(index),cl);
}
function sceneFor(lines){
 const p=g.page;
 if(g.stage==='prologue')return still('chapter0',p<2?0:p<5?1:2);
 if(g.stage==='founding')return still('chapter0',p<4?2:3);
 if(g.stage==='after'&&p>=lines.length-2)return still('chapter'+(g.c+1),1+g.v);
 if(g.stage==='intro'&&p>0){
  const reveal=lines.findIndex(l=>l[2]);
  if(p>=reveal&&p<=reveal+2)return still('chapter'+(g.c+1),0);
 }
}
const prefetched=new Map();
function warm(...files){
 if(navigator.connection?.saveData)return;
 for(const f of files){
  if(!f||prefetched.has(f))continue;
  const im=new Image();im.decoding='async';im.src='assets/'+f+'.jpg';
  im.onerror=()=>prefetched.delete(f);
  prefetched.set(f,im);
  if(prefetched.size>14)prefetched.delete(prefetched.keys().next().value);
 }
}
function preload(){
 if(!g){warm('room','solo','duo');return}
 const c=g.c;
 if(['prologue','founding','first'].includes(g.stage)){warm('chapter0','duoFinal','key0');return}
 if(['final','hub'].includes(g.stage)){warm('key'+Math.floor(c/2),'chapter'+(c+1));return}
 if(['intro','brief'].includes(g.stage))warm('chapter'+(c+1),c<3?pics[c]:'field'+Math.floor((c-3)/4),'panel'+c);
 if(g.stage==='explore')warm('area'+Math.floor(c/4),'panel'+c,'duel0','duel'+(1+Math.floor(c/2)));
 if(g.stage==='battle'&&c===6)warm('hall0','hall1');
}
function expandStill(pic,title,back='close'){
 modal(title,`<div class="keyPrint">${unpack(pic)}</div><div class="actions">${gold(back,back==='close'?'戻る':'図鑑に戻る')}</div>`);
}
function viewGallery(c){
 const visited=g.album.filter(row=>row.c===c&&row.end!=='BAD').map(row=>row.v);
 modal(`第${c+1}話　${ep[c]}`,`<div class="keyPrint">${chapterImage(c)}</div>
 <div class="snapshots">${cases[c].variants.map((v,i)=>visited.includes(i)?
 bt('memory:'+(c*3+i),frame('chapter'+(c+1),i+1,'shot')+v.title,'','reminisce'):
 '<span class="unknown">未解決</span>').join('')}</div>
 <div class="actions">${bt('album','図鑑に戻る','book')}${gold('close','閉じる')}</div>`);
}
function viewEnding(id){
 const c=Math.floor(id/3),i=id%3,v=cases[c].variants[i];
 if(!g.album.some(row=>row.c===c&&row.v===i&&row.end!=='BAD'))return;
 modal(v.title,`<div class="keyPrint">${frame('chapter'+(c+1),i+1)}</div><p class="note">${v.scene}</p><div class="actions">${gold('art:'+c,'挿絵一覧へ')}</div>`);
}
function expression(sheet,row,expression,css){
 return `<div class="challenger ${css}"><i style="background-image:url(assets/duel${sheet}.jpg);background-position:${expression*50}% ${row*100}%"></i></div>`;
}
function showdown(){
 const v=variant(),id=anchor(),push=!!g.objection,heard=g.heard&&!push,press=!!g.pressed&&!g.heard;
 const mode=push?'impactTurn':heard?'honest':press?'second':'';
 const player=expression(0,1-g.lead,heard?2:push?1:0,'heroic');
 const other=expression(1+Math.floor(g.c/2),g.c%2,heard?2:(push||press)?1:0,'accused');
 const reprise=g.method==='care';
 const tag=push?'反証':heard?'本音':press?'追加証言':'証言';
 const words=push?`「${v.facts[v.proof][0]}」を見て。${fieldCases[g.c].variants[g.v][4]}`:heard?revision():press?v.detail:v.say[0];
 const controls=push?gold('listen','返事を聞く','heart'):heard?g.c>=3&&reprise?gold('evidence','本音を証拠で確かめる','lens'):gold('reason',g.c===6&&!g.verdict?'公開審議へ':g.c>=5&&!g.rebuilt?'時系列を組み立てる':'推理に進む','play'):bt('detail',press?'証言に戻る':'詳しく聞く','book')+gold('evidence','証拠を照合','lens')+bt('empathy','共感する','heart');
 const whom=push?g.lead:id;
 draw(pics[g.c],header('証言対決')+`<section class="debate ${mode}">
 <div class="showFaces ${g.lead===1?'swap':''}">${player}${other}<div class="divide"></div>
 <div class="opNames"><span>${cast[g.lead]}</span><span>${cast[id]}</span></div>
 <strong class="shout">${push?'そこが矛盾だ！':heard?'話してくれて、ありがとう。':press?'もう少し、聞かせて。':''}</strong></div>
 <div class="quote"><div><b>${cast[whom]}</b><small>◆　${tag}</small></div><p>${words}</p></div>
 <div class="actions">${controls}</div>
 <div class="minor">${g.heard?'':chip('investigate','調査に戻る')+(g.c<3?chip('reason','今の情報で推理へ'):'')}</div></section>`,'dusk stand');
}
const hearingPoints=[
 ['十二番には白紙が一枚だけです。署名した紙を紛失したと認めてください。',1,'その白紙からはみ出しているのは、今日の承認印です。奥にもう一枚ある。','相談者の名前が載った可能性があります。どうやって決議だけを確認しますか？',['原本を全員に回す','先生だけが原本を確認し、名前を伏せて読む','名前ごと廊下に掲示する'],1,'必要なのは決議の確認ですね。名前を知る必要はありません。'],
 ['四時十二分から今まで、付箋の位置は十三番のままです。目印は動いていません。',0,'写真の黄色い付箋は十二番です。目印を移せば、別のページを開かせられる。','なら、今から原本を探します。最初に確かめるべき場所は？',['十三番の白紙の厚さ','昨日のファイルの表紙','糊の跡がある十二番の裏返しの紙'],2,'目印を信じすぎました。撮影時刻を記録した人に、お礼を言わなくては。'],
 ['机の青いファイルは白い糸で補修した原本です。色が同じなら、これが原本でしょう。',1,'机の背表紙は赤い糸です。中にあるのも、本物の決議ではなく模擬会議の見本です。','見本だとしたら、雨でぬれる前にどこを調べますか？',['棚の奥の防水袋と白い補修糸','机の赤い糸を白に替える','窓辺にある当番日誌だけ'],0,'同じ色でも役目が違う。見本と原本の区別を確かめましょう。']
];
function hearing(){
 const [claim,,retort,ask,answers,,reply]=hearingPoints[g.v],n=g.hearingPage;
 const lines=[
 [0,'放課後の議場','午後四時四十二分。雨の音が議場を包む。シオンは当事者として証言席へ。生徒会は「雨やどり室」の許可を取り消す構えだ。'],
 [1,'議長　ユズ','五時までに決議を確かめられなければ、明日は部屋を開けません。書記のアオイ、記録を読んでください。'],
 [2,'生徒会書記　アオイ',claim],
 [4+g.lead,cast[g.lead],retort],
 [3,'アオイ','待って。私……見たつもりで、肝心なところを見ていなかった？'],
 [2,'アオイ',ask],
 [6,'アオイ',reply],
 [7,'議長　ユズ','取り消しの採決を止めます！　クラブの二人は、原本に何が起きたのか、順番を追って説明してください。']
 ];
 const [shot,name,line]=lines[n];
 draw(still('hall'+Math.floor(shot/4),shot%4),header('生徒会　公開審議')+`<div class="novel hearing"><div class="spread"><span>${n<3?'記録の検証':n<6?'クラブの反論':'再審議'}　／　${n+1} of 8</span>${chip('hideArt','挿絵を見る')}</div>
 <div class="line paper"><span><b>${name}</b>${line}</span></div>
 <div class="actions">${gold('floor',n===2?'反証を選ぶ':n===5?'確認方法を選ぶ':n===7?'時系列を示す':'次へ',n===2?'lens':'play')}</div></div>`,'storyScene');
}
function floorChoice(){
 const n=g.hearingPage;
 if(n===7){g.verdict=true;prepareSequence();return}
 if(n!==2&&n!==5){if(n===6)orchestra.cue('join');commit({hearingPage:n+1});return}
 const pt=hearingPoints[g.v],items=n===2?variant().facts:pt[4].map(s=>[s,'']);
 modal(n===2?'この主張を覆す証拠は？':'クラブからの提案',`<p class="leadline">${pt[n===2?0:3]}</p><div class="list">${g.orders[n===2?1:2].map(i=>bt('raise:'+i,`<span><b>${items[i][0]}</b>${items[i][1]}</span>`,'','item')).join('')}</div>`);
}
function raise(i){
 const n=g.hearingPage,pt=hearingPoints[g.v];
 if(pt[n===2?1:5]!==i){
  orchestra.cue('alert');
  modal('議長が手を挙げた',`<p class="leadline">ユズ「${n===2?'今の記録だけで、書記の言葉を否定できる？　目の前の紙と、いつの記録かを比べてみて。':'急いでも、原本と相談者の両方を守りたいの。今確かめたいことだけを、もう一度考えて。'}」</p><div class="actions">${bt('book','手帳')}${gold('floor','もう一度選ぶ')}</div>`);return
 }
 orchestra.cue(n===2?'clash':'warm');commit({hearingPage:n+1});
}
function extraLocations(){
 const data=fieldCases[g.c],f=data.variants[g.v],viewed=g.inspected||[],target=current().ids[f[1]];
 draw(locationArt(g.c),header(data.map)+`<section class="search excursion" style="--place:${areaPosition(g.c)}">
 <div class="task">${!viewed.includes(0)?'周りを調べて、新しい手がかりを探そう。':g.followed?'新しい証言を手帳に記録した。':cast[target]+'に見つけたものを見せよう。'}</div>
 ${data.objects.map((object,i)=>bt('checkSpot:'+i,(viewed.includes(i)?'✓ ':'')+object,'lens','spot '+(viewed.includes(i)?'found':''))).join('')}</section>
 <div class="actions travel">${bt('returnField','現場へ戻る')}${viewed.includes(0)?gold('trace',cast[target]+'に聞く','heart'):''}</div>`,'field');
}
function areaPosition(i){
 return `url(assets/area${Math.floor(i/4)}.jpg) ${i%2*100}% ${Math.floor(i%4/2)*100}% /200% 200%`
}
function checkSpot(i){
 const data=fieldCases[g.c],trail=data.variants[g.v];
 if(!g.inspected?.includes(i)){orchestra.cue('clue');commit({inspected:[...(g.inspected||[]),i]})}
 modal(data.objects[i],`<p class="leadline">${i?data.note:trail[0]}</p><div class="actions">${bt('close','周りを調べる')}${i?'':gold('trace',cast[current().ids[trail[1]]]+'に聞く','heart')}</div>`);
}
function questions(){
 const i=g.witness,q=fieldCases[g.c],track=q.variants[g.v];
 const follow=g.inspected?.includes(0)&&track[1]===i;
 return `<div class="list followups">${bt('interview:0',(g.personal?.includes(i)?'✓ ':'')+q.voices[i][0],'heart','item')}${follow?bt('interview:1',(g.followed?'✓ ':'')+track[2],'lens','item'):''}</div>`;
}
function questionScreen(){
 const data=fieldCases[g.c],i=g.witness,id=current().ids[i],trace=g.topic===1;
 const [question,answer]=trace?data.variants[g.v].slice(2,4):data.voices[i];
 draw(g.outside?locationArt(g.c):pics[g.c],header('聞き込み　'+cast[id])+`<section class="interview">
 <div class="portrait" style="${artwork(id)}"></div><div class="answerbox">
 <div class="request">${cast[g.lead]}「${question}」</div>
 <div class="paper arrive"><div class="over">${trace?'再証言　／　'+data.map:'ふたりの話'}</div><h2>${cast[id]}</h2>
 <p class="leadline">${answer}</p><div class="actions">${g.outside?bt('move','周りを調べる'):bt('questionBack','聞き込みに戻る')}${g.outside&&!g.asked.includes(i)?gold('ask:'+i,'最初の証言も聞く','book'):gold('returnField','手帳に記録して戻る','book')}</div></div></div></section>`);
}
function recordQuestion(topic,i=g.witness,outside=false){
 const asked=outside?g.asked:[...new Set([...g.asked,i])];
 const personal=[...new Set([...(g.personal||[]),...(topic?[]:[i])])];
 orchestra.cue('clue');commit({stage:'question',topic,witness:i,personal,asked,followed:g.followed||!!topic,outside});
}
function extraNotes(){
 const q=fieldCases[g.c],trail=q.variants[g.v];
 return [...(g.inspected||[]).map(i=>[q.map+'　／　'+q.objects[i],i?q.note:trail[0]]),
 ...(g.followed?[[cast[current().ids[trail[1]]]+'の再証言',trail[3]]]:[]),...(g.personal||[]).map(i=>[cast[current().ids[i]]+'　／　'+q.voices[i][0],q.voices[i][1]])];
}
// Each conversation recalls a truth that was actually solved on this run.
const keepsakes=[
 ['古い鉛筆、まだ捨ててないの。あれが転がったら、また二人で笑える気がする。','体験会の日、椅子が足りなくなったの。あんなにうれしい立ち見、初めて。','あれから、準備室で見本曲が止まると、誰かが必ず最後の音を弾くんだ。'],
 ['借り手がついた本の貸出カード、一番上の名前だけはずっと覚えていたいな。','歌詞の二番を考える会、今じゃ歌う人より作詞する人のほうが多いの。','しおりは返したよ。中の手紙は、未来のあの子だけが読めばいいものね。'],
 ['今は鏡を二枚使って、違う角度から見た舞台の絵を描いてるの。','弟さん、誰かが遅れると自分から代役になってくれるんだって。','あの最後のお辞儀。拍手の音だけなら、ここで目を閉じても思い出せるわ。'],
 ['焼き増しを頼まれたよ。俺が写真に入った日付まで、みんな覚えてるんだ。','白猫、笑ってるほうの絵を飾ったんだ。雨が降ると前の顔も少し透ける。','開幕の合図、来年も光でやるんだって。遠くからも、誰にでもわかるから。'],
 ['補欠って言葉を使うの、ちょっとためらうんだ。俺を強くした相手が全員そこにいたからさ。','今度の通路は、リオが最初に車いすの子と一緒に設計するってさ。','背の順で台の高さを変えるって案、先生が来年の予定に書いてくれたんだ。'],
 ['弟が新しい手品を考えてきた。見破れなくて悔しい……でも、ちょっと誇らしいよ。','日誌の空白、次のページまで埋まったよ。今度の発明は二人で失敗する予定。','実験用に白い布を借りたんだ。今度は、光を変える前にみんなに見せる。'],
 ['次の議事録から、相談者の名前を書く欄をなくした。僕からの提案だよ。','練習と休憩で時間を分けたよ。最初は合奏の音を聞きながら、一緒に座布団を敷いた。','棚の見本と原本、今日は色の違う背表紙だよ。小さなことだけど、もう迷わない。'],
 ['パンを半分こしたら、今日もわたしのほうが大きかったの。今度こそ負けないんだから。','お昼の放送、鈴が鳴る前から校舎のあちこちで口ずさんでる子がいるんだよ。','落とし物は持ち主にだけわかる合図で。たとえば、ベンチの色だけ伝えることにしたの。'],
 ['八枚目の名前、本人が書きたい時まで待つよ。空欄だって、ちゃんとあの子の場所だもん。','写真のライトを消す係、わたしが引き受けた！　今度は全員に見えるか、先に聞くんだ。','補修したところ、こっそり猫の耳の形にしたんだ。あの子、もう気づいたかな。'],
 ['ミオの手帳にも同じリボンがあるの。勝負するたび、結び目が増えていくわ。','見学の子が鏡の仕掛けを一人で直したのよ。次の七不思議、私も解けないかもしれない。','先輩から、写真の返事が届いたわ。椅子の絵が、また一つ増えていたの。']
];
function chatWith(id,topic=false){
 const r=g.results.find(r=>r.end!=='BAD'&&castFor(r.c).includes(id));
 const standard=chats[id]||cases.find(c=>c.ids[0]===id)?.chat||closing[id];
 const name=cast[id];
 if(!r||!topic){
  modal(name+'と話す',`<div class="item">${face(id)}<span>${standard}</span></div>${r?`<div class="actions">${gold('remember:'+id,'あの事件のあと、どうなった？','heart')}</div>`:''}`);return
 }
 const reply=id===11?'兄ちゃんがまた俺のぶんまで話しちゃった？　次の式は二人で進行するって約束したよ。':id===13?'星の署名の横に、部員のみんなの印も描きたいな。あなたなら何にする？':keepsakes[r.c][r.v];
 modal(name+'の後日談',`<div class="over">第${r.c+1}話　／　${ep[r.c]}</div><div class="keyPrint">${frame('chapter'+(r.c+1),r.v+1)}</div><p class="leadline">${name}「${reply}」</p><div class="actions">${gold('close','部室へ戻る','home')}</div>`);
}
