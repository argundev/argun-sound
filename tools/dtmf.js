S.tool(app=>{
  const R=[697,770,852,941], C=[1209,1336,1477,1633], K=['123A','456B','789C','*0#D'];
  const A=S.ac(); let vol=.25, dur=.12; const act={};
  const on=k=>{ if(act[k]) return; const r=K.findIndex(x=>x.includes(k)), c=K[r].indexOf(k), g=A.createGain(); g.gain.value=0; g.gain.setTargetAtTime(vol,S.now(),.003); g.connect(S.out()); const os=[R[r],C[c]].map(f=>{ const o=A.createOscillator(); o.frequency.value=f; o.connect(g); o.start(); return o; }); act[k]={g,os};
    const b=S.$(`[data-k="${CSS.escape(k)}"]`,app); b&&b.classList.add('hit'); S.$('#dp',app).textContent=(S.$('#dp',app).textContent+k).slice(-24); S.$('#fq',app).textContent=`${R[r]} Hz + ${C[c]} Hz`; };
  const off=k=>{ const a=act[k]; if(!a) return; a.g.gain.setTargetAtTime(0,S.now(),.005); a.os.forEach(o=>o.stop(S.now()+.05)); delete act[k]; const b=S.$(`[data-k="${CSS.escape(k)}"]`,app); b&&b.classList.remove('hit'); };
  app.innerHTML=`<div class="panel stack"><div class="row" style="align-items:flex-start;gap:30px"><div style="width:min(320px,100%)"><div class="mono" id="dp" style="font-size:32px;height:48px;border-bottom:1px solid var(--line2);margin-bottom:14px;overflow:hidden"></div><div class="pads" id="pd" style="grid-template-columns:repeat(4,1fr)"></div></div><div class="stack" style="flex:1;min-width:220px"><span class="mono sub" id="fq">Each key = two tones</span><input type="text" id="tx" placeholder="Type a number to dial" style="font-family:var(--m);font-size:18px"><div class="row" id="tr"></div><div id="kn" class="stack"></div></div></div></div>`;
  const pd=S.$('#pd',app); K.join('').split('').forEach(k=>pd.appendChild(S.h(`<div class="pad" data-k="${k}" style="aspect-ratio:1;align-items:center;justify-content:center;font-size:24px;font-family:var(--m);padding:0">${k}</div>`)));
  pd.addEventListener('pointerdown',e=>{ const p=e.target.closest('.pad'); if(!p) return; S.ac(); const k=p.dataset.k; on(k); const u=()=>{ off(k); removeEventListener('pointerup',u); }; addEventListener('pointerup',u); });
  addEventListener('keydown',e=>{ if(document.activeElement.id==='tx'||e.repeat) return; const k=e.key.toUpperCase(); if(K.join('').includes(k)){ S.ac(); on(k); } }); addEventListener('keyup',e=>off(e.key.toUpperCase()));
  const dial=S.h(`<button class="btn pri">${S.ICON.play} Dial</button>`); dial.onclick=()=>{ S.ac(); const s=S.$('#tx',app).value.toUpperCase().split('').filter(c=>K.join('').includes(c)); s.forEach((k,i)=>{ setTimeout(()=>on(k),i*(dur+.08)*1000); setTimeout(()=>off(k),(i*(dur+.08)+dur)*1000); }); };
  const cl=S.h('<button class="btn">Clear</button>'); cl.onclick=()=>S.$('#dp',app).textContent='';
  S.$('#tr',app).append(dial,cl);
  S.$('#kn',app).append(S.slider({label:'Tone length',min:.05,max:.4,step:.01,value:.12,unit:'s',oninput:v=>dur=v}),S.slider({label:'Volume',min:0,max:.6,step:.01,value:.25,fmt:v=>Math.round(v/.6*100)+'%',oninput:v=>vol=v}));
});
