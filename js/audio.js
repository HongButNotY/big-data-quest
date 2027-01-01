/* 8-bit audio engine from the ppis-quest template: generated in the browser, no audio files. */
const TRACKS={
 title:{bpm:120,ch:[[55,59,62],[52,55,59],[48,52,55],[50,54,57]],mel:[74,0,79,0,78,76,74,71, 71,74,79,0,78,79,81,0, 76,0,79,76,72,76,79,84, 81,0,78,74,76,78,74,0],bass:"pump",drum:"off",arp:.016,lead:"square"},
 study:{bpm:92,ch:[[48,52,55],[45,48,52],[41,45,48],[43,47,50]],mel:[72,0,76,79,76,74,72,0, 69,72,76,0,74,72,69,0, 65,69,72,74,72,69,67,65, 67,71,74,0,79,77,74,71],bass:"half",drum:"none",arp:.012,lead:"pulse"},
 lobby:{bpm:128,ch:[[53,57,60],[50,53,57],[46,50,53],[48,52,55]],mel:[77,0,72,0,74,0,77,79, 81,0,77,0,74,72,74,0, 77,74,70,74,77,79,82,0, 79,0,76,72,74,76,77,0],bass:"walk",drum:"off",arp:.014,lead:"pulse"},
 battle:{bpm:150,ch:[[45,48,52],[41,45,48],[48,52,55],[43,47,50]],mel:[76,0,74,76,0,72,74,76, 77,0,76,74,72,0,69,72, 79,0,76,72,74,76,79,81, 79,77,76,74,71,74,76,0],bass:"drive",drum:"eighth",arp:.014,lead:"square",layered:true},
 marathon:{bpm:168,ch:[[52,55,59],[48,52,55],[50,54,57],[47,51,54]],mel:[76,79,83,79,76,79,83,88, 84,0,79,76,72,76,79,84, 86,0,81,78,74,78,81,86, 83,0,78,75,71,75,78,83],bass:"drive",drum:"sixteenth",arp:.012,lead:"square",layered:true},
 title2:{bpm:132,ch:[[50,54,57],[45,49,52],[47,50,54],[43,47,50]],mel:[74,78,81,0,78,74,76,78, 76,0,73,76,81,0,79,76, 78,0,74,78,83,81,78,74, 79,0,78,76,74,0,0,0],bass:"octave",drum:"off",arp:.014,lead:"pulse"},
 title3:{bpm:104,ch:[[53,57,60],[50,53,57],[46,50,53],[48,52,55]],mel:[72,0,69,72,77,0,76,72, 74,0,72,69,65,0,69,72, 70,72,74,0,77,74,70,0, 72,0,76,79,77,0,0,0],bass:"walk",drum:"light",arp:.012,lead:"square"},
 study2:{bpm:84,ch:[[45,48,52],[41,45,48],[48,52,55],[43,47,50]],mel:[76,0,0,72,74,0,76,0, 77,0,76,74,72,0,0,0, 72,0,74,76,79,0,76,74, 74,0,71,0,67,0,0,0],bass:"half",drum:"none",arp:.01,lead:"triangle"},
 study3:{bpm:76,ch:[[52,56,59],[49,52,56],[45,49,52],[47,51,54]],mel:[80,0,83,0,80,78,76,0, 76,0,80,0,78,76,73,0, 73,76,81,0,80,0,78,76, 78,0,75,0,71,0,0,0],bass:"walk",drum:"light",arp:.01,lead:"pulse"},
 lobby2:{bpm:116,ch:[[55,59,62],[53,57,60],[48,52,55],[55,59,62]],mel:[79,0,79,77,0,74,77,79, 0,77,74,72,74,0,0,0, 72,74,76,79,0,76,74,72, 74,0,71,0,67,0,0,0],bass:"syncop",drum:"off",arp:.012,lead:"square"},
 lobby3:{bpm:136,ch:[[48,52,55],[45,48,52],[50,53,57],[43,47,50]],mel:[72,76,79,84,79,76,72,0, 69,72,76,81,76,72,69,0, 74,77,81,86,81,77,74,0, 79,0,83,0,86,0,0,0],bass:"pump",drum:"eighth",arp:.012,lead:"pulse"},
 battle2:{bpm:156,ch:[[52,55,59],[48,52,55],[50,54,57],[47,51,54]],mel:[76,0,79,0,83,81,79,76, 79,0,76,72,76,79,84,0, 81,0,78,74,78,81,86,85, 83,0,78,0,75,0,71,0],bass:"drive",drum:"eighth",arp:.014,lead:"square",layered:true},
 battle3:{bpm:160,ch:[[50,53,57],[46,50,53],[48,52,55],[45,49,52]],mel:[74,74,0,77,0,74,81,0, 82,0,81,77,0,74,77,0, 79,79,0,76,0,72,79,0, 81,0,79,0,77,0,76,73],bass:"octave",drum:"eighth",arp:.014,lead:"square",layered:true},
 marathon2:{bpm:172,ch:[[54,57,61],[50,54,57],[52,56,59],[49,53,56]],mel:[78,81,85,81,78,81,85,90, 86,0,81,78,74,78,81,86, 88,0,83,80,76,80,83,88, 85,0,80,77,73,77,80,85],bass:"octave",drum:"sixteenth",arp:.012,lead:"square",layered:true},
 danger2:{bpm:184,ch:[[48,51,55],[49,53,56],[48,51,55],[47,51,54]],mel:[72,0,72,73,72,0,71,0, 73,0,73,75,73,0,72,0, 72,75,79,84,83,79,75,72, 71,0,74,0,77,0,80,0],bass:"drive",drum:"sixteenth",arp:.016,lead:"square",layered:true},
 results:{bpm:100,ch:[[48,52,55],[43,47,50],[45,48,52],[41,45,48]],mel:[79,0,0,76,77,79,84,0, 83,0,79,0,74,0,0,0, 76,0,72,76,81,0,79,77, 76,0,74,0,72,0,0,0],bass:"walk",drum:"light",arp:.012,lead:"pulse"},
 results2:{bpm:112,ch:[[46,50,53],[41,45,48],[43,46,50],[39,43,46]],mel:[77,0,82,0,81,0,77,0, 72,0,77,81,0,79,77,0, 74,0,79,82,86,0,82,79, 75,0,79,0,82,0,0,0],bass:"pump",drum:"off",arp:.014,lead:"square"},
 danger:{bpm:178,ch:[[50,53,57],[51,55,58],[50,53,57],[49,52,55]],mel:[74,0,75,0,74,0,73,0, 75,0,77,0,75,0,74,0, 74,77,81,77,74,77,81,86, 85,0,82,0,79,0,76,0],bass:"drive",drum:"sixteenth",arp:.016,lead:"square",layered:true}
};
const FAM={title:["title","title2","title3"],study:["study","study2","study3"],lobby:["lobby","lobby2","lobby3"],battle:["battle","battle2","battle3"],marathon:["marathon","marathon2"],danger:["danger","danger2"],results:["results","results2"]};
const TNAME={title:"Data Lake Theme",title2:"Open Road",title3:"Library Breeze",study:"Quiet Desk",study2:"Rainy Notes",study3:"Night Revision",lobby:"Waiting Room",lobby2:"Lobby Groove",lobby3:"Warm-up Bounce",battle:"Cluster Clash",battle2:"Boss Rush",battle3:"Hotspot",marathon:"Endless Stream",marathon2:"Replication Run",danger:"Last Replica",danger2:"NameNode Down",results:"Reduce Output",results2:"Job Complete"};
const JINGLES={victory:[[72,1],[76,1],[79,1],[84,3],[79,1],[84,4]],mastered:[[72,1],[76,1],[79,1],[84,1],[88,4]],gameover:[[67,2],[64,2],[60,2],[55,5]],start:[[60,1],[64,1],[67,1],[72,2]]};
const mtof=m=>440*2**((m-69)/12);
const SND={ctx:null,music:null,fx:null,pulse:null,noiseBuf:null,cur:null,want:"title",intensity:3,shift:0,step:0,next:0,timer:null,hold:0,
 init(){if(this.ctx)return true;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;try{
  this.ctx=new AC();const m=this.ctx.createGain();m.gain.value=.55;m.connect(this.ctx.destination);
  this.music=this.ctx.createGain();this.music.gain.value=S.music?S.mv/100:0;this.music.connect(m);
  this.fx=this.ctx.createGain();this.fx.gain.value=S.sfx?S.fv/100:0;this.fx.connect(m);
  const n=32,re=new Float32Array(n+1),im=new Float32Array(n+1);for(let k=1;k<=n;k++)re[k]=2/(k*Math.PI)*Math.sin(k*Math.PI*.25);this.pulse=this.ctx.createPeriodicWave(re,im);
  const len=this.ctx.sampleRate*.2;this.noiseBuf=this.ctx.createBuffer(1,len,this.ctx.sampleRate);const d=this.noiseBuf.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
  this.timer=setInterval(()=>this.tick(),25);return true}catch(e){this.ctx=null;return false}},
 unlock(){if(!this.init())return;if(this.ctx.state==="suspended")this.ctx.resume();if(!this.cur)this.play(this.want)},
 setIntensity(l,s){this.intensity=Math.max(0,Math.min(3,l));this.shift=s||0},
 last:{},fam:null,
 play(name){this.want=name;if(!this.ctx)return;const f=FAM[name]?name:null;if(f?this.fam===f&&this.cur:this.cur===name)return;let v=name;
  if(f){const opts=FAM[f].filter(x=>x!==this.last[f]);v=opts[Math.floor(Math.random()*opts.length)];this.last[f]=v}this.fam=f;this.go(v)},
 go(v){this.cur=v;this.step=0;this.next=this.ctx.currentTime+.06;const e=document.getElementById("trk");if(e)e.textContent=TNAME[v]||v},
 skip(){if(!this.ctx||!this.cur)return;const f=this.fam||Object.keys(FAM).find(k=>FAM[k].includes(this.cur));const pool=f?FAM[f]:[this.cur];const opts=pool.filter(x=>x!==this.cur);if(!opts.length)return;const v=opts[Math.floor(Math.random()*opts.length)];if(f)this.last[f]=v;this.go(v)},
 trackName(){return this.cur?TNAME[this.cur]||this.cur:"(starts after your first tap)"},
 applyVol(){if(!this.ctx)return;this.music.gain.setTargetAtTime(S.music?S.mv/100:0,this.ctx.currentTime,.05);this.fx.gain.setTargetAtTime(S.sfx?S.fv/100:0,this.ctx.currentTime,.02)},
 setMusic(on){S.music=on;save();this.applyVol()},
 setFx(on){S.sfx=on;save();this.applyVol()},
 tick(){if(!this.ctx||!this.cur||this.ctx.state!=="running")return;const t=TRACKS[this.cur];const sp=t.layered?1+.05*this.intensity+(this.shift?.07:0):1;const spb=60/(t.bpm*sp)/4;
  if(this.next<this.ctx.currentTime-.2)this.next=this.ctx.currentTime+.02;
  while(this.next<this.ctx.currentTime+.12){if(this.next>=this.hold)this.stepOut(t,this.step,this.next,spb);this.next+=spb;this.step=(this.step+1)%64}},
 tone(bus,wave,m,time,dur,vol,slideTo){const o=this.ctx.createOscillator(),g=this.ctx.createGain();if(wave==="pulse")o.setPeriodicWave(this.pulse);else o.type=wave;
  o.frequency.setValueAtTime(mtof(m),time);if(slideTo)o.frequency.exponentialRampToValueAtTime(mtof(slideTo),time+dur);
  g.gain.setValueAtTime(vol,time);g.gain.exponentialRampToValueAtTime(.0006,time+dur);o.connect(g);g.connect(bus);o.start(time);o.stop(time+dur+.03)},
 noise(time,dur,vol,hp){const s=this.ctx.createBufferSource(),f=this.ctx.createBiquadFilter(),g=this.ctx.createGain();s.buffer=this.noiseBuf;f.type="highpass";f.frequency.value=hp;
  g.gain.setValueAtTime(vol,time);g.gain.exponentialRampToValueAtTime(.0006,time+dur);s.connect(f);f.connect(g);g.connect(this.music);s.start(time);s.stop(time+dur+.02)},
 kick(time){const o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type="sine";o.frequency.setValueAtTime(150,time);o.frequency.exponentialRampToValueAtTime(40,time+.12);
  g.gain.setValueAtTime(.35,time);g.gain.exponentialRampToValueAtTime(.0006,time+.14);o.connect(g);g.connect(this.music);o.start(time);o.stop(time+.16)},
 stepOut(t,s,time,spb){const st=s%16,bar=(s>>4)%4,B=this.music;const L=t.layered?this.intensity:3,sh=t.layered?this.shift:0;const c=t.ch[bar].map(x=>x+sh);
  if(st%2===0&&L>=1){const k=bar*8+st/2,m=t.mel[k];if(m){const longer=!t.mel[(k+1)%32];const d=spb*(longer?3.6:1.8);this.tone(B,t.lead,m+sh,time,d,t.lead==="square"?.045:.06);if(t.layered&&L>=3)this.tone(B,"pulse",m+sh+12,time,d*.8,.02)}}
  if(t.arp&&(!t.layered||L>=2))this.tone(B,"pulse",c[[0,1,2,1][st%4]]+24,time,spb*.9,t.arp);
  const r=c[0]-12;
  if(t.bass==="half"){if(st===0)this.tone(B,"triangle",r,time,spb*7.5,.12);if(st===8)this.tone(B,"triangle",c[2]-12,time,spb*7.5,.1)}
  else if(t.bass==="pump"){if(st%2===0)this.tone(B,"triangle",st%4?c[2]-12:r,time,spb*1.7,.12)}
  else if(t.bass==="walk"){if(st%4===0)this.tone(B,"triangle",[c[0],c[1],c[2],c[0]+12][st/4]-12,time,spb*3.6,.12)}
  else if(t.bass==="octave"){if(st%2===0)this.tone(B,"triangle",st%4?r+12:r,time,spb*1.6,.12)}
  else if(t.bass==="syncop"){if([0,3,6,8,11,14].includes(st))this.tone(B,"triangle",[0,6,14].includes(st)?r:c[2]-12,time,spb*2.2,.12)}
  else if(t.bass==="drive"){if(L===0?st%4===0:st%2===0)this.tone(B,"triangle",st%4?r+12:r,time,spb*(L===0?3.4:1.6),.12)}
  const drum=t.layered?["light","eighth","sixteenth","max"][L]:t.drum;
  if(drum==="off"){if(st%4===2)this.noise(time,.03,.05,7000);if(st===4||st===12)this.noise(time,.09,.07,1500)}
  else if(drum==="light"){if(st%8===0)this.kick(time);if(st%4===2)this.noise(time,.03,.04,7000)}
  else if(drum==="eighth"){if(st%2===0)this.noise(time,.03,.045,7000);if(st===4||st===12)this.noise(time,.1,.09,1200);if(st===0||st===8)this.kick(time)}
  else if(drum==="sixteenth"){this.noise(time,.02,st%2?.025:.045,8000);if(st===4||st===12)this.noise(time,.1,.1,1200);if(st%4===0)this.kick(time)}
  else if(drum==="max"){this.noise(time,.02,st%2?.03:.05,8000);if(st===4||st===12||(bar===3&&st>=12))this.noise(time,.09,.1,1200);if(st%4===0||st===14)this.kick(time)}},
 victoryRand(){if(!this.ctx)return;const pats=[[[0,1],[4,1],[7,1],[12,3],[7,1],[12,4]],[[0,1],[0,1],[0,1],[0,3],[-4,3],[-2,3],[0,2],[-2,1],[0,6]],[[7,1],[9,1],[11,1],[12,2],[16,2],[19,5]],[[0,1],[4,1],[7,1],[12,1],[16,1],[19,1],[24,4]],[[12,2],[7,1],[12,1],[16,2],[14,1],[16,1],[19,5]]];
  const seq=pats[Math.floor(Math.random()*pats.length)],base=60+Math.floor(Math.random()*7)-2,sp=.08+Math.random()*.05,lead=Math.random()<.5?"square":"pulse";let t=this.ctx.currentTime+.05;
  for(const [d,len] of seq){this.tone(this.fx,lead,base+d,t,sp*len*.95,.08);this.tone(this.fx,"triangle",base+d-12,t,sp*len*.95,.1);if(Math.random()<.5)this.tone(this.fx,"pulse",base+d+7,t,sp*len*.6,.03);t+=sp*len}
  this.noise(t,.4,.12,3000);this.hold=t+.3},
 defeatRand(){if(!this.ctx)return;const pats=[[[0,3],[-1,3],[-2,3],[-3,8]],[[7,2],[6,2],[5,2],[4,8]],[[0,2],[-5,2],[-7,2],[-12,8]],[[3,3],[2,3],[1,3],[0,9]]];
  const seq=pats[Math.floor(Math.random()*pats.length)],base=58+Math.floor(Math.random()*5),sp=.12+Math.random()*.04;let t=this.ctx.currentTime+.05;
  seq.forEach(([d,len],i)=>{const last=i===seq.length-1;this.tone(this.fx,"sawtooth",base+d,t,sp*len*.95,.06,last?base+d-2:0);this.tone(this.fx,"square",base+d-12,t,sp*len*.95,.04,last?base+d-14:0);t+=sp*len});this.hold=t+.3},
 jingle(name){if(!this.ctx)return;const seq=JINGLES[name];const sp=.11;let t=this.ctx.currentTime+.05;
  for(const [m,len] of seq){this.tone(this.fx,"square",m,t,sp*len*.95,.08);this.tone(this.fx,"triangle",m-12,t,sp*len*.95,.1);t+=sp*len}this.hold=t+.1},
 fxPlay(kind){if(!this.ctx)return;const t=this.ctx.currentTime+.01,F=this.fx;
  if(kind==="right"){this.tone(F,"square",84,t,.08,.07);this.tone(F,"square",91,t+.07,.14,.07)}
  else if(kind==="wrong"){this.tone(F,"square",50,t,.28,.07,42);this.tone(F,"sawtooth",43,t,.28,.04,36)}
  else if(kind==="tick")this.tone(F,"square",96,t,.04,.04);
  else if(kind==="click")this.tone(F,"pulse",79,t,.04,.04);
  else if(kind==="join")this.tone(F,"square",88,t,.07,.05),this.tone(F,"square",93,t+.07,.1,.05);
  else if(kind==="hurt")this.tone(F,"square",62,t,.22,.07,55);
  else if(kind==="zap"){this.tone(F,"sawtooth",96,t,.18,.06,60);this.tone(F,"square",100,t+.05,.12,.04,72)}
  else if(kind==="hit"){this.tone(F,"square",45,t,.3,.08,33);this.tone(F,"sawtooth",40,t+.03,.3,.06,28)}
  else if(kind==="reflect"){this.tone(F,"square",84,t,.06,.06);this.tone(F,"square",96,t+.06,.06,.06);this.tone(F,"square",103,t+.12,.12,.06)}}
};

