S.tool(app=>{
  const A=S.ac(), bus=S.bus({rev:.55}); let f0=S.store('bowl')||220, rub=null, auto=null;
  const parts=[[1,1],[2.71,.5],[5.13,.25],[8.27,.12]];
  const strike=(v=1)=>{ const t=S.now(); parts.forEach(([m,a],i)=>{ const o=A.createOscillator(), o2=A.createOscillator(), g=A.createGain(); o.frequency.value=f0*m; o2.frequency.value=f0*m+(i?1.3:.7); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(a*.18*v,t+.004); g.gain.exponentialRampToValueAtTime(.0001,t+14/(1+i*.8)); o.connect(g); o2.connect(g); g.connect(bus); o.start(t); o2.start(t); o.stop(t+15); o2.stop(t+15); }); pulse=1; };
  const rubOn=()=>{ const t=S.now(), g=A.createGain(); g.gain.value=0; g.gain.setTargetAtTime(.12,t,1.5); g.connect(bus); const os=parts.slice(0,3).map(([m,a])=>{ const o=A.createOscillator(), og=A.createGain(); o.frequency.value=f0*m; og.gain.value=a; o.connect(og); og.connect(g); o.start(t); return o; });
    const l=A.createOscillator(), lg=A.createGain(); l.frequency.value=3.2; lg.gain.value=.05; l.connect(lg); lg.connect(g.gain); l.start(t); os.push(l); rub={g,os}; };
  const rubOff=()=>{ if(!rub) return; const t=S.now(); rub.g.gain.setTargetAtTime(0,t,1.2); rub.os.forEach(o=>o.stop(t+6)); rub=null; };
  app.innerHTML=`<div class="panel stack"><div class="center" style="padding:10px 0"><canvas id="cv" style="width:min(380px,100%);height:300px;cursor:pointer"></canvas><span class="mono sub" id="fq"></span></div><div class="row" id="tr" style="justify-content:center"></div><div class="cols" id="kn"></div></div>`;
  const cv=S.$('#cv',app), ctx=S.canvas(cv,300); let pulse=0, ang=0;
  cv.addEventListener('pointerdown',()=>{ S.ac(); strike(); });
  const rb=S.h('<button class="btn">Rub the rim</button>'); rb.onclick=()=>{ rub?rubOff():rubOn(); rb.classList.toggle('on',!!rub); };
  const ab=S.h('<button class="btn">Strike every 20 s</button>'); ab.onclick=()=>{ if(auto){clearInterval(auto);auto=null;} else { strike(); auto=setInterval(()=>strike(.8),20000); } ab.classList.toggle('on',!!auto); };
  S.$('#tr',app).append(S.h(`<button class="btn pri big">Strike</button>`),rb,ab); S.$('#tr',app).firstChild.onclick=()=>{S.ac();strike();};
  const fs=S.slider({label:'Bowl size',min:110,max:520,step:1,value:f0,fmt:v=>S.nname(Math.round(S.ftom(v)))+' · '+Math.round(v)+' Hz',oninput:v=>{f0=v;S.store('bowl',v);}});
  S.$('#kn',app).append(fs,S.slider({label:'Reverb',min:0,max:1.2,step:.01,value:.55,fmt:v=>Math.round(v*100)+'%',oninput:v=>bus.rev.value=v}));
  S.loop(()=>{ const W=cv.W,H=cv.H,cx=W/2,cy=H*.55; ctx.clearRect(0,0,W,H); pulse*=.985; ang+=rub?.04:0;
    for(let k=0;k<4;k++){ ctx.strokeStyle=S.css('--h'); ctx.globalAlpha=pulse*(1-k*.22)+(rub?.25:0); ctx.lineWidth=2; ctx.beginPath(); ctx.ellipse(cx,cy-60,120+k*14+pulse*10,30+k*5,0,0,7); ctx.stroke(); } ctx.globalAlpha=1;
    const g=ctx.createLinearGradient(cx-130,0,cx+130,0); g.addColorStop(0,'#7a5a2a'); g.addColorStop(.5,'#e4c07a'); g.addColorStop(1,'#6a4a1e'); ctx.fillStyle=g;
    ctx.beginPath(); ctx.ellipse(cx,cy-60,120,28,0,Math.PI,0,true); ctx.bezierCurveTo(cx+120,cy+40,cx+60,cy+70,cx,cy+70); ctx.bezierCurveTo(cx-60,cy+70,cx-120,cy+40,cx-120,cy-60); ctx.fill();
    ctx.fillStyle='#3a2a10'; ctx.beginPath(); ctx.ellipse(cx,cy-60,110,22,0,0,7); ctx.fill();
    if(rub){ ctx.fillStyle='#c98b52'; ctx.beginPath(); ctx.arc(cx+Math.cos(ang)*115,cy-60+Math.sin(ang)*26,7,0,7); ctx.fill(); }
    S.$('#fq',app).textContent=Math.round(f0)+' Hz'; });
});
