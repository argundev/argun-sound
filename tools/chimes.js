S.tool(app=>{
  const A=S.ac(); let wind=.4, playing=false, tuning='pent', timer=null, size=1;
  const TUN={pent:[72,74,76,79,81,84,86],zen:[69,72,74,76,79,81,84],deep:[57,60,62,64,67,69,72],mystic:[71,72,76,77,79,83,84]};
  const bus=S.bus({rev:.55}); const noiseG=A.createGain(); noiseG.gain.value=0;
  const wn=S.noiseSrc('pink'), wf=A.createBiquadFilter(); wf.type='bandpass'; wf.frequency.value=500; wn.connect(wf); wf.connect(noiseG); noiseG.connect(S.out()); wn.start();
  const tubes=TUN.pent.map((m,i)=>({i,sw:0,v:0}));
  const strike=(i,vel)=>{ const m=TUN[tuning][i]-(size>1.3?12:0), f=S.mtof(m), t=S.now(), pan=A.createStereoPanner(); pan.pan.value=(i/6-.5)*1.2; pan.connect(bus);
    [[1,1,6],[2.76,.5,3],[5.4,.25,1.5],[8.93,.1,.8]].forEach(([mul,v,dec])=>{ const o=A.createOscillator(),g=A.createGain(); o.frequency.value=f*mul*S.rand(.998,1.002); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vel*v*.13,t+.002); g.gain.exponentialRampToValueAtTime(.0001,t+dec*size); o.connect(g); g.connect(pan); o.start(t); o.stop(t+dec*size+.1); });
    tubes[i].v+=vel*.6*(Math.random()<.5?-1:1); };
  const sched=()=>{ if(!playing) return; const gust=wind*(.6+.4*Math.sin(S.now()/7)); if(Math.random()<gust){ const n=Math.random()<gust*.5?2:1; for(let k=0;k<n;k++) setTimeout(()=>strike(Math.floor(Math.random()*7),S.rand(.3,1)*(.4+gust*.6)),k*S.rand(60,200)); }
    timer=setTimeout(sched,S.rand(180,900)*(1.2-wind)); };
  app.innerHTML=`<div class="panel stack"><canvas id="cv" style="width:100%;height:340px;display:block;border-radius:var(--r2);background:var(--bg2);cursor:pointer"></canvas><div class="row" id="tr"></div><div class="cols" id="kn"></div><p class="hint">Click a tube to strike it.</p></div>`;
  S.$('#tr',app).append(S.playBtn(on=>{ playing=on; if(on){ sched(); noiseG.gain.setTargetAtTime(wind*.15,S.now(),1);} else { clearTimeout(timer); noiseG.gain.setTargetAtTime(0,S.now(),.5);} },'Let it blow'),
    S.seg([['pent','Pentatonic'],['zen','Zen'],['deep','Deep'],['mystic','Mystic']],'pent',v=>tuning=v));
  S.$('#kn',app).append(S.slider({label:'Wind',min:.05,max:1,step:.01,value:.4,fmt:v=>Math.round(v*100)+'%',oninput:v=>{wind=v; if(playing) noiseG.gain.setTargetAtTime(v*.15,S.now(),.5);}}),
    S.slider({label:'Tube length',min:.6,max:1.8,step:.01,value:1,fmt:v=>v<.9?'Short':v>1.3?'Long':'Medium',oninput:v=>size=v}),
    S.slider({label:'Reverb',min:0,max:1.2,step:.01,value:.55,fmt:v=>Math.round(v*100)+'%',oninput:v=>bus.rev.value=v}));
  const cv=S.$('#cv',app), ctx=S.canvas(cv,340);
  const geom=i=>{ const W=cv.W; const x=W/2+(i-3)*Math.min(70,W/9), len=(220-i*18)*(.75+size*.25); return {x,len}; };
  cv.addEventListener('pointerdown',e=>{ S.ac(); const r=cv.getBoundingClientRect(), x=e.clientX-r.left; let best=0,bd=1e9; for(let i=0;i<7;i++){const d=Math.abs(geom(i).x-x); if(d<bd){bd=d;best=i;}} strike(best,.9); });
  S.loop(()=>{ const W=cv.W,H=cv.H; ctx.clearRect(0,0,W,H); ctx.strokeStyle=S.css('--mut'); ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(W/2-Math.min(260,W*.42),40); ctx.lineTo(W/2+Math.min(260,W*.42),40); ctx.stroke();
    tubes.forEach(tb=>{ tb.v+=-tb.sw*.02 + (playing?(Math.random()-.5)*wind*.004:0); tb.v*=.985; tb.sw+=tb.v; const {x,len}=geom(tb.i);
      ctx.save(); ctx.translate(x,40); ctx.rotate(tb.sw*.35); ctx.strokeStyle=S.css('--line2'); ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(0,24); ctx.stroke();
      const g=ctx.createLinearGradient(-9,0,9,0); g.addColorStop(0,'#9aa3ad'); g.addColorStop(.45,'#eef2f6'); g.addColorStop(1,'#7c858f'); ctx.fillStyle=g; ctx.beginPath(); ctx.roundRect(-9,24,18,len,9); ctx.fill(); ctx.restore(); });
    ctx.fillStyle=S.css('--h'); ctx.beginPath(); ctx.arc(W/2,H-50+Math.sin(S.now()*2)*4*wind,14,0,7); ctx.fill(); });
});
