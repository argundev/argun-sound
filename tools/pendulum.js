S.tool(app=>{
  let N=15, cycle=60, base=51, scale='pentatonic', t0=null, playing=false, last=[];
  const bus=S.bus({rev:.4});
  app.innerHTML=`<div class="panel stack"><canvas id="cv" style="width:100%;height:min(56vh,440px);display:block"></canvas><div class="row" id="tr"></div><div class="cols" id="kn"></div><p class="hint">Each pendulum swings a little faster than the last. They drift apart into waves, chaos — and every cycle line up again.</p></div>`;
  const cv=S.$('#cv',app), ctx=S.canvas(cv);
  S.$('#tr',app).append(S.playBtn(on=>{ playing=on; if(on){ t0=S.now(); last=[]; } }),S.seg([['pentatonic','Pentatonic'],['major','Major'],['japanese','Japanese'],['lydian','Lydian']],'pentatonic',v=>scale=v));
  S.$('#kn',app).append(S.slider({label:'Pendulums',min:6,max:24,step:1,value:15,oninput:v=>{N=v;last=[];}}),S.slider({label:'Realign every',min:20,max:120,step:1,value:60,unit:' s',oninput:v=>{cycle=v; t0=S.now();}}));
  S.loop(()=>{ const W=cv.W,H=cv.H; ctx.clearRect(0,0,W,H); const t=playing?S.now()-t0:0;
    for(let i=0;i<N;i++){ const osc=base+i, ph=Math.cos(2*Math.PI*osc*t/cycle), x=W/2+ph*W*.42, y=24+i*(H-48)/(N-1);
      ctx.strokeStyle=S.css('--line2'); ctx.beginPath(); ctx.moveTo(W/2,y); ctx.lineTo(x,y); ctx.stroke();
      const s=Math.sign(Math.sin(2*Math.PI*osc*t/cycle)); if(playing&&last[i]!==undefined&&s!==last[i]&&s>0){ S.V.glock(S.mtof(S.scaleNote(scale,60,N-1-i)),S.now(),bus,.5); }
      last[i]=s; const hot=Math.abs(ph)>.97; ctx.fillStyle=hot&&playing?S.css('--h'):S.css('--fg'); ctx.beginPath(); ctx.arc(x,y,Math.max(4,(H-48)/(N-1)/2.6),0,7); ctx.fill(); }
    ctx.fillStyle=S.css('--line2'); ctx.fillRect(W/2-.5,0,1,H); });
});
