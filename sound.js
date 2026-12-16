"use strict";
const orchestra=(()=>{
 const key='afterschool.mystery.audio';
 let bgm=.32,se=.40,unlocked=false,ctx,master,fx,active='',music='',playing=null,duckTimer;
 try{let a=JSON.parse(localStorage.getItem(key));if(a&&a.bgm>=0&&a.se>=0){bgm=a.bgm;se=a.se}}catch{}
 const bank=new Map();
 function unlock(){
  if(document.getElementById('parents')?.open)return;
  if(!ctx)try{
   ctx=new (window.AudioContext||window.webkitAudioContext)();
   master=ctx.createGain();fx=ctx.createGain();master.connect(ctx.destination);fx.connect(ctx.destination);
   master.gain.value=bgm;fx.gain.value=se;
  }catch{return}
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  unlocked=true;score(music);
 }
 for(const event of ['pointerdown','keydown'])document.addEventListener(event,unlock,{capture:true});
 function syncPause(){
  if(!ctx)return;
  const paused=document.hidden||document.getElementById('parents')?.open;
  if(paused)ctx.suspend().catch(()=>{});else if(unlocked)ctx.resume().catch(()=>{});
  if(location.protocol==='file:'&&playing){
   if(paused)playing.pause();else if(bgm)playing.play().catch(()=>active='')
  }
 }
 document.addEventListener('visibilitychange',syncPause);
 function score(track){
  music=track;
  if(!unlocked||!music||active===music||!bgm)return;
  active=track;
  if(location.protocol==='file:'){
   if(playing)playing.pause();playing=new Audio('audio/'+track+'.mp3');playing.volume=bgm;playing.loop=true;playing.play().catch(()=>active='');return
  }
  if(!bank.has(track))bank.set(track,fetch('audio/'+track+'.mp3').then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)));
  bank.get(track).then(buffer=>{
   if(active!==track||playing?.track===track)return;
   const at=ctx.currentTime;
   if(playing){
    playing.gain.gain.cancelScheduledValues(at);playing.gain.gain.setTargetAtTime(0,at,.16);
    playing.src.stop(at+.85)
   }
   const src=ctx.createBufferSource(),gain=ctx.createGain();
   src.buffer=buffer;src.loop=true;src.connect(gain);gain.connect(master);
   gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(1,at+.65);src.start();playing={track,gain,src};
  }).catch(()=>{active='';bank.delete(track)})
 }
 function volume(which,val){
  if(which==='bgm')bgm=val;else se=val;
  try{localStorage.setItem(key,JSON.stringify({bgm,se}))}catch{}
  if(!ctx)return;
  clearTimeout(duckTimer);master.gain.setTargetAtTime(bgm,ctx.currentTime,.035);fx.gain.setTargetAtTime(se,ctx.currentTime,.02);
  if(location.protocol==='file:'&&playing)playing.volume=bgm;
  score(music);
 }
 function beep(freq,at,len,vol,kind='sine',end=0){
  if(!ctx||!se)return;const t=ctx.currentTime+at,gain=ctx.createGain();
  let a;
  if(kind==='dust'){
   a=ctx.createBufferSource();a.buffer=ctx.createBuffer(1,Math.ceil(len*ctx.sampleRate),ctx.sampleRate);
   let data=a.buffer.getChannelData(0);for(let k=0;k<data.length;k++)data[k]=Math.random()*2-1;
   const f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.setValueAtTime(freq,t);f.frequency.linearRampToValueAtTime(end||freq,t+len);a.connect(f);f.connect(gain)
  }else{a=ctx.createOscillator();a.type=kind;a.frequency.setValueAtTime(freq,t);if(end)a.frequency.exponentialRampToValueAtTime(end,t+len);a.connect(gain)}
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(vol,t+.008);gain.gain.exponentialRampToValueAtTime(.0001,t+len);
  gain.connect(fx);a.start(t);a.stop(t+len+.02)
 }
 function phrase(notes,step=.105,level=.16){
  notes.forEach((n,i)=>{beep(n,i*step,.66,level);beep(n*2.005,i*step,.3,level*.21)})
 }
 function cue(id){
  if(!ctx)return;
  if(['shock','clash','join','piano'].includes(id)){
   master.gain.setTargetAtTime(bgm*.09,ctx.currentTime,.05);
   clearTimeout(duckTimer);duckTimer=setTimeout(()=>master.gain.setTargetAtTime(bgm,ctx.currentTime,.38),id==='piano'?2150:900)
  }
  switch(id){
  case 'paper':beep(3800,0,.16,.16,'dust',600);beep(800,.054,.21,.16,'dust',4500);break;
  case 'click':beep(810,0,.095,.1,'sine',590);break;
  case 'chirp':beep(660,0,.11,.075,'sine',990);beep(995,.08,.26,.1,'sine',580);break;
  case 'purr':for(let i=0;i<17;i++)beep(83+i%3*5,i*.042,.074,.13,'triangle',56);break;
  case 'step':beep(240,0,.15,.07,'triangle',86);break;
  case 'clash':beep(8000,0,.45,.45,'dust',350);beep(240,0,.45,.58,'triangle',37);phrase([494,988,1480],.047,.10);break;
  case 'press':beep(150,0,.32,.4,'triangle',48);beep(2400,.02,.12,.24,'dust',500);phrase([370,494],.056,.1);break;
  case 'shock':beep(200,0,.5,.55,'triangle',39);beep(740,0,.54,.43,'dust',81);beep(107,.135,.48,.29,'triangle',46);beep(248,.23,1.35,.1,'sine',219);break;
  case 'piano':phrase([392,523,659,587,523,494,440,392,440,494],.207,.19);break;
  case 'alert':phrase([392,370],.105,.14);break;
  case 'join':phrase([392,523,659,784,1047],.125,.16);break;
  case 'clue':phrase([659,988,1318],.07,.126);break;
  case 'warm':phrase([523,659,784],.14,.13);break
  }
 }
 let monitor=null;
 function stopMonitor(){
  if(!monitor)return;
  const {source}=monitor;
  source.onended=null;source.stop();source.disconnect();monitor=null;
  if(location.protocol==='file:'&&playing)playing.volume=bgm;
  if(ctx)master.gain.setTargetAtTime(bgm,ctx.currentTime,.13);
 }
 function listen(data,rate,done){
  stopMonitor();
  if(!se||!ctx||ctx.state==='closed')return false;
  const source=ctx.createBufferSource(),buffer=ctx.createBuffer(1,data.length,rate);
  buffer.copyToChannel(data,0);source.buffer=buffer;source.connect(fx);
  clearTimeout(duckTimer);
  if(location.protocol==='file:'&&playing)playing.volume=bgm*.1;
  master.gain.setTargetAtTime(bgm*.08,ctx.currentTime,.03);
  source.onended=()=>{stopMonitor();done()};
  monitor={source};source.start();return true;
 }
 return {score,cue,volume,phrase,syncPause,listen,stopMonitor,get levels(){return [bgm,se]},get status(){return [ctx?.state,playing?.track,bank.size]}};
})();
