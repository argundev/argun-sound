S.tool(app=>{
  const A=S.ac(); let mic=null, fx='hall';
  const inG=A.createGain(), outG=A.createGain(), ana=A.createAnalyser(); outG.gain.value=.8; outG.connect(ana); ana.connect(S.out());
  const curve=k=>{const n=1024,c=new Float32Array(n);for(let i=0;i<n;i++){const x=i*2/n-1;c[i]=(1+k)*x/(1+k*Math.abs(x));}return c;};
  let chain=[];
  const FX={
    clean:{n:'Clean',b(){ inG.connect(outG); }},
    hall:{n:'Concert hall',b(){ const r=S.reverb(3.5,2.2), w=A.createGain(); w.gain.value=.7; inG.connect(outG); inG.connect(r); r.connect(w); w.connect(outG); chain.push(r,w); }},
    karaoke:{n:'Karaoke',b(){ const d=A.createDelay(1), fb=A.createGain(), r=S.reverb(2,3), w=A.createGain(); d.delayTime.value=.12; fb.gain.value=.35; w.gain.value=.45; inG.connect(outG); inG.connect(d); d.connect(fb); fb.connect(d); d.connect(outG); inG.connect(r); r.connect(w); w.connect(outG); chain.push(d,fb,r,w); }},
    echo:{n:'Canyon echo',b(){ const d=A.createDelay(2), fb=A.createGain(), w=A.createGain(); d.delayTime.value=.45; fb.gain.value=.5; w.gain.value=.7; inG.connect(outG); inG.connect(d); d.connect(fb); fb.connect(d); d.connect(w); w.connect(outG); chain.push(d,fb,w); }},
    robot:{n:'Robot',b(){ const m=A.createGain(); m.gain.value=0; const o=A.createOscillator(); o.type='square'; o.frequency.value=50; o.connect(m.gain); o.start(); inG.connect(m); m.connect(outG); chain.push(m,o); }},
    alien:{n:'Alien',b(){ const m=A.createGain(); m.gain.value=0; const o=A.createOscillator(); o.frequency.value=300; const l=A.createOscillator(), lg=A.createGain(); l.frequency.value=5; lg.gain.value=120; l.connect(lg); lg.connect(o.frequency); o.connect(m.gain); o.start(); l.start(); inG.connect(m); m.connect(outG); chain.push(m,o,l,lg); }},
    radio:{n:'Radio',b(){ const h=A.createBiquadFilter(), l=A.createBiquadFilter(), sh=A.createWaveShaper(), g=A.createGain(); h.type='highpass'; h.frequency.value=500; l.type='lowpass'; l.frequency.value=3200; sh.curve=curve(25); g.gain.value=.6; inG.connect(h); h.connect(l); l.connect(sh); sh.connect(g); g.connect(outG); chain.push(h,l,sh,g); }},
    cave:{n:'Cave',b(){ const r=S.reverb(5,1.5), w=A.createGain(), d=A.createDelay(1); d.delayTime.value=.08; w.gain.value=1; inG.connect(d); d.connect(r); r.connect(w); w.connect(outG); inG.connect(outG); chain.push(r,w,d); }},
    distort:{n:'Megaphone',b(){ const b=A.createBiquadFilter(), sh=A.createWaveShaper(), g=A.createGain(); b.type='bandpass'; b.frequency.value=1500; b.Q.value=1; sh.curve=curve(60); g.gain.value=.4; inG.connect(b); b.connect(sh); sh.connect(g); g.connect(outG); chain.push(b,sh,g); }}
  };
  const apply=()=>{ inG.disconnect(); chain.forEach(n=>{ try{n.disconnect()}catch(e){} try{n.stop&&n.stop()}catch(e){} }); chain=[]; FX[fx].b(); };
  app.innerHTML=`<div class="panel stack"><p class="note">🎧 Wear headphones — otherwise your speakers will feed back into the mic.</p><div class="row" id="tr"></div><div class="pads" id="pd" style="grid-template-columns:repeat(auto-fill,minmax(130px,1fr))"></div><canvas class="viz" id="cv" style="height:120px"></canvas><div class="cols" id="kn"></div></div>`;
  const pd=S.$('#pd',app); Object.entries(FX).forEach(([k,v])=>pd.appendChild(S.h(`<div class="pad" data-k="${k}" style="aspect-ratio:auto;height:70px">${v.n}</div>`)));
  const mark=()=>[...pd.children].forEach(p=>{ const on=p.dataset.k===fx; p.style.background=on?'var(--fg)':''; p.style.color=on?'var(--bg)':''; });
  pd.onclick=e=>{ const p=e.target.closest('.pad'); if(!p) return; fx=p.dataset.k; mark(); apply(); };
  const go=S.h(`<button class="btn pri big">${S.ICON.mic}<span>Start mic</span></button>`);
  go.onclick=async()=>{ if(mic){ mic.stop(); mic=null; go.innerHTML=`${S.ICON.mic}<span>${S.t('Start mic')}</span>`; return; } try{ mic=await S.mic({echoCancellation:false}); mic.src.connect(inG); apply(); go.innerHTML=`${S.ICON.stop}<span>Stop</span>`; }catch(e){ go.innerHTML=S.t('Microphone access was blocked.'); } };
  S.$('#tr',app).append(go); S.$('#kn',app).append(S.slider({label:'Output',min:0,max:1.5,step:.01,value:.8,fmt:v=>Math.round(v*100)+'%',oninput:v=>outG.gain.value=v}),S.slider({label:'Input gain',min:0,max:3,step:.01,value:1,fmt:v=>Math.round(v*100)+'%',oninput:v=>inG.gain.value=v}));
  mark();
  const cv=S.$('#cv',app), ctx=S.canvas(cv,120), d=new Float32Array(1024);
  S.loop(()=>{ const W=cv.W,H=cv.H; ctx.clearRect(0,0,W,H); ana.getFloatTimeDomainData(d); ctx.strokeStyle=S.css('--h'); ctx.lineWidth=2; ctx.beginPath(); for(let i=0;i<d.length;i++){ const x=i/d.length*W, y=H/2+d[i]*H*.48; i?ctx.lineTo(x,y):ctx.moveTo(x,y);} ctx.stroke(); });
});
