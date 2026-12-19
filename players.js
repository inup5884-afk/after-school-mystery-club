"use strict";
// Only visual poses and offsets live here. Travel, destinations and saves belong to the maps.
const Players=(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let loaded,castArt,root,raf,step,actors=[],time=0,previous=0;
 const paths='sol-serena/';
 function figure(n,motion='idle',dir=2){
  return `<canvas width="280" height="340" class="act2d" data-who="${n}" data-dir="${dir}" data-pose="${motion}" aria-label="${cast[n]}"></canvas>`;
 }
 function pose(box,motion,dir=2){
  const el=box?.querySelector('.act2d');
  if(!el)return;
  el.dataset.pose=motion;el.dataset.dir=dir;el.started=time;el.hold=null;
  if(box.matches('.clResident,.ygFriend'))box.freezeUntil=time+(SolSerena.durations[motion]||0.5);
 }
 function render(c){
  if(!castArt)return;
  const ctx=c.getContext('2d'),who=+c.dataset.who;
  let motion=c.dataset.pose,t=time-(c.started||0);
  if(!['idle','walk','run'].includes(motion)&&t>SolSerena.durations[motion]){motion='idle';c.dataset.pose=motion}
  if(c.hold!=null)t=c.hold;
  if(!c.classList.contains('drawn'))c.classList.add('drawn');
  ctx.clearRect(0,0,280,340);
  castArt.draw(ctx,{x:140,y:334,size:259,who,motion,direction:+c.dataset.dir,time:t,reduced:reduced.matches});
 }
 function frame(now){
  if(!root?.isConnected)return;
  raf=requestAnimationFrame(frame);
  if(document.hidden||pop.open||Family.visible()){previous=0;return}
  const dt=previous?now-previous:0;
  if(dt&&dt<32)return;
  previous=now;time+=Math.min(dt,80)/1000;
  step?.(time,reduced.matches);
  actors.forEach(render);
 }
 function mount(host,animate){
  cancelAnimationFrame(raf);
  time=previous=0;step=animate;root=host;
  actors=host?Array.from(host.querySelectorAll('.act2d')):[];
  if(!actors.length&&!step)return;
  if(actors.length&&!loaded)loaded=SolSerena.load(paths).then(data=>{castArt=data}).catch(()=>{
   document.body.classList.add('actFallback');
  });
  raf=requestAnimationFrame(frame);
 }
 const lerp=(a,b,f)=>a+(b-a)*f;
 function patrol(box,x,y,dir,pose,t,hold){
  box.style.left=x+'%';box.style.top=y+'%';
  const actor=box.querySelector('canvas');
  if(actor){
   actor.dataset.dir=dir;actor.dataset.pose=pose;actor.started=time-t;actor.hold=hold;
  }else{
   const kitten=box.querySelector('.ygSprite');
   if(kitten)kitten.style.backgroundPositionX=[2,1,0,3][dir]*100/3+'%';
   box.classList.toggle('moving',pose==='run'||pose==='walk');
   box.classList.toggle('pawJump',pose==='jump');
  }
 }
 // [x, y, seconds at point, gesture, seconds to next]. No changes to the player's node.
 function roam(box,line,t,still){
  if(box.freezeUntil>time)return;
  if(box.style.left&&(box.matches(':focus-visible')||box.matches(':hover')&&matchMedia('(hover:hover)').matches))return;
  if(still){patrol(box,...line[0].slice(0,2),2,'idle',0);return}
  let clock=t%line.reduce((s,v)=>s+v[2]+v[4],0);
  for(let i=0;i<line.length;i++){
   const [x,y,wait,act,d]=line[i],[nx,ny]=line[(i+1)%line.length];
   if(clock<wait){
    patrol(box,x,y,2,act,clock,act==='place'?0.21:null);
    return;
   }
   clock-=wait;
   if(clock<d){
    const f=clock/d,dx=nx-x,dy=ny-y;
    const dir=Math.abs(dx)>Math.abs(dy)*.6?dx>0?1:3:dy>0?2:0;
    patrol(box,lerp(x,nx,f),lerp(y,ny,f),dir,d<1.3?'run':'walk',clock,null);
    return;
   }
   clock-=d;
  }
 }
 function yard(field,y){
  const friends=Array.from(field.querySelectorAll('.ygFriend')),node=YardStories.route[y.node];
  const cat=field.querySelector('.ygStray'),lead=field.querySelector('.ygWalker');
  const welcome=!y.cat&&y.node===8&&!!cat;
  const paths=friends.map(box=>{
   const n=+box.dataset.friend,s=n?1:-1;
   const close=y.cat&&(y.node===(n?12:11)||y.node===(n?10:9));
   const meetX=close?node[0]+s*9:welcome?50+s*12:50+s*15;
   const meetY=close?node[1]-1:welcome?85:70;
   return [[close?meetX:50+s*17,close?meetY:49,1.45,close?'place':'wave',1.6],
    [50+s*16,34,1.1,'idle',1.85],[50+s*18,52,.32,'smile',1.25],
    [meetX,meetY,2.1,'place',1.6],[50+s*15,58,1,'cheer',1.35]];
  });
  const side=y.lead?-1:1;
  const kitLine=welcome?[[50,67,1,'idle',1.7],[50-side*13,61,.8,'jump',1.6],[50-side*11,84,1.5,'idle',.7],[50-side*9,86,1.65,'jump',1.6],[50-side*12,70,1.35,'idle',.95]]:[[51,70,1,'idle',1.2],[58,60,.6,'jump',1.55],[42,60,1,'idle',1.15],[50,70,1,'jump',1.5],[57,71,.7,'idle',1.8]];
  let reacted=false;
  mount(field,(t,still)=>{
   const moving=lead.classList.contains('moving');
   if(!moving){
    friends.forEach((box,i)=>roam(box,paths[i],t,still));
    if(cat)roam(cat,kitLine,t,still);
   }
   if(!still&&!moving&&cat&&t>5.4&&!reacted){pose(lead,welcome?'place':'wave');reacted=true}
   if(welcome&&!still&&!moving){const hero=lead.querySelector('canvas');if(t>5.4&&t<7.4)hero.hold=.2;else if(t>=7.4&&hero.hold!=null)pose(lead,'cheer')}
  });
 }
 function room(stage){
  const sol=stage.querySelector('[data-act="clPat:0"]'),serena=stage.querySelector('[data-act="clPat:1"]'),bell=stage.querySelector('[data-act="clPat:2"]');
  const lines=[
   [[19,95,1.7,'wave',2.3],[32,94,1.7,'place',1.3],[37,94,1,'jump',1.2],[25,94,2,'smile',1.5]],
   [[81,95,1.7,'smile',2.3],[68,94,1.7,'place',1.3],[63,94,1,'surprise',1.2],[75,94,2,'cheer',1.5]],
   [[50,96,1.5,'idle',1.3],[44,96,.8,'jump',1.1],[52,96,1,'jump',1.2],[56,96,1.2,'idle',1.1],[50,96,3.5,'idle',0]]
  ];
  mount(stage,(t,still)=>{
   const group=[sol,serena,bell],tight=stage.clientWidth<570;
   group.forEach((el,i)=>{
    if(tight&&i<2){ // Leave room to tap each name on narrow displays.
     const path=lines[i].map(([x,...v])=>[x+(i?6:-6),...v]);
     roam(el,path,t,still);
    }else roam(el,lines[i],t,still);
   });
  });
 }
 function expression(n,text,mode){
  if(n!==0&&n!==1)return n==null?'':face(n);
  const k=mode??(/ふふ|あはは|やった|大好き|よかった|おかえり|もちろん！/.test(text)?3:/きゃ|えっ|あっ|うわ|びっくり|！？|っ！|ひゃ/.test(text)?1:/なぜ|どうして|推理|考え|手がかり|はず|違う|証拠|怖|困|ごめん|ない|…/.test(text)?2:0);
  return `<span class="face clMood" aria-hidden="true" style="background-position:${k*100/3}% ${n*100}%"></span>`;
 }
 return {figure,pose,mount,yard,room,expression};
})();
