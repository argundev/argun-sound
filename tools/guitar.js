S.tool(app=>{
  const bus=S.bus({rev:.18}); let pl=S.V.pluck({decay:.995,bright:.6,vol:.42});
  const CH={C:[null,48,52,55,60,64],G:[43,47,50,55,59,67],D:[null,null,50,57,62,66],Am:[null,45,52,57,60,64],Em:[40,47,52,55,59,64],F:[41,48,53,57,60,65],E:[40,47,52,56,59,64],A:[null,45,52,57,61,64],Dm:[null,null,50,57,62,65],Bm:[null,47,54,59,62,66],C7:[null,48,52,58,60,64],G7:[43,47,50,55,59,65]};
  const OPEN=[40,45,50,55,59,64]; let cur='C';
  app.innerHTML=`<div class="panel stack"><div class="row" id="tr"></div><div class="pads" id="ch" style="grid-template-columns:repeat(auto-fill,minmax(80px,1fr))"></div><div id="str" style="display:flex;flex-direction:column;gap:14px;padding:22px 0;cursor:pointer;touch-action:none;user-select:none"></div><p class="hint">Pick a chord (keys 1–9, 0, -, =) then swipe across the strings or press Space / ↓ ↑ to strum</p></div>`;
  const chEl=S.$('#ch',app); Object.keys(CH).forEach((k,i)=>chEl.appendChild(S.h(`<div class="pad" data-k="${k}" style="aspect-ratio:auto;height:64px;justify-content:center;align-items:center;font-size:18px">${k}</div>`)));
  const str=S.$('#str',app); for(let i=5;i>=0;i--) str.appendChild(S.h(`<div data-s="${i}" style="height:${1+i*.5}px;background:var(--fg);opacity:.55;transition:transform .08s"></div>`));
  const sel=k=>{ cur=k; [...chEl.children].forEach(p=>p.style.borderColor=p.dataset.k===k?'var(--fg)':''); [...chEl.children].forEach(p=>p.style.background=p.dataset.k===k?'var(--fg)':''); [...chEl.children].forEach(p=>p.style.color=p.dataset.k===k?'var(--bg)':''); };
  const pick=s=>{ const m=CH[cur][s]; if(m==null) return; pl(S.mtof(m),S.now(),bus,.9); const el=str.querySelector(`[data-s="${s}"]`); el.style.transform='scaleY(4)'; setTimeout(()=>el.style.transform='',120); };
  const strum=(down=true)=>{ const ord=down?[0,1,2,3,4,5]:[5,4,3,2,1,0]; ord.forEach((s,i)=>setTimeout(()=>pick(s),i*18)); };
  chEl.onclick=e=>{ const p=e.target.closest('.pad'); if(p){ S.ac(); sel(p.dataset.k); strum(); } };
  let last=null, dn=false; const sAt=e=>{ const r=str.getBoundingClientRect(); return 5-S.clamp(Math.floor((e.clientY-r.top)/r.height*6),0,5); };
  str.addEventListener('pointerdown',e=>{ S.ac(); dn=true; str.setPointerCapture(e.pointerId); last=sAt(e); pick(last); });
  str.addEventListener('pointermove',e=>{ if(!dn) return; const s=sAt(e); if(s!==last){ const d=Math.sign(s-last); for(let k=last+d;k!==s+d;k+=d) pick(k); last=s; } });
  str.addEventListener('pointerup',()=>dn=false);
  const keys='1234567890-='; addEventListener('keydown',e=>{ const i=keys.indexOf(e.key); if(i>=0){ S.ac(); sel(Object.keys(CH)[i]); strum(); } if(e.code==='Space'||e.key==='ArrowDown'){ e.preventDefault(); S.ac(); strum(true);} if(e.key==='ArrowUp'){ e.preventDefault(); strum(false);} });
  S.$('#tr',app).append(S.seg([['ac','Acoustic'],['nylon','Nylon'],['el','Electric']],'ac',v=>{ pl=S.V.pluck(v==='nylon'?{decay:.993,bright:.3,vol:.45}:v==='el'?{decay:.998,bright:.85,vol:.35,dur:4}:{decay:.995,bright:.6,vol:.42}); }),
    S.slider({label:'Reverb',min:0,max:1,step:.01,value:.18,fmt:v=>Math.round(v*100)+'%',oninput:v=>bus.rev.value=v}));
  sel('C');
});
