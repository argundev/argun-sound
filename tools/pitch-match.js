S.tool(app=>{
  let target=null, det=null, hold=0, score=0, range=[48,67], lastT=0;
  const bus=S.bus({rev:.2});
  const play=()=>{ if(target===null) return; const v=S.V.flute(S.mtof(target),S.now(),bus); setTimeout(()=>v.stop(S.now()),1200); };
  const next=()=>{ target=Math.floor(S.rand(range[0],range[1])); hold=0; S.$('#tg',app).textContent=S.nname(target); S.$('#st',app).textContent=S.t('Listen, then sing it'); play(); };
  app.innerHTML=`<div class="panel stack"><div class="row" style="justify-content:space-around;text-align:center"><div><span class="lbl">Target</span><div style="font-size:72px;font-weight:600;letter-spacing:-.05em" id="tg">—</div></div><div><span class="lbl">You</span><div style="font-size:72px;font-weight:600;letter-spacing:-.05em;color:var(--mut)" id="yu">—</div></div><div><span class="lbl">Score</span><div style="font-size:72px;font-weight:600;letter-spacing:-.05em" id="sc">0</div></div></div>
  <div style="position:relative;height:60px;border-radius:var(--r2);background:var(--bg2);overflow:hidden"><i style="position:absolute;left:50%;top:0;bottom:0;width:2px;background:var(--ok)"></i><i id="nd" style="position:absolute;top:10px;bottom:10px;width:12px;margin-left:-6px;border-radius:6px;left:50%;background:var(--fg);transition:left .08s"></i><i id="hb" style="position:absolute;left:0;bottom:0;height:4px;width:0;background:var(--ok)"></i></div>
  <div class="center"><span class="sub" id="st">Press Start and allow the microphone</span><div class="row" id="tr" style="justify-content:center"></div></div><div class="row" id="op"></div></div>`;
  const go=S.h(`<button class="btn pri big">${S.ICON.mic}<span>Start</span></button>`);
  go.onclick=async()=>{ S.ac(); if(det){ det.stop(); det=null; go.innerHTML=`${S.ICON.mic}<span>Start</span>`; return; }
    try{ det=await S.pitchMic(f=>{ const nd=S.$('#nd',app); if(f<0||target===null){ S.$('#yu',app).textContent='—'; hold=Math.max(0,hold-1); S.$('#hb',app).style.width=hold/20*100+'%'; return; }
      let m=S.ftom(f); while(m-target>6) m-=12; while(target-m>6) m+=12; const c=(m-target)*100; S.$('#yu',app).textContent=S.nname(Math.round(S.ftom(f))); nd.style.left=(50+S.clamp(c/2,-48,48))+'%';
      if(Math.abs(c)<30){ hold++; nd.style.background='var(--ok)'; } else { hold=Math.max(0,hold-2); nd.style.background='var(--fg)'; } S.$('#hb',app).style.width=Math.min(100,hold/20*100)+'%';
      if(hold>=20){ score++; S.$('#sc',app).textContent=score; S.$('#st',app).textContent='✓ '+S.t('Nice!'); S.V.glock(S.mtof(target+12),S.now(),bus,.5); hold=-15; setTimeout(next,900); } });
      go.innerHTML=`${S.ICON.stop}<span>Stop</span>`; next(); }catch(e){ S.$('#st',app).textContent=S.t('Microphone access was blocked.'); } };
  const rp=S.h('<button class="btn big">Hear again</button>'); rp.onclick=play;
  const sk=S.h('<button class="btn big">Skip</button>'); sk.onclick=next;
  S.$('#tr',app).append(go,rp,sk);
  S.$('#op',app).append(S.seg([['low','Low voice'],['mid','Medium'],['high','High voice']],'mid',v=>{ range=v==='low'?[40,58]:v==='high'?[57,76]:[48,67]; }));
});
