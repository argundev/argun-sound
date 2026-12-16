S.tool(app=>{
  const IV=[['m2','Minor 2nd',1],['M2','Major 2nd',2],['m3','Minor 3rd',3],['M3','Major 3rd',4],['P4','Perfect 4th',5],['TT','Tritone',6],['P5','Perfect 5th',7],['m6','Minor 6th',8],['M6','Major 6th',9],['m7','Minor 7th',10],['M7','Major 7th',11],['P8','Octave',12]];
  let on=new Set(S.store('ear-set')||['M2','M3','P4','P5','P8']), mode='up', q=null, score=S.store('ear-score')||{ok:0,n:0,streak:0,best:0}, answered=false;
  const bus=S.bus({rev:.15});
  const note=(m,t)=>{ const f=S.mtof(m); [[1,.3],[2,.1],[3,.05]].forEach(([mm,v])=>S.voice(f*mm,t,{type:'sine',a:.005,d:1.4,s:.1,vol:v,dur:.9,r:.3,out:bus})); };
  const playQ=()=>{ if(!q) return; const t=S.now()+.05; if(mode==='harm'){ note(q.a,t); note(q.b,t); } else { const [x,y]=mode==='down'?[q.b,q.a]:[q.a,q.b]; note(x,t); note(y,t+.75); } };
  const newQ=()=>{ const pool=IV.filter(i=>on.has(i[0])); if(!pool.length) return; const iv=S.pick(pool), a=Math.floor(S.rand(50,66)); q={iv,a,b:a+iv[2]}; answered=false; S.$('#fb',app).textContent='Which interval?'; S.$('#fb',app).style.color=''; [...S.$('#ans',app).children].forEach(b=>b.classList.remove('on','acc')); playQ(); };
  app.innerHTML=`<div class="panel stack"><div class="center" style="padding:14px 0"><div class="row" style="justify-content:center;gap:28px"><div><div class="mono" id="sc" style="font-size:42px;font-weight:700">0/0</div><span class="lbl">Score</span></div><div><div class="mono" id="sk" style="font-size:42px;font-weight:700">0</div><span class="lbl">Streak</span></div><div><div class="mono" id="bs" style="font-size:42px;font-weight:700">0</div><span class="lbl">Best</span></div></div>
  <div style="font-size:26px;font-weight:700;letter-spacing:-.02em" id="fb">Press Play to start</div><div class="row" id="tr" style="justify-content:center"></div></div>
  <div id="ans" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px"></div><div class="row" id="md"></div><div><span class="lbl">Intervals in play</span><div class="row" id="pool" style="margin-top:8px;gap:6px"></div></div></div>`;
  const draw=()=>{ S.$('#sc',app).textContent=`${score.ok}/${score.n}`; S.$('#sk',app).textContent=score.streak; S.$('#bs',app).textContent=score.best; };
  const renderAns=()=>{ S.$('#ans',app).innerHTML=IV.filter(i=>on.has(i[0])).map(i=>`<button class="btn" data-k="${i[0]}" style="justify-content:center;border-radius:14px;padding:14px">${i[1]}</button>`).join('');
    S.$('#pool',app).innerHTML=IV.map(i=>`<button class="btn sm ${on.has(i[0])?'on':''}" data-p="${i[0]}">${i[0]}</button>`).join(''); };
  S.$('#ans',app).onclick=e=>{ const b=e.target.closest('[data-k]'); if(!b||!q) return; if(answered){ const iv=IV.find(i=>i[0]===b.dataset.k); const t=S.now(); note(q.a,t); note(q.a+iv[2],t+.6); return; }
    answered=true; score.n++; const ok=b.dataset.k===q.iv[0];
    if(ok){ score.ok++; score.streak++; score.best=Math.max(score.best,score.streak); b.classList.add('on'); S.$('#fb',app).textContent='✓ '+q.iv[1]; S.$('#fb',app).style.color='var(--ok)'; setTimeout(newQ,1100); }
    else { score.streak=0; b.style.opacity=.4; S.$('#ans',app).querySelector(`[data-k="${q.iv[0]}"]`).classList.add('on'); S.$('#fb',app).textContent='✗ It was '+q.iv[1]+' — tap others to compare'; S.$('#fb',app).style.color='var(--acc)'; }
    S.store('ear-score',score); draw(); };
  S.$('#pool',app).onclick=e=>{ const b=e.target.closest('[data-p]'); if(!b) return; const k=b.dataset.p; on.has(k)?on.delete(k):on.add(k); if(!on.size) on.add(k); S.store('ear-set',[...on]); renderAns(); };
  const pb=S.h(`<button class="btn pri big">${S.ICON.play}<span>New interval</span></button>`); pb.onclick=()=>{S.ac();newQ();};
  const rp=S.h('<button class="btn big">Replay</button>'); rp.onclick=playQ;
  const nx=S.h('<button class="btn big">Skip</button>'); nx.onclick=newQ;
  const rs=S.h('<button class="btn sm">Reset score</button>'); rs.onclick=()=>{score={ok:0,n:0,streak:0,best:0};S.store('ear-score',score);draw();};
  S.$('#tr',app).append(pb,rp,nx);
  S.$('#md',app).append(S.seg([['up','Ascending'],['down','Descending'],['harm','Harmonic']],'up',v=>mode=v),rs);
  addEventListener('keydown',e=>{ if(e.code==='Space'){e.preventDefault(); q?playQ():pb.click();} if(e.key==='Enter') newQ(); });
  renderAns(); draw();
});
