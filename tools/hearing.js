S.tool(app=>{
  const A=S.ac(); let osc=null, g=null, f=1000, dir='high', running=false, iv=null, vol=.25, results=S.store('hear')||{};
  const AGE=[[20000,'under 20'],[17000,'under 24'],[16000,'under 30'],[15000,'under 40'],[12000,'under 50'],[10000,'under 60'],[8000,'60+']];
  app.innerHTML=`<div class="panel stack"><div class="center"><span class="lbl" id="lb">Highest frequency</span><div class="readout" id="rd">—</div><span class="sub" id="nt">Put on headphones, set a comfortable volume, then start.</span><div class="row" id="tr" style="justify-content:center"></div></div><div class="cols" id="kn"></div><div class="cols" id="res"></div><p class="note">This is a fun test, not a medical one. Results depend a lot on your speakers or headphones. Most laptop speakers can't play above ~16 kHz.</p></div>`;
  const rd=S.$('#rd',app);
  const show=()=>{ rd.textContent=f>=1000?(f/1000).toFixed(2)+' kHz':Math.round(f)+' Hz'; };
  const start=()=>{ S.ac(); running=true; f=dir==='high'?8000:200; osc=A.createOscillator(); g=A.createGain(); osc.frequency.value=f; g.gain.value=0; g.gain.setTargetAtTime(vol*vol,S.now(),.05); osc.connect(g); g.connect(S.out()); osc.start();
    iv=setInterval(()=>{ f=dir==='high'?f*1.006:f/1.006; if(f>22000||f<15){ stopT(true); return; } osc.frequency.setValueAtTime(f,S.now()); show(); },50);
    go.innerHTML=`<span>I can't hear it anymore</span>`; go.classList.add('acc'); S.$('#nt',app).textContent=dir==='high'?'Tone rising… press when it disappears':'Tone falling… press when it disappears'; };
  const stopT=(silent)=>{ running=false; clearInterval(iv); if(g){ g.gain.setTargetAtTime(0,S.now(),.02); osc.stop(S.now()+.2);} go.classList.remove('acc'); go.innerHTML=`${S.ICON.play}<span>Start again</span>`;
    if(!silent){ results[dir]=Math.round(f); S.store('hear',results); } renderRes(); };
  const go=S.h(`<button class="btn pri big">${S.ICON.play}<span>Start test</span></button>`); go.onclick=()=>running?stopT():start();
  S.$('#tr',app).append(go);
  S.$('#kn',app).append(S.seg([['high','High range'],['low','Low range']],'high',v=>{ if(running) stopT(true); dir=v; S.$('#lb',app).textContent=v==='high'?'Highest frequency':'Lowest frequency'; rd.textContent='—'; }),
    S.slider({label:'Volume',min:.02,max:.8,step:.01,value:.25,fmt:v=>Math.round(v*100)+'%',oninput:v=>{vol=v; g&&g.gain.setTargetAtTime(v*v,S.now(),.05);}}));
  const renderRes=()=>{ const h=results.high, l=results.low; const age=h?(AGE.find(a=>h>=a[0])||AGE.at(-1))[1]:null;
    S.$('#res',app).innerHTML=`<div class="note"><span class="lbl">Your high</span><div class="mono" style="font-size:30px;color:var(--fg);font-weight:700">${h?(h/1000).toFixed(1)+' kHz':'—'}</div>${age?`Typical for ages <b style="color:var(--fg)">${age}</b>`:'Run the high range test'}</div>
    <div class="note"><span class="lbl">Your low</span><div class="mono" style="font-size:30px;color:var(--fg);font-weight:700">${l?l+' Hz':'—'}</div>${l?'Humans: ~20 Hz · speakers vary':'Run the low range test'}</div>`; };
  renderRes();
});
