S.tool(app=>{
  let wave='sine', quant=false, lo=110, oct=3, vib=.5;
  app.innerHTML=`<div class="panel stack"><div class="row" id="tr"></div><canvas id="cv" style="width:100%;height:min(62vh,520px);display:block;border-radius:var(--r2);background:var(--fg);touch-action:none;cursor:none"></canvas><p class="hint">Press and move. Left→right = pitch, bottom→top = volume. Works with multiple fingers too.</p></div>`;
  const cv=S.$('#cv',app), ctx=S.canvas(cv);
  const A=S.ac(), bus=S.bus({rev:.4,delay:.2,time:.3,fb:.35});
  const voices=new Map(); const trail=[];
  const pos=e=>{const r=cv.getBoundingClientRect(); return [S.clamp((e.clientX-r.left)/r.width,0,1), S.clamp(1-(e.clientY-r.top)/r.height,0,1)];};
  const freq=x=>{ let m=S.ftom(lo)+x*oct*12; if(quant){ const s=S.SCALES.minpent; const r=Math.round(m); let best=r; for(let d=0;d<7;d++){ if(s.includes(((r+d)%12+12)%12)){best=r+d;break;} if(s.includes(((r-d)%12+12)%12)){best=r-d;break;} } m=best; } return S.mtof(m); };
  const start=(id,[x,y])=>{ const o=A.createOscillator(), g=A.createGain(), l=A.createOscillator(), lg=A.createGain(); o.type=wave; o.frequency.value=freq(x); l.frequency.value=5.5; lg.gain.value=vib*12; l.connect(lg); lg.connect(o.detune);
    g.gain.value=0; g.gain.setTargetAtTime(y*y*.4,S.now(),.02); o.connect(g); g.connect(bus); o.start(); l.start(); voices.set(id,{o,g,l,x,y}); };
  const move=(id,[x,y])=>{ const v=voices.get(id); if(!v) return; const t=S.now(); v.o.frequency.setTargetAtTime(freq(x),t,quant?.01:.03); v.g.gain.setTargetAtTime(y*y*.4,t,.03); v.x=x; v.y=y; };
  const end=id=>{ const v=voices.get(id); if(!v) return; const t=S.now(); v.g.gain.setTargetAtTime(0,t,.08); v.o.stop(t+.6); v.l.stop(t+.6); voices.delete(id); };
  cv.addEventListener('pointerdown',e=>{ S.ac(); cv.setPointerCapture(e.pointerId); start(e.pointerId,pos(e)); });
  cv.addEventListener('pointermove',e=>{ move(e.pointerId,pos(e)); });
  ['pointerup','pointercancel'].forEach(k=>cv.addEventListener(k,e=>end(e.pointerId)));
  S.$('#tr',app).append(S.seg([['sine','Sine'],['triangle','Tri'],['sawtooth','Saw'],['square','Square']],'sine',v=>wave=v));
  const qb=S.h('<button class="btn">Snap to scale</button>'); qb.onclick=()=>{quant=!quant;qb.classList.toggle('on',quant);};
  S.$('#tr',app).append(qb,
    S.slider({label:'Range',min:1,max:5,step:1,value:3,unit:' oct',oninput:v=>oct=v}),
    S.slider({label:'Low note',min:55,max:440,step:1,value:110,unit:' Hz',oninput:v=>lo=v}),
    S.slider({label:'Vibrato',min:0,max:3,step:.01,value:.5,oninput:v=>vib=v}),
    S.slider({label:'Echo',min:0,max:.8,step:.01,value:.2,fmt:v=>Math.round(v*100)+'%',oninput:v=>bus.dly.value=v}));
  S.loop(t=>{ const W=cv.W,H=cv.H; ctx.fillStyle=S.css('--fg'); ctx.globalAlpha=.25; ctx.fillRect(0,0,W,H); ctx.globalAlpha=1;
    ctx.strokeStyle=S.css('--bg'); ctx.globalAlpha=.08; for(let i=0;i<=oct*12;i++){ const x=i/(oct*12)*W; ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke(); } ctx.globalAlpha=1;
    voices.forEach(v=>{ const x=v.x*W,y=(1-v.y)*H; trail.push([x,y,1]); const f=v.o.frequency.value;
      ctx.strokeStyle=S.css('--h'); ctx.lineWidth=2; ctx.beginPath(); for(let i=0;i<W;i+=3){ const yy=y+Math.sin(i/W*f/10+t/80)*v.y*30; i?ctx.lineTo(i,yy):ctx.moveTo(i,yy);} ctx.stroke();
      ctx.fillStyle=S.css('--bg'); ctx.font='12px Space Mono'; ctx.fillText(`${f.toFixed(1)} Hz · ${S.nname(Math.round(S.ftom(f)))}`,x+16,y-14); });
    for(let i=trail.length-1;i>=0;i--){ const p=trail[i]; p[2]*=.93; if(p[2]<.03){trail.splice(i,1);continue;} ctx.fillStyle=S.css('--h'); ctx.globalAlpha=p[2]; ctx.beginPath(); ctx.arc(p[0],p[1],10*p[2]+2,0,7); ctx.fill(); } ctx.globalAlpha=1; });
});
