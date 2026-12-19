"use strict";
const $=s=>document.querySelector(s), app=$('#app'), scene=$('#scene'), pop=$('#pop');
const cast=['ソル','セレナ','エトワール','ミシェル','アイリス','ノワール','レオ','ミオ','ルオ','フィオナ','レン','リオ','シオン','アルカ','スミレ'];
const ep=['誰もいない音楽室','図書室の黒い手紙','鏡の中のもう一人','呪われた文化祭','消えた優勝トロフィー','未来を告げる時計','消えた生徒会の記録','誰にも言えない秘密','八枚目の足あと','七不思議の最後の謎'], pics=['music','library','mirror','loc0','loc1','loc2','loc3','loc4','loc5','loc6'];
const icons={map:'<path d="M2 6l6-3 8 3 6-3v15l-6 3-8-3-6 3ZM8 3v15M16 6v15"/>',family:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3M12 14v3"/>',paw:'<g fill="currentColor" stroke="none"><ellipse cx="3.4" cy="10" rx="2.2" ry="3.1"/><ellipse cx="9" cy="6" rx="2.3" ry="3.1"/><ellipse cx="15" cy="6" rx="2.3" ry="3.1"/><ellipse cx="20.6" cy="10" rx="2.2" ry="3.1"/><path d="M4 17Q12 4 20 17C24 25 14 21 12 21S0 25 4 17Z"/></g>',lens:'<circle cx="14" cy="9.5" r="7.5"/><path d="m9 15-7 7m5-6 2 2M11 7q1-2 4-2"/>',book:'<path d="M2 4q6-2 10 1 4-3 10-1v16q-6-2-10 1-4-3-10-1ZM12 5v16"/>',play:'<path d="M6 3 20 12 6 21Z"/>',heart:'<path d="M12 21Q-1 12 3 6 7 1 12 7 17 1 21 6 25 12 12 21Z"/>',home:'<path d="m2 11 10-9 10 9M5 9v12h14V9M10 20v-7h4v7"/>',menu:'<path d="M3 5h18M3 12h18M3 19h18"/>',sound:'<path d="M4 9h4l5-5v16l-5-5H4ZM17 8q4 4 0 8M20 5q6 7 0 14"/>',mute:'<path d="M3 9h4l5-5v16l-5-5H3ZM16 9l6 6m0-6-6 6"/>'};
const icon=k=>k?`<svg class="ico" aria-hidden="true" viewBox="0 0 24 24">${icons[k]}</svg>`:'';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const face=n=>n===14?'<span class="face lead left sumire"></span>':n>=10?`<span class="face newer" style="background-position:${(n-10)%3*50}% ${n<13?0:100}%"></span>`:n<2?`<span class="face lead ${n?'left':''}" aria-hidden="true"></span>`:`<span class="face" aria-hidden="true" style="background-position:${[,,50,75,100,0,25,0,25,100][n]}% ${[5,6,9].includes(n)?100:0}%"></span>`;
const bt=(a,t,ic='',cl='btn',off=false)=>`<button type="button" class="${cl}" data-act="${a}" ${off?'disabled':''}>${icon(ic)}${t}</button>`;
const gold=(a,t,i,d)=>bt(a,t,i,'btn gold',d), chip=(a,t,i)=>bt(a,t,i,'chip');
const dots=()=>Array.from({length:18},(_,i)=>`<i class="glow" style="left:${(i*13)%96}%;top:${(i*87)%97}%;animation-delay:-${i*1.32}s"></i>`).join('');
function draw(pic,body,css='dusk'){
 Players.mount(null);
 scene.innerHTML='';scene.dataset.pic=pic||'';
 const track=view==='clubhouse'?'friends':view==='yard'?Yard.track():view==='chamber'?Chamber.track():view==='mentor'?Mentor.track():view==='rain'?Rain.track():view==='love'?Love.track():view==='play'&&g?.stage==='battle'&&!g.walk&&!g.under&&(!g.heard||g.verify)&&['counter','strike','answer'].includes(g.cross?.phase)?'pursuit':Burrow.active()?(g.cellar.victory?'friends':g.cellar.fight?(Cellar.enemy(g.cellar).boss?'moonrise':'trial'):'mystery'):!g||['prologue','first','founding','hub'].includes(g.stage)?'sunset':g.stage==='battle'&&g.heard&&!g.objection?'friends':['battle','timeline','reason','hearing'].includes(g.stage)?'trial':g.stage==='end'&&g.end==='BAD'?'mystery':['end','after','final'].includes(g.stage)?'friends':'mystery';
 orchestra.score(track);
 if(pic?.startsWith('@')){scene.innerHTML=unpack(pic);pic=null}
 if(pic?.startsWith('chapter')){scene.innerHTML=chapterImage(Number(pic.slice(7)));pic=null}
 if(pic?.startsWith('loc')){
  const id=Number(pic.slice(3)),i=id===8?7:id;
  scene.innerHTML=`<div class="env" style="background-image:url(assets/${id===8?'env2':'field'+Math.floor(i/4)}.jpg);background-position:${i%2*100}% ${Math.floor(i%4/2)*100}%"></div>`;pic=null
 }
 if(pic==='evening'){scene.style.backgroundImage='url(assets/evening.webp)'}else scene.style.backgroundImage=pic?`url(assets/${pic}.jpg)`:'none'; scene.className=css;
 app.innerHTML=body; window.scrollTo(0,0);preload();Family.sync();
}
function modal(title,body){
 pop.innerHTML=`<div class="spread"><h2 id="heading">${title}</h2><button class="close" data-act="close" aria-label="閉じる"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M4 4L14 14M14 4L4 14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></div>`+body;
 if(!pop.open)pop.showModal(); pop.scrollTop=0;
}
let toastTimer;
function toast(t){let el=$('#alert');el.textContent=t;el.className='show';clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.className='',3100)}
const tone=notes=>orchestra.phrase(notes||[587,880]);
const soundButton=()=>chip('sound','音量',orchestra.levels.some(n=>n>0)?'sound':'mute');
function mixer(){
 const names=['BGM','効果音'];
 modal('サウンド設定',orchestra.levels.map((v,i)=>`<label class="slider">${names[i]}<input type="range" data-volume="${i?'se':'bgm'}" value="${Math.round(v*100)}" min="0" max="100"><output>${Math.round(v*100)}%</output></label>`).join('')+`<p class="dim">最初の操作から音が流れます。設定はこのブラウザに保存します。</p><div class="actions">${bt('quiet','すべて消音')}${gold('close','決定')}</div>`);
}
document.addEventListener('input',e=>{
 const el=e.target;
 if(el.dataset.volume){orchestra.volume(el.dataset.volume,Number(el.value)/100);el.nextElementSibling.textContent=el.value+'%'}
});
document.addEventListener('change',e=>{if(e.target.dataset.volume==='se')orchestra.cue('clue')});
pop.addEventListener('close',()=>{
 if(view==='rain'&&pop.querySelector('[data-volume]'))Rain.syncCaptions();
});
let g=null,slot=-1,draft={lead:0,name:''},view='',pending=null;
const key=n=>'afterschool.mystery.v1.'+n, slots=[0,1,2];
function read(i){
 try{const data=localStorage.getItem(key(i));if(!data)return null;let v=JSON.parse(data);if(v.version!==1||typeof v.name!=='string'||!Array.isArray(v.members))throw Error();return v}catch{return {error:true}}
}
function save(){
 if(!g||slot<0)return false;
 try{g.time=Date.now();localStorage.setItem(key(slot),JSON.stringify(g));return true}catch{toast('保存できません。ブラウザの保存設定をご確認ください。');return false}
}
const RELEASE='2.3.0';
function chapterImage(i){
 return `<div class="chapterArt" style="background-image:url(assets/key${Math.floor(i/2)}.jpg);background-position:center ${i%2?'bottom':'top'}"></div>`;
}
function titleChapter(record){
 if(!record||['first','prologue','founding'].includes(record.stage))return -1;
 if(record.stage==='final'&&record.results?.length<ep.length)return record.results.length;
 return Number.isInteger(record.c)&&ep[record.c]?record.c:-1;
}
function title(){
 sideGame=null;view='title';g=null;slot=-1;
 const unlocked=sideUnlocked();
 const resume=slots.map(read).filter(r=>r&&!r.error).sort((a,b)=>b.time-a.time)[0];
 const c=titleChapter(resume);
 const caption=c<0?(resume?'序章　放課後の小さな謎':''):`第${c+1}話　${ep[c]}`;
 draw(c<0?'evening':'chapter'+c,`${dots()}<div class="titletools">${chip('clOpen','部室','home')}${chip('garden','中庭さんぽ','map')}${soundButton()}${chip('help','遊び方','book')}${chip('parents','保護者','family')}</div>
 <div class="homebox arrive"><div class="brand20"><div class="brandOver">AFTER SCHOOL MYSTERY CLUB</div><h1 class="wordmark"><span>${icon('paw')}放課後</span>ミステリー<span>クラブ${icon('lens')}</span></h1><p class="tag">謎を解くたび、仲間が増える。</p></div>
 <div class="homeMenu">${caption?`<div class="currentCase">${caption}</div>`:''}
 ${resume?gold('load','つづきから','book')+bt('new','本編を始める','paw'):gold('new','本編を始める','paw')+bt('load','つづきから','book','btn',true)}
 <div class="sideLine">番 外 編</div>
 ${bt('kittens','<i class="kitIcon"></i>猫の目探偵団 <small>'+Yard.caption()+'</small>','','btn sideEntry kitEntry')}
 ${bt('chamber','放課後審議室 <small>全９話</small>','book','btn sideEntry')}${bt('mentor','顧問の挑戦状 <small>全９話</small>','lens','btn sideEntry teachEntry')}
 ${unlocked?bt('another','アナザーストーリー','heart','chip'):''}</div></div>
 ${bt('version','本編 全10話　◆　Ver. '+RELEASE,'','colophon')}`,'home launch');
}
function releaseNotes(){
 modal('バージョン情報',`<div class="over">TEST PLAY　／　Ver. ${RELEASE}</div><h3>放課後ミステリークラブ</h3>
 <p class="leadline">全10話に各3通りの真相。登場人物と過ごした放課後を、事件図鑑に残せます。</p>
 <div class="list"><div class="item"><span><b>Ver. 2.3.0　／　動き出す放課後</b>中庭と学園マップで二人が歩き、ベルとふれあえます。タイトルの「部室」から模様替え、人物相関図、四季の謎や隠しイベント、12枚の写真帖を楽しめます。</span></div><div class="item"><span><b>Ver. 2.2.0　／　子猫の写真帳</b>猫の目探偵団の全５話を改稿。絵を調べて４つの手がかりを集め、音や光の仕掛けを解こう。相棒ごとの結末、写真帳、寄り道の小話と春の後日談を追加しました。本編では会話履歴から台詞を選んで読み直せます。</span></div><div class="item"><span><b>Ver. 2.1.0　／　猫の目探偵団と中庭さんぽ</b>青い首輪の子猫で遊ぶ特別編は全５話。中庭では生徒会との公開審議、怪盗の追跡、全国推理大会、仲間の相談、学園新聞、夜の七不思議とトキの記憶が待っています。</span></div><div class="item"><span><b>Ver. 2.0.0　／　二つの番外編</b>放課後審議室は全９話。事件の記録を開くと、読了した物語のテーマがわかります。顧問の挑戦状ではトキ先生と９番勝負。どの話からでも遊べます。</span></div><div class="item"><span><b>以前の特別編を遊んだ方へ</b>Ver. 1.8.0 の事件は「青い封筒の行方」、Ver. 1.9.0 の事件は「雨音の切れ目」から、同じブラウザで続きを遊べます。</span></div><div class="item"><span><b>Ver. 1.7.0　／　最後の拍手</b>学園と地下を小さなソルとセレナが歩きます。地下の通路でネズミとばったり！　勝負の後は移動を再開できます。装備の比較と大技の予告を強化。宝箱25個で秘密の後日談が開きます。</span></div><div class="item"><span><b>Ver. 1.6.1　／　金の宝箱</b>各階にひとつ、アクセサリーが入った金の宝箱を追加。武器と一緒に装備できます。クリアした階は「宝箱を探す」で再戦せずに探索できます。</span></div><div class="item"><span><b>Ver. 1.6.0　／　星降る庭の探検隊</b>地下が全５階に。部員とチームを組み、19種類のネズミに挑もう。階の主は第二形態に変身！　装備の特殊効果、呪文、専用曲を追加し、レベル上限を30に拡張しました。</span></div><div class="item"><span><b>Ver. 1.5.0　／　四季の学園マップ</b>部室や調査先から、六つの場所へ。生徒に話しかけて証言や後日談を聞き、中庭のスミレと四季の写真を集めよう。終章では好きな季節を歩けます。噴水の下には、ネズミたちの地下迷路が……？</span></div><div class="item"><span><b>Ver. 1.4.0　／　保護者の手帳</b>本編・短編のプレイ時間と進行履歴をこのブラウザに自動で記録。タイトルの「保護者」から日別・話別に確認できます。</span></div><div class="item"><span><b>Ver. 1.3.0　／　もうひとつの放課後</b>各話に追加の現場と聞き込み、真相ごとの一枚絵が登場。第7話では生徒会と公開審議へ。終章に着くと、別の人物で遊べる短編が開きます。</span></div><div class="item"><span><b>話ごとのタイトルイラスト</b>最後に保存した記録に合わせて絵が変わります。部室では次の話の絵になります。事件図鑑からも見返せます。</span></div>
 <div class="item"><span><b>証言と証拠の照合</b>証拠を選ぶと中身を確認できます。推理を伝える前に、選び直したい答えだけ修正できます。</span></div>
 <div class="item"><span><b>第6話からの時系列推理</b>手帳を頼りに出来事を並べましょう。第9話からは必要な手順も一つ増えます。</span></div></div>
 <div class="actions">${gold('close','閉じる')}</div>`);
}
function profile(){
 view='profile';
 draw('room',`<form class="panel paper center arrive" id="profile"><div class="over">AFTER SCHOOL MYSTERY CLUB</div>
 <h2>主人公を選ぼう</h2><p class="note">どちらを選んでも、二人でクラブを結成します。</p>
 <div class="pick">${[1,0].map(n=>`<button type="button" data-act="lead:${n}" aria-pressed="${n===draft.lead}">${face(n)}<b>${cast[n]}</b><small>${n?'相手の言葉をよく聴く':'細かな違いを見つける'}</small></button>`).join('')}</div>
 <label class="nameField">プレイヤー名<input id="name" required maxlength="12" autocomplete="off" placeholder="好きな名前を入力" value="${esc(draft.name)}"><small>12文字まで。部員手帳とセーブ画面に表示します。</small></label>
 <div class="actions">${bt('title','戻る')}<button class="btn gold" type="submit">${icon('book')}保存先を選ぶ</button></div>
 </form>`);
}
function locationText(r){if(r.under)return '地下'+((r.cellar?.floor??0)+1)+'階　'+Cellar.floor(r.cellar).name;if(r.walk&&['hub','final','explore','outpost'].includes(r.stage))return Campus.seasons[r.walk.season].name+'の学園マップ　'+(Campus.places[r.walk.node]||'噴水の小道');return ['prologue','first','founding'].includes(r.stage)?'序章　クラブ結成':r.stage==='final'?'終章　放課後の部室':r.stage==='hub'?'部室　次は第'+(r.c+1)+'話':`第${r.c+1}話　${ep[r.c]}`}
function showSlots(newGame){
 modal(newGame?'保存先を選ぶ':'つづきから',`<div class="list">${slots.map(i=>{
 const r=read(i);
 return bt(`${newGame?'create':'resume'}:${i}`,`<span>0${i+1}</span>${r&&!r.error?face(r.lead)+`<span><b>${esc(r.name)}　／　${cast[r.lead]}</b>${locationText(r)}<br><small>${new Date(r.time).toLocaleString('ja-JP')}</small></span>`:r?'<small>保存データを読み込めません</small>':'<span>空きデータ</span>'}`,'','item',r?.error||(!newGame&&!r));
 }).join('')}</div><p class="dim" style="margin-top:16px">遊んだ時間と進み具合もこのブラウザに自動保存します。「保護者」の画面で確認できます。別の端末とは同期しません。</p>`);
}
function create(i,allow=false){
 if(read(i)&&!allow){modal('上書きの確認',`記録 0${i+1} を上書きすると、以前の進行と図鑑は戻せません。<div class="actions">${bt('choose','戻る')}${gold('overwrite:'+i,'上書きする')}</div>`);return}
 const f={version:1,name:draft.name,lead:draft.lead,members:[0,1],friends:[],results:[],album:[],round:1,c:0,stage:'prologue',page:0,partner:null};
 g=f;slot=i;pop.close();if(!save()){g=null;slot=-1;return}tone();render();toast('記録 0'+(slot+1)+' に保存しました');
}
document.addEventListener('submit',e=>{
 if(e.target.id!=='profile')return;
 e.preventDefault();const el=$('#name');draft.name=el.value.trim();
 if(!draft.name){el.setCustomValidity('名前を入力してください');el.reportValidity();el.oninput=()=>el.setCustomValidity('');return}
 showSlots(true);
});
function common(action,i){
 switch(action){
 case 'version':releaseNotes();break;
 case 'parents':pop.close();Family.open();break;
 case 'title':pop.close();title();break;
 case 'help':modal('遊び方',`<div class="note"><b>１　主人公を選ぶ</b><p>あなたの名前で部員手帳を作ります。物語の中ではソルとセレナが、お互いを元の名前で呼びます。</p><br><b>２　調査と証言対決</b><p>光る印と人物を調べ、手帳で証言と証拠を比べよう。対決では三つの証言を左右に送り、気になる言葉を揺さぶって、証拠を示します。「共感する」で相手の気持ちに寄り添うこともできます。第4話からは別の場所でも調査し、再証言を得てください。対決では本音を聞いた後も証拠で裏づけます。第6話からは別の証拠で反論をくつがえし、出来事を古い順に並べてみよう。</p><br><b>３　推理と仲間</b><p>関わった人物、仕掛け、動機を推理します。話を最後まで聞くと、部員に誘う機会が生まれます。別の周では手がかりも変わります。</p><br><p>クリック・タップで操作。会話中は Enter キーかスペースキーでも進めます。画面を進めるたびに自動保存します。</p><br><b>４　プレイの記録</b><p>遊んだ時間、調査や対決などの進み具合をこのブラウザに記録します。「保護者」の画面で最近90日分を確認できます。名前や入力内容は活動ログに含めません。</p><br><b>５　学園を歩く</b><p>部室の「学園マップ」か調査中の「マップ」から出発。行き先を選ぶか、十字ボタン・矢印キー・WASDで歩きます。中庭のスミレを訪ねてみよう。</p><br><b>６　番外編を選ぶ</b><p>「放課後審議室」では事件を調べ、最後の提案で二人のその後を決めます。「顧問の挑戦状」ではトキ先生と知恵比べ。答えの根拠まで示せば勝利です。どちらも好きな話から遊べて、一話ずつ本編とは別に自動保存されます。</p><br><b>７　中庭さんぽと猫の目探偵団</b><p>タイトルからどちらも直接遊べます。中庭では光る肉球を追ってみよう。子猫の事件ではヒントに合う場所へ移動し、匂いや音、すき間を調べよう。「肉球メモ」でいつでも手がかりを読み返せます。</p><br><b>８　放課後の部室</b><p>タイトルの「部室」から、歩いている二人やベルを選んで話そう。「模様替え」で家具を置いたら、家具を調べると小さな事件が始まるかも。「写真帖」の空白のページには、お話が開く条件が書いてあります。部室と写真帖は全員共通です。相関図では本編の記録を切り替えられます。</p></div>`);break;
 case 'sound':mixer();break;
 case 'quiet':orchestra.volume('bgm',0);orchestra.volume('se',0);mixer();break;
 case 'new':draft={lead:0,name:''};profile();break;
 case 'lead':draft.name=$('#name').value;draft.lead=i;profile();break;
 case 'load':showSlots(false);break;
 case 'choose':showSlots(true);break;
 case 'create':case 'overwrite':create(i,action==='overwrite');break;
 case 'resume':{const r=read(i);if(!r||r.error)return;slot=i;g=r;pop.close();if(g.stage==='final'&&g.results.length<10){g.c=g.results.length;g.stage='hub'}if(g.stage==='intro'&&g.page>=intro().length)g.page=0;if(g.stage==='after'&&g.page>=afterLines().length)g.page=0;save();render();break}
 case 'close':pop.close();document.querySelectorAll('[data-act=sound]').forEach(el=>el.outerHTML=soundButton());break;
 default:return false;
 }return true;
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button[data-act]');if(!el||el.disabled)return;
 const [action,id]=el.dataset.act.split(':'),i=Number(id);
 if(view==='rain'&&action==='sound')Rain.clearSound();
 if(!['rainPlay','blListen','blMove'].includes(action))orchestra.cue(['next','further','claim'].includes(action)?'paper':'click');
 if(!common(action,i)&&!ClubRoom.act(action,i)&&!Yard.act(action,i)&&!Chamber.act(action,i)&&!Mentor.act(action,i)&&!Rain.act(action,i)&&!Love.act(action,i)&&!Cross.act(action,i)&&!anotherAct(action,i)&&g&&view==='play')act(action,i);
})

function prologue(){
 return [[null,'放課後。空き教室の扉に、赤い肉球の封ろうを押した手紙が挟まっていた。宛名はソルとセレナ。'],
 [g.lead,'「七つ目の不思議。ひとりで来ると、椅子がもう一脚増える部屋」。……誰がこんな手紙を？'],
 [null,'ドアの向こうで、重いものが床をこすった。','ガタンッ！'],
 [1,'ひゃっ！　……ソル、今、耳がぴんってなったよ。'],
 [0,'そっちだって。……開けるよ。いち、にの……'],
 [null,'昨日は一脚だった窓際の椅子が二脚に増えている。机には湯気の立つカップが二つ。窓の鍵は内側からかかっていた。','増えてる!?'],
 [1,'あれ、あのカップ……昨日、先生に貸したやつだ。まだ湯気が出てる。'],
 [0,'僕らは廊下でずっと話してた。誰も出ていない。窓ガラスに、ドアの陰からのぞく上履きが映ってる。'],
 [1,'わかったかも。椅子を運んだのはどこにいる？']];
}
function firstQuiz(){
 draw(still('chapter0',2),header('序章　ふたりの推理')+`<section class="paper panel"><div class="over">FIRST CLUE</div><h2>椅子を運んだ人は、どこに？</h2><p class="note">廊下に人影はなく、窓は内鍵付き。ガラスには上履きが映っている。</p><br><div class="list">${['窓から外へ出た','開けたドアの陰にいる','廊下に逃げた'].map((t,i)=>bt('first:'+i,t,'lens','item')).join('')}</div></section>`);
}
function founding(){return [[null,'「見つかったか」。扉の陰から先生が、三つ目のカップを持って出てきた。'],[0,'二脚とも、僕らのために？'],[null,'「二人とも別々に、放課後に謎を調べる場所がほしいって言いに来たろう？　七つ目の不思議は、二人で続きを考えてごらん」'],[1,'わたし、謎を解くのは好きだけど、誰かに聞いてもらえたの、初めてだよ。'],[0,'じゃあ明日からは、一番に僕に聞かせてよ。名前は……ミステリークラブで、どう？'],[14,'ふふ。偶然通りかかったら、もう部ができてる！　写真係のスミレです。二人の最初の記念写真、撮っていい？'],[1,'もちろん！　スミレ、これからも写真のことで頼っていいかな？'],[null,'並べた二つのカップが、ちん、と鳴った。最初の手紙は部員手帳の一ページ目に挟んだ。','クラブ結成！']]}
function reactionText(fx){
 if(!fx)return '';
 const gentle=/結成|入部|ありがとう|解決|解明|一緒/.test(fx);
 orchestra.cue(gentle?'join':fx.includes('ポーン')?'piano':'shock');
 return `<div class="impact ${gentle?'happy':''}" aria-live="polite"><strong>${fx}</strong><div>${[1,0].map(i=>`<span class="mini" style="--px:${(i===1?22.6:77.4)+(gentle?-10.6:0)}%"></span>`).join('')}</div></div>`;
}
function header(t){const map=['explore','outpost'].includes(g.stage)?chip('campMap','マップ','map'):'';return `<div class="top"><span class="label">${icon('paw')}${t}</span><div class="row">${map}${chip('book','手帳','book')}${chip('menu','メニュー','menu')}</div></div>`}
function story(lines,pic,t){
 const [id,line,fx]=lines[g.page],last=g.page===lines.length-1;
 pic=sceneFor(lines)||pic;
 const skip=g.stage==='prologue'?'推理へ':g.stage==='intro'?'依頼を確認':'場面を送る';
 draw(pic,header(t)+reactionText(fx)+`<div class="novel"><div class="spread"><div class="readPosition">${g.page?chip('readAt:'+(g.page-1),'‹ 前へ'):''}<span>${g.page+1} / ${lines.length}</span></div><div class="row">${pic.startsWith('@')?chip('hideArt','挿絵'):''}${chip('log','会話履歴')}${chip('skip',skip)}</div></div>
 <button class="line paper arrive" data-act="next">${Players.expression(id,line)}<span><b>${id==null?'放課後':cast[id]}</b>${line}</span><span class="advance">${last?'次へ':'▼'}</span></button></div>`,pic.startsWith('@')?'storyScene':'');
}
function forward(){
 switch(g.stage){
 case 'prologue':return commit({stage:'first',page:0});
 case 'founding':return commit({stage:'hub',page:0});
 case 'intro':return commit({stage:'brief',page:0});
 case 'after':return invitePrompt();
 }
}
function render(){
 view='play';
 if(Burrow.active())return Burrow.show();
 if(Walk.shown())return Walk.show();
 if(g.stage==='prologue')story(prologue(),g.page<2?'titleFinal':'room','序章　小さな謎');
 else gameView();
}
function commit(changes={}){$('#alert').className='';Object.assign(g,changes);save();pop.close();render()}
function act(a,i){
 if(a.startsWith('bur'))return Burrow.act(a,i);
 if(a.startsWith('camp'))return Walk.act(a,i);
 switch(a){
 case 'menu':modal('部員手帳',`<div class="item">${face(g.lead)}<span><b>${esc(g.name)}　／　${cast[g.lead]}</b>記録 0${slot+1}　${locationText(g)}</span></div><div class="actions">${soundButton()}${chip('help','遊び方')}${chip('album','事件図鑑')}${chip('clChart','相関図','heart')}${chip('version','Ver. '+RELEASE)}${chip('parents','保護者用管理','family')}</div><div class="actions">${bt('manual','今すぐ保存')}${gold('backhome','保存してタイトルへ','home')}</div>`);break;
 case 'manual':pop.close();if(save())toast('保存しました');break;
 case 'backhome':pop.close();if(save())title();break;
 case 'log':{
  const lines=getLines();
  modal('会話履歴',`<p class="dim">読み返したい台詞を選ぶと、その場面に戻ります。</p><div class="readHistory">${lines.slice(0,g.page+1).map(([id,l],j)=>bt('readAt:'+j,`<b>${j+1}　${cast[id]||'放課後'}</b>${l}`,'','historyLine'+(j===g.page?' current':''))).join('')}</div>`);
  pop.scrollTop=pop.scrollHeight;
  break;
 }
 case 'readAt':if(Number.isInteger(i)&&i>=0&&i<=g.page)commit({page:i});break;
 case 'skip':case 'next':if(a==='next'&&g.page<getLines().length-1)commit({page:g.page+1});else forward();break;
 default:gameAct(a,i);
 }
}
function getLines(){return g.stage==='prologue'?prologue():g.stage==='founding'?founding():g.stage==='after'?afterLines():intro()}
document.addEventListener('keydown',e=>{
 if(e.key==='ArrowLeft'&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.repeat&&!Family.visible()&&!pop.open){
  const back=$('.readPosition button,[data-act=blPrev],[data-act=clPrev]');
  if(back){e.preventDefault();back.click();return}
 }
 if(Walk.shown()||Family.visible()||!['Enter',' '].includes(e.key)||e.repeat||pop.open||document.activeElement!==document.body)return;
 const advance=$('[data-act=next],[data-act=sideNext],[data-act=further],[data-act=listen],[data-act=floor],[data-act=xNext],[data-act=loveNext],[data-act=rainNext],[data-act=ygNext],[data-act=blNext],[data-act=clNext],[data-act=dcNext],[data-act=mtNext],.finishLetter .btn[data-act^="mtPage:"]');
 if(advance){e.preventDefault();advance.click()}
});
title();
if(location.hash==='#parents')Family.open();
else if(location.hash==='#love')Chamber.open(2);
else if(location.hash==='#rain')Chamber.open(7);
else if(location.hash==='#chamber')Chamber.shelf();
else if(/^#file[1-9]$/.test(location.hash))Chamber.open(Number(location.hash.at(-1)));
else if(location.hash==='#mentor')Mentor.shelf();
else if(location.hash==='#garden')Yard.start();
else if(location.hash==='#cat')Yard.act('kittens');

const current=()=>cases[g.c], variant=()=>current().variants[g.v],anchor=()=>current().ids[0];
const skills=['観察','聞き取り','音の分析','記録の照合','矛盾の整理','聞き込み','現場検証','直感','状況整理','心情理解','機器の検証','足跡の確認','記録照会','実験'];
function castFor(c){return c===4?[6,11]:c===5?[10,13]:[cases[c].ids[0]]}
function members(){return [...g.members].sort((a,b)=>a===1?-1:b===1?1:a-b).map(n=>bt('chat:'+n,Players.expression(n,'',0)+`<span>${cast[n]}</span>`,'','person')).join('')}
function hub(final=false){
 if(final)sideUnlocked();
 const guests=g.results.filter(r=>!g.members.includes(cases[r.c].ids[0])&&(g.results.length>r.c+1||final));
 const count=g.members.length;
 const note=count===2?'机を寄せた小さな部室。カップはまだ二つ。':count<4?'机の上に調査ノートが一冊増えた。':count<8?'調査ボードに、みんなの集めた手がかりが並ぶ。':'お菓子にソファ、壁一面の思い出。机を寄せて、次の謎を待とう。';
 const ending=count<4?'扉の向こうで、ためらいがちに床が鳴る。二人は黙って、椅子を一つ空けた。':count<10?'「もう一脚、借りてこようよ」あの日と同じ音に、今度はみんなが笑い出した。':'「ソルも早く！」セルフタイマーの前でセレナが手を振る。あの日の二脚を囲むのは、'+count+'人の仲間と、これから誰かが座る一脚。';
 const photo=[2,3,4].every(n=>g.members.includes(n));
 const board=g.members.length===3?'<aside class="board">'+g.results.slice(0,3).map((r,i)=>'<img alt="" src="assets/'+pics[r.c]+'.jpg" style="rotate:'+(i%2?-6:4)+'deg">').join('')+'</aside>':'';
 draw(count>=8?'loc8':count>=4?'loc7':'room',board+header(final?'終章　記念の一枚':'ミステリークラブ')+dots()+`<section class="club arrive ${count>5?'many':''}"><div class="kicker">${g.round} 周目　／　部員 ${count} 人</div>
 <h2>${final?'放課後は、ここで。':`<small>第 ${g.c+1} 話</small>${ep[g.c]}`}</h2>
 <p>${final?ending:ClubRoom.description()||note}</p>
 <div class="people">${members()}</div><p class="hint">部員を選ぶと会話できます</p>
 <div class="campus">${chip('clOpen','部室で過ごす','home')}${chip('clChart','相関図','heart')}${chip('garden','中庭さんぽ','map')}${chip('chamber','放課後審議室','book')}${chip('mentor','顧問の挑戦状','lens')}${Cellar.allChests(g.cellar)?chip('burEncore:0','最後の拍手','book'):''}${g.starMedal?bt('burMedal',Burrow.portrait('medal')+'星祭りのメダル','','chip prizeChip'):''}${g.moonBell?bt('burPrize',Burrow.portrait('bell')+'月灯りの鈴','','chip prizeChip'):''}${chip('sumire','学園の友人　スミレ','heart')}</div>${photo?chip('photo','最初の５人の写真','paw'):''}${guests.length?chip('letters','届いた手紙　'+guests.length+'通','heart'):''}
 <div class="actions">${bt('campMap','学園マップ','map')}${final?bt('another','アナザーストーリー','heart')+bt('album','事件図鑑','book')+gold('loop','次の周へ','paw'):gold('depart','調査に出る','lens')}</div></section>`,'clubbg');
 ClubRoom.backdrop();
}
function supportMode(n){
 if([2,5,7,9].includes(n))return 0;
 if([4,8,10,13].includes(n))return 1;
 return 2;
}
function depart(){
 const allies=[...new Set([...g.members,...g.friends])].filter(n=>n>=2);
 if(!allies.length){begin(-1);return}
 const benefit=['対決前に追加の証言を聞ける','現場検証で仮説を一つ除外','証言を確かめる証拠を手帳に追加'];
 modal('一緒に調べる相手を選ぶ',`<p class="note">現場で相談すると、得意な方法で力を貸してくれます。二人だけでも全ての結末に進めます。</p><br><div class="list">${bt('party:-1','ソルとセレナだけで行く','','item')}${allies.map(n=>bt('party:'+n,face(n)+`<span><b>${cast[n]}　／　${skills[n]}${g.members.includes(n)?'':'　協力者'}</b>${benefit[supportMode(n)]}</span>`,'','item')).join('')}</div>`);
}
const shuffled=()=>{const a=[0,1,2];for(let i=2;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[j],a[i]]=[a[i],a[j]]}return a};
function begin(partner,retry=false){
 const v=retry?g.v:chooseTruth(g.c,g.album);
 tone([392,494,587,740]);
 commit({stage:'intro',walk:null,cross:null,verify:false,v,partner,page:0,got:[],asked:[],heard:false,method:'',answers:[],orders:[shuffled(),shuffled(),shuffled(),shuffled()],detail:false,hint:false,personal:[],inspected:[],followed:false,objection:false,pressed:false,verdict:false,mix:null,chain:[],rebuilt:false,edit:null,miss:false});
}
function intro(){
 const lines=[...current().lines];
 if(g.c===1&&g.members.includes(2))lines.push([0,'エトワール、今日は君にも聞きたい。部員同士でも、隠しごとはあるよね。']);
 if(g.c===9&&g.members.length>2)lines.unshift(...g.members.slice(2).map(n=>[n,closing[n]]));
 return lines;
}
const closing=['','','あの夕方と同じ音。椅子の脚が床をこすったんだ。','古い記録の余白、八つの印を集める場所がある。','印は八つ、怪談は七つ。余る一つを見落とさないで。','みんな、扉の向こうで待ってるよ。','机に隠れた跡も見た。あの日、ここにあったのは二脚だけだ。','勝負はおあずけ。今日だけは、そっちの探偵の味方だよ。','最後の一行、一緒に読もう。','誰かが部屋に入ってくるのを、ずっと待っていたんだね。','廊下側にも音が届く。中にいた人からの合図だったのかもな。','椅子を運ぶなら任せて！','許可は取った。今日は最終下校まで、この部屋が使えるよ。','封ろうの左右、現物を並べたら一目でわかるよ。'];
function brief(){
 const c=current();
 draw(pics[g.c],header('第'+(g.c+1)+'話　依頼')+`<section class="panel paper arrive"><div class="over">CASE ${String(g.c+1).padStart(2,'0')}　／　調査の目的</div><h2>${ep[g.c]}</h2><p class="leadline">${c.goal}</p><h3 class="wine">${c.mainQuestion}</h3><p class="note">現場の３か所を調べ、${c.ids.map(n=>cast[n]).join('、')}から話を聞こう。</p><div class="actions">${bt('againIntro','導入を読み直す')}${gold('investigate','調査を始める','lens')}</div></section>`);
}
function artwork(n){
 return `background-image:url(assets/panel${g.c}.jpg);background-position:${current().ids.indexOf(n)*50}% center;background-size:301% 100%`
}
function witness(){
 const cs=current(),v=variant(),i=g.witness,n=cs.ids[i],step=g.step;
 const line=[v.before[i],v.say[i],v.reaction[i]][step];
 draw(pics[g.c],header('聞き込み　'+cast[n])+`<section class="interview">
 <div class="portrait" style="${artwork(n)}"></div><div class="answerbox">
 <div class="request">${cs.mainQuestion}</div>
 <div class="paper arrive"><div class="over">${step===0?'聞き込み':step===1?'証　言':'気づいたこと'}　／　${step+1} of 3</div><h2>${step===2?face(g.lead)+' '+cast[g.lead]:cast[n]}</h2><p class="leadline">${line}</p>${step===2?questions():''}
 <div class="actions">${step>0?chip('stepBack','戻る'):''}${gold('further',step===2?'手帳に記録':'話を進める',step===2?'book':'play')}</div></div>
 </div></section>`);
}
function probe(){
 const v=variant(),p=v.probe;
 draw(pics[g.c],header('現場検証')+`<section class="panel paper arrive"><div class="over">手がかりをつなぐ</div><h2>${p[0]}</h2><br><div class="list">${g.orders[0].map(i=>bt('probe:'+i,(i===discarded()?'除外済み　':'')+p[1+i],'lens','item',i===discarded())).join('')}</div><div class="actions">${bt('investigate','現場に戻る')}${gold('book','証拠と証言を読む','book')}</div></section>`);
}
function compare(){
 const v=variant();draw(pics[g.c],header('対決の前に')+`<section class="panel paper arrive"><div class="over">検証成功</div><h2>つながった！</h2><p class="leadline">${v.probe[4]}</p><div class="item">${face(anchor())}<span><b>${cast[anchor()]}の証言</b>３つの発言を検証します。</span></div><p class="note">気になる証言を揺さぶって、食い違う証拠を同じ発言に提示しよう。何度質問しても説得力は減りません。</p><div class="actions">${bt('book','手帳を開く')}${gold('duel','証言対決へ')}</div></section>`);
}
function investigate(){
 const cs=current(),count=g.got.length+g.asked.length,finish=count===6,q=fieldCases[g.c];
 const must=g.c>=3&&!g.followed,ready=finish&&!must;
 const instruction=!finish?'現場３か所と３人の証言を集めよう':must?'別の場所で手がかりを探し、もう一度聞こう':'検証に進めます';
 draw(pics[g.c],header(`第${g.c+1}話　現場調査`)+`<section class="search case${g.c}" style="--place:${placeStyle(g.c)}"><div class="task">${cs.mainQuestion}　<span class="count">${count} / 6</span></div>
 ${cs.places.map(([t],i)=>bt('find:'+i,(g.got.includes(i)?'✓ ':'')+t,'lens','spot s'+i+(g.got.includes(i)?' found':''))).join('')}
 </section><footer class="console"><div class="people">${cs.ids.map((n,i)=>bt('ask:'+i,face(n)+`<span>${g.asked.includes(i)?'✓ ':''}${cast[n]}</span>`,'','person')).join('')}</div>
 <div class="center"><p class="hint">${instruction}</p>
 <div class="actions">${g.partner>=2?chip('assist',cast[g.partner]+'に相談','heart'):chip('sumireHint','写真を比べる','lens')}${bt('move',(g.followed?'✓ ':'')+q.map+'へ','','chip'+(must&&finish?' gold':''))}${gold('battle','検証へ','play',!ready)}</div></div></footer>`,'field');
 cs.places.forEach(([,x,y],i)=>{const el=$('.s'+i);el.style.cssText=`left:${x}%;top:${y}%;--x:${x}%;--y:${y}%`});
}
function look(i,talk){
 if(talk){commit({stage:'witness',witness:i,step:g.asked.includes(i)?2:0,outside:false});return}
 const v=variant(),[heading,txt]=v.facts[i];
 const bag=g.got;
 if(!bag.includes(i)){bag.push(i);tone();commit()}
 modal(heading,`<div class="item">${icon('lens')}<p>${txt}</p></div><div class="actions">${g.c===0&&i===2?chip("music","曲のイメージを聴く","sound"):""}${gold('close','調査に戻る')}</div>`);
}
function consult(){
 const v=variant(),i=v.proof,mode=supportMode(g.partner);
 g.hint=true;
 if(mode===0)g.detail=true;
 if(mode===2&&!g.got.includes(i))g.got.push(i);
 commit();
 const txt=mode===0?`${cast[anchor()]}、こんなことも言ってたよ。<br>「${v.detail}」`:mode===1?`仮説を一つ確かめたよ。「${v.probe[discarded()+1]}」だと、全部の記録とは合わないみたいだね。`:`「${v.facts[i][0]}」を${cast[anchor()]}の話と比べてみて。<br>${v.facts[i][1]}`;
 modal(skills[g.partner],`<div class="item">${face(g.partner)}<span><b>${cast[g.partner]}</b>${txt}</span></div><br>${['手帳に追加の証言を記録しました。','現場検証でこの仮説を除外します。','手帳に「'+v.facts[i][0]+'」を記録しました。'][mode]}`);
}
function discarded(){
 return g.hint&&supportMode(g.partner)===1?g.orders[0].find(i=>i!==0):-1;
}
function placeStyle(c){
 if(c<3)return `url(assets/${pics[c]}.jpg) center/100% 100%`;
 const i=c-3;return `url(assets/field${Math.floor(i/4)}.jpg) ${i%2*100}% ${Math.floor(i%4/2)*100}%/200% 200%`
}
function notebook(tab=0){
 const cs=current(),v=variant();
 const evidence=['intro','brief','explore','witness','outpost','question','hearing','probe','compare','battle','timeline','reason','after','end'].includes(g.stage);
 let body='';
 if(evidence){
  const facts=g.got.map(i=>v.facts[i]);
  const voices=g.asked.map(i=>[cast[cs.ids[i]]+'の証言',v.say[i],cs.ids[i]]);
  if(g.cross?.pressed.length){
   const t=Cross.storyTrial(g.c,g.v,cs,fieldCases[g.c]);
   for(const id of g.cross.pressed)if(id!==0)voices.push(['揺さぶりで追加した証言',t.cards[id][1],anchor()]);
  }
  if(g.detail)voices.push(['詳しく聞いたこと',v.detail,anchor()]);
  if(g.heard)voices.push(['本音',['after','end'].includes(g.stage)?v.reveal:revision(),anchor()]);
  const more=extraNotes();
  if(g.rebuilt)more.push(['時系列',g.chain.map(i=>sequenceFor(g.c,g.v)[i]).join(' → ')]);
  const lists=[[...facts,...voices,...more],facts,voices,more];
  const tabs=['全て','証拠','証言','追記'].map((s,i)=>bt('notes:'+i,s+(i?' '+lists[i].length:''),'','slip'+(i===tab?' selected':''))).join('');
  const rows=lists[tab].map(([h,t,n])=>`<div class="item">${n==null?'':face(n)}<span><b>${h}</b>${t}</span></div>`).join('');
  body=`<div class="agenda"><small>${cs.goal}</small><p>${cs.mainQuestion}</p></div><div class="slips notes">${tabs}</div><div class="list">${rows||['現場の印や人物を選ぶと、ここに記録が増えます。','現場で光る印を調べてみよう。','現場で人物を選び、証言を手帳に記録しよう。',fieldCases[g.c].map+'で調べたことや、追加で聞いた話を記録します。'][tab]}</div>`;
 }else body=`<br><div class="list">${g.members.map(n=>`<div class="item">${face(n)}${cast[n]}　／　${skills[n]}</div>`).join('')}</div>`;
 modal('調査手帳',`<p class="dim">${esc(g.name)}　／　${locationText(g)}</p>${body}<div class="actions">${chip('album','事件図鑑','book')}${gold('close','閉じる')}</div>`);
}
function challenge(){
 modal('どんな言葉をかける？',`<p class="note">${cast[anchor()]}「${variant().say[0]}」</p><br><div class="list">${g.orders[3].map(i=>bt(`care:${i}`,current().care[i],'','item')).join('')}</div>`);
}
function tryCare(i){
 if(i!==g.v){
  orchestra.cue('alert');
  modal('もう一度、考えよう',`<div class="item">${face(1-g.lead)}表情が曇っちゃった。もう少し話を聞いてから、何を気にしているか考えよう。</div><div class="actions">${gold('close','対決に戻る')}</div>`);return;
 }
 orchestra.cue('warm');commit({heard:true,method:'care',pressed:false,objection:false,verify:false});
}
function reason(){
 const cs=current(),q=g.edit??g.answers.length,labels=[cs.ask,'使われた仕掛けは？','その理由は？'],opts=[cs.who,cs.how,cs.why];
 const chips=['人物','仕掛け','理由'].map((t,i)=>bt('revise:'+i,`<b>${t}</b><span>${g.answers[i]==null?'未選択':opts[i][g.answers[i]]}</span>`,'','piece'+(i===q?' selected':''),g.answers[i]==null||i===q)).join('');
 draw(pics[g.c],header('最終推理')+`<section class="panel paper arrive">
 <div class="over">DEDUCTION　／　${q===3?'最終確認':(q+1)+' OF 3'}</div><h2>${labels[q]||'この推理を伝える？'}</h2>
 <div class="pieces">${chips}</div>
 ${q===3?`<p class="note">${g.heard?'選んだ項目を押すと、その答えだけを直せます。':'まだ本音を聞いていません。今のままでは、入部の機会を逃します。'}</p>`:`<div class="list">${g.orders[q].map((i,k)=>bt('answer:'+i,`<b>0${k+1}</b>${opts[q][i]}`,'','item')).join('')}</div>`}
 <div class="actions">${bt('previous',g.edit!=null?'変更をやめる':q?'一つ戻る':'対決に戻る')}${q===3?gold('solve','推理を伝える','lens'):''}</div></section>`);
}
function afterLines(){
 const v=variant();
 const lines=[[null,v.truth,'真相解明！'],...(g.heard?[[anchor(),v.reveal]]:[]),...v.epilogue];
 if(g.c<3)lines.push([null,'帰り際、机の端に小さな金の肉球印を見つけた。'+(g.c===0?'先生の手紙とよく似た形だ。':'前の事件と同じだ。手帳に写しておこう。')]);
 lines.push([null,v.scene]);return lines;
}
function invitePrompt(){
 if(outcome(g.v,g.answers,g.heard)==='TRUE'){
 modal('事件の、そのあと',`<div class="item">${face(anchor())}<span><b>${cast[anchor()]}</b>今度は、そっちの席に座ってもいいかな。……次の謎、一緒に考えたいんだ。</span></div><div class="actions">${bt('report','時々、力を貸して')}${gold('invite','部室に招待する','heart')}</div>`);return}
 finish('report');
}
function resolveAnswers(){
 const end=outcome(g.v,g.answers,g.heard);
 if(end==='BAD')return finish();
 commit({stage:'after',page:0});
}
function finish(invite=false){
 const end=invite==='report'?'GOOD':outcome(g.v,g.answers,g.heard);
 const entry={c:g.c,v:g.v,end};
 if(!g.album.some(r=>r.c===g.c&&r.v===g.v&&r.end===end))g.album.push(entry);
 orchestra.cue(end==='BAD'?'alert':end==='TRUE'?'join':'warm');commit({stage:'end',end});
}
function result(){
 const v=variant(),bad=g.end==='BAD',best=g.end==='TRUE',name=cast[anchor()];
 const refute=g.answers[0]!==g.v?`その人物で説明できるかな。${v.say[1]}`:`その仕掛けと、この記録を比べて。${v.facts[v.proof][1]}`;
 draw(bad?pics[g.c]:still('chapter'+(g.c+1),g.v+1),header('事件記録')+`<section class="panel paper arrive"><div class="over">CASE ${String(g.c+1).padStart(2,'0')}　／　${g.end} END</div><h2>${bad?'かみ合わない証言':v.title}</h2><br>
 <p class="note">${bad?cast[1-g.lead]+'「'+refute+'」':v.truth}</p><br><p class="note">${bad?'沈黙が落ちた。放課後の鐘を合図に、みんな帰ってしまった。':best?v.scene:`「次に困ったときは呼んで」。${name}は部室の場所を手帳に書いて、そっと扉を閉めた。`}</p>
 <div class="item" style="margin-top:18px">${face(anchor())}<span><b>${best?invitees(g.c):name}　／　${bad?'すれ違い':best?'入部　＋ '+skills[anchor()]:'協力者'}</b>${best?'「明日の放課後から、よろしくね！」':bad?'同じ真相で、もう一度挑戦できます。':'本音と動機を確かめ、部室へ誘うと入部します。'}</span></div>
 <div class="actions">${bt('retry','同じ真相で再挑戦')}${gold('advance',g.c===9?'終章へ':'部室へ','play')}</div></section>`);
}
function advance(){
 const n=anchor();if(g.end==='TRUE')g.members.push(...castFor(g.c));
 if(g.end==='GOOD')g.friends.push(n);
 g.results.push({c:g.c,v:g.v,end:g.end});
 commit({stage:g.c===9?'final':'hub',c:Math.min(9,g.c+1),page:0});
}
function album(){
 const solved=g.album.filter(r=>r.end!=='BAD'),n=new Set(solved.map(r=>r.c+':'+r.v)).size;
 const rank=n===30?'名探偵':n>=3?'学園の探偵':'見習い探偵';
 modal('事件図鑑',`<p>${rank}　／　真相 ${n} / 30　結末 ${g.album.length} / 90</p><br>${cases.map((cs,c)=>`<div class="spread galleryEntry"><h3>第${c+1}話　${ep[c]}</h3>${(titleChapter(g)>=c||g.album.some(r=>r.c===c))?chip('art:'+c,'挿絵'):''}</div>`+cs.variants.map((v,i)=>{
 const ends=g.album.filter(row=>row.c===c&&row.v===i).map(row=>row.end);
 return `<div class="spread entry"><span>${ends.some(s=>s!=='BAD')?v.title:'？？？'}</span><small>${['BAD','GOOD','TRUE'].map(s=>ends.includes(s)?'<b>'+s+'</b>':'―').join('　')}</small></div>`
 }).join('')+'<br>').join('')}<p class="dim">次の周では未体験の真相を優先します。再挑戦で見た結末も記録に残ります。</p>`);
}
const chats=['あの封筒、まだ持ってるよ。先生が押した肉球の封ろう、左右が逆なんだ。今度、先生に理由を聞いてみよう。','部室の合鍵、人数分お願いしておいたの。誰かが先に来て、明かりがついてるのって好きだから。','足音だけで誰が来たかわかるよ。ソルは扉の前で一度止まる。セレナはいつも、二歩目から小走り。','部員手帳にしおりを縫いつけたよ。使い込んで糸が切れたら、また持ってきてね。','最初に立てた仮説は、消さずに線を引いて残すの。前の自分と推理対決ができるでしょう？'];
function recover(c){
 const n=cases[c].ids[0];modal(cast[n]+'からの手紙',`<div class="item">${face(n)}<span>「あの時は言えなかったけど、今なら一緒に考えられる気がする。まだ、席は空いてる？」</span></div><div class="actions">${bt('close','あとで返事する')}${gold('join:'+c,'一緒に調べよう','heart')}</div>`);
}
function invitees(c){return castFor(c).map(n=>cast[n]).join('・')}
function letters(){
 const list=g.results.filter(r=>!g.members.includes(cases[r.c].ids[0])&&(g.results.length>r.c+1||g.stage==='final'));
 modal('届いた手紙',`<div class="list">${list.map(r=>bt('recover:'+r.c,face(cases[r.c].ids[0])+invitees(r.c),'','item')).join('')}</div>`);
}
function gameView(){
 switch(g.stage){
 case 'first':return firstQuiz();
 case 'founding':return story(founding(),'room','序章　クラブ結成');
 case 'brief':return brief();
 case 'witness':return witness();
 case 'probe':return probe();
 case 'compare':return compare();
 case 'after':return story(afterLines(),pics[g.c],'第'+(g.c+1)+'話　解決編');
 case 'hub':return hub();
 case 'intro':return story(intro(),g.page===0?'chapter'+g.c:g.c===0&&g.page<3?'rivals':pics[g.c],'第'+(g.c+1)+'話');
 case 'explore':return investigate();
 case 'battle':return showdown();
 case 'outpost':return extraLocations();
 case 'question':return questionScreen();
 case 'hearing':return hearing();
 case 'timeline':return timeline();
 case 'reason':return reason();
 case 'end':return result();
 case 'final':return hub(true);
 }
}
function gameAct(a,i){
 switch(a){
 case 'book':notebook();break;
 case 'notes':notebook(i);break;
 case 'album':album();break;
 case 'art':viewGallery(i);break;
 case 'memory':viewEnding(i);break;
 case 'hideArt':if(scene.dataset.pic?.startsWith('@'))expandStill(scene.dataset.pic,locationText(g));break;
 case 'move':commit({stage:'outpost'});break;
 case 'checkSpot':checkSpot(i);break;
 case 'trace':recordQuestion(1,fieldCases[g.c].variants[g.v][1],true);break;
 case 'interview':recordQuestion(i);break;
 case 'questionBack':commit({stage:'witness',step:2});break;
 case 'returnField':commit({stage:'explore'});break;
 case 'listen':orchestra.cue('warm');commit({objection:false});break;
 case 'floor':floorChoice();break;
 case 'raise':raise(i);break;
 case 'music':orchestra.cue('piano');break;
 case 'chat':case 'remember':chatWith(i,a==='remember');break;
 case 'depart':depart();break;
 case 'party':begin(i);break;
 case 'recover':recover(i);break;
 case 'join':g.members=[...new Set([...g.members,...castFor(i)])];g.friends=g.friends.filter(n=>!g.members.includes(n));commit();orchestra.cue('join');toast(invitees(i)+'が入部しました');break;
 case 'find':case 'ask':look(i,a==='ask');break;
 case 'first':if(i!==1){orchestra.cue('alert');modal('もう一度、窓を見よう','鍵は内側からかかっているよ。上履きが窓に映るなら、部屋のどこかに人がいるんじゃない？');break}commit({stage:'founding',page:0});break;
 case 'againIntro':commit({stage:'intro',page:0});break;
 case 'battle':commit({stage:'probe'});break;
 case 'probe':if(i===0){orchestra.cue('clue');commit({stage:'compare'})}else{orchestra.cue('alert');modal('その説だと……',`<p class="note">「${variant().probe[i+1]}」では、まだ説明できないことがあるよ。証拠と証言を照らし合わせよう。</p><div class="actions">${bt('book','手帳を見る')}${gold('close','考え直す')}</div>`)}break;
 case 'duel':orchestra.cue('clash');commit({stage:'battle',pressed:false,cross:g.cross||Cross.create(deal(3))});break;
 case 'further':if(g.step<2)commit({step:g.step+1});else{if(!g.asked.includes(g.witness))g.asked.push(g.witness);orchestra.cue('clue');commit({stage:'explore'});toast(cast[current().ids[g.witness]]+'の証言を記録！')}break;
 case 'stepBack':commit({step:g.step-1});break;
 case 'photo':modal('最初の５人の写真','<img style="width:100%" alt="ソル、セレナ、エトワール、ミシェル、アイリス" src="assets/photo2.jpg">');break;
 case 'letters':letters();break;
 case 'sumire':modal('写真係のスミレ',`<div class="item">${face(14)}<span><b>学園の友人　／　写真の比較</b>「${g.c===0?'部室が二人だけのうちに、一枚撮らせて。いつかここがいっぱいになったら、同じ場所でもう一度撮りたいな。':'記録写真に残っていたもの、二人にも見せるね。調査中に呼んで。'}」</span></div><p class="note leadline">スミレは部室の外から二人を手伝います。現場で「写真を比べる」を選ぶと、検証のヒントをくれます。</p>`);break;
 case 'sumireHint':modal('スミレの記録写真',`<div class="item">${face(14)}<span><b>スミレ</b>「${current().places[variant().proof][0]}の写真、気になるところに印をつけたよ。これと、${cast[anchor()]}の話を比べてみて」</span></div><div class="actions">${gold('find:'+variant().proof,'写真の場所を調べる')}</div>`);break;
 case 'assist':consult();break;
 case 'investigate':commit({stage:'explore'});break;
 case 'evidence':commit({verify:true,cross:g.cross||Cross.create(deal(3))});break;
 case 'empathy':challenge();break;
 case 'care':tryCare(i);break;
 case 'reason':if(g.c===6&&!g.verdict)commit({stage:'hearing',hearingPage:0});else prepareSequence();break;
 case 'placeEvent':commit({chain:[...g.chain,i],miss:false});break;
 case 'removeEvent':commit({chain:g.chain.filter(id=>id!==i),miss:false});break;
 case 'undoEvent':commit({chain:g.chain.slice(0,-1),miss:false});break;
 case 'checkOrder':checkOrder();break;
 case 'revise':commit({edit:i});break;
 case 'answer':g.answers[g.edit??g.answers.length]=i;commit({edit:null});break;
 case 'previous':if(g.edit!=null)commit({edit:null});else if(g.answers.length){g.answers.pop();commit()}else commit({stage:'battle'});break;
 case 'solve':resolveAnswers();break;
 case 'report':case 'invite':finish(a);break;
 case 'retry':begin(g.partner,true);break;
 case 'advance':advance();break;
 case 'loop':modal('新しい周を始める',`事件図鑑とプレイヤー名は残し、また二人の部室から始めます。次の主人公を選んでください。<div class="actions">${bt('again:1','セレナ')}${bt('again:0','ソル')}</div>`);break;
 case 'again':commit({round:g.round+1,lead:i,stage:'prologue',members:[0,1],friends:[],results:[],c:0,partner:null,page:0,edit:null,rebuilt:false,chain:[],mix:null});break;
 }
}
if(location.hash==='#club')ClubRoom.open('room');
else if(location.hash==='#bonds')ClubRoom.open('links');
