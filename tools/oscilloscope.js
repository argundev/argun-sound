S.tool(app=>{
  const A=S.ac(); let src='test', mic=null, mode='wave', gain=1, zoom=1, trig=true;
  const ana=A.createAnalyser(), anaL=A.createAnalyser(), anaR=A.createAnalyser(); ana.fftSize=4096; anaL.fftSize=anaR.fftSize=2048;
  const split=A.createChannelSplitter(2); split.connect(anaL,0); split.connect(anaR,1);
  const testG=A.createGain(); testG.gain.value=0; testG.connect(ana); testG.connect(split);
  const mon=A.createGain(); mon.gain.value=0; testG.connect(mon); mon.connect(S.out());
  const oL=A.createOscillator(), oR=A.createOscillator(), mg=A.createChannelMerger(2); oL.frequency.value=220; oR.frequency.value=330; oL.connect(mg,0,0); oR.connect(mg,0,1); mg.connect(testG); oL.start(); oR.start();
  app.innerHTML=`<div class="panel stack"><div class="row" id="tr"></div><canvas id="cv" style="width:100%;height:min(56vh,440px);display:block;border-radius:var(--r2);background:#050805"></canvas><div class="cols" id="kn"></div><span class="hint">X-Y mode plots left vs right channel — try ratios like 2:3 for Lissajous figures.</span></div>`;
  const cv=S.$('#cv',app), ctx=S.canvas(cv);
  const micB=S.h(`<button class="btn">${S.ICON.mic} Mic input</button>`);
  const testB=S.h('<button class="btn on">Test signal</button>');
  const listen=S.h('<button class="btn">Listen</button>'); let ls=false; listen.onclick=()=>{ ls=!ls; listen.classList.toggle('on',ls); mon.gain.setTargetAtTime(ls?.15:0,S.now(),.02); };
  testB.onclick=()=>{ S.ac(); src='test'; testB.classList.add('on'); micB.classList.remove('on'); if(mic){mic.stop();mic=null;} testG.gain.setTargetAtTime(1,S.now(),.02); };
  micB.onclick=async()=>{ try{ mic=await S.mic(); mic.src.connect(ana); mic.src.connect(split); src='mic'; micB.classList.add('on'); testB.classList.remove('on'); testG.gain.value=0; }catch(e){ micB.textContent='Mic blocked'; } };
  S.$('#tr',app).append(testB,micB,listen,S.seg([['wave','Waveform'],['xy','X-Y']],'wave',v=>mode=v),S.seg([['sine','Sine'],['square','Square'],['sawtooth','Saw'],['triangle','Tri']],'sine',v=>{oL.type=oR.type=v;}));
  S.$('#kn',app).append(S.slider({label:'Left freq',min:20,max:2000,step:1,value:220,unit:' Hz',oninput:v=>oL.frequency.setTargetAtTime(v,S.now(),.01)}),
    S.slider({label:'Right freq',min:20,max:2000,step:1,value:330,unit:' Hz',oninput:v=>oR.frequency.setTargetAtTime(v,S.now(),.01)}),
    S.slider({label:'Gain',min:.2,max:10,step:.1,value:1,unit:'×',oninput:v=>gain=v}),
    S.slider({label:'Time zoom',min:.25,max:4,step:.05,value:1,unit:'×',oninput:v=>zoom=v}));
  addEventListener('pointerdown',()=>{ if(src==='test') testG.gain.setTargetAtTime(1,S.now(),.02); },{once:true});
  const d=new Float32Array(ana.fftSize), L=new Float32Array(2048), R=new Float32Array(2048);
  S.loop(()=>{ const W=cv.W,H=cv.H; ctx.fillStyle='rgba(5,8,5,.35)'; ctx.fillRect(0,0,W,H);
    ctx.strokeStyle='rgba(80,255,140,.08)'; ctx.lineWidth=1; for(let i=1;i<10;i++){ ctx.beginPath(); ctx.moveTo(i*W/10,0); ctx.lineTo(i*W/10,H); ctx.stroke(); } for(let i=1;i<8;i++){ ctx.beginPath(); ctx.moveTo(0,i*H/8); ctx.lineTo(W,i*H/8); ctx.stroke(); }
    ctx.strokeStyle='#5dff9a'; ctx.shadowColor='#5dff9a'; ctx.shadowBlur=8; ctx.lineWidth=2; ctx.beginPath();
    if(mode==='wave'){ ana.getFloatTimeDomainData(d); let z=0; if(trig) for(let i=1;i<d.length/2;i++) if(d[i-1]<0&&d[i]>=0){z=i;break;} const span=Math.floor(1024/zoom);
      for(let i=0;i<span;i++){ const x=i/span*W, y=H/2-d[z+i]*gain*H*.4; i?ctx.lineTo(x,y):ctx.moveTo(x,y);} }
    else { anaL.getFloatTimeDomainData(L); anaR.getFloatTimeDomainData(R); const s=Math.min(W,H)*.42*gain; for(let i=0;i<L.length;i++){ const x=W/2+L[i]*s, y=H/2-R[i]*s; i?ctx.lineTo(x,y):ctx.moveTo(x,y);} }
    ctx.stroke(); ctx.shadowBlur=0; });
});
