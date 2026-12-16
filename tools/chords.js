S.tool(app=>{
  const KEYS=S.NOTES; let key=0, scale='major', voicing='pad', ext=7;
  const bus=S.bus({rev:.35,delay:.1});
  const ROMAN={major:['I','ii','iii','IV','V','vi','vii°'],minor:['i','ii°','III','iv','v','VI','VII']};
  const PROGS={major:[[0,4,5,3],[0,5,3,4],[1,4,0,0],[0,3,0,4],[5,3,0,4]],minor:[[0,5,2,6],[0,3,4,0],[0,6,5,6],[0,2,6,5]]};
  app.innerHTML=`<div class="panel stack"><div class="row" id="tr"></div><div class="pads" id="pads" style="grid-template-columns:repeat(auto-fill,minmax(86px,1fr))"></div><div class="row" id="pg"><span class="lbl">Progressions</span></div><p class="hint">Keys 1–7 play chords · hold for sustain</p></div>`;
  const pads=S.$('#pads',app);
  const chord=d=>{ const s=S.SCALES[scale]; const n=[]; const cnt=ext===7?4:ext===9?5:3; for(let k=0;k<cnt;k++) n.push(48+key+S.scaleNote(s,0,d+k*2)); return n; };
  const name=d=>{ const n=chord(d).map(x=>x%12); const r=n[0], third=(n[1]-r+12)%12, fifth=(n[2]-r+12)%12; let q=third===4?'':'m'; if(fifth===6) q='dim'; if(ext>=7){const sv=(n[3]-r+12)%12; q+= (sv===11&&q==='')?'maj7':'7';} if(ext===9) q+='(9)'; return S.NOTES[r]+q; };
  const render=()=>{ pads.innerHTML=ROMAN[scale].map((r,i)=>`<div class="pad" data-d="${i}" style="aspect-ratio:3/4">${name(i)}<small>${r} · ${i+1}</small></div>`).join(''); };
  render();
  const active={};
  const play=(d)=>{ S.ac(); stop(d); const t=S.now(); const ns=chord(d); const vs=[];
    if(voicing==='strum'){ ns.forEach((n,i)=>vs.push(S.voice(S.mtof(n),t+i*.04,{type:'triangle',d:1.4,vol:.14,filter:3000,out:bus}))); vs.push(S.voice(S.mtof(ns[0]-12),t,{type:'triangle',d:1.5,vol:.16,out:bus})); }
    else if(voicing==='keys'){ ns.forEach(n=>vs.push(S.voice(S.mtof(n),t,{type:'sine',a:.005,d:1.2,s:.25,r:.4,vol:.16,out:bus}))); vs.push(S.voice(S.mtof(ns[0]-12),t,{type:'sine',d:1.5,s:.3,vol:.2,out:bus})); }
    else { ns.forEach(n=>[-7,7].forEach(dt=>vs.push(S.voice(S.mtof(n),t,{type:'sawtooth',a:.25,d:1,s:.8,r:1.2,vol:.05,detune:dt,filter:1400,out:bus})))); vs.push(S.voice(S.mtof(ns[0]-12),t,{type:'sine',a:.1,d:1,s:.8,r:1,vol:.2,out:bus})); }
    active[d]=vs; const p=pads.children[d]; p.classList.add('hit'); };
  const stop=d=>{ if(active[d]){ active[d].forEach(v=>v.stop()); delete active[d]; pads.children[d]?.classList.remove('hit'); } };
  pads.addEventListener('pointerdown',e=>{const p=e.target.closest('.pad'); if(!p) return; pads.setPointerCapture(e.pointerId); const d=+p.dataset.d; play(d); const up=()=>{stop(d);removeEventListener('pointerup',up);}; addEventListener('pointerup',up);});
  addEventListener('keydown',e=>{ if(e.repeat) return; const d=+e.key-1; if(d>=0&&d<7) play(d); });
  addEventListener('keyup',e=>{ const d=+e.key-1; if(d>=0&&d<7) stop(d); });
  const tr=S.$('#tr',app);
  const ks=S.h(`<select>${KEYS.map((k,i)=>`<option value="${i}">${k}</option>`).join('')}</select>`); ks.onchange=()=>{key=+ks.value;render();};
  tr.append(ks,S.seg([['major','Major'],['minor','Minor']],'major',v=>{scale=v;render();renderProg();}),
    S.seg([['5','Triad'],['7','7th'],['9','9th']],'7',v=>{ext=+v;render();}),
    S.seg([['pad','Pad'],['keys','Keys'],['strum','Strum']],'pad',v=>voicing=v));
  const pg=S.$('#pg',app); let ptimer;
  const renderProg=()=>{ pg.querySelectorAll('button').forEach(b=>b.remove()); PROGS[scale].forEach(p=>{ const b=S.h(`<button class="btn sm">${p.map(d=>ROMAN[scale][d]).join(' – ')}</button>`);
    b.onclick=()=>{ clearTimeout(ptimer); let i=0; const step=()=>{ Object.keys(active).forEach(stop); if(i>=p.length) return; play(p[i]); i++; ptimer=setTimeout(step,1300); }; step(); }; pg.appendChild(b); }); };
  renderProg();
});
