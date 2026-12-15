"use strict";
const Burrow=(()=>{
const D=Cellar;
 const active=()=>view==='play'&&!!g?.under&&!!g.cellar;
 const size=20;
const sprite=(file,n,cols,rows,label,cls='')=>`<span class="rpgArt ${cls}" role="img" aria-label="${label}" style="background-image:url(assets/${file}.webp);background-size:${cols*100}% ${rows*100}%;background-position:${n%cols*100/(cols-1)}% ${Math.floor(n/cols)*100/(rows-1)}%"></span>`;
 function portrait(name,r=0){
  if(name==='medal')return sprite('royals',5,3,2,'星祭りのメダル');
  if(name==='royal')return sprite('royals',r,3,2,D.floors[r].phase,'lord risen');
  if(name==='pose')return sprite(g.lead?'serenaSheet':'solSheet',r,2,2,cast[g.lead],'pose');
  if(name==='gear')return sprite('treasureSheet',r,4,3,(D.gear[r]||D.consumables[r-9]).name,'treasure');
  if(name==='mouse'&&r>=3){
   const index=(r-3)%4;
   const cls=index===3?'lord':[3,4,5,7,9].includes(r)?'reverse':'';
   return sprite('foes'+(Math.floor((r-3)/4)+2),index,2,2,D.foes[r].name,cls);
  }
  const cls=name==='hero'?(g.lead?'serena':'sol'):name==='bell'?'reward':'mouse'+r;
  return `<span class="rpgArt ${cls}" role="img" aria-label="${name==='hero'?cast[g.lead]:name==='bell'?'月灯りの鈴':D.foes[r].name}"></span>`;
 }
function mini(dir=2){
  return sprite('miniCats',(g.lead?0:4)+[2,1,0,3][dir],4,2,cast[g.lead],'miniCat');
 }
 function pieces(d){
  const at=i=>`left:${(i%D.w+.5)*100/D.w}%;top:${(Math.floor(i/D.w)+.5)*100/D.h}%`;
  const tiles=D.floor(d).tiles,gold=tiles.indexOf('G'),boss=tiles.indexOf('B');
  let figures=D.hasGold(d)?'':`<i class="mazeFig goldCache" style="${at(gold)}" role="img" aria-label="金の宝箱"></i>`;
  if(!D.defeated(d))figures+=`<i class="mazeFig royalGate ${d.wins.length>=D.floor(d).need?'ready':''}" style="${at(boss)}" role="img" aria-label="階の主の王冠"></i>`;
  return figures+`<i class="mazeFig catMark" style="${at(d.pos)}">${mini(d.direction)}</i>`;
 }
 // Architectural details in the map share the palette of each battle backdrop.
 const palettes=[
  ['#55547e','#454671','#524976','#514775','#70749c','#282342','#2b274b','#ffac4f62'],
  ['#326383','#225370','#397493','#335575','#8bc8d6','#153244','#143748','#5ffbff98'],
  ['#734250','#7f5150','#895a48','#785369','#e29b66','#332432','#3c2839','#ff8f5691'],
  ['#624360','#72505f','#73576a','#634356','#f0b265','#381f31','#332337','#ffc05c98'],
  ['#484684','#494575','#455797','#4a5997','#a491e2','#222445','#232949','#d697ffac']
 ];
 function box(ctx,x,y,gold=false){
  for(const [a,b,w,h,c] of [[0,2,14,10,'#180d27'],[1,1,12,10,'#ffcd68'],[2,2,10,8,'#a9402b'],[1,5,12,2,'#ffe381'],[5,4,4,4,'#f69130'],[6,5,2,2,'#411c44']]){
   ctx.fillStyle=gold?({'#a9402b':'#fdb225','#ffcd68':'#fff595','#ffe381':'#fff9df','#f69130':'#c37705'}[c]||c):c;
   ctx.fillRect(x+a,y+b,w,h);
  }
 }
 // Draw landmarks only on solid tiles. Preserve clear paths in every palette.
 function landmark(ctx,floor,i,x,y,edge){
  const seed=(i*37+Math.floor(i/D.w)*11)%97;
  const dot=(u,v,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x+u,y+v,w,h)};
  function stamp(u,v,colors,lines){
   lines.forEach((line,b)=>[...line].forEach((ch,a)=>{
    if(colors[ch])dot(u+a,v+b,1,1,colors[ch]);
   }));
  }
  if(floor===0){
   if(!edge&&seed%5===0){
    stamp(4,1,{g:'#a4a1c4',r:'#302745',b:'#4c3e8e',c:'#6497dc',y:'#edc880',w:'#fff1b4'},
     ['....ggg....','...gbbbg...','..gbbcbbg..','.gbbcccbbr.','gbbcccccbbr','gbccwywccbr','gbcccycccbr','gbbbbybbbbr','ggggggggggg','gbbbbybbbbr','gbccbybccbr','gbccbybccbr','gbccbybccbr','gbbbbybbbbr','rrrrrrrrrrr','ggggggggggg']);
   }else if(seed%6===1){
    for(let j=0;j<4;j++){
     dot(1+j*4,0,1,3+(seed+j)%5,'#192c44');
     dot(1+j*4,3+(seed+j)%5,3,2,'#34736a');dot(2+j*4,3+(seed+j)%5,1,1,'#84c08f');
    }
   }
  }else if(floor===1){
   const h=edge?8:17;
   dot(1,1,19,h,'#194869');
   for(let j=0;j<3;j++){
    const u=(seed*7+j*4)%14,v=(seed+j*11)%(h-2);
    dot(u+1,v+1,5,1,'#397fa1');dot(u+2,v+1,2,1,'#72c4cb');
   }
   if(!edge&&seed%3===0)stamp(2,3,{b:'#7cc3f4',c:'#5667a0',w:'#dbffff'},
    ['......b........','.....bwb.......','.....bwc....b..','..c..bwc...bwc.','.bwc.bwc..bwc..','.bwc.bwccbwcc..','.bwc.bbccbcc...','..bc.bcbbcc....','..bbcbbcc......','..cbcccc.......','...ccc.........']);
  }else if(floor===2){
   const rows=edge?1:2;
   for(let row=0;row<rows;row++){
    dot(0,row*9,20,9,'#331c33');dot(0,8+row*9,20,1,'#c98954');
    for(let j=0;j<6;j++){
     const h=4+(seed+j*7+row)%4,col=(seed+j*3+row)%7,u=1+3*j,v=8+row*9-h;
     dot(u,v,2,h,['#914438','#93634f','#5d608c','#466d67','#b9754b','#774459','#955c39'][col]);
     if(col!==3)dot(u,v+1,2,1,'#e4a966');
    }
   }
   dot(18,0,2,rows*9,'#522a36');dot(18,0,1,rows*9,'#bb794f');
  }else if(floor===3){
   dot(0,2,20,5,'#442442');dot(0,3,20,3,'#9f6650');dot(0,3,20,1,'#efa96d');
   if(i%3)dot(3,2,3,6,'#dda164');
   if(!edge&&seed%3!==0)stamp(3,1,{g:'#ca844c',o:'#713d32',d:'#3a233e',y:'#ffcf7c'},
    ['.....gggg.....','..gg.goog.gg..','.gygggooggoyg.','.gyyggggggoog.','..gggddddggg..','ggggddggddgggg','gyggdgyygdggog','goggdgyygdggog','ggggddggddgggg','..gggddddggg..','.gggggggggoog.','.gogggooggogg.','..gg.goog.gg..','.....gggg.....']);
  }else{
   const p=seed%3?'#9061b4':'#ba7da8';
   for(let j=0;j<(edge?2:5);j++){
    const u=(seed+j*7)%15,v=(seed+j*3)%(edge?4:13);
    dot(u,v,5,4,'#364478');dot(u+1,v,3,2,'#4d7290');
    if(j===1||j===3)stamp(Math.min(13,u),v,{p,w:'#e8c8fa',y:'#ffdd88'},['..p.p..','.ppwpp.','ppwywpp','.ppwpp.','..p.p..']);
   }
  }
 }
 const layers=new WeakMap();
 function drawFloor(canvas,d){
  const ctx=canvas.getContext('2d'),tiles=D.floor(d).tiles,c=palettes[d.floor];
  ctx.imageSmoothingEnabled=false;
  const rect=(c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
  const circle=(x,y,r,c)=>{const glow=ctx.createRadialGradient(x,y,0,x,y,r);glow.addColorStop(0,c);glow.addColorStop(1,'#ffe68100');rect(glow,x-r,y-r,r*2,r*2)};
  const lights=[];
  for(let i=0;i<tiles.length;i++){
   const tile=tiles[i],x=(i%D.w)*size,y=Math.floor(i/D.w)*size;
   if(tile==='#'){
    const edge=tiles[i+D.w]&&tiles[i+D.w]!=='#';
    rect('#241e41',x,y,20,20);
    for(let a=0;a<2;a++)for(let b=0;b<2;b++){
     const mid=x+a*10,top=y+b*7;
     rect(c[(i*7+a+b*2)%4],mid+1,top,9,6);
     rect(c[4],mid+1,top,8,1);
    }
    rect('#36335b',x+1,y+14,19,4);
    landmark(ctx,d.floor,i,x,y,edge);
    if(edge){
     rect('#222140',x,y+10,20,10);rect('#3d385f',x+2,y+11,16,6);
     rect('#76759c',x,y+9,20,1);
     if(i%5===0){rect('#9e6049',x+8,y+13,4,6);rect('#ff9138',x+7,y+9,6,6);rect('#ffec90',x+9,y+6,2,7);lights.push([x+10,y+10])}
    }
   }else{
    rect('#17142e',x,y,20,20);rect(i%3?c[5]:c[6],x+1,y+1,19,19);
    rect('#403857',x+3,y+2,13,1);rect('#372f52',x+2,y+3,1,9);rect('#3e375b',x+i%11+3,y+12,3,2);
    if(tile==='S'){
     for(let j=0;j<4;j++)rect('#77c8bf',x+3+j*2,y+4+j*4,14-j*2,2);
    }
    if(tile==='B'&&!D.defeated(d)){
     const ready=d.wins.length>=D.floor(d).need;
     circle(x+10,y+10,20,ready?'#ffb235c7':'#cb81ff89');
     const crown=['.......y.......','......ywy......','yy....yyy....yy','yyy..yyyyy..yyy','wyy.yyywyyy.yyw','.yyyyyrrryyyyy.','.yoyyyrwryyyoy.','.yoyyyrrryyyoy.','.yoooooooooooy.','..wwyyyyyyyww..','..ooooooooooo..','..yyyyyyyyyyy..'];
     crown.forEach((row,b)=>[...row].forEach((ch,a)=>{
      if(ch!=='.')rect(({y:'#ffd35a',r:'#b22651',o:'#bd6429',w:'#fff7a6'})[ch],x+3+a,y+4+b,1,1);
     }));
    }
    if(tile==='G'&&!D.hasGold(d)){
     circle(x+10,y+10,22,'#ffda4aed');
     ctx.save();ctx.translate(x+1,y+2);ctx.scale(1.28,1.28);box(ctx,0,0,true);ctx.restore();
    }
    if(tile==='T'&&!d.found.includes(i)){
     if(d.party.includes(5))circle(x+10,y+10,20,'#89ffeabf');
     box(ctx,x+3,y+4);
    }

   }
  }
  lights.forEach(([x,y])=>circle(x,y,29,c[7]));
 }
 function paint(canvas,d){
  let layout=layers.get(canvas);
  if(!layout){
   layout=document.createElement('canvas');
   layout.width=canvas.width;layout.height=canvas.height;
   drawFloor(layout,d);layers.set(canvas,layout);
  }
  const ctx=canvas.getContext('2d'),tiles=D.floor(d).tiles;
  ctx.drawImage(layout,0,0);
  const rect=(c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
  const circle=(x,y,r,c)=>{
   const glow=ctx.createRadialGradient(x,y,0,x,y,r);
   glow.addColorStop(0,c);glow.addColorStop(1,'#6dfddd00');rect(glow,x-r,y-r,r*2,r*2);
  };
  if(d.target!=null){
   const route=D.path(d.pos,d.target,d);
   for(const [j,n] of route.entries()){
    const x=n%D.w*size+10,y=Math.floor(n/D.w)*size+10;
    if(j===route.length-1){
     ctx.strokeStyle='#9dffde';ctx.lineWidth=1;
     ctx.strokeRect(x-9.5,y-9.5,19,19);
    }else if(tiles[n]!=='G'&&tiles[n]!=='T'){
     rect('#7cead6bb',x-1,y-1,3,3);
    }
   }
  }
  const u=d.pos%D.w*size,v=Math.floor(d.pos/D.w)*size;
  circle(u+10,v+10,35,'#6dfddd73');rect('#61fbc4',u+1,v+18,18,2);
 }

 const meter=(value,max,cls='')=>`<span class="life ${cls}"><i style="width:${value*100/max}%"></i></span>`;
 function team(d){
  if(d.victory)return '';
  const f=d.fight;
  const row=d.party.map(n=>{
   const spent=f?.used.includes(n);
   return bt(f?'burAid:'+n:'burParty',`${face(n)}<span>${f&&!spent?'▶ ':''}${cast[n]}<b>${spent?'応援済み':D.skills[n].name}</b></span>`,'','assist',spent);
  }).join('');
  return `<div class="partyBar">${row}${!f&&d.party.length<2?bt('burParty',d.party.length?'＋ 編成':'＋ 仲間を編成','','assist empty'):''}</div>`;
 }
 function status(d){
  const room=D.floor(d);
  return `<div class="burStatus">${portrait('hero')}<div><b>${cast[g.lead]}　Lv.${D.level(d)}</b><span>元気 ${d.hp} / ${D.maxHp(d)}</span>${meter(d.hp,D.maxHp(d))}<small>MP ${d.mp} / ${D.maxMp(d)}　${D.progress(d)?'次まで '+D.progress(d)+' EXP':'Lv.MAX'}</small></div></div>
  ${d.fight||d.victory?'':`<div class="burItems"><b>★ ${d.wins.length} / ${room.count}</b><span>たい焼き × ${d.food}</span>${bt('burCipher',D.allChests(d)?'暗号完成 ▸':`宝箱 ${D.chestCount(d)} / ${D.chestTotal(d)} ▸`,'','cipherBtn')}</div>`}${team(d)}`;
 }
 function battle(d){
  const f=d.fight,e=D.enemy(d),big=D.strong(f),stance=D.stance(d);
  const hit=D.incoming(d);
  const tell=f.stun?'足止め中！　あと'+f.stun+'ターン':big?`大技「${e.move}」${f.shield?'　守護中':'　まもろう！'}`:'体当たりのかまえ';
  return `<div class="pixelBattle"><h2>${e.rare?'<small>希少種</small>':e.boss?`<small>第${f.phase===2?'二':'一'}形態</small>`:''}${e.name}</h2><div class="foeHP">元気 ${f.hp} / ${e.hp}${meter(f.hp,e.hp,'foe')}</div>${stance?`<div class="bossStance">${stance.hint}</div>`:''}
   <div class="beast"><div class="fighter">${portrait('hero')}</div><div class="rival ${e.boss?'major':''}">${f.phase===2?portrait('royal',d.floor):portrait('mouse',e.id)}</div></div><b class="tell ${big&&!f.stun?'warn':''}">${tell}${hit?`<span class="hitForecast ${hit>=d.hp?'danger':''}">元気 −${hit}</span>`:''}</b></div>`;
 }
 const pad=()=>`<div class="pad">${['↑','←','↓','→'].map((s,i)=>bt('burStep:'+i,s,'','pad-'+i,D.floor(g.cellar).tiles[g.cellar.pos+D.offsets[i]]==='#')).join('')}</div>`;
 function controls(d){
  const f=d.fight;
  if(d.victory)return `<div class="actions">${d.floor<4?gold('burGo:'+(d.floor+1),`地下${d.floor+2}階へ`):gold('burLeave','地上へ戻る')}${D.chestCount(d)<D.chestTotal(d)?bt('burSearch','宝箱を探す'):''}${D.allChests(d)?bt('burEncore:0','最後の拍手'):''}${bt('burAgain','この階で再戦')}</div>`;
  if(!f)return `<div class="bagOps">${chip('burMagic','呪文')}${chip('burBag','道具')}${D.defeated(d)?chip('burSearch','探索終了'):chip('burTrain','再戦')}</div><div class="burPad">${pad()}<div class="directions">${d.target!=null?gold('burContinue','移動を再開'):'行き先をタップ<br>または矢印で移動'}</div></div>`;
  const skills=[f.shield&&`守護 ${f.shield}`,f.song&&`旋律 ${f.song}`,f.scan&&('弱点 '+(D.enemy(d).weak==='magic'?'呪文':'打撃')),f.echo&&'一撃強化'].filter(Boolean);
  return `<div class="burTurns"><div>第 ${f.turn} ターン　集中 ${'◆'.repeat(f.focus)+'◇'.repeat(2-f.focus)}${skills.length?'<small>'+skills.join(' ・ ')+'</small>':''}</div>
   <div class="burMoves">${bt('burPaw',`ねこパンチ<small>${D.attack(d,'paw').points}点</small>`)}${bt('burGuard',`まもる<small>元気 −${D.incoming(d,true)}</small>`)}${gold('burDash',`流星ジャンプ<small>${f.focus<2?'集中あと'+(2-f.focus):D.attack(d,'dash').points+'点'}</small>`,'',f.focus<2)}${bt('burMagic','呪文')}${bt('burBag','道具')}${bt('burStats','装備確認')}</div>${chip('burRun','引き返す')}</div>`;
 }
 function trophy(d){
  if(!d)return `<div class="trophy">${portrait('bell')}<h2>月灯りの鈴</h2><p>マウス王がくれた、地下探検隊のしるし。<br>耳を澄ますと、地下からも「ちりん」と返事が聞こえる。</p></div>`;
  const a=D.gear[d.floor+4];
  return `<div class="trophy"><div class="souvenir">${portrait('pose',2)}${d.floor===4?portrait('medal'):portrait('gear',d.floor+4)}</div><h2>${d.floor===4?'星祭りのメダル':a.name}</h2><p>${D.floor(d).ending}</p><b>${d.floor===4?a.name+'　／　':''}${a.effect}</b></div>`;
 }
 const backdrop=i=>i?'arena'+(i+1):'moonHall';
 // Start downloading the two sheets only when an encounter needs them.
 const warmed=new Set();
 function warm(file){
  if(warmed.has(file))return;
  const sheet=new Image();
  sheet.onerror=()=>warmed.delete(file);
  sheet.src='assets/'+file+'.webp';warmed.add(file);
 }
 function celebrate(d,kind,before,action,opponent){
  const hero=$('.catMark');
  if(!hero)return;
  hero.innerHTML=mini(2);
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const words=D.level(d)>before?'レベルアップ！　Lv.'+D.level(d):kind==='win'?'星を手に入れた！':'再戦に勝利！';
  const move=D.spells.find(s=>s.id===action)?.name||(action==='dash'?'流星ジャンプ':'ねこパンチ');
  const strip=document.createElement('div');
  strip.className='cutIn celebrate';
  strip.innerHTML=`${portrait('pose',2)}<div><small>${move}　／　${opponent.name}と握手</small>${words}</div>`;
  $('.burArena').append(strip);
  setTimeout(()=>strip.remove(),1400);
 }
 function show(){
  ++version;
  const d=D.prepare(g.cellar,g.lead,g.members),room=D.floor(d);
  if(d.fight){
   warm(g.lead?'serenaSheet':'solSheet');
   if(D.enemy(d).boss)warm('royals');
  }
  const canvas=`<div class="mazeGrid"><canvas width="${D.w*size}" height="${D.h*size}" aria-label="${room.name}。矢印で移動。星を${room.need}つ集めて王冠を目指そう"></canvas><div class="mazePieces">${pieces(d)}</div></div>`;
  draw(null,`<div class="burrow" style="--arena:url(assets/${backdrop(d.floor)}.webp)"><div class="burTop"><span>${icon('paw')}地下${d.floor+1}階　<span>${room.name}</span></span><div class="row">${bt('burFloors','階層','','chip',!!d.fight)}${chip('burParty','編成')}${chip('burStats','ステータス')}${chip('burHelp','遊び方','book')}${chip('menu','メニュー','menu')}${chip('burLeave','地上へ','home')}</div></div>
  <section class="burShell"><div class="burArena">${d.victory?trophy(d):d.fight?battle(d):canvas}</div>
  <aside class="burSide">${status(d)}<p role="status" class="burMsg">${esc(d.msg)}</p>${controls(d)}</aside></section></div>`,'burrowBg');
  if($('.burArena canvas')){
   const cv=$('.burArena canvas');paint(cv,d);
   cv.onclick=e=>{
    const b=cv.getBoundingClientRect(),x=Math.floor((e.clientX-b.left)*D.w/b.width),y=Math.floor((e.clientY-b.top)*D.h/b.height);
    follow(d,y*D.w+x);
   };
  }
 }
 function follow(d,destination){
  const route=D.path(d.pos,destination,d);
  if(!route.length)return;
  d.target=destination;
  const token=++version;
  function advance(){
   if(!active()||version!==token||!route.length)return;
   if(pop.open||Family.visible()){
    const instructions=$('.directions');
    if(instructions&&d.target!=null)instructions.innerHTML=gold('burContinue','移動を再開');
    return;
   }
   const kind=walk(route.shift());
   if(kind==='step'&&route.length)setTimeout(advance,110);
  }
  advance();
 }
 let version=0;
 function walk(to){
  const d=g.cellar,from=d.pos,owned=d.owned.length,kind=D.move(d,to);
  if(to===d.target||kind==='gate')delete d.target;
  if(!kind)return;
  if(kind==='step'){
   $('.celebrate')?.remove();
   save();paint($('.burArena canvas'),d);
   const layer=$('.mazePieces'),walker=layer.querySelector('.catMark');
   walker.style.left=(d.pos%D.w+.5)*100/D.w+'%';
   walker.style.top=(Math.floor(d.pos/D.w)+.5)*100/D.h+'%';
   walker.innerHTML=mini(d.direction);
   if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
    const x=(from%D.w-d.pos%D.w)*layer.clientWidth/D.w;
    const y=(Math.floor(from/D.w)-Math.floor(d.pos/D.w))*layer.clientHeight/D.h;
    walker.animate([{transform:`translate(${x}px,${y}px)`},{transform:`translate(${x/2}px,${y/2-2}px)`},{transform:'translate(0,0)'}],100);
   }
   $('.burMsg').textContent=d.msg;
   $('.burPad .pad').outerHTML=pad();
   const instructions=$('.directions');
   if(d.target==null)instructions.innerHTML='行き先をタップ<br>または矢印で移動';
   else if(!instructions.querySelector('button[data-act="burStop"]'))instructions.innerHTML=bt('burStop','立ち止まる','','chip');
  }else{
   commit();orchestra.cue(kind==='fight'?'clash':kind==='gate'?'alert':'clue');
   if(kind==='gold')chest(d);
   if(kind==='loot'&&d.owned.length>owned){
    const n=d.owned.at(-1);
    $('.burMsg').innerHTML=bt('burNewGear:'+n,`${portrait('gear',n)}<span>${D.gear[n].name}を入手！<b>装備と比較 ▸</b></span>`,'','foundGear');
   }
   if(kind==='fight'){
    const e=D.enemy(d);
    banner(e.boss?'階の主　登場':e.rare?'希少種に遭遇':'ガサッ！　ネズミが現れた',e.name);
    ClubTracker.update(null,D.floor(d).name+'・'+e.name+'と勝負');
   }
  }
  return kind;
 }
 function prize(){
  orchestra.phrase([659,880,988,1318,1760],.13);
  modal('地下探検隊のプライズ',trophy()+`<div class="actions">${bt('burRing','鈴を鳴らす')}${gold('close','戻る')}</div>`);
 }
function party(d){
  const choices=g.members.filter(n=>D.skills[n]&&n!==g.lead).map(n=>{
   const joined=d.party.includes(n),skill=D.skills[n];
   return bt(`burToggle:${n}`,`${face(n)}<span><b>${cast[n]}　${skill.name}</b>${skill.text}</span><em>${joined?'同行中':'＋'}</em>`,'','item ally'+(joined?' joined':''),!!d.fight||!joined&&d.party.length>=2);
  }).join('');
  modal('探検隊の編成',`<p><b>${cast[g.lead]}　／　${g.lead?'呪文・回復が得意':'打撃が得意'}</b>　同行 ${d.party.length} / 2</p><p class="dim">${d.fight?'勝負中は編成を変更できません。':'入部した仲間を選んで追加。同行中の仲間を選ぶと外せます。'} 勝負では仲間の顔を押すと、１人１回、ターンを使わずに応援してくれます。</p><div class="list">${choices}</div><div class="actions">${gold('close','探検に戻る')}</div>`);
 }
 function floors(d){
  const rows=D.floors.map((room,i)=>{
   const state=i===d.floor?d:d.history[i],locked=i>d.unlocked;
   const info=locked?'前の階の主に勝つと開放':`目安 Lv.${room.min}　★ ${state?.wins.length||0} / ${room.count}　${state?.victory||state?.cleared.includes(room.tiles.indexOf('B'))?'踏破済み':'必要な星 '+room.need}　${d.charms.includes(i)?'金の宝箱 ✓':'金の宝箱 未発見'}`;
   return bt(`burGo:${i}`,`<span><b>地下${i+1}階　${room.name}${i===d.floor?'　◆ 現在地':''}</b>${info}</span>`,'','item',locked||i===d.floor);
  }).join('');
  modal('地下探検隊',`<p class="dim">行ったことのある階は、前の位置から再開します。階を移ると元気・MPが全回復します。</p><div class="list">${rows}</div><div class="actions">${gold('close','戻る')}</div>`);
 }
 function banner(title,label,id){
  const arena=$('.burArena');
  if(!arena||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const strip=document.createElement('div');
  strip.className='cutIn'+(id!=null?' duet':'');
  strip.innerHTML=`${id!=null?face(id):''}<div><small>${title}</small>${label}</div>`;
  arena.append(strip);
  setTimeout(()=>strip.remove(),1400);
 }
 function animateTurn(d,action,hp,foe){
  const player=$('.fighter'),other=$('.rival'),arena=$('.burArena');
  const foeDamage=foe-d.fight.hp,delta=d.hp-hp;
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const magic=D.spells.find(s=>s.id===action);
  const strike=action==='paw'||action==='dash';
  const target=foeDamage?other:player;
  const pose=n=>{if(player.isConnected)player.innerHTML=n===null?portrait('hero'):portrait('pose',n)};
  if(strike||magic)pose(strike?0:3);
  if(strike)player.animate([{translate:'0'},{translate:'38% -8%'},{translate:'0'}],390);
  if(magic||action==='dash'){
   const hue={heal:'#82ffd6',ward:'#78dfff',star:'#ffde6d',nova:'#bdaaff',waltz:'#ffa4cb',zodiac:'#aff6ff',dawn:'#ffaf69'}[action]||'#ffdf86';
   const wave=document.createElement('i');
   wave.className='spellWave';wave.style.color=hue;
   wave.innerHTML=Array.from({length:12},(_,i)=>`<b style="--angle:${i*30}deg">${i%2?'✦':'✧'}</b>`).join('');
   target.append(wave);setTimeout(()=>wave.remove(),800);
   if(d.fight.turn!==1&&['dawn','zodiac'].includes(action))banner(cast[g.lead],magic.name,g.lead);
   orchestra.phrase(magic?[659,880,1175,1320]:[440,660,880],.065);
  }
  const shake=el=>el.animate([{translate:'0'},{translate:'-6px'},{translate:'5px'},{translate:'-3px'},{translate:'0'}],220);
  if(foeDamage)shake(action==='dash'||action==='dawn'?arena:other);
  if(delta<0)setTimeout(()=>{if(player.isConnected){pose(1);shake(player)}},385);
  setTimeout(()=>pose(null),890);
  const burst=document.createElement('div');
  burst.className='turnFX';
  burst.innerHTML=`<b>${delta?(delta>0?'+':'')+delta:''}</b><b>${foeDamage?'−'+foeDamage:action==='guard'?'集中！':action==='ward'?'守護！':''}</b>`;
  $('.beast').append(burst);
  setTimeout(()=>burst.remove(),1100);
 }
 const charmArt=i=>sprite('charms',i+1,3,2,D.charms[i]?.name||'金の宝箱','treasure');
 function changes(d,slot,id){
  const diff=D.equipmentChange(d,slot,id);
  const parts=diff.map((v,n)=>v?`<span class="${v>0?'up':'down'}">${['攻撃','守備','魔力'][n]} ${v>0?'＋':'−'}${Math.abs(v)}</span>`:'').join('');
  return `<span class="gearDiff">${parts||'能力値は同じ'}</span>`;
 }
 function encore(i=0){
  const lines=[
   ['セレナ','宝箱の底に、一文字ずつ。集めた二十五文字を、階段の順に並べると……。'],
   ['ソル','「さいごまで　はくしゅを　していたの　だれだろう　みつけてね」'],
   ['リラ','幕が下りたら、私、いつも最後に手をたたいてたの。誰にも聞こえないと思ってた。'],
   ['セレナ','……聞こえたよ。私たちがここまで来られたのは、あなたの拍手を追いかけてきたから。'],
   ['ソル','今夜は、ぼくたちの番だ。リラ、もう一曲！'],
   ['星降る庭','一度、二度。小さな手がいくつも重なった。最後の拍手が誰のものだったか、今夜は誰にもわからなかった。'],
   ['セレナ','地下２階で、半拍遅れの拍手が聞こえるって言ってたよね。みんなが帰ったあとも、ここで舞台を守っていたのは……？']
  ];
  if(!lines[i])return;
  const [speaker,line]=lines[i];
  const action=i===6?gold('burEncore:1','もう一度考える'):i===1?`${bt('burEncore:2','女王リラ')}${bt('burEncore:6','客席のみんな')}`:i===5?gold('close','幕を下ろす'):gold('burEncore:'+(i+1),'次へ');
  modal('最後の拍手',`<div class="encore"><img src="assets/${i<2||i===6?'arena5':'encore'}.webp" alt="星降る庭"><section><b>${speaker}</b><p>${line}</p></section></div><div class="actions">${i>0&&i!==6?chip('burEncore:'+(i-1),'戻る'):''}${action}</div>`);
  if(!i||i===5)orchestra.phrase(i?[523,659,784,988,1047]:[392,523,659,784],.155);
 }
 function fragments(d){
  const verse='さいごまではくしゅをしていたのだれだろうみつけてね';
  let n=0;
  const rows=D.floors.map((room,i)=>{
   const state=d.floor===i?d:d.history?.[i];
   const letters=Array.from(room.tiles,(ch,j)=>'TG'.includes(ch)?j:-1).filter(j=>j>=0).map((pos,j)=>{
    const found=room.tiles[pos]==='G'?d.charms.includes(i):state?.found.includes(pos);
    if(found)n++;
    return `<span class="${found?'read':''}">${found?verse[i*5+j]:'・'}</span>`;
   }).join('');
   return `<div><b>地下${i+1}階</b>${letters}</div>`;
  }).join('');
  modal('宝箱の暗号',`<p>宝箱の底には、小さな文字がひとつずつ。全部で25文字の伝言になるようだ。</p><div class="fragments">${rows}</div><p class="dim">発見した文字　${n} / 25</p><div class="actions">${D.allChests(d)?gold('burEncore:0','最後の拍手を読む'):''}${bt('close','戻る')}</div>`);
 }
 function chest(d){
  const i=d.floor,a=D.charms[i],previous=D.charms[d.charm];
  orchestra.phrase([523,659,784,1047,1318,1568],.092);
  modal('金の宝箱を開けた！',`<section class="lootCard" style="--chamber:url(assets/${backdrop(i)}.webp)">
   <div>${charmArt(-1)}${charmArt(i)}</div><h3>${a.name}</h3><p>${a.effect}</p></section>
   <div class="giftDiff">${changes(d,'charm',i)}</div><p class="lootNote">${a.story}</p>${D.allChests(d)?gold('burEncore:0','暗号が完成！　最後の拍手を読む'):''}
   <div class="lootCompare">${previous?charmArt(d.charm):''}<div>${previous?`<b>装備中　${previous.name}</b>${previous.effect}`:'アクセサリーは武器と一緒に１つ装備できます。'}</div></div>
   <p class="dim">持ち帰った品はステータスで付け替えられます。</p>
   <div class="actions">${bt('close','しまう')}${gold('burPut:'+i,previous?'付け替える':'今すぐ装備')}</div>`);
  ClubTracker.update(null,D.floor(d).name+'・金の宝箱を発見');
 }
 function accessories(d){
  const list=d.charms.slice().sort((a,b)=>a-b).map(i=>{
   const a=D.charms[i],worn=d.charm===i;
   return bt(`burCharm:${i}`,`${charmArt(i)}<span><b>${a.name}${worn?'　◆ 装備中':''}</b>${a.effect}${!worn?changes(d,'charm',i):''}</span>`,'','item ally'+(worn?' joined':''),!!d.fight);
  }).join('');
  return `<h3>アクセサリー　／　${d.charms.length} 個</h3><p class="dim">${!list?'各階に１つある金の宝箱を探してみよう。':d.fight?'勝負が終わると変更できます。':'１つ装備できます。装備中の品を押すと外せます。'}</p><div class="list">${list}</div>`;
 }
 function stats(d){
  const equips=d.owned.map(i=>{
   const a=D.gear[i];
   return bt(`burWear:${i}`,`${portrait('gear',i)}<span><b><small class="grade g${i}">${a.rarity}</small>${a.name}${d.equip===i?'　◆ 装備中':''}</b>攻撃 +${a.power}　守備 +${a.guard}　魔力 +${a.magic}<br>${a.effect}${d.equip!==i?changes(d,'equip',i):''}</span>`,'','item',d.equip===i||!!d.fight);
  }).join('');
  modal('ステータス',`<section class="statHero" style="--chamber:url(assets/${backdrop(d.floor)}.webp)">${portrait('hero')}<div><h3>${cast[g.lead]}　Lv.${D.level(d)}</h3>
  <p>経験値 ${d.xp}　${D.progress(d)?'次まで '+D.progress(d):'MAX'}</p>
  <div class="statLine">元気 ${d.hp} / ${D.maxHp(d)}${meter(d.hp,D.maxHp(d))}MP ${d.mp} / ${D.maxMp(d)}${meter(d.mp,D.maxMp(d),'mp')}</div>
  <b>攻撃力 ${D.power(d)}　守備力 ${D.guard(d)}　魔力 ${D.magic(d)}</b><div class="worn">${D.gear[d.equip].name}　／　${D.charms[d.charm]?.name||'アクセサリーなし'}</div></div></section>
  ${accessories(d)}
  <h3>武器　／　${D.gear[d.equip].name}</h3>
  <p class="dim">${d.fight?'勝負が終わると装備を変更できます。':'数値の増減は今の装備との差です。選ぶと装備できます。'}</p>
  <div class="list gearList">${equips}</div>
  <div class="actions">${bt('burMagic','呪文')}${bt('burBag','道具')}${gold('close','戻る')}</div>`);
 }
 function bag(d,magic){
  const rows=(magic?D.spells:D.consumables).map((row,i)=>{
   const unlocked=!magic||D.level(d)>=row.level;
   const info=magic?unlocked?`MP ${D.cost(d,row)}`:`Lv.${row.level}で習得`:`残り ${d[row.id]}個`;
   const points=d.fight&&magic&&unlocked&&!['heal','ward'].includes(row.id)?'　'+D.attack(d,row.id).points+'点':'';
   const line=row.id==='heal'?`元気を${D.heal(d)}回復`:row.text+points;
   return bt(`bur${row.id}`,`${magic?'':portrait('gear',i+9)}<span><b>${row.name}　／　${info}</b>${line}</span>`,'','item',!D.usable(d,row.id));
  }).join('');
  modal(magic?'呪文':'道具',`<p>元気 ${d.hp}/${D.maxHp(d)}　MP ${d.mp}/${D.maxMp(d)}</p><p class="dim">${d.fight?'使うと１ターン経過します。':'探索中は回復のみ使えます。'}</p><div class="list">${rows}</div>
   <div class="actions">${bt('burStats','ステータス')}${gold('close','戻る')}</div>`);
 }
 function act(a,i){
  ++version;
  if(a==='burEnter'){
   commit({under:true,cellar:D.prepare(g.cellar||D.fresh(),g.lead,g.members)});return;
  }
  if(a==='burPrize'&&g.moonBell)return prize();
  if(a==='burMedal'&&g.starMedal){
   orchestra.phrase([587,740,880,1108,1175],.14);
   modal('星祭りのメダル',trophy({floor:4})+'<div class="actions">'+gold('close','戻る')+'</div>');return;
  }
  if(a==='burRing'&&g.moonBell){orchestra.phrase([1318,1760,1976],.14);return}
  if(a==='burEncore'&&D.allChests(g.cellar))return encore(i);
  if(!active())return;
  const d=g.cellar;
  switch(a){
   case 'burHelp':modal('地下探検のしおり',`<p class="leadline">行き先をタップするか、十字ボタン・矢印キー・WASDで移動。ここは${D.floor(d).name}。ネズミに勝って星を${D.floor(d).need}つ集めたら、王冠の印へ。ネズミの姿は勝負が始まるまで見えません。勝負で足が止まったら「移動を再開」で行き先へ進めます。</p><p class="leadline">階段と宝箱で全回復。「宝箱」の数字を押すと、箱の底の暗号を読めます。各階に１つ、光る金の宝箱には特別なアクセサリーが入っています。「ステータス」で装備を選び、「編成」で部員を２人まで連れていけます。勝負では仲間の顔を押して応援を頼もう。１人につき１回、ターンを使わずに発動します。</p><p class="leadline">パンチで集中が１増え、まもると満タン。大技の予告が出たらまもって、次は流星ジャンプ！　階の主は元気が半分になると姿が変わり、大技の間隔が短くなります。地下３階からは相手の元気の下に出る予告にも注目。パンチとジャンプが打撃、それ以外の攻撃は呪文です。</p><p class="leadline">負けても星と経験値は残ります。「再戦」で最大Lv.30まで育てられます。勝負の途中でも地上に戻れます。</p><div class="actions">${gold('close','探検に戻る')}</div>`);return;
   case 'burCipher':fragments(d);return;
   case 'burFloors':if(!d.fight)floors(d);return;
   case 'burGo':if(D.travel(d,i)){commit();orchestra.cue('clue');ClubTracker.update(null,'地下'+(i+1)+'階・'+D.floor(d).name)}return;
   case 'burParty':party(d);return;
   case 'burToggle':if(D.toggle(d,i,g.members)){commit();party(d)}return;
   case 'burAid':if(D.aid(d,i)){commit();banner(cast[i]+'の応援',D.skills[i].name,i);orchestra.phrase([523,659,784,1047],.08)}return;
   case 'burLeave':commit({under:false});return;
   case 'burAgain':if(d.victory&&D.training(d))commit();return;
   case 'burSearch':if(D.exploreAfterWin(d))commit();return;
   case 'burPut':if(D.wearCharm(d,i)){d.msg='「'+D.charms[i].name+'」を装備！　'+D.charms[i].effect;commit();orchestra.cue('clue')}return;
   case 'burCharm':if(D.wearCharm(d,i)){save();orchestra.cue('clue');stats(d)}return;
   case 'burNewGear':if(d.owned.includes(i)&&!d.fight){
    const a=D.gear[i];
    modal('宝箱を開けた！',`<section class="lootCard" style="--chamber:url(assets/${backdrop(d.floor)}.webp)"><div>${charmArt(-1)}${portrait('gear',i)}</div><h3>${a.name}</h3><p>${a.effect}</p></section>
    <p class="lootNote">${esc(d.msg)}</p><div class="lootCompare">${portrait('gear',d.equip)}<div><b>装備中　${D.gear[d.equip].name}</b>${D.gear[d.equip].effect}${changes(d,'equip',i)}</div></div>
    <div class="actions">${bt('close','しまう')}${gold('burQuick:'+i,'今すぐ装備')}</div>`);
   }return;
   case 'burQuick':if(!d.fight&&d.owned.includes(i)){d.equip=i;d.msg=D.gear[i].name+'を装備！　'+D.gear[i].effect;commit();orchestra.cue('clue')}return;
   case 'burStats':stats(d);return;
   case 'burTrain':modal('ネズミたちと再戦',`階段からもう一度出発し、全てのネズミと再戦できます。経験値と装備、星は残ります。宝箱は開けたままです。<div class="actions">${bt('close','戻る')}${gold('burPractice','再戦する')}</div>`);return;
   case 'burPractice':if(D.training(d))commit();return;
   case 'burMagic':bag(d,true);return;
   case 'burBag':bag(d,false);return;
   case 'burWear':if(!d.fight&&d.owned.includes(i)){d.equip=i;save();orchestra.cue('clue');stats(d)}return;
   case 'burStop':delete d.target;commit();return;
   case 'burContinue':if(!d.fight&&d.target!=null)follow(d,d.target);return;
   case 'burStep':
    if(!d.fight&&!d.victory){
     const interrupted=d.target!=null;
     delete d.target;
     if(!walk(d.pos+D.offsets[i])&&interrupted)commit();
    }
    return;
  }
  const opponent=d.fight&&D.enemy(d),before=D.level(d),hp=d.hp,foe=d.fight?.hp,action=a.slice(3).toLowerCase(),kind=D.play(d,action);
  if(!kind)return;
  if(['prize','retry','run'].includes(kind))delete d.target;
  if(kind==='prize'){
   if(!d.floor)g.moonBell=true;
   if(d.floor===4)g.starMedal=true;
  }
  commit();
  orchestra.cue(kind==='prize'?'join':kind==='win'?'clue':kind==='retry'?'alert':kind==='change'||action==='dash'?'clash':'step');
  if(kind==='change')banner('第二形態',D.floor(d).phase);
  if(kind==='turn'||kind==='change')animateTurn(d,action,hp,foe);
  if(kind==='win'||kind==='practice')celebrate(d,kind,before,action,opponent);
  if(D.level(d)>before){orchestra.cue('join');ClubTracker.update(null,'地下迷路・レベル'+D.level(d)+'にアップ')}
  if(kind==='win'||kind==='prize')ClubTracker.update(null,kind==='win'?'地下迷路・星を獲得':D.floor(d).name+'・階の主に勝利');
 }
 document.addEventListener('keydown',e=>{
  if(!active()||Family.visible()||pop.open||e.metaKey||e.altKey||e.ctrlKey)return;
  const i=({ArrowUp:0,ArrowLeft:1,ArrowDown:2,ArrowRight:3,KeyW:0,KeyA:1,KeyS:2,KeyD:3})[e.code];
  if(i!=null){e.preventDefault();act('burStep',i)}
  else if(e.key==='Escape'&&!e.repeat){e.preventDefault();act('burLeave')}
 });
 return {active,act,show,portrait,mini};
})();
