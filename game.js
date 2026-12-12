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
 scene.style.backgroundImage=`url(assets/${pic}.jpg)`; scene.className=css;
 app.innerHTML=body; window.scrollTo(0,0);
}
function modal(title,body){
 pop.innerHTML=`<div class="spread"><h2 id="heading">${title}</h2><button class="close" data-act="close" aria-label="閉じる">×</button></div>`+body;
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
 <label class="field">プレイヤー名<input id="name" required maxlength="12" autocomplete="off" placeholder="好きな名前を入力" value="${esc(draft.name)}"><small>12文字まで。部員手帳とセーブ画面に表示します。</small></label>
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
function commit(changes={}){Object.assign(g,changes);save();pop.close();render()}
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
