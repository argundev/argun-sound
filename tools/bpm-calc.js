S.tool(app=>{
  let bpm=120, taps=[];
  app.innerHTML=`<div class="panel stack"><div class="row" style="align-items:flex-end;gap:20px"><div class="ctl" style="max-width:240px"><label>Tempo</label><input type="number" id="bp" value="120" min="20" max="400" style="font-size:40px;height:64px;font-family:var(--m)"></div><button class="btn big" id="tp">Tap</button><button class="btn big" id="ht">½</button><button class="btn big" id="db">×2</button></div>
  <div id="tb" style="overflow-x:auto"></div><div class="cols" id="ex"></div></div>`;
  const tb=S.$('#tb',app), bp=S.$('#bp',app);
  const N=[['1/1',4],['1/2',2],['1/4',1],['1/8',.5],['1/16',.25],['1/32',.125],['1/64',.0625]];
  const f=x=>x>=1000?(x/1000).toFixed(3)+' s':x.toFixed(1)+' ms';
  const render=()=>{ const q=60000/bpm;
    tb.innerHTML=`<table style="width:100%;border-collapse:collapse;font-family:var(--m);font-size:14px"><thead><tr style="text-align:left;color:var(--mut);font-size:11px;text-transform:uppercase;letter-spacing:.08em"><th style="padding:10px 6px">Note</th><th>Straight</th><th>Dotted</th><th>Triplet</th><th>Hz</th></tr></thead><tbody>${N.map(([n,m])=>`<tr style="border-top:1px solid var(--line)"><td style="padding:11px 6px;font-weight:600">${n}</td><td>${f(q*m)}</td><td>${f(q*m*1.5)}</td><td>${f(q*m*2/3)}</td><td style="color:var(--mut)">${(1000/(q*m)).toFixed(2)}</td></tr>`).join('')}</tbody></table>`;
    S.$('#ex',app).innerHTML=`<div class="note"><span class="lbl">Bar (4/4)</span><div class="big-n" style="color:var(--fg);font-size:28px">${f(q*4)}</div></div><div class="note"><span class="lbl">Predelay idea</span><div class="big-n" style="color:var(--fg);font-size:28px">${f(q/16)}</div></div><div class="note"><span class="lbl">Reverb decay (1/2)</span><div class="big-n" style="color:var(--fg);font-size:28px">${f(q*2)}</div></div><div class="note"><span class="lbl">Samples @48k / beat</span><div class="big-n" style="color:var(--fg);font-size:28px">${Math.round(q*48)}</div></div>`;
    S.translate(app); };
  const set=v=>{ bpm=S.clamp(+v||120,20,400); bp.value=+bpm.toFixed(2); render(); };
  bp.oninput=()=>{ bpm=S.clamp(+bp.value||120,20,400); render(); };
  S.$('#ht',app).onclick=()=>set(bpm/2); S.$('#db',app).onclick=()=>set(bpm*2);
  S.$('#tp',app).onclick=()=>{ S.ac(); S.drums.rim(S.now(),S.out()); const n=performance.now(); taps=taps.filter(x=>n-x<2500); taps.push(n); if(taps.length>1) set(60000/((taps.at(-1)-taps[0])/(taps.length-1))); };
  render();
});
