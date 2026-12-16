S.tool(app=>{
  const N=[60,64,67,72], cols=['#ff4f1a','#18b7ff','#3dd6b0','#ffcc00'];
  let seq=[], pos=0, busy=true, best=S.store('mem-best')||0, speed=1;
  const bus=S.bus({rev:.2});
  app.innerHTML=`<div class="panel stack"><div class="center"><div class="row" style="gap:40px;justify-content:center"><div><div class="big-n" id="lv">0</div><span class="lbl">Level</span></div><div><div class="big-n" id="bs">${best}</div><span class="lbl">Best</span></div></div>
  <div id="bd" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;width:min(380px,90%);aspect-ratio:1;touch-action:manipulation"></div><div style="font-size:20px;font-weight:500" id="st">Press Start</div><div class="row" id="tr" style="justify-content:center"></div></div><p class="hint">Watch and listen, then repeat the melody. Keys 1 2 3 4 work too.</p></div>`;
  const bd=S.$('#bd',app); N.forEach((m,i)=>bd.appendChild(S.h(`<div data-i="${i}" style="border-radius:${['100% 8px 8px 8px','8px 100% 8px 8px','8px 8px 8px 100%','8px 8px 100% 8px'][i]};background:${cols[i]};opacity:.3;cursor:pointer;transition:opacity .1s,transform .1s"></div>`)));
  const lit=(i,d=300)=>{ const p=bd.children[i]; p.style.opacity=1; p.style.transform='scale(.97)'; S.voice(S.mtof(N[i]),S.now(),{type:'triangle',d:.4,s:.5,dur:d/1000,vol:.25,out:bus}); setTimeout(()=>{p.style.opacity=.3;p.style.transform='';},d); };
  const show=()=>{ busy=true; S.$('#st',app).textContent=S.t('Listen…'); const gap=Math.max(220,560-seq.length*20)/speed; seq.forEach((i,k)=>setTimeout(()=>lit(i,gap*.7),600+k*gap)); setTimeout(()=>{ busy=false; pos=0; S.$('#st',app).textContent=S.t('Your turn'); },600+seq.length*gap); };
  const add=()=>{ seq.push(Math.floor(Math.random()*4)); S.$('#lv',app).textContent=seq.length; show(); };
  const press=i=>{ if(busy) return; lit(i,200); if(i!==seq[pos]){ busy=true; S.$('#st',app).textContent=S.t('Game over')+' — '+S.t('level')+' '+seq.length; S.voice(110,S.now(),{type:'sawtooth',d:.6,vol:.15,out:bus}); if(seq.length-1>best){ best=seq.length-1; S.store('mem-best',best); S.$('#bs',app).textContent=best; } return; }
    pos++; if(pos===seq.length){ busy=true; S.$('#st',app).textContent='✓'; setTimeout(add,700); } };
  bd.addEventListener('pointerdown',e=>{ const p=e.target.closest('[data-i]'); if(p){ S.ac(); press(+p.dataset.i); } });
  addEventListener('keydown',e=>{ const i=+e.key-1; if(i>=0&&i<4){ S.ac(); press(i); } });
  const go=S.h('<button class="btn pri big">Start</button>'); go.onclick=()=>{ S.ac(); seq=[]; add(); };
  S.$('#tr',app).append(go,S.seg([['1','Normal'],['1.5','Fast'],['2.2','Insane']],'1',v=>speed=+v));
});
