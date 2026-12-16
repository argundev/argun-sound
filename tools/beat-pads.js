S.tool(app=>{
  const D=S.drums;
  const P=[['Kick',D.kick,{}],['Kick 2',D.kick,{pitch:.8,decay:.7}],['Snare',D.snare,{}],['Clap',D.clap,{}],
    ['Hat',D.hat,{}],['Open hat',D.ohat,{}],['Rim',D.rim,{}],['Crash',D.crash,{}],
    ['Tom hi',D.tom,{pitch:1.5}],['Tom mid',D.tom,{}],['Tom lo',D.tom,{pitch:.7}],['Cowbell',D.cow,{}],
    ['Perc hi',D.perc,{pitch:1.6}],['Perc',D.perc,{}],['Snare lo',D.snare,{pitch:.7,decay:.35}],['Zap',null,{}]];
  const KEYS='1234qwerasdfzxcv';
  const cols=['#ff4f1a','#ff7a1a','#ffb21a','#ff3d7f','#7a6cff','#18b7ff','#3dd6b0','#c4e02a'];
  const zap=(t,out)=>{const a=S.ac(),o=a.createOscillator(),g=a.createGain();o.type='sawtooth';o.frequency.setValueAtTime(1800,t);o.frequency.exponentialRampToValueAtTime(60,t+.25);g.gain.setValueAtTime(.3,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g);g.connect(out);o.start(t);o.stop(t+.35);};
  P[15][1]=zap;
  const out=S.bus({rev:.08});
  app.innerHTML=`<div class="panel stack"><div class="row" id="tr"></div><div class="pads" id="pads"></div><p class="hint">Keys: 1 2 3 4 / Q W E R / A S D F / Z X C V · Record captures a loop over the metronome bars</p></div>`;
  const pads=S.$('#pads',app);
  P.forEach(([n],i)=>pads.appendChild(S.h(`<div class="pad" data-i="${i}" style="--h:${cols[i%8]}">${n}<small>${KEYS[i].toUpperCase()}</small></div>`)));
  let rec=false, loop=[], loopLen=0, loopStart=0, playing=false, bpm=100, bars=2;
  const hit=(i,t=S.now(),fromLoop)=>{ const [n,f,o]=P[i]; f(t,out,o); S.at(t,()=>{const p=pads.children[i];p.classList.remove('hit');void p.offsetWidth;p.classList.add('hit');setTimeout(()=>p.classList.remove('hit'),110);});
    if(rec&&!fromLoop){ let pos=(t-loopStart)%loopLen; loop.push({i,pos}); } };
  pads.addEventListener('pointerdown',e=>{const p=e.target.closest('.pad'); if(p){S.ac();hit(+p.dataset.i);}});
  addEventListener('keydown',e=>{ if(e.repeat||e.metaKey) return; const i=KEYS.indexOf(e.key.toLowerCase()); if(i>=0){S.ac();hit(i);} });
  // loop engine
  let timer, nextLoop=0;
  const sched=()=>{ const now=S.now(); while(nextLoop<now+.15){ const base=nextLoop; loop.forEach(ev=>{ if(base+ev.pos>now-.01) hit(ev.i,base+ev.pos,true); });
      const beat=60/bpm; for(let b=0;b<bars*4;b++) if(rec||clickOn) clickAt(base+b*beat,b%4===0);
      nextLoop+=loopLen; } };
  let clickOn=true;
  const clickAt=(t,acc)=>S.voice(acc?1760:1320,t,{type:'sine',d:.03,vol:.08});
  const start=()=>{ S.ac(); loopLen=60/bpm*4*bars; loopStart=S.now()+.05; nextLoop=loopStart; playing=true; timer=setInterval(sched,30); sched(); };
  const stop=()=>{ playing=false; rec=false; clearInterval(timer); recB.classList.remove('on'); };
  const tr=S.$('#tr',app);
  const pb=S.playBtn(on=>on?start():stop(),'Loop');
  const recB=S.h(`<button class="btn big">${S.ICON.rec}<span>Record</span></button>`);
  recB.onclick=()=>{ if(!playing){pb.set(true);start();} rec=!rec; recB.classList.toggle('on',rec); };
  const clr=S.h(`<button class="btn">${S.ICON.trash} Clear</button>`); clr.onclick=()=>loop=[];
  const ck=S.h(`<button class="btn on">Click</button>`); ck.onclick=()=>{clickOn=!clickOn;ck.classList.toggle('on',clickOn);};
  tr.append(pb,recB,clr,ck,S.slider({label:'Tempo',min:60,max:170,step:1,value:100,unit:' bpm',oninput:v=>{bpm=v; if(playing){stop();pb.set(false);}}}),
    S.seg([['1','1 bar'],['2','2 bars'],['4','4 bars']],2,v=>{bars=+v; loop=[]; if(playing){stop();pb.set(false);}}));
});
