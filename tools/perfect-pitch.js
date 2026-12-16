S.tool(app=>{
  let pool='natural', q=null, done=false, sc={ok:0,n:0,st:0}, ref=false;
  const bus=S.bus({rev:.15});
  const play=m=>{ const v=S.V.ep(S.mtof(m),S.now()+.03,bus,.7); setTimeout(()=>v.stop(S.now()),1500); };
  const names=()=>pool==='natural'?['C','D','E','F','G','A','B']:S.NOTES;
  const nq=()=>{ const n=S.pick(names()); q=60+S.NOTES.indexOf(n)+S.pick([-12,0,0,12]); done=false; S.$('#fb',app).textContent=S.t('Which note is this?'); S.$('#fb',app).style.color='';
    if(ref){ play(57); setTimeout(()=>play(q),900); } else play(q); render(); };
  app.innerHTML=`<div class="panel stack"><div class="center"><div class="row" style="gap:32px;justify-content:center"><div><div class="big-n" id="s1">0/0</div><span class="lbl">Score</span></div><div><div class="big-n" id="s2">0</div><span class="lbl">Streak</span></div></div><div style="font-size:24px;font-weight:600" id="fb">Press New note</div><div class="row" id="tr" style="justify-content:center"></div></div><div id="an" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(70px,1fr));gap:8px"></div><div class="row" id="op"></div></div>`;
  const render=()=>{ S.$('#an',app).innerHTML=names().map(n=>`<button class="btn" data-n="${n}" style="height:60px;justify-content:center;font-size:18px">${n}</button>`).join(''); S.$('#s1',app).textContent=sc.ok+'/'+sc.n; S.$('#s2',app).textContent=sc.st; };
  S.$('#an',app).onclick=e=>{ const b=e.target.closest('[data-n]'); if(!b||q===null) return; if(done){ play(60+S.NOTES.indexOf(b.dataset.n)); return; } done=true; sc.n++; const ok=S.NOTES[q%12]===b.dataset.n;
    if(ok){ sc.ok++; sc.st++; S.$('#fb',app).textContent='✓ '+S.NOTES[q%12]; S.$('#fb',app).style.color='var(--ok)'; setTimeout(nq,1000); } else { sc.st=0; S.$('#fb',app).textContent='✗ '+S.NOTES[q%12]; S.$('#fb',app).style.color='var(--acc)'; }
    render(); S.$('#an',app).querySelector(`[data-n="${S.NOTES[q%12]}"]`)?.classList.add('on'); };
  const nb=S.h('<button class="btn pri big">New note</button>'); nb.onclick=()=>{S.ac();nq();};
  const rp=S.h('<button class="btn big">Replay</button>'); rp.onclick=()=>q!==null&&play(q);
  const rb=S.h('<button class="btn">Play A4 first</button>'); rb.onclick=()=>{ ref=!ref; rb.classList.toggle('on',ref); };
  S.$('#tr',app).append(nb,rp); S.$('#op',app).append(S.seg([['natural','White keys'],['all','All 12 notes']],'natural',v=>{pool=v;render();}),rb); render();
});
