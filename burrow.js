"use strict";
const Burrow=(()=>{
const D=Cellar;
 const active=()=>view==='play'&&!!g?.under&&!!g.cellar;
 const size=20;
function portrait(name,r=0){
  const cls=name==='hero'?(g.lead?'serena':'sol'):name==='bell'?'reward':'mouse'+r;
  return `<span class="rpgArt ${cls}" role="img" aria-label="${name==='hero'?cast[g.lead]:name==='bell'?'月灯りの鈴':D.foes[r].name}"></span>`;
 }
 function pieces(d){
  const at=i=>`left:${(i%D.w+.5)*100/D.w}%;top:${(Math.floor(i/D.w)+.5)*100/D.h}%`;
  let figures='';
  for(let i=0;i<D.tiles.length;i++){
   if((D.tiles[i]==='m'||D.tiles[i]==='B')&&!d.cleared.includes(i))figures+=`<i style="${at(i)}" class="mazeFig">${portrait('mouse',D.rank(i))}</i>`;
  }
  return figures+`<i class="mazeFig catMark" style="${at(d.pos)}">${portrait('hero')}</i>`;
 }
 function box(ctx,x,y){
  for(const [a,b,w,h,c] of [[0,2,14,10,'#180d27'],[1,1,12,10,'#ffcd68'],[2,2,10,8,'#a9402b'],[1,5,12,2,'#ffe381'],[5,4,4,4,'#f69130'],[6,5,2,2,'#411c44']]){
   ctx.fillStyle=c;ctx.fillRect(x+a,y+b,w,h);
  }
 }
 function paint(canvas,d){
  const ctx=canvas.getContext('2d');
  ctx.imageSmoothingEnabled=false;
  const rect=(c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
  const circle=(x,y,r,c)=>{const glow=ctx.createRadialGradient(x,y,0,x,y,r);glow.addColorStop(0,c);glow.addColorStop(1,'#ffe68100');rect(glow,x-r,y-r,r*2,r*2)};
  const lights=[];
  for(let i=0;i<D.tiles.length;i++){
   const tile=D.tiles[i],x=(i%D.w)*size,y=Math.floor(i/D.w)*size;
   if(tile==='#'){
    const edge=D.tiles[i+D.w]&&D.tiles[i+D.w]!=='#';
    rect('#241e41',x,y,20,20);
    for(let a=0;a<2;a++)for(let b=0;b<2;b++){
     const mid=x+a*10,top=y+b*7;
     rect(['#55547e','#454671','#524976','#514775'][(i*7+a+b*2)%4],mid+1,top,9,6);
     rect('#70749c',mid+1,top,8,1);
    }
    rect('#36335b',x+1,y+14,19,4);
    if(edge){
     rect('#222140',x,y+10,20,10);rect('#3d385f',x+2,y+11,16,6);
     rect('#76759c',x,y+9,20,1);
     if(i%5===0){rect('#9e6049',x+8,y+13,4,6);rect('#ff9138',x+7,y+9,6,6);rect('#ffec90',x+9,y+6,2,7);lights.push([x+10,y+10])}
    }
   }else{
    rect('#17142e',x,y,20,20);rect(i%3?'#282342':'#2b274b',x+1,y+1,19,19);
    rect('#403857',x+3,y+2,13,1);rect('#372f52',x+2,y+3,1,9);rect('#3e375b',x+i%11+3,y+12,3,2);
    if(tile==='S')for(let j=0;j<4;j++)rect('#77c8bf',x+3+j*2,y+4+j*4,14-j*2,2);
    if(tile==='T'&&!d.found.includes(i))box(ctx,x+3,y+4);

   }
  }
  lights.forEach(([x,y])=>circle(x,y,29,'#ffac4f62'));
  const u=d.pos%D.w*size,v=Math.floor(d.pos/D.w)*size;
  circle(u+10,v+10,35,'#6dfddd73');rect('#61fbc4',u+1,v+18,18,2);
 }

 const meter=(value,max,cls='')=>`<span class="life ${cls}"><i style="width:${value*100/max}%"></i></span>`;
 function status(d){
  return `<div class="burStatus">${portrait('hero')}<div><b>${cast[g.lead]}　Lv.${D.level(d)}</b><span>元気 ${d.hp} / ${D.maxHp(d)}</span>${meter(d.hp,D.maxHp(d))}<small>MP ${d.mp} / ${D.maxMp(d)}　${D.progress(d)?'次まで '+D.progress(d)+' EXP':'Lv.MAX'}</small></div></div>
  <div class="burItems"><b>★ ${d.wins.length} / 6</b><span>たい焼き × ${d.food}</span><span>宝箱 ${d.found.length} / 4</span></div>`;
 }
 function battle(d){
  const f=d.fight,r=D.rank(f.at),e=D.foes[r];
  return `<div class="pixelBattle"><h2>${e.name}</h2><div class="foeHP">元気 ${f.hp} / ${e.hp}${meter(f.hp,e.hp,'foe')}</div>
   <div class="beast">${portrait('hero')}${portrait('mouse',r)}</div><b class="tell ${D.strong(f)?'warn':''}">${D.strong(f)?`大技「${e.move}」が来る！　まもろう`:'相手は体当たりのかまえ'}</b></div>`;
 }
 const pad=()=>`<div class="pad">${['↑','←','↓','→'].map((s,i)=>bt('burStep:'+i,s,'','pad-'+i,D.tiles[g.cellar.pos+D.offsets[i]]==='#')).join('')}</div>`;
 function controls(d){
  const f=d.fight;
  if(d.victory)return `<div class="actions">${bt('burAgain','強さを引き継いで再戦')}${gold('burLeave','地上へ戻る')}</div>`;
  if(!f)return `<div class="bagOps">${chip('burMagic','呪文')}${chip('burBag','道具')}${chip('burTrain','再戦')}</div><div class="burPad">${pad()}<div>行き先をタップ<br>または矢印で移動</div></div>`;
  return `<div class="burTurns"><div>第 ${f.turn} ターン　集中 ${'◆'.repeat(f.focus)+'◇'.repeat(2-f.focus)}${f.shield?'　守護中':''}</div>
   <div class="burMoves">${bt('burPaw','ねこパンチ')}${bt('burGuard','まもる')}${gold('burDash','流星ジャンプ','',f.focus<2)}${bt('burMagic','呪文')}${bt('burBag','道具')}${bt('burStats','装備確認')}</div>${chip('burRun','引き返す')}</div>`;
 }
 function trophy(){
  return `<div class="trophy">${portrait('bell')}<h2>月灯りの鈴</h2><p>マウス王がくれた、地下探検隊のしるし。<br>耳を澄ますと、地下からも「ちりん」と返事が聞こえる。</p></div>`;
 }
 function show(){
  ++version;
  const d=g.cellar;
  const canvas=`<div class="mazeGrid"><canvas width="${D.w*size}" height="${D.h*size}" aria-label="地下迷路。矢印で移動。星を３つ集めて右上のボスを目指そう"></canvas><div class="mazePieces">${pieces(d)}</div></div>`;
  draw(null,`<div class="burrow"><div class="burTop"><span>${icon('paw')}地下探検隊　<span>月灯りの迷路</span></span><div class="row">${chip('burStats','ステータス')}${chip('burHelp','遊び方','book')}${chip('menu','メニュー','menu')}${chip('burLeave','地上へ','home')}</div></div>
  <section class="burShell"><div class="burArena">${d.victory?trophy():d.fight?battle(d):canvas}</div>
  <aside class="burSide">${status(d)}<p role="status" class="burMsg">${esc(d.msg)}</p>${controls(d)}</aside></section></div>`,'burrowBg');
  if($('.burArena canvas')){
   const cv=$('.burArena canvas');paint(cv,d);
   cv.onclick=e=>{
    const b=cv.getBoundingClientRect(),x=Math.floor((e.clientX-b.left)*D.w/b.width),y=Math.floor((e.clientY-b.top)*D.h/b.height);
    const route=D.path(d.pos,y*D.w+x);
    if(!route.length)return;
    const token=++version;
    function advance(){
     if(!active()||version!==token||pop.open||Family.visible()||!route.length)return;
     const kind=walk(route.shift());
     if(kind==='step')setTimeout(advance,75);
    }
    advance();
   };
  }
 }
 let version=0;
 function walk(to){
  const d=g.cellar,kind=D.move(d,to);
  if(!kind)return;
  if(kind==='step'){
   save();paint($('.burArena canvas'),d);
   $('.mazePieces').innerHTML=pieces(d);
   $('.burMsg').textContent=d.msg;
   $('.burPad .pad').outerHTML=pad();
  }else{
   commit();orchestra.cue(kind==='fight'?'clash':kind==='gate'?'alert':'clue');
   if(kind==='fight')ClubTracker.update(null,'地下迷路・ネズミと勝負');
  }
  return kind;
 }
 function prize(){
  orchestra.phrase([659,880,988,1318,1760],.13);
  modal('地下探検隊のプライズ',trophy()+`<div class="actions">${bt('burRing','鈴を鳴らす')}${gold('close','戻る')}</div>`);
 }
function stats(d){
  const equips=d.owned.map(i=>{
   const a=D.gear[i];
   return bt(`burWear:${i}`,`<span><b>${a.name}${d.equip===i?'　◆ 装備中':''}</b>攻撃 +${a.power}　守備 +${a.guard}　魔力 +${a.magic}</span>`,'','item',d.equip===i||!!d.fight);
  }).join('');
  modal('ステータス',`<section class="statHero">${portrait('hero')}<div><h3>${cast[g.lead]}　Lv.${D.level(d)}</h3>
  <p>経験値 ${d.xp}　${D.progress(d)?'次まで '+D.progress(d):'MAX'}</p>
  <div class="statLine">元気 ${d.hp} / ${D.maxHp(d)}${meter(d.hp,D.maxHp(d))}MP ${d.mp} / ${D.maxMp(d)}${meter(d.mp,D.maxMp(d),'mp')}</div>
  <b>攻撃力 ${D.power(d)}　守備力 ${D.guard(d)}　魔力 ${D.magic(d)}</b></div></section>
  <h3>武器　／　${D.gear[d.equip].name}</h3>
  <p class="dim">${d.fight?'勝負が終わると装備を変更できます。':'手に入れた武器を選んで装備できます。'}</p>
  <div class="list gearList">${equips}</div>
  <div class="actions">${bt('burMagic','呪文')}${bt('burBag','道具')}${gold('close','戻る')}</div>`);
 }
 function bag(d,magic){
  const rows=(magic?D.spells:D.consumables).map(row=>{
   const unlocked=!magic||D.level(d)>=row.level;
   const info=magic?unlocked?`MP ${row.mp}`:`Lv.${row.level}で習得`:`残り ${d[row.id]}個`;
   const line=row.id==='heal'?`元気を${19+D.magic(d)}回復`:row.text;
   return bt(`bur${row.id}`,`<span><b>${row.name}　／　${info}</b>${line}</span>`,'','item',!D.usable(d,row.id));
  }).join('');
  modal(magic?'呪文':'道具',`<p>元気 ${d.hp}/${D.maxHp(d)}　MP ${d.mp}/${D.maxMp(d)}</p><p class="dim">${d.fight?'使うと１ターン経過します。':'探索中は回復のみ使えます。'}</p><div class="list">${rows}</div>
   <div class="actions">${bt('burStats','ステータス')}${gold('close','戻る')}</div>`);
 }
 function act(a,i){
  ++version;
  if(a==='burEnter'){
   commit({under:true,cellar:g.cellar||D.fresh()});return;
  }
  if(a==='burPrize'&&g.moonBell)return prize();
  if(a==='burRing'&&g.moonBell){orchestra.phrase([1318,1760,1976],.14);return}
  if(!active())return;
  const d=g.cellar;
  switch(a){
   case 'burHelp':modal('月灯りの迷路',`<p class="leadline">行き先を選ぶか、十字ボタン・矢印キー・WASDで移動。ネズミに３勝したら、右上の王冠に挑もう。左上の階段と宝箱で元気・MPが全回復します。宝箱から出た武器は「ステータス」で装備できます。</p><p class="leadline">ねこパンチで集中が１増え、まもると一気に満タン。大技の予告が出たらまもって、次のターンで流星ジャンプ！　たい焼きは元気を22回復します。</p><p class="leadline">勝負に負けても星とレベルは残ります。「再戦」で経験値を集めると最大レベル10まで育ちます。地上へ戻っても迷路の続きから遊べます。</p><div class="actions">${gold('close','探検に戻る')}</div>`);return;
   case 'burLeave':commit({under:false});return;
   case 'burAgain':if(d.victory&&D.training(d))commit();return;
   case 'burStats':stats(d);return;
   case 'burTrain':modal('ネズミたちと再戦',`階段からもう一度出発し、全てのネズミと再戦できます。経験値と装備、星は残ります。宝箱は開けたままです。<div class="actions">${bt('close','戻る')}${gold('burPractice','再戦する')}</div>`);return;
   case 'burPractice':if(D.training(d))commit();return;
   case 'burMagic':bag(d,true);return;
   case 'burBag':bag(d,false);return;
   case 'burWear':if(!d.fight&&d.owned.includes(i)){d.equip=i;save();orchestra.cue('clue');stats(d)}return;
   case 'burStep':walk(d.pos+D.offsets[i]);return;
  }
  const before=D.level(d),hp=d.hp,foe=d.fight?.hp,kind=D.play(d,a.slice(3).toLowerCase());
  if(!kind)return;
  if(kind==='prize')g.moonBell=true;
  commit();
  orchestra.cue(kind==='prize'?'join':kind==='win'?'clue':kind==='retry'?'alert':a==='burDash'?'clash':'step');
  if(kind==='turn'){
   const burst=document.createElement('div');
   burst.className='turnFX';
   burst.innerHTML=`<b>${d.hp>hp?'+':''}${d.hp-hp}</b><b>${foe>d.fight.hp?'−'+(foe-d.fight.hp):a==='burGuard'?'集中！':a==='burward'?'守護！':''}</b>`;
   $('.beast').append(burst);
   setTimeout(()=>burst.remove(),1100);
  }
  if(D.level(d)>before){orchestra.cue('join');ClubTracker.update(null,'地下迷路・レベル'+D.level(d)+'にアップ')}
  if(kind==='win'||kind==='prize')ClubTracker.update(null,kind==='win'?'地下迷路・星を獲得':'地下迷路・マウス王に勝利');
 }
 document.addEventListener('keydown',e=>{
  if(!active()||Family.visible()||pop.open||e.metaKey||e.altKey||e.ctrlKey)return;
  const i=({ArrowUp:0,ArrowLeft:1,ArrowDown:2,ArrowRight:3,KeyW:0,KeyA:1,KeyS:2,KeyD:3})[e.code];
  if(i!=null){e.preventDefault();act('burStep',i)}
  else if(e.key==='Escape'&&!e.repeat){e.preventDefault();act('burLeave')}
 });
 return {active,act,show,portrait};
})();
