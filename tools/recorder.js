S.tool(app=>{
  let buf=null, rec=null, chunks=[], mic=null, fx='normal', cur=null, t0=0;
  const ir=(c,sec=3,dec=2.5)=>{ const len=c.sampleRate*sec, b=c.createBuffer(2,len,c.sampleRate); for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch); for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/len,dec);} return b; };
  const curve=k=>{const n=1024,c=new Float32Array(n);for(let i=0;i<n;i++){const x=i*2/n-1;c[i]=(1+k)*x/(1+k*Math.abs(x));}return c;};
  const FX={
    normal:{n:'Original',rate:1},
    chipmunk:{n:'Chipmunk',rate:1.65},
    deep:{n:'Monster',rate:.68},
    robot:{n:'Robot',rate:1,b(c,s,o){ const m=c.createGain(); m.gain.value=0; const lo=c.createOscillator(); lo.frequency.value=55; lo.type='square'; const lg=c.createGain(); lg.gain.value=1; lo.connect(lg); lg.connect(m.gain); lo.start(); const d=c.createDelay(); d.delayTime.value=.012; const fb=c.createGain(); fb.gain.value=.6; s.connect(m); m.connect(d); d.connect(fb); fb.connect(d); m.connect(o); d.connect(o); }},
    echo:{n:'Echo',rate:1,b(c,s,o){ const d=c.createDelay(2), fb=c.createGain(), w=c.createGain(); d.delayTime.value=.32; fb.gain.value=.45; w.gain.value=.6; s.connect(o); s.connect(d); d.connect(fb); fb.connect(d); d.connect(w); w.connect(o); }},
    hall:{n:'Cathedral',rate:1,b(c,s,o){ const r=c.createConvolver(); r.buffer=ir(c,4,2); const w=c.createGain(); w.gain.value=.8; s.connect(o); s.connect(r); r.connect(w); w.connect(o); }},
    radio:{n:'Old radio',rate:1,b(c,s,o){ const h=c.createBiquadFilter(), l=c.createBiquadFilter(), sh=c.createWaveShaper(), g=c.createGain(); h.type='highpass'; h.frequency.value=500; l.type='lowpass'; l.frequency.value=3000; sh.curve=curve(30); g.gain.value=.5; s.connect(h); h.connect(l); l.connect(sh); sh.connect(g); g.connect(o); }},
    phone:{n:'Telephone',rate:1,b(c,s,o){ const b=c.createBiquadFilter(); b.type='bandpass'; b.frequency.value=1700; b.Q.value=1.8; const g=c.createGain(); g.gain.value=2.5; s.connect(b); b.connect(g); g.connect(o); }},
    alien:{n:'Alien',rate:1.15,b(c,s,o){ const m=c.createGain(); m.gain.value=0; const lo=c.createOscillator(); lo.frequency.value=320; lo.connect(m.gain); lo.start(); const lf=c.createOscillator(), lg=c.createGain(); lf.frequency.value=6; lg.gain.value=80; lf.connect(lg); lg.connect(lo.frequency); lf.start(); s.connect(m); m.connect(o); }},
    water:{n:'Underwater',rate:.92,b(c,s,o){ const l=c.createBiquadFilter(); l.type='lowpass'; l.frequency.value=500; l.Q.value=6; const lf=c.createOscillator(), lg=c.createGain(); lf.frequency.value=.8; lg.gain.value=250; lf.connect(lg); lg.connect(l.frequency); lf.start(); s.connect(l); l.connect(o); }},
    reverse:{n:'Reverse',rate:1,rev:true},
    stadium:{n:'Stadium',rate:1,b(c,s,o){ const d=c.createDelay(1), fb=c.createGain(); d.delayTime.value=.18; fb.gain.value=.3; const r=c.createConvolver(); r.buffer=ir(c,2.5,3); const w=c.createGain(); w.gain.value=.5; s.connect(o); s.connect(d); d.connect(fb); fb.connect(d); d.connect(r); s.connect(r); r.connect(w); w.connect(o); }}
  };
  app.innerHTML=`<div class="panel stack"><div class="row" id="tr"></div><canvas class="viz" id="cv" style="height:140px"></canvas><span class="mono sub" id="info">Record up to 60 seconds, then pick an effect.</span><div class="pads" id="fx" style="grid-template-columns:repeat(auto-fill,minmax(130px,1fr))"></div><div class="row" id="pl"></div></div>`;
  const cv=S.$('#cv',app), ctx=S.canvas(cv,140);
  const recB=S.h(`<button class="btn pri big">${S.ICON.rec}<span>Record</span></button>`);
  let ana=null, live=null;
  recB.onclick=async()=>{ S.ac(); if(rec&&rec.state==='recording'){ rec.stop(); return; }
    try{ mic=await S.mic({echoCancellation:true,noiseSuppression:true}); }catch(e){ S.$('#info',app).textContent='Microphone access was blocked.'; return; }
    ana=S.ac().createAnalyser(); mic.src.connect(ana); live=true; chunks=[]; rec=new MediaRecorder(mic.stream); rec.ondataavailable=e=>chunks.push(e.data);
    rec.onstop=async()=>{ live=false; mic.stop(); recB.classList.remove('acc'); recB.innerHTML=`${S.ICON.rec}<span>Record again</span>`; const ab=await new Blob(chunks).arrayBuffer(); buf=await S.ac().decodeAudioData(ab); S.$('#info',app).textContent=`${buf.duration.toFixed(1)} s recorded · tap an effect`; drawWave(); playFx(); };
    rec.start(); t0=performance.now(); recB.classList.add('acc'); recB.innerHTML=`${S.ICON.stop}<span>Stop</span>`; setTimeout(()=>rec.state==='recording'&&rec.stop(),60000); };
  S.$('#tr',app).append(recB);
  const fxEl=S.$('#fx',app); const cols=['#a8a59b','#ffcc00','#7a6cff','#18b7ff','#3dd6b0','#9b5cff','#f5a65b','#ff7a1a','#c4e02a','#4f6bff','#ff3d7f','#ff4f1a'];
  Object.entries(FX).forEach(([k,v],i)=>fxEl.appendChild(S.h(`<div class="pad" data-k="${k}" style="--h:${cols[i]};aspect-ratio:auto;height:78px">${v.n}<small>${k===fx?'selected':'&nbsp;'}</small></div>`)));
  const mark=()=>[...fxEl.children].forEach(p=>{ const on=p.dataset.k===fx; p.style.borderColor=on?'var(--fg)':''; p.querySelector('small').innerHTML=on?'selected':'&nbsp;'; });
  fxEl.onclick=e=>{ const p=e.target.closest('.pad'); if(!p) return; fx=p.dataset.k; mark(); playFx(); }; mark();
  const source=(c)=>{ const F=FX[fx], s=c.createBufferSource(); let b=buf; if(F.rev){ b=c.createBuffer(buf.numberOfChannels,buf.length,buf.sampleRate); for(let ch=0;ch<buf.numberOfChannels;ch++){ b.getChannelData(ch).set(buf.getChannelData(ch).slice().reverse()); } } s.buffer=b; s.playbackRate.value=F.rate; return s; };
  const chain=(c,s,o)=>{ const F=FX[fx]; if(F.b) F.b(c,s,o); else s.connect(o); };
  const playFx=()=>{ if(!buf) return; if(cur) try{cur.stop()}catch(e){} const c=S.ac(), s=source(c), o=c.createGain(); o.connect(S.out()); chain(c,s,o); s.start(); cur=s; };
  const pb=S.h(`<button class="btn">${S.ICON.play} Play</button>`); pb.onclick=playFx;
  const sb=S.h(`<button class="btn">${S.ICON.stop} Stop</button>`); sb.onclick=()=>{ if(cur) try{cur.stop()}catch(e){} };
  const dl=S.h(`<button class="btn">${S.ICON.dl} Download WAV</button>`);
  dl.onclick=async()=>{ if(!buf) return; const F=FX[fx], tail=F.b?4:0.1, len=Math.ceil((buf.duration/F.rate+tail)*buf.sampleRate); const O=new OfflineAudioContext(2,len,buf.sampleRate); const s=source(O); chain(O,s,O.destination); s.start(); const r=await O.startRendering(); S.download(S.wav(r),`voice-${fx}.wav`); };
  S.$('#pl',app).append(pb,sb,dl);
  const drawWave=()=>{ const W=cv.W,H=cv.H; ctx.clearRect(0,0,W,H); const d=buf.getChannelData(0), st=Math.ceil(d.length/W); ctx.fillStyle=S.css('--h'); for(let x=0;x<W;x+=2){ let mx=0; for(let i=0;i<st;i++){ const v=Math.abs(d[x*st+i]||0); if(v>mx) mx=v; } const h=Math.max(1,mx*H*.95); ctx.fillRect(x,(H-h)/2,1.5,h); } };
  const td=new Float32Array(1024);
  S.loop(()=>{ if(!live||!ana) return; const W=cv.W,H=cv.H; ctx.clearRect(0,0,W,H); ana.getFloatTimeDomainData(td); ctx.strokeStyle=S.css('--acc'); ctx.lineWidth=2; ctx.beginPath(); for(let i=0;i<td.length;i++){ const x=i/td.length*W, y=H/2+td[i]*H*.8; i?ctx.lineTo(x,y):ctx.moveTo(x,y);} ctx.stroke();
    S.$('#info',app).textContent=`● Recording ${((performance.now()-t0)/1000).toFixed(1)} s`; });
});
