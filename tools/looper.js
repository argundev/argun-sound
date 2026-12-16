S.tool(app=>{
  let mic=null, layers=[], loopLen=0, startT=0, recording=false, bpm=90, bars=2, chunks=[], node=null, rafStop=null;
  app.innerHTML=`<div class="panel stack"><div class="row" id="tr"></div><canvas class="viz" id="cv" style="height:120px"></canvas><div id="ls" class="stack" style="gap:8px"></div><p class="hint">First enable the mic. Use headphones to avoid feedback. Each recording is one full loop; the count-in gives you one bar.</p></div>`;
  const cv=S.$('#cv',app), ctx=S.canvas(cv,120), ls=S.$('#ls',app);
  const tr=S.$('#tr',app);
  const micB=S.h(`<button class="btn pri big">${S.ICON.mic}<span>Enable mic</span></button>`);
  const recB=S.h(`<button class="btn big" disabled>${S.ICON.rec}<span>Record layer</span></button>`);
  const playB=S.h(`<button class="btn" disabled>${S.ICON.stop} Stop all</button>`);
  const tempo=S.slider({label:'Tempo',min:60,max:160,step:1,value:90,unit:' bpm',oninput:v=>bpm=v});
  const barSeg=S.seg([['1','1 bar'],['2','2 bars'],['4','4 bars']],2,v=>bars=+v);
  tr.append(micB,recB,playB,tempo,barSeg);
  let ana;
  micB.onclick=async()=>{ try{ mic=await S.mic(); ana=S.ac().createAnalyser(); mic.src.connect(ana); micB.remove(); recB.disabled=false; draw(); }catch(e){ micB.querySelector('span').textContent='Mic blocked'; } };
  const click=(t,acc)=>S.voice(acc?1760:1100,t,{type:'sine',d:.04,vol:.12});
  const sources=[]; let playing=false;
  const startAll=(at)=>{ layers.forEach(l=>{ if(l.src) try{l.src.stop()}catch(e){} const s=S.ac().createBufferSource(); s.buffer=l.buf; s.loop=true; s.loopEnd=loopLen; s.connect(l.g); s.start(at); l.src=s; }); playing=true; playB.disabled=false; };
  recB.onclick=()=>{ if(recording) return; S.ac(); const A=S.ac(), beat=60/bpm;
    if(!layers.length){ loopLen=beat*4*bars; tempo.input.disabled=true; }
    const now=A.currentTime; let recStart;
    if(!layers.length){ recStart=now+beat*4+.05; for(let b=0;b<4;b++) click(now+.05+b*beat,b===0); startT=recStart; }
    else { const el=(now-startT)%loopLen; recStart=now+(loopLen-el); }
    for(let b=0;b<bars*4;b++) click(recStart+b*beat,b%4===0);
    // record via ScriptProcessor-free approach: MediaRecorder is lossy for sync, so use AudioWorklet-less capture with analyser polling -> use ScriptProcessor (widely supported)
    const sp=A.createScriptProcessor(2048,1,1); const buf=A.createBuffer(1,Math.ceil(loopLen*A.sampleRate),A.sampleRate); const d=buf.getChannelData(0);
    const mute=A.createGain(); mute.gain.value=0; mic.src.connect(sp); sp.connect(mute); mute.connect(A.destination);
    recording=true; recB.classList.add('on'); recB.querySelector('span').textContent='Waiting…';
    const lat=(A.baseLatency||0)+(A.outputLatency||0.02);
    sp.onaudioprocess=e=>{ const inp=e.inputBuffer.getChannelData(0); const t0=e.playbackTime-lat; for(let i=0;i<inp.length;i++){ const ti=t0+i/A.sampleRate-recStart; const idx=Math.floor(ti*A.sampleRate); if(idx>=0&&idx<d.length) d[idx]=inp[i]; }
      if(e.playbackTime>recStart) recB.querySelector('span').textContent='Recording…';
      if(e.playbackTime-lat>recStart+loopLen){ sp.disconnect(); mic.src.disconnect(sp); recording=false; recB.classList.remove('on'); recB.querySelector('span').textContent='Record layer'; addLayer(buf); } };
  };
  const addLayer=buf=>{ const g=S.ac().createGain(); g.connect(S.out()); const l={buf,g}; layers.push(l);
    const i=layers.length; const row=S.h(`<div class="row" style="gap:10px"><b style="font-family:var(--m);width:64px">Layer ${i}</b></div>`);
    const v=S.slider({label:'Volume',min:0,max:1.5,step:.01,value:1,fmt:x=>Math.round(x*100)+'%',oninput:x=>g.gain.value=x});
    const m=S.h('<button class="btn sm">Mute</button>'); m.onclick=()=>{l.m=!l.m;g.gain.value=l.m?0:v.input.value;m.classList.toggle('on',l.m);};
    const x=S.h(`<button class="btn sm">${S.ICON.trash}</button>`); x.onclick=()=>{ try{l.src.stop()}catch(e){} layers=layers.filter(y=>y!==l); row.remove(); if(!layers.length){tempo.input.disabled=false;playing=false;} };
    row.append(v,m,x); ls.appendChild(row);
    const A=S.ac(); const el=(A.currentTime-startT)%loopLen; const s=A.createBufferSource(); s.buffer=buf; s.loop=true; s.connect(g); s.start(A.currentTime, el); l.src=s; playing=true; playB.disabled=false; };
  playB.onclick=()=>{ if(playing){ layers.forEach(l=>{try{l.src.stop()}catch(e){}}); playing=false; playB.innerHTML=S.ICON.play+' Play all'; } else { startT=S.now()+.05; startAll(startT); playB.innerHTML=S.ICON.stop+' Stop all'; } };
  const draw=()=>{ const data=new Float32Array(1024); S.loop(()=>{ const W=cv.W,H=cv.H; ctx.clearRect(0,0,W,H); ana.getFloatTimeDomainData(data);
    if(loopLen&&playing){ const p=((S.now()-startT)%loopLen+loopLen)%loopLen/loopLen; ctx.fillStyle=S.css('--line2'); ctx.fillRect(0,0,W*p,H); for(let b=0;b<bars*4;b++){ctx.fillStyle=S.css('--line');ctx.fillRect(W*b/(bars*4),0,1,H);} }
    ctx.strokeStyle=recording?S.css('--acc'):S.css('--fg'); ctx.lineWidth=2; ctx.beginPath(); for(let i=0;i<data.length;i++){const x=i/data.length*W,y=H/2+data[i]*H*.45; i?ctx.lineTo(x,y):ctx.moveTo(x,y);} ctx.stroke(); }); };
});
