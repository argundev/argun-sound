S.tool(app=>{
  const N=256; let wave=new Float32Array(N).map((_,i)=>Math.sin(i/N*Math.PI*2));
  let wt=null, rel=.4, cutoff=6000;
  const bus=S.bus({rev:.25,delay:.15});
  app.innerHTML=`<div class="panel stack"><div class="row" id="tr"></div><canvas class="viz" id="cv" style="height:260px;touch-action:none;cursor:crosshair"></canvas><div class="cols" id="kn"></div><div id="kb"></div><p class="hint">Draw on the canvas, then play keys (A–K). The wave is turned into harmonics in real time.</p></div>`;
  const cv=S.$('#cv',app), ctx=S.canvas(cv,260);
  const build=()=>{ const A=S.ac(), H=32, re=new Float32Array(H), im=new Float32Array(H);
    for(let k=1;k<H;k++){ let a=0,b=0; for(let i=0;i<N;i++){const ph=2*Math.PI*k*i/N; a+=wave[i]*Math.cos(ph); b+=wave[i]*Math.sin(ph);} re[k]=a/N*2; im[k]=b/N*2; }
    wt=A.createPeriodicWave(re,im); };
  const draw=()=>{ const W=cv.W,H=cv.H; ctx.clearRect(0,0,W,H); ctx.strokeStyle=S.css('--line2'); ctx.beginPath(); ctx.moveTo(0,H/2); ctx.lineTo(W,H/2); ctx.stroke();
    ctx.strokeStyle=S.css('--h'); ctx.lineWidth=3; ctx.lineJoin='round'; ctx.beginPath(); for(let i=0;i<N;i++){ const x=i/(N-1)*W, y=H/2-wave[i]*H*.42; i?ctx.lineTo(x,y):ctx.moveTo(x,y);} ctx.stroke(); };
  new ResizeObserver(draw).observe(cv); draw();
  let last=null;
  const pt=e=>{ const r=cv.getBoundingClientRect(); return [S.clamp(Math.round((e.clientX-r.left)/r.width*(N-1)),0,N-1), S.clamp(-((e.clientY-r.top)/r.height-.5)/.42,-1,1)]; };
  cv.addEventListener('pointerdown',e=>{ cv.setPointerCapture(e.pointerId); last=pt(e); wave[last[0]]=last[1]; draw(); });
  cv.addEventListener('pointermove',e=>{ if(!last) return; const p=pt(e); const [i0,v0]=last,[i1,v1]=p; const s=Math.sign(i1-i0)||1; for(let i=i0;i!==i1+s;i+=s){ const k=i1===i0?1:(i-i0)/(i1-i0); wave[i]=v0+(v1-v0)*k; } last=p; draw(); });
  cv.addEventListener('pointerup',()=>{ last=null; build(); });
  const SH={Sine:i=>Math.sin(i/N*2*Math.PI),Square:i=>i<N/2?.8:-.8,Saw:i=>1-2*i/N,Tri:i=>i<N/2?-1+4*i/N:3-4*i/N,Organ:i=>(Math.sin(i/N*2*Math.PI)+.5*Math.sin(i/N*4*Math.PI)+.3*Math.sin(i/N*6*Math.PI))/1.4,Noise:()=>Math.random()*2-1};
  const tr=S.$('#tr',app);
  Object.entries(SH).forEach(([k,f])=>{ const b=S.h(`<button class="btn sm">${k}</button>`); b.onclick=()=>{ wave=wave.map((_,i)=>f(i)); draw(); build(); }; tr.appendChild(b); });
  const sm=S.h('<button class="btn sm">Smooth</button>'); sm.onclick=()=>{ wave=wave.map((_,i)=>(wave[(i-2+N)%N]+wave[(i-1+N)%N]+wave[i]+wave[(i+1)%N]+wave[(i+2)%N])/5); draw(); build(); }; tr.appendChild(sm);
  S.$('#kn',app).append(S.slider({label:'Release',min:.05,max:2,step:.01,value:.4,unit:'s',oninput:v=>rel=v}),
    S.slider({label:'Filter',min:200,max:12000,step:1,value:6000,unit:' Hz',oninput:v=>cutoff=v}),
    S.slider({label:'Reverb',min:0,max:1,step:.01,value:.25,fmt:v=>Math.round(v*100)+'%',oninput:v=>bus.rev.value=v}));
  const vs={};
  S.keyboard(S.$('#kb',app),{start:48,octaves:2,onDown:m=>{ const A=S.ac(); if(!wt) build(); const o=A.createOscillator(),f=A.createBiquadFilter(),g=A.createGain(); o.setPeriodicWave(wt); o.frequency.value=S.mtof(m); f.frequency.value=cutoff; g.gain.setValueAtTime(0,A.currentTime); g.gain.linearRampToValueAtTime(.22,A.currentTime+.01); o.connect(f);f.connect(g);g.connect(bus); o.start(); vs[m]={o,g}; },
    onUp:m=>{ const v=vs[m]; if(!v) return; const t=S.now(); v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0,t,rel/4); v.o.stop(t+rel*2); delete vs[m]; }});
});
