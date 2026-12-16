S.tool(app=>{
  const A=S.ac(); let cur=null, vol=.3;
  const stop=()=>{ if(cur){ cur.forEach(n=>{try{n.stop()}catch(e){}}); cur=null; } [...S.$$('.pad',app)].forEach(p=>p.classList.remove('hit')); };
  const g=A.createGain(); g.gain.value=vol; g.connect(S.out());
  const pan=(p)=>{ const s=A.createStereoPanner(); s.pan.value=p; s.connect(g); return s; };
  const voice=(dest,t)=>{ const os=[]; [0,.35,.7].forEach((d,i)=>{ const o=A.createOscillator(), e=A.createGain(); o.frequency.value=[523,659,784][i]; e.gain.setValueAtTime(0,t+d); e.gain.linearRampToValueAtTime(.4,t+d+.02); e.gain.exponentialRampToValueAtTime(.001,t+d+.6); o.connect(e); e.connect(dest); o.start(t+d); o.stop(t+d+.7); os.push(o); }); return os; };
  const T={
    left:()=>voice(pan(-1),S.now()), right:()=>voice(pan(1),S.now()), center:()=>voice(pan(0),S.now()),
    sweep:()=>{ const n=S.noiseSrc('pink'), p=A.createStereoPanner(), e=A.createGain(); e.gain.value=.6; const l=A.createOscillator(), lg=A.createGain(); l.frequency.value=.25; lg.gain.value=1; l.connect(lg); lg.connect(p.pan); l.start(); n.connect(e); e.connect(p); p.connect(g); n.start(); return [n,l]; },
    inphase:()=>{ const o=A.createOscillator(); o.frequency.value=110; o.connect(g); o.start(); return [o]; },
    outphase:()=>{ const o=A.createOscillator(), inv=A.createGain(), m=A.createChannelMerger(2); inv.gain.value=-1; o.frequency.value=110; o.connect(m,0,0); o.connect(inv); inv.connect(m,0,1); m.connect(g); o.start(); return [o]; },
    bass:()=>{ const o=A.createOscillator(), t=S.now(); o.frequency.setValueAtTime(20,t); o.frequency.exponentialRampToValueAtTime(200,t+12); o.connect(g); o.start(); o.stop(t+12); return [o]; },
    pink:()=>{ const n=S.noiseSrc('pink'); n.connect(g); n.start(); return [n]; },
    buzz:()=>{ const o=A.createOscillator(), t=S.now(); o.frequency.setValueAtTime(30,t); o.frequency.linearRampToValueAtTime(120,t+20); o.connect(g); o.start(); o.stop(t+20); return [o]; }
  };
  const L=[['left','Left','Should play only on the left'],['center','Center','Both sides equally'],['right','Right','Should play only on the right'],['sweep','L ↔ R sweep','Moves side to side'],['inphase','In phase','Full, centered bass'],['outphase','Out of phase','Thin & wide = wired correctly'],['bass','Bass sweep','20 → 200 Hz, find your cutoff'],['buzz','Rattle test','Listen for buzzing parts'],['pink','Pink noise','Balance & level check']];
  app.innerHTML=`<div class="panel stack"><div class="pads" id="pd" style="grid-template-columns:repeat(auto-fill,minmax(180px,1fr))"></div><div class="row" id="tr"></div><p class="note">Start with low volume. For the phase test: in-phase sounds centered and full, out-of-phase sounds hollow and wide if your speakers are wired correctly.</p></div>`;
  const pd=S.$('#pd',app); L.forEach(([k,n,d])=>pd.appendChild(S.h(`<div class="pad" data-k="${k}" style="aspect-ratio:auto;height:96px">${n}<small>${d}</small></div>`)));
  pd.onclick=e=>{ const p=e.target.closest('.pad'); if(!p) return; S.ac(); const k=p.dataset.k, was=p.classList.contains('hit'); stop(); if(was) return; cur=T[k](); if(['left','right','center'].includes(k)){ p.classList.add('hit'); setTimeout(()=>p.classList.remove('hit'),1300); cur=null; } else p.classList.add('hit'); };
  const sb=S.h(`<button class="btn">${S.ICON.stop} Stop</button>`); sb.onclick=stop;
  S.$('#tr',app).append(sb,S.slider({label:'Volume',min:0,max:1,step:.01,value:.3,fmt:v=>Math.round(v*100)+'%',oninput:v=>g.gain.value=v}));
});
