S.tool(app=>{
  const A=S.ac(); let type='pink', src=null, playing=false;
  const lo=A.createBiquadFilter(), hi=A.createBiquadFilter(), g=A.createGain(), ana=A.createAnalyser();
  lo.type='lowpass'; lo.frequency.value=12000; hi.type='highpass'; hi.frequency.value=20; g.gain.value=0; ana.fftSize=512;
  hi.connect(lo); lo.connect(g); g.connect(ana); ana.connect(S.out());
  // gentle wave modulation
  const lfo=A.createOscillator(), lg=A.createGain(); lfo.frequency.value=.1; lg.gain.value=0; lfo.connect(lg); lfo.start();
  const mod=A.createGain(); mod.gain.value=1; lg.connect(mod.gain);
  let vol=.6;
  const startSrc=()=>{ if(src) src.stop(); src=S.noiseSrc(type); src.connect(mod); mod.connect(hi); src.start(); };
  app.innerHTML=`<div class="panel stack"><div class="center" style="padding:20px 0"><canvas id="cv" style="width:100%;height:200px"></canvas></div><div class="row" id="tr"></div><div class="cols" id="kn"></div></div>`;
  const tr=S.$('#tr',app);
  const pb=S.playBtn(on=>{ playing=on; if(on){ startSrc(); g.gain.setTargetAtTime(vol,S.now(),.4);} else { g.gain.setTargetAtTime(0,S.now(),.3); } });
  tr.append(pb,S.seg([['white','White'],['pink','Pink'],['brown','Brown']],'pink',v=>{type=v; if(playing) startSrc();}));
  let tm=null; tr.append(S.seg([['0','∞'],['10','10m'],['30','30m'],['60','1h'],['480','8h']],'0',v=>{ clearTimeout(tm); if(+v) tm=setTimeout(()=>{ if(playing) pb.click(); },v*60000); }));
  S.$('#kn',app).append(S.slider({label:'Volume',min:0,max:1,step:.01,value:.6,fmt:v=>Math.round(v*100)+'%',oninput:v=>{vol=v; if(playing) g.gain.setTargetAtTime(v,S.now(),.05);}}),
    S.slider({label:'Low cut',min:20,max:2000,step:1,value:20,unit:' Hz',oninput:v=>hi.frequency.value=v}),
    S.slider({label:'High cut',min:200,max:16000,step:1,value:12000,unit:' Hz',oninput:v=>lo.frequency.value=v}),
    S.slider({label:'Waves',min:0,max:.8,step:.01,value:0,fmt:v=>v?Math.round(v*100)+'%':'off',oninput:v=>lg.gain.value=v}));
  const cv=S.$('#cv',app), ctx=S.canvas(cv,200), d=new Uint8Array(ana.frequencyBinCount);
  S.loop(t=>{ const W=cv.W,H=cv.H; ctx.clearRect(0,0,W,H); ana.getByteFrequencyData(d); const n=64, bw=W/n;
    for(let i=0;i<n;i++){ const v=d[Math.floor(Math.pow(i/n,1.6)*d.length*.9)]/255; const h=4+v*H*.9; ctx.fillStyle=S.css('--h'); ctx.globalAlpha=.35+v*.65; ctx.beginPath(); ctx.roundRect(i*bw+2,(H-h)/2,bw-4,h,4); ctx.fill(); } ctx.globalAlpha=1; });
});
