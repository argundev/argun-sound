S.tool(app=>{
  const F=[[174,'Grounding'],[285,'Restoring'],[396,'Release'],[417,'Change'],[432,'Natural tuning'],[528,'Love'],[639,'Connection'],[741,'Expression'],[852,'Intuition'],[963,'Awakening']];
  const A=S.ac(), bus=S.bus({rev:.5}); let cur=null, vol=.25, pad=true;
  const play=f=>{ stop(); const t=S.now(), g=A.createGain(); g.gain.value=0; g.gain.setTargetAtTime(vol,t,1); g.connect(bus); const os=[osc(f,1,g),osc(f*1.0015,.5,g)]; if(pad){ os.push(osc(f/2,.4,g),osc(f*1.5,.15,g)); }
    const l=A.createOscillator(), lg=A.createGain(); l.frequency.value=.15; lg.gain.value=vol*.3; l.connect(lg); lg.connect(g.gain); l.start(); os.push(l); cur={g,os,f}; mark(); };
  const osc=(f,v,g)=>{ const o=A.createOscillator(), og=A.createGain(); o.frequency.value=f; og.gain.value=v*.5; o.connect(og); og.connect(g); o.start(); return o; };
  const stop=()=>{ if(!cur) return; const t=S.now(); cur.g.gain.cancelScheduledValues(t); cur.g.gain.setTargetAtTime(0,t,.6); cur.os.forEach(o=>o.stop(t+4)); cur=null; mark(); };
  app.innerHTML=`<div class="panel stack"><div class="pads" id="pd" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))"></div><div class="row" id="tr"></div><p class="note">Solfeggio frequencies come from tradition, not science. Many people simply find these tones calming — enjoy them that way.</p></div>`;
  const pd=S.$('#pd',app); F.forEach(([f,n])=>pd.appendChild(S.h(`<div class="pad" data-f="${f}" style="aspect-ratio:auto;height:100px"><span class="big-n">${f}</span><small>Hz · ${n}</small></div>`)));
  const mark=()=>[...pd.children].forEach(p=>{ const on=cur&&+p.dataset.f===cur.f; p.style.background=on?'var(--fg)':''; p.style.color=on?'var(--bg)':''; });
  pd.onclick=e=>{ const p=e.target.closest('.pad'); if(!p) return; S.ac(); cur&&cur.f===+p.dataset.f?stop():play(+p.dataset.f); };
  const sb=S.h(`<button class="btn">${S.ICON.stop} Stop</button>`); sb.onclick=stop;
  const hb=S.h('<button class="btn on">Harmonic pad</button>'); hb.onclick=()=>{ pad=!pad; hb.classList.toggle('on',pad); if(cur) play(cur.f); };
  let tm; S.$('#tr',app).append(sb,hb,S.slider({label:'Volume',min:0,max:.6,step:.01,value:.25,fmt:v=>Math.round(v/.6*100)+'%',oninput:v=>{vol=v; cur&&cur.g.gain.setTargetAtTime(v,S.now(),.1);}}),S.seg([['0','∞'],['10','10m'],['30','30m'],['60','1h']],'0',v=>{ clearTimeout(tm); if(+v) tm=setTimeout(stop,v*60000); }));
});
