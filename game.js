"use strict";
const $=s=>document.querySelector(s), app=$('#app'), scene=$('#scene'), pop=$('#pop');
const cast=['ソル','セレナ','エトワール','ミシェル','アイリス','ノワール','レオ','ミオ','ルオ','フィオナ'];
const ep=['誰もいない音楽室','図書室の黒い手紙','鏡の中のもう一人'], pics=['music','library','mirror'];
const icons={paw:'<g fill="currentColor" stroke="none"><ellipse cx="3.4" cy="10" rx="2.2" ry="3.1"/><ellipse cx="9" cy="6" rx="2.3" ry="3.1"/><ellipse cx="15" cy="6" rx="2.3" ry="3.1"/><ellipse cx="20.6" cy="10" rx="2.2" ry="3.1"/><path d="M4 17Q12 4 20 17C24 25 14 21 12 21S0 25 4 17Z"/></g>',lens:'<circle cx="14" cy="9.5" r="7.5"/><path d="m9 15-7 7m5-6 2 2M11 7q1-2 4-2"/>',book:'<path d="M2 4q6-2 10 1 4-3 10-1v16q-6-2-10 1-4-3-10-1ZM12 5v16"/>',play:'<path d="M6 3 20 12 6 21Z"/>',heart:'<path d="M12 21Q-1 12 3 6 7 1 12 7 17 1 21 6 25 12 12 21Z"/>',home:'<path d="m2 11 10-9 10 9M5 9v12h14V9M10 20v-7h4v7"/>',menu:'<path d="M3 5h18M3 12h18M3 19h18"/>',sound:'<path d="M4 9h4l5-5v16l-5-5H4ZM17 8q4 4 0 8M20 5q6 7 0 14"/>',mute:'<path d="M3 9h4l5-5v16l-5-5H3ZM16 9l6 6m0-6-6 6"/>'};
const icon=k=>k?`<svg class="ico" aria-hidden="true" viewBox="0 0 24 24">${icons[k]}</svg>`:'';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const face=n=>n<2?`<span class="face lead ${n?'left':''}" aria-hidden="true"></span>`:`<span class="face" aria-hidden="true" style="background-position:${[,,50,75,100,0,25,0,25,100][n]}% ${[5,6,9].includes(n)?100:0}%"></span>`;
const bt=(a,t,ic='',cl='btn',off=false)=>`<button type="button" class="${cl}" data-act="${a}" ${off?'disabled':''}>${icon(ic)}${t}</button>`;
const gold=(a,t,i,d)=>bt(a,t,i,'btn gold',d), chip=(a,t,i)=>bt(a,t,i,'chip');
const dots=()=>Array.from({length:18},(_,i)=>`<i class="glow" style="left:${(i*13)%96}%;top:${(i*87)%97}%;animation-delay:-${i*1.32}s"></i>`).join('');
function draw(pic,body,css='dusk'){
 scene.innerHTML='';scene.style.backgroundImage=`url(assets/${pic}.jpg)`; scene.className=css;
 app.innerHTML=body; window.scrollTo(0,0);
}
function modal(title,body){
 pop.innerHTML=`<div class="spread"><h2 id="heading">${title}</h2><button class="close" data-act="close" aria-label="閉じる"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M4 4L14 14M14 4L4 14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></div>`+body;
 if(!pop.open)pop.showModal(); pop.scrollTop=0;
}
let toastTimer;
function toast(t){let el=$('#alert');el.textContent=t;el.className='show';clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.className='',3100)}
let sound=false,audio;
function tone(notes=[587,880]){
 if(!sound||!window.AudioContext)return;
 try{audio??=new AudioContext();audio.resume();notes.forEach((hz,k)=>{
  const a=audio.createOscillator(),vol=audio.createGain(),start=audio.currentTime+.22*k;
  a.frequency.value=hz;vol.gain.setValueAtTime(.001,start);vol.gain.exponentialRampToValueAtTime(.068,start+.018);vol.gain.exponentialRampToValueAtTime(.001,start+.9);a.connect(vol);vol.connect(audio.destination);a.start(start);a.stop(start+.95);
 })}catch{}
}
const soundButton=()=>chip('sound',sound?'音あり':'消音',sound?'sound':'mute');
let g=null,slot=-1,draft={lead:0,name:''},view='',pending=null;
const key=n=>'afterschool.mystery.v1.'+n, slots=[0,1,2];
function read(i){
 try{const data=localStorage.getItem(key(i));if(!data)return null;let v=JSON.parse(data);if(v.version!==1||typeof v.name!=='string'||!Array.isArray(v.members))throw Error();return v}catch{return {error:true}}
}
function save(){
 if(!g||slot<0)return false;
 try{g.time=Date.now();localStorage.setItem(key(slot),JSON.stringify(g));return true}catch{toast('保存できません。ブラウザの保存設定をご確認ください。');return false}
}
function title(){
 view='title';g=null;slot=-1;
 const resume=slots.some(n=>read(n)&&!read(n).error);
 draw('cover',`${dots()}<div class="titletools">${soundButton()}${chip('help','遊び方','book')}</div>
 <div class="homebox arrive"><div><h1 class="logo">${icon('paw')}放課後<span>ミステリー</span>クラブ${icon('lens')}</h1>
 <div class="en">After School Mystery Club</div><p class="tag">謎を解くたび、仲間が増える。</p></div>
 <div class="start">${resume?gold('load','つづきから','book')+bt('new','はじめから','paw'):gold('new','はじめから','paw')+bt('load','つづきから','book','btn',true)}</div></div>
 <div class="colophon">全３話　◆　テストプレイ版　1.0</div>`,'home');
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
function locationText(r){return r.stage==='prologue'?'序章　クラブ結成':r.stage==='final'?'終章　放課後の部室':r.stage==='hub'?'部室　次は第'+(r.c+1)+'話':`第${r.c+1}話　${ep[r.c]}`}
function showSlots(newGame){
 modal(newGame?'保存先を選ぶ':'つづきから',`<div class="list">${slots.map(i=>{
 const r=read(i);
 return bt(`${newGame?'create':'resume'}:${i}`,`<span>0${i+1}</span>${r&&!r.error?face(r.lead)+`<span><b>${esc(r.name)}　／　${cast[r.lead]}</b>${locationText(r)}<br><small>${new Date(r.time).toLocaleString('ja-JP')}</small></span>`:r?'<small>保存データを読み込めません</small>':'<span>空きデータ</span>'}`,'','item',r?.error||(!newGame&&!r));
 }).join('')}</div><p class="dim" style="margin-top:16px">このブラウザに自動保存します。別の端末やブラウザとは同期しません。</p>`);
}
function create(i,allow=false){
 if(read(i)&&!allow){modal('上書きの確認',`記録 0${i+1} を上書きすると、以前の進行と図鑑は戻せません。<div class="actions">${bt('choose','戻る')}${gold('overwrite:'+i,'上書きする')}</div>`);return}
 const f={version:1,name:draft.name,lead:draft.lead,members:[0,1],friends:[],results:[],album:[],round:1,c:0,stage:'prologue',page:0,partner:null};
 g=f;slot=i;pop.close();if(!save()){g=null;slot=-1;return}tone();render();toast('記録 0'+(slot+1)+' に保存しました');
}
document.addEventListener('submit',e=>{
 e.preventDefault();const el=$('#name');draft.name=el.value.trim();
 if(!draft.name){el.setCustomValidity('名前を入力してください');el.reportValidity();el.oninput=()=>el.setCustomValidity('');return}
 showSlots(true);
});
function common(action,i){
 switch(action){
 case 'title':pop.close();title();break;
 case 'help':modal('遊び方',`<div class="note"><b>１　主人公を選ぶ</b><p>あなたの名前で部員手帳を作ります。物語の中ではソルとセレナが、お互いを元の名前で呼びます。</p><br><b>２　調査と証言対決</b><p>光る印と人物を調べ、手帳で証言と証拠を比べよう。対決では、証拠を示すか、相手の気持ちを考えて話を聞きます。</p><br><b>３　推理と仲間</b><p>関わった人物、仕掛け、動機を推理します。話を最後まで聞くと、部員に誘う機会が生まれます。別の周では手がかりも変わります。</p><br><p>クリック・タップで操作。会話中は Enter キーでも進めます。画面を進めるたびに自動保存します。</p></div>`);break;
 case 'sound':sound=!sound;document.querySelectorAll('[data-act="sound"]').forEach(el=>el.outerHTML=soundButton());tone([523,659,784]);break;
 case 'new':draft={lead:0,name:''};profile();break;
 case 'lead':draft.name=$('#name').value;draft.lead=i;profile();break;
 case 'load':showSlots(false);break;
 case 'choose':showSlots(true);break;
 case 'create':case 'overwrite':create(i,action==='overwrite');break;
 case 'resume':{const r=read(i);if(!r||r.error)return;slot=i;g=r;pop.close();render();break}
 case 'close':pop.close();break;
 default:return false;
 }return true;
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button[data-act]');if(!el||el.disabled)return;
 const [action,id]=el.dataset.act.split(':'),i=Number(id);
 if(!common(action,i)&&g)act(action,i);
})

function prologue(){
 const a=g.lead,b=1-a;
 return [[null,'放課後。使われていない教室の扉に、肉球の封ろうを押した一通の手紙が挟まっていた。'],
 [a,a?'「この部屋で、ひとりでに椅子が増えます」。……ねえソル、開けてみようよ。':'「この部屋で、ひとりでに椅子が増えます」。セレナ、中から何か聞こえる。'],
 [null,'ガタン。椅子が床を引っかいた。扉を開けると、机には温かいカップが二つ。誰もいない。'],
 [b,b?'あれ？　片方のカップ、わたしが先生に貸したやつだ。':'窓ガラスに映ってる。扉の陰に、まだ誰かいるよ。'],
 [null,'扉の陰から先生が照れくさそうに出てきた。「二人とも、別々にここを部室にしたいって言いに来たからね」'],
 [1,'同じこと考えてたんだ。ソル、わたしと一緒に、みんなの謎を集めてみない？'],
 [0,'じゃあ、部の名前はミステリークラブ。……その手紙、最初の事件として取っておこう。']];
}
function header(t){return `<div class="top"><span class="label">${icon('paw')}${t}</span><div class="row">${chip('book','手帳','book')}${chip('menu','メニュー','menu')}</div></div>`}
function story(lines,pic,t){
 const [id,line]=lines[g.page];
 draw(pic,header(t)+`<div class="novel"><div class="spread"><span>${g.page+1} / ${lines.length}</span><div class="row">${chip('log','会話履歴')}${chip('skip','スキップ')}</div></div>
 <button class="line paper arrive" data-act="next">${id==null?'':face(id)}<span><b>${id==null?'放課後':cast[id]}</b>${line}</span><span class="advance">◆</span></button></div>`,'');
}
function render(){
 view='play';
 if(g.stage==='prologue')story(prologue(),g.page<3?'cover':'room','序章　小さな謎');
 else gameView();
}
function commit(changes={}){$('#alert').className='';Object.assign(g,changes);save();pop.close();render()}
function act(a,i){
 switch(a){
 case 'menu':modal('部員手帳',`<div class="item">${face(g.lead)}<span><b>${esc(g.name)}　／　${cast[g.lead]}</b>記録 0${slot+1}　${locationText(g)}</span></div><div class="actions">${soundButton()}${chip('help','遊び方')}${chip('album','事件図鑑')}</div><div class="actions">${bt('manual','今すぐ保存')}${gold('backhome','保存してタイトルへ','home')}</div>`);break;
 case 'manual':pop.close();if(save())toast('保存しました');break;
 case 'backhome':pop.close();if(save())title();break;
 case 'log':modal('会話履歴',getLines().slice(0,g.page+1).map(([id,l])=>`<p class="note"><b class="wine">${cast[id]||'放課後'}</b>　${l}</p><br>`).join(''));break;
 case 'skip':case 'next':if(a==='next'&&g.page<getLines().length-1)commit({page:g.page+1});else commit({stage:g.stage==='prologue'?'hub':'explore',page:0});break;
 default:gameAct(a,i);
 }
}
function getLines(){return g.stage==='prologue'?prologue():intro()}
document.addEventListener('keydown',e=>{
 if(e.key==='Enter'&&!e.repeat&&!pop.open&&document.activeElement===document.body&&$('[data-act=next]')){e.preventDefault();act('next')}
});
title();

const current=()=>cases[g.c], variant=()=>current().variants[g.v],anchor=()=>g.c+2;
const skills=['観察','聞き取り','音の分析','記録の照合','矛盾の整理'];
const tiers=['机を寄せた小さな部室。カップはまだ二つ。','エトワールたちが持ち寄った調査ノートが机に広がる。','本棚と調査ボードが増えた。壁にはこれまでの事件の記録。','写真を飾った部室。もう机一つでは足りない。'];
const stageNote=()=>tiers[g.members.length-2].replace('エトワールたちが',cast[g.members[2]]+'が');
const members=()=>g.members.slice().sort((a,b)=>a===1?-1:b===1?1:a-b).map(n=>bt('chat:'+n,face(n)+`<span>${cast[n]}</span>`,'','person')).join('');
function hub(final=false){
 const guests=g.results.filter(r=>!g.members.includes(r.c+2)&&g.results.length>r.c+1);
 const ending=['部室の扉に、三通の手紙が届いた。「今度は話を聞いてくれる？」二人で一通ずつ、返事を書く。','新しい仲間が自分の椅子を引き寄せた。二人きりだった机に、もう一冊の手帳が開く。','笑い声が廊下まで響く。扉を開けたソルが、机をもう一つ借りてこようと言った。','セルフタイマーが鳴る寸前、セレナが叫んだ。「ソルも早く！」あの日は二つだったカップの向こうに、五つの笑顔が並んだ。'];
 const photo=final&&g.members.length===5;
 const board=g.members.length>2?'<aside class="board">'+g.results.map((r,i)=>'<img alt="" src="assets/'+pics[r.c]+'.jpg" style="rotate:'+(i%2?-6:4)+'deg">').join('')+'</aside>':'';
 draw('room',board+header(final?'終章　記念の一枚':'ミステリークラブ')+dots()+`<section class="club arrive"><div class="kicker">${g.round} 周目　／　部員 ${g.members.length} 人</div>
 <h2>${final?'放課後は、ここで。':`<small>第 ${g.c+1} 話</small>${ep[g.c]}`}</h2>
 <p>${final?ending[g.members.length-2]:stageNote()}</p>
 <div class="people">${members()}</div><p class="hint">部員を選ぶと会話できます</p>${photo?gold("photo","集合写真を見る","paw"):""}
 ${guests.map(r=>chip('recover:'+r.c,'届いた手紙　'+cast[r.c+2],'heart')).join(' ')}
 <div class="actions">${final?bt('album','事件図鑑','book')+gold('loop','次の周へ','paw'):gold('depart','調査に出る','lens')}</div></section>`,'clubbg');
}
function depart(){
 const allies=g.members.filter(n=>n>=2);
 if(!allies.length){begin(-1);return}
 modal('一緒に行く部員を選ぶ',`<p class="note">同行者に相談すると、別の角度から証拠を調べられます。二人だけでも全ての結末に進めます。</p><br><div class="list">${allies.map(n=>bt('party:'+n,face(n)+cast[n]+'　'+skills[n],'','item')).join('')}${bt('party:-1','ソルとセレナだけで行く','','item')}</div>`);
}
const shuffled=()=>{const a=[0,1,2];for(let i=2;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[j],a[i]]=[a[i],a[j]]}return a};
function begin(partner,retry=false){
 const v=retry?g.v:chooseTruth(g.c,g.album);
 tone([392,494,587,740]);
 commit({stage:'intro',v,partner,page:0,got:[],asked:[],heard:false,method:'',answers:[],orders:[shuffled(),shuffled(),shuffled(),shuffled()],detail:false,hint:false});
}
function intro(){
 const lines=[...current().lines];
 if(g.c===1&&g.members.includes(2))lines.push([0,'エトワール、今日は君にも聞きたい。部員どうしでも、隠しごとはあるよね。']);
 lines.push([g.lead,g.lead?'まず三人の話を聞いてみよう。言いたくないことがあるのかもしれない。':'現場の三か所を調べよう。話を聞くときは、見たことと想像を分けて考えるんだ。']);
 return lines;
}
function investigate(){
 const cs=current(),count=g.got.length+g.asked.length,finish=count===6;
 draw(pics[g.c],header(`第${g.c+1}話　現場調査`)+`<section class="search case${g.c}" style="--place:url(assets/${pics[g.c]}.jpg)"><div class="task">${ep[g.c]}　<span class="count">${count} / 6</span></div>
 ${cs.places.map(([t,x,y],i)=>bt('find:'+i,(g.got.includes(i)?'✓ ':'')+t,'lens','spot s'+i+(g.got.includes(i)?' found':''))).join('')}
 </section><footer class="console"><div class="people">${cs.ids.map((n,i)=>bt('ask:'+i,face(n)+`<span>${g.asked.includes(i)?'✓ ':''}${cast[n]}</span>`,'','person')).join('')}</div>
 <div class="center"><p class="hint">${finish?'証言と証拠がそろった！':'現場３か所と、３人を調べよう'}</p>
 <div class="actions">${g.partner>=2?chip('assist',cast[g.partner]+'に相談','heart'):''}${gold('battle','証言対決へ','play',!finish)}</div></div></footer>`,'field');
 cs.places.forEach(([,x,y],i)=>{const el=$('.s'+i);el.style.cssText=`left:${x}%;top:${y}%`});
}
function look(i,talk){
 const cs=current(),v=variant(),[heading,txt]=talk?[cast[cs.ids[i]]+'の証言',v.say[i]]:v.facts[i];
 const bag=talk?g.asked:g.got;
 if(!bag.includes(i)){bag.push(i);tone();commit()}
 modal(heading,`<div class="item">${talk?face(cs.ids[i]):icon('lens')}<p>${txt}</p></div><div class="actions">${!talk&&g.c===0&&i===2?chip("music","曲のイメージを聴く","sound"):""}${gold('close','調査に戻る')}</div>`);
}
function consult(){
 const k=g.c===1?[
 '封を切る前の録音に、はさみの音。棚に切り抜きを貼る場面を見た人を探して。',
 'マイクにフィルムのこすれる音。封筒を置いたとき、私の声も入ってる。仲間でも、ちゃんと調べて。',
 '録音の男の子の声はノワール。「温まるまで、ちょっと待って」って。'
 ]:g.partner===2?['鏡の右の端を軽くたたくと、二つの高さの音がしたよ。','影が動いた瞬間に布が擦れる。衣装が実際に動いたんだね。','一定の間隔で映写機のファンがうなる。映像の繰り返しと一致するよ。']:['小道具の貸し出しは手鏡一つ。記録にアイリスの名前があるよ。','衣装係のノートに、レオが糸の長さを測った跡があるよ。','過去の演目と影のお辞儀が一致したよ。去年、フィオナが演じた劇だね。'];
 const i=variant().proof;g.hint=true;if(!g.got.includes(i))g.got.push(i);commit();
 modal(skills[g.partner],`<div class="item">${face(g.partner)}<span><b>${cast[g.partner]}</b>${k[g.v]}</span></div><br>手帳に「${variant().facts[i][0]}」を記録しました。`);
}
function notebook(){
 const cs=current(),v=variant();
 const evidence=!['hub','prologue','final'].includes(g.stage);
 modal('調査手帳',`<p class="dim">${esc(g.name)}　／　${locationText(g)}</p><br><div class="list">
 ${evidence?[...g.got.map(i=>v.facts[i]),...g.asked.map(i=>[cast[cs.ids[i]]+'の証言',v.say[i]]),...(g.detail?[['詳しく聞いたこと',v.detail]]:[]),...(g.heard?[['本音',v.reveal]]:[])].map(([h,t])=>`<div class="item"><span><b>${h}</b>${t}</span></div>`).join('')||'調査で得た証拠と証言を記録します。':g.members.map(n=>`<div class="item">${face(n)}${cast[n]}　／　${skills[n]}</div>`).join('')}
 </div><div class="actions">${chip('album','事件図鑑','book')}${gold('close','閉じる')}</div>`);
}
function battle(){
 const v=variant(),n=anchor(),ready=g.heard;
 draw(g.c===0?'battle':pics[g.c],header('証言対決')+`<section class="arena arrive">
 ${g.c===0?`<div class="versus"><span>ミオ</span><span>${cast[n]}</span></div>`:`<div class="versus"><span>${cast[g.lead]}</span><span>${cast[n]}</span></div>`}
 <div class="bubble paper"><b>${cast[n]}　／　${ready?'本音':'証言'}</b><p>${ready?v.reveal:v.say[0]}</p></div>
 <div class="word">${ready?(g.method==='proof'?'その証言、<strong>矛盾してる！</strong>':'話してくれて、<strong>ありがとう。</strong>'):(g.c===0?'ミオが問い詰めている。<strong>どう切り込む？</strong>':'手帳を開いて、<strong>言葉の裏を読む。</strong>')}</div>
 </section><div class="controls"><div class="actions">${ready?gold('reason','推理に進む','play'):bt('detail','詳しく聞く','book')+gold('evidence','証拠を提示','lens')+bt('empathy','共感する','heart')}</div>
 ${ready?'':`<div class="actions">${chip('investigate','調査に戻る')}${chip('reason','今の情報で推理へ')}</div>`}</div>`,g.c?'duel other':'duel');
 if(g.c)scene.innerHTML='<div class="opponents"><i style="background-position:0 '+(g.lead*100)+'%"></i><i style="background-position:100% '+((g.c-1)*100)+'%"></i></div>';
}
function challenge(type){
 const proof=type==='proof',v=variant();
 modal(proof?'矛盾する証拠は？':'どんな言葉をかける？',`<p class="note">${cast[anchor()]}「${v.say[0]}」</p><br><div class="list">${(proof?[0,1,2]:g.orders[3]).map(i=>bt(`${type}:${i}`,proof?`<span><b>${v.facts[i][0]}</b>${v.facts[i][1]}</span>`:current().care[i],'','item')).join('')}</div>`);
}
function confront(i,type){
 if(i!==(type==='proof'?variant().proof:g.v)){
  modal('もう一度、考えよう',`<div class="item">${face(1-g.lead)}${type==='proof'?'それだけで、今の発言が間違いだと証明できるかな。直接食い違う点を探して。':'表情が曇っちゃった。もう少し話を聞いてから、何を気にしているか考えよう。'}</div><div class="actions">${bt('detail','詳しく聞く')}${gold('close','対決に戻る')}</div>`);return
 }
 tone([440,554,659,880]);commit({heard:true,method:type});
}
function reason(){
 const cs=current(),q=g.answers.length,labels=[cs.ask,'使われた仕掛けは？','その理由は？'],opts=[cs.who,cs.how,cs.why];
 draw(pics[g.c],header('最終推理')+`<section class="panel paper arrive"><div class="over">DEDUCTION　／　${Math.min(q+1,3)} OF 3</div><h2>${labels[q]||'この推理を伝える？'}</h2><br>
 <div class="list">${q===3?g.answers.map((a,i)=>`<div class="item"><b>${['人物','仕掛け','理由'][i]}</b>${opts[i][a]}</div>`).join(''):g.orders[q].map((i,k)=>bt('answer:'+i,`<b>0${k+1}</b>${opts[q][i]}`,'','item')).join('')}</div>
 ${q===3&&!g.heard?'<p class="dim" style="margin-top:12px">まだ本音を聞いていません。このまま進むと、今回の入部の機会を逃します。</p>':''}
 <div class="actions">${bt('previous',q?'一つ戻る':'対決に戻る')}${q===3?gold('solve','推理を伝える','lens'):chip('book','手帳を開く','book')}</div></section>`);
}
function finish(invite=false){
 const possible=outcome(g.v,g.answers,g.heard);
 if(possible==='TRUE'&&!invite){
 modal('事件の、そのあと',`<p class="note">${variant().truth}</p><br><div class="item">${face(anchor())}<span><b>${cast[anchor()]}</b>ねえ。こんなに秘密を抱えてた私とも、また一緒に謎を解いてくれる？</span></div><div class="actions">${bt('report','時々、力を貸して')}${gold('invite','部室に招待する','heart')}</div>`);return}
 const end=invite==='report'?'GOOD':possible;
 const entry={c:g.c,v:g.v,end};
 if(!g.album.some(r=>r.c===g.c&&r.v===g.v&&r.end===end))g.album.push(entry);
 tone(end==='BAD'?[494,440,330]:[392,523,659,784]);commit({stage:'end',end});
}
function result(){
 const v=variant(),bad=g.end==='BAD',best=g.end==='TRUE',name=cast[anchor()];
 const refute=g.answers[0]!==g.v?`その人物で説明できるかな。${[v.say[1],v.say[2],v.say[1]][g.c]}`:`その仕掛けと、この記録を比べて。${v.facts[v.proof][1]}`;
 draw(pics[g.c],header('事件記録')+`<section class="panel paper arrive"><div class="over">CASE 0${g.c+1}　／　${g.end} END</div><h2>${bad?'かみ合わない証言':v.title}</h2><br>
 <p class="note">${bad?cast[1-g.lead]+'「'+refute+'」':v.truth}</p><br><p class="note">${bad?'沈黙が落ちた。放課後の鐘を合図に、みんな帰ってしまった。':best?v.scene:`「次に困ったときは呼んで」。${name}は部室の場所を手帳に書いて、そっと扉を閉めた。`}</p>
 <div class="item" style="margin-top:18px">${face(anchor())}<span><b>${name}　／　${bad?'すれ違い':best?'入部　＋ '+skills[anchor()]:'協力者'}</b>${best?'「明日の放課後から、よろしくね！」':bad?'同じ真相で、もう一度挑戦できます。':'本音と動機を確かめ、部室へ誘うと入部します。'}</span></div>
 <div class="actions">${bt('retry','同じ真相で再挑戦')}${gold('advance',g.c===2?'終章へ':'部室へ','play')}</div></section>`);
}
function advance(){
 const n=anchor();if(g.end==='TRUE')g.members.push(n);
 if(g.end==='GOOD')g.friends.push(n);
 g.results.push({c:g.c,v:g.v,end:g.end});
 commit({stage:g.c===2?'final':'hub',c:Math.min(2,g.c+1),page:0});
}
function album(){
 const solved=g.album.filter(r=>r.end!=='BAD'),n=new Set(solved.map(r=>r.c+':'+r.v)).size;
 const rank=n===9?'名探偵':n>=3?'学園の探偵':'見習い探偵';
 modal('事件図鑑',`<p>${rank}　／　真相 ${n} / 9　結末 ${g.album.length} / 27</p><br>${cases.map((cs,c)=>`<h3>第${c+1}話　${ep[c]}</h3>`+cs.variants.map((v,i)=>{
 const ends=g.album.filter(row=>row.c===c&&row.v===i).map(row=>row.end);
 return `<div class="spread entry"><span>${ends.some(s=>s!=='BAD')?v.title:'？？？'}</span><small>${['BAD','GOOD','TRUE'].map(s=>ends.includes(s)?'<b>'+s+'</b>':'―').join('　')}</small></div>`
 }).join('')+'<br>').join('')}<p class="dim">次の周では未体験の真相を優先します。再挑戦で見た結末も記録に残ります。</p>`);
}
const chats=['あの封筒、まだ持ってるよ。先生が押した肉球の封ろう、左右が逆なんだ。今度、先生に理由を聞いてみよう。','部室の合鍵、人数分お願いしておいたの。誰かが先に来て、明かりがついてるのって好きだから。','足音だけで誰が来たかわかるよ。ソルは扉の前で一度止まる。セレナはいつも、二歩目から小走り。','部員手帳にしおりを縫いつけたよ。使い込んで糸が切れたら、また持ってきてね。','最初に立てた仮説は、消さずに線を引いて残すの。前の自分と推理対決ができるでしょう？'];
function recover(c){
 const n=c+2;modal(cast[n]+'からの手紙',`<div class="item">${face(n)}<span>「次の事件のこと、聞いたよ。あの時は言えなかったけど、今なら一緒に考えられる気がする。まだ、席は空いてる？」</span></div><div class="actions">${bt('close','あとで返事する')}${gold('join:'+n,'一緒に調べよう','heart')}</div>`);
}
function gameView(){
 switch(g.stage){
 case 'hub':return hub();
 case 'intro':return story(intro(),g.c===0&&g.page<3?'rivals':pics[g.c],'第'+(g.c+1)+'話');
 case 'explore':return investigate();
 case 'battle':return battle();
 case 'reason':return reason();
 case 'end':return result();
 case 'final':return hub(true);
 }
}
function gameAct(a,i){
 switch(a){
 case 'book':notebook();break;
 case 'album':album();break;
 case 'music':{const prev=sound;sound=true;tone([392,523,659,587,523,494,440,392,440,494]);sound=prev;break}
 case 'photo':modal('放課後の一枚','<img style="width:100%;display:block" src="assets/photo.jpg" alt="セレナとソルを囲むエトワール、ミシェル、アイリスの集合写真"><p class="note center" style="margin-top:16px">「ねえ、次は誰がここに座ると思う？」</p>');break;
 case 'chat':modal(cast[i]+'と話す',`<div class="item">${face(i)}${chats[i]}</div>`);break;
 case 'depart':depart();break;
 case 'party':begin(i);break;
 case 'recover':recover(i);break;
 case 'join':if(!g.members.includes(i))g.members.push(i);g.friends=g.friends.filter(n=>n!==i);commit();tone();toast(cast[i]+'が入部しました');break;
 case 'find':case 'ask':look(i,a==='ask');break;
 case 'battle':tone([247,330,494]);commit({stage:'battle'});break;
 case 'assist':consult();break;
 case 'investigate':commit({stage:'explore'});break;
 case 'detail':g.detail=true;save();modal('詳しく聞く',`<div class="item">${face(anchor())}<span>${variant().detail}</span></div><br><p class="note">${cast[g.lead]}「${g.lead?'最後につぶやいた言葉が気になるね。':'その話に直接関係する証拠を見直そう。'}」</p>`);break;
 case 'evidence':challenge('proof');break;
 case 'empathy':challenge('care');break;
 case 'proof':case 'care':confront(i,a);break;
 case 'reason':commit({stage:'reason',answers:[]});break;
 case 'answer':g.answers.push(i);commit();break;
 case 'previous':if(g.answers.length){g.answers.pop();commit()}else commit({stage:'battle'});break;
 case 'solve':finish();break;
 case 'report':case 'invite':finish(a);break;
 case 'retry':begin(g.partner,true);break;
 case 'advance':advance();break;
 case 'loop':modal('新しい周を始める',`事件図鑑とプレイヤー名は残し、また二人の部室から始めます。次の主人公を選んでください。<div class="actions">${bt('again:1','セレナ')}${bt('again:0','ソル')}</div>`);break;
 case 'again':commit({round:g.round+1,lead:i,stage:'prologue',members:[0,1],friends:[],results:[],c:0,partner:null,page:0});break;
 }
}