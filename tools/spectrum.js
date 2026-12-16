S.tool(app=>{
  let ana=null, mic=null, mode='both', frozen=false, peak=true;
  app.innerHTML=`<div class="panel stack"><div class="row" id="tr"></div><canvas id="sp" style="width:100%;height:260px;display:block;border-radius:var(--r2);background:#0a0a0a"></canvas><canvas id="sg" style="width:100%;height:220px;display:block;border-radius:var(--r2);background:#0a0a0a"></canvas><span class="mono sub" id="pk">—</span></div>`;
  const sp=S.$('#sp',app), sg=S.$('#sg',app), c1=S.canvas(sp,260), c2=S.canvas(sg,220);
  const start=S.h(`<button class="btn pri big">${S.ICON.mic}<span>Start mic</span></button>`);
  start.onclick=async()=>{ if(mic){ mic.stop(); mic=null; ana=null; start.innerHTML=`${S.ICON.mic}<span>Start mic</span>`; return; }
    try{ mic=await S.mic(); ana=S.ac().createAnalyser(); ana.fftSize=8192; ana.smoothingTimeConstant=.7; mic.src.connect(ana); start.innerHTML=`${S.ICON.stop}<span>Stop</span>`; }catch(e){ S.$('#pk',app).textContent='Microphone access was blocked.'; } };
  const fz=S.h('<button class="btn">Freeze</button>'); fz.onclick=()=>{frozen=!frozen;fz.classList.toggle('on',frozen);};
  const ph=S.h('<button class="btn on">Peak hold</button>'); ph.onclick=()=>{peak=!peak;ph.classList.toggle('on',peak);};
  S.$('#tr',app).append(start,fz,ph);
  const minF=20,maxF=20000, fx=(f,W)=>Math.log(f/minF)/Math.log(maxF/minF)*W;
  const heat=v=>{ const h=260-v*260; return `hsl(${h},90%,${8+v*55}%)`; };
  let peaks=null, d=null;
  S.loop(()=>{ if(!ana||frozen) return; const sr=S.ac().sampleRate, n=ana.frequencyBinCount; if(!d||d.length!==n){ d=new Float32Array(n); peaks=new Float32Array(n).fill(-140); }
    ana.getFloatFrequencyData(d); const W=sp.W,H=sp.H;
    c1.clearRect(0,0,W,H); c1.strokeStyle='rgba(255,255,255,.07)'; c1.fillStyle='rgba(255,255,255,.35)'; c1.font='10px Space Mono';
    [50,100,200,500,1000,2000,5000,10000].forEach(f=>{ const x=fx(f,W); c1.beginPath(); c1.moveTo(x,0); c1.lineTo(x,H); c1.stroke(); c1.fillText(f>=1000?f/1000+'k':f,x+3,H-6); });
    const grd=c1.createLinearGradient(0,0,W,0); grd.addColorStop(0,'#7a6cff'); grd.addColorStop(.5,'#ff3d7f'); grd.addColorStop(1,'#ffb21a');
    c1.beginPath(); c1.moveTo(0,H); let mx=-200, mi=0;
    for(let i=1;i<n;i++){ const f=i*sr/2/n; if(f<minF) continue; const x=fx(f,W), v=S.clamp((d[i]+100)/80,0,1); c1.lineTo(x,H-v*H*.92); if(d[i]>mx){mx=d[i];mi=i;} peaks[i]=Math.max(peaks[i]-.4,d[i]); }
    c1.lineTo(W,H); c1.closePath(); c1.fillStyle=grd; c1.globalAlpha=.5; c1.fill(); c1.globalAlpha=1; c1.strokeStyle=grd; c1.lineWidth=1.5; c1.stroke();
    if(peak){ c1.fillStyle='rgba(255,255,255,.6)'; for(let i=1;i<n;i+=2){ const f=i*sr/2/n; if(f<minF) continue; const v=S.clamp((peaks[i]+100)/80,0,1); c1.fillRect(fx(f,W),H-v*H*.92,1.2,1.2); } }
    if(mx>-75){ const f=mi*sr/2/n; S.$('#pk',app).textContent=`Peak ${f.toFixed(0)} Hz · ${S.nname(Math.round(S.ftom(f)))} · ${mx.toFixed(0)} dB`; }
    // spectrogram scroll
    const W2=sg.W,H2=sg.H; c2.drawImage(sg,0,0,sg.width,sg.height,-2,0,W2,H2);
    for(let y=0;y<H2;y+=2){ const f=minF*Math.pow(maxF/minF,1-y/H2), i=Math.round(f/(sr/2)*n); const v=S.clamp((d[i]+100)/80,0,1); c2.fillStyle=heat(v); c2.fillRect(W2-2,y,2,2); } });
});
