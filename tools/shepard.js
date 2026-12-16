S.tool(app=>{
  const A=S.ac(), N=9, base=27.5; let dir=1, speed=.08, vol=.3, nodes=null, ph=0, last=0, mode='glide', step=0;
  const amp=x=>Math.exp(-Math.pow((x-.5)*4,2)); // gaussian over position 0..1 (log-freq)
  app.innerHTML=`<div class="panel stack"><canvas id="cv" style="width:100%;height:280px;display:block"></canvas><div class="row" id="tr"></div><div class="cols" id="kn"></div><p class="note">The Shepard tone is an auditory illusion: it seems to rise (or fall) forever, but never actually gets higher. Each layer fades in at the bottom and out at the top.</p></div>`;
  const start=()=>{ const g=A.createGain(); g.gain.value=0; g.gain.setTargetAtTime(vol,S.now(),.2); g.connect(S.out()); const os=[]; for(let i=0;i<N;i++){ const o=A.createOscillator(), og=A.createGain(); og.gain.value=0; o.connect(og); og.connect(g); o.start(); os.push({o,og}); } nodes={g,os}; last=performance.now(); };
  const stop=()=>{ if(!nodes) return; const n=nodes; n.g.gain.setTargetAtTime(0,S.now(),.1); setTimeout(()=>n.os.forEach(x=>x.o.stop()),600); nodes=null; };
  S.$('#tr',app).append(S.playBtn(on=>on?start():stop()),S.seg([['1','Rising'],['-1','Falling']],'1',v=>dir=+v),S.seg([['glide','Glissando'],['steps','Scale steps']],'glide',v=>mode=v));
  S.$('#kn',app).append(S.slider({label:'Speed',min:.01,max:.4,step:.005,value:.08,oninput:v=>speed=v}),S.slider({label:'Volume',min:0,max:.8,step:.01,value:.3,fmt:v=>Math.round(v*100)+'%',oninput:v=>{vol=v; nodes&&nodes.g.gain.setTargetAtTime(v,S.now(),.05);}}));
  const cv=S.$('#cv',app), ctx=S.canvas(cv,280);
  S.loop(t=>{ const dt=(t-last)/1000; last=t; if(nodes){ if(mode==='glide') ph=(ph+dir*speed*dt/N*9+1)%1; else { step+=dt*speed*20; if(step>=1){ step=0; ph=(ph+dir/(12*N)+1)%1; } } }
    const W=cv.W,H=cv.H; ctx.clearRect(0,0,W,H); ctx.strokeStyle=S.css('--line2'); ctx.beginPath(); for(let x=0;x<=W;x+=4){ const y=H-20-amp(x/W)*(H-40); x?ctx.lineTo(x,y):ctx.moveTo(x,y); } ctx.stroke();
    for(let i=0;i<N;i++){ const p=((i+ph*N)/N)%1, f=base*Math.pow(2,p*N), a=amp(p); if(nodes){ nodes.os[i].o.frequency.setTargetAtTime(f,S.now(),.01); nodes.os[i].og.gain.setTargetAtTime(a*.25,S.now(),.01); }
      const x=p*W, y=H-20-a*(H-40); ctx.fillStyle=S.css('--h'); ctx.globalAlpha=.2+a*.8; ctx.beginPath(); ctx.arc(x,y,4+a*8,0,7); ctx.fill(); ctx.fillRect(x-1,y,2,H-20-y); } ctx.globalAlpha=1;
    ctx.fillStyle=S.css('--mut'); ctx.font='10px Space Mono'; ctx.fillText('27 Hz',4,H-4); ctx.textAlign='right'; ctx.fillText('14 kHz',W-4,H-4); ctx.textAlign='left'; });
});
