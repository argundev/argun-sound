S.tool(app=>{
  let target=null, sc=0, n=0, t0=0, times=[], sharps=false;
  const bus=S.bus({rev:.15});
  app.innerHTML=`<div class="panel stack"><div class="center"><span class="lbl">Find this note</span><div style="font-size:clamp(80px,15vw,150px);font-weight:600;letter-spacing:-.06em;line-height:.9" id="tg">—</div><div class="row" style="gap:32px;justify-content:center"><div><div class="big-n" id="s1">0/0</div><span class="lbl">Score</span></div><div><div class="big-n" id="s2">—</div><span class="lbl">Avg time</span></div></div><div class="row" id="tr" style="justify-content:center"></div></div><div id="kb"></div></div>`;
  const pool=()=>sharps?S.NOTES:['C','D','E','F','G','A','B'];
  const next=()=>{ let x; do{ x=S.pick(pool()); }while(x===target&&pool().length>1); target=x; S.$('#tg',app).textContent=x; S.$('#tg',app).style.color=''; t0=performance.now(); };
  const kb=S.keyboard(S.$('#kb',app),{start:48,octaves:2,labels:false,onDown:m=>{ const v=S.V.ep(S.mtof(m),S.now(),bus,.6); setTimeout(()=>v.stop(S.now()),700); if(!target) return; n++;
      const ok=S.NOTES[m%12]===target; if(ok){ sc++; times.push(performance.now()-t0); S.$('#tg',app).style.color='var(--ok)'; setTimeout(next,350); } else { S.$('#tg',app).style.color='var(--acc)'; const k=kb.el.querySelector(`[data-m="${m}"]`); k.style.outline='2px solid var(--acc)'; setTimeout(()=>k.style.outline='',400); }
      S.$('#s1',app).textContent=sc+'/'+n; if(times.length) S.$('#s2',app).textContent=(times.slice(-10).reduce((a,b)=>a+b,0)/Math.min(10,times.length)/1000).toFixed(2)+'s'; },onUp:()=>{}});
  kb.el.style.height='200px';
  const go=S.h('<button class="btn pri big">Start</button>'); go.onclick=()=>{ S.ac(); sc=n=0; times=[]; next(); };
  const sh=S.h('<button class="btn big">Include sharps</button>'); sh.onclick=()=>{ sharps=!sharps; sh.classList.toggle('on',sharps); };
  const lb=S.h('<button class="btn big">Show labels</button>'); lb.onclick=()=>{ lb.classList.toggle('on'); S.$$('.w',kb.el).forEach(k=>k.textContent=lb.classList.contains('on')?S.NOTES[k.dataset.m%12]:''); };
  S.$('#tr',app).append(go,sh,lb);
});
