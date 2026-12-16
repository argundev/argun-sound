S.tool(app=>{
  let taps=[], snd=true;
  app.innerHTML=`<div class="panel stack"><div id="pad" class="center" style="min-height:min(56vh,440px);border-radius:var(--r2);background:var(--bg2);cursor:pointer;user-select:none;touch-action:manipulation;transition:background .1s">
  <div class="readout" id="rd">—</div><span class="lbl" id="lb">Tap here or press any key</span><span class="mono sub" id="st"></span><div id="hist" style="display:flex;gap:3px;align-items:flex-end;height:40px"></div></div>
  <div class="row" id="tr"></div></div>`;
  const pad=S.$('#pad',app), rd=S.$('#rd',app);
  const tap=()=>{ const n=performance.now(); if(taps.length&&n-taps.at(-1)>2500) taps=[]; taps.push(n); if(taps.length>32) taps.shift();
    if(snd) S.drums.rim(S.now(),S.out(),{vol:.7});
    pad.style.background='color-mix(in oklab,var(--h) 30%,var(--bg2))'; setTimeout(()=>pad.style.background='',90);
    if(taps.length<2){ rd.textContent='…'; S.$('#lb',app).textContent='keep tapping'; return; }
    const iv=taps.slice(1).map((t,i)=>t-taps[i]), avg=iv.reduce((a,b)=>a+b)/iv.length, bpm=60000/avg;
    const sd=Math.sqrt(iv.reduce((a,b)=>a+(b-avg)**2,0)/iv.length);
    rd.textContent=bpm.toFixed(bpm<100?1:0); S.$('#lb',app).textContent='BPM';
    S.$('#st',app).textContent=`${taps.length} taps · ±${(sd).toFixed(0)} ms · half ${(bpm/2).toFixed(0)} · double ${(bpm*2).toFixed(0)}`;
    S.$('#hist',app).innerHTML=iv.slice(-24).map(x=>`<i style="width:6px;border-radius:2px;background:var(--h);height:${S.clamp(20+(x-avg)/avg*200+20,4,40)}px"></i>`).join(''); };
  pad.addEventListener('pointerdown',e=>{ S.ac(); tap(); });
  addEventListener('keydown',e=>{ if(e.repeat||e.metaKey||e.key==='Tab') return; if(e.key==='Escape'){reset();return;} e.preventDefault(); S.ac(); tap(); });
  const reset=()=>{ taps=[]; rd.textContent='—'; S.$('#lb',app).textContent='Tap here or press any key'; S.$('#st',app).textContent=''; S.$('#hist',app).innerHTML=''; };
  const rb=S.h('<button class="btn">Reset</button>'); rb.onclick=reset;
  const sb=S.h('<button class="btn on">Tap sound</button>'); sb.onclick=()=>{snd=!snd;sb.classList.toggle('on',snd);};
  const mt=S.h('<a class="btn" href="../metronome/">Open metronome →</a>');
  S.$('#tr',app).append(rb,sb,mt);
});
