S.tool(app=>{
  const T=[['maj','Major',[0,4,7]],['min','Minor',[0,3,7]],['dim','Diminished',[0,3,6]],['aug','Augmented',[0,4,8]],['sus2','Sus2',[0,2,7]],['sus4','Sus4',[0,5,7]],['maj7','Major 7',[0,4,7,11]],['7','Dominant 7',[0,4,7,10]],['m7','Minor 7',[0,3,7,10]]];
  let on=new Set(S.store('ct-set')||['maj','min']), q=null, done=false, sc=S.store('ct-sc')||{ok:0,n:0,st:0}, arp=false;
  const bus=S.bus({rev:.2});
  const play=(root,iv)=>{ const t=S.now()+.05; iv.forEach((x,i)=>{ const v=S.V.ep(S.mtof(root+x),t+(arp?i*.3:0),bus,.6); setTimeout(()=>v.stop(S.now()),2200); }); };
  const nq=()=>{ const pool=T.filter(x=>on.has(x[0])); q={c:S.pick(pool),r:Math.floor(S.rand(52,64))}; done=false; S.$('#fb',app).textContent=S.t('What quality is this chord?'); S.$('#fb',app).style.color=''; render(); play(q.r,q.c[2]); };
  app.innerHTML=`<div class="panel stack"><div class="center"><div class="row" style="gap:32px;justify-content:center"><div><div class="big-n" id="s1">0/0</div><span class="lbl">Score</span></div><div><div class="big-n" id="s2">0</div><span class="lbl">Streak</span></div></div><div style="font-size:24px;font-weight:600" id="fb">Press New chord</div><div class="row" id="tr" style="justify-content:center"></div></div><div id="an" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px"></div><div><span class="lbl">Chord types</span><div class="row" id="pl" style="margin-top:8px;gap:6px"></div></div></div>`;
  const render=()=>{ S.$('#an',app).innerHTML=T.filter(x=>on.has(x[0])).map(x=>`<button class="btn" data-k="${x[0]}" style="height:54px;justify-content:center">${x[1]}</button>`).join(''); S.$('#pl',app).innerHTML=T.map(x=>`<button class="btn sm ${on.has(x[0])?'on':''}" data-p="${x[0]}">${x[1]}</button>`).join(''); S.$('#s1',app).textContent=sc.ok+'/'+sc.n; S.$('#s2',app).textContent=sc.st; };
  S.$('#an',app).onclick=e=>{ const b=e.target.closest('[data-k]'); if(!b||!q) return; const c=T.find(x=>x[0]===b.dataset.k); if(done){ play(q.r,c[2]); return; } done=true; sc.n++; const ok=c===q.c;
    if(ok){ sc.ok++; sc.st++; S.$('#fb',app).textContent='✓ '+S.t(q.c[1]); S.$('#fb',app).style.color='var(--ok)'; setTimeout(nq,1200); } else { sc.st=0; S.$('#fb',app).textContent='✗ '+S.t(q.c[1]); S.$('#fb',app).style.color='var(--acc)'; }
    S.store('ct-sc',sc); const keep=S.$('#fb',app).textContent; render(); S.$('#an',app).querySelector(`[data-k="${q.c[0]}"]`).classList.add('on'); };
  S.$('#pl',app).onclick=e=>{ const b=e.target.closest('[data-p]'); if(!b) return; const k=b.dataset.p; on.has(k)?on.delete(k):on.add(k); if(on.size<2) on.add(k==='maj'?'min':'maj'); S.store('ct-set',[...on]); render(); };
  const nb=S.h(`<button class="btn pri big">New chord</button>`); nb.onclick=()=>{S.ac();nq();};
  const rp=S.h('<button class="btn big">Replay</button>'); rp.onclick=()=>q&&play(q.r,q.c[2]);
  const ab=S.h('<button class="btn big">Arpeggiate</button>'); ab.onclick=()=>{ arp=!arp; ab.classList.toggle('on',arp); };
  S.$('#tr',app).append(nb,rp,ab); render();
});
