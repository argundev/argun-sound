S.tool(app=>{
  let lo=null, hi=null, cur=null, det=null, hist=[];
  const TYPES=[['Bass',40,64],['Baritone',45,67],['Tenor',48,72],['Alto',53,77],['Mezzo-soprano',57,81],['Soprano',60,84]];
  app.innerHTML=`<div class="panel stack"><div class="center"><div style="font-size:clamp(70px,14vw,150px);font-weight:600;letter-spacing:-.06em;line-height:.9" id="nt">—</div><span class="mono sub" id="hz">Sing a long, steady note — start low, then go high</span><div class="row" id="tr" style="justify-content:center"></div></div>
  <canvas class="viz" id="cv" style="height:200px"></canvas><div class="cols"><div><span class="lbl">Lowest</span><div class="big-n" id="lo">—</div></div><div><span class="lbl">Highest</span><div class="big-n" id="hi">—</div></div><div><span class="lbl">Range</span><div class="big-n" id="rg">—</div></div><div><span class="lbl">Voice type</span><div style="font-size:24px;font-weight:600" id="vt">—</div></div></div></div>`;
  const cv=S.$('#cv',app), ctx=S.canvas(cv,200); let stable=[];
  const go=S.h(`<button class="btn pri big">${S.ICON.mic}<span>Start</span></button>`);
  go.onclick=async()=>{ if(det){ det.stop(); det=null; go.innerHTML=`${S.ICON.mic}<span>Start</span>`; return; }
    try{ det=await S.pitchMic(f=>{ if(f<0){ stable=[]; cur=null; return; } const m=S.ftom(f); stable.push(m); if(stable.length>6) stable.shift(); const sp=Math.max(...stable)-Math.min(...stable); cur=m; hist.push(m); if(hist.length>300) hist.shift();
      S.$('#nt',app).textContent=S.nname(Math.round(m)); S.$('#hz',app).textContent=f.toFixed(1)+' Hz';
      if(stable.length>=6&&sp<.6){ const r=Math.round(m); if(lo===null||r<lo) lo=r; if(hi===null||r>hi) hi=r; upd(); } }); go.innerHTML=`${S.ICON.stop}<span>Stop</span>`; }catch(e){ S.$('#hz',app).textContent=S.t('Microphone access was blocked.'); } };
  const rs=S.h('<button class="btn big">Reset</button>'); rs.onclick=()=>{ lo=hi=null; hist=[]; upd(); };
  S.$('#tr',app).append(go,rs);
  const upd=()=>{ S.$('#lo',app).textContent=lo!==null?S.nname(lo):'—'; S.$('#hi',app).textContent=hi!==null?S.nname(hi):'—'; S.$('#rg',app).textContent=lo!==null?((hi-lo)/12).toFixed(1)+' oct':'—';
    if(lo!==null&&hi-lo>6){ const best=TYPES.map(([n,a,b])=>[n,Math.abs(a-lo)+Math.abs(b-hi)]).sort((a,b)=>a[1]-b[1])[0][0]; S.$('#vt',app).textContent=S.t(best); } else S.$('#vt',app).textContent='—'; };
  S.loop(()=>{ const W=cv.W,H=cv.H; ctx.clearRect(0,0,W,H); const m0=36,m1=88, y=m=>H-(m-m0)/(m1-m0)*H;
    for(let m=36;m<=88;m+=12){ ctx.fillStyle=S.css('--line2'); ctx.fillRect(0,y(m),W,1); ctx.fillStyle=S.css('--mut'); ctx.font='10px Space Mono'; ctx.fillText(S.nname(m),4,y(m)-3); }
    if(lo!==null){ ctx.fillStyle=S.css('--h'); ctx.globalAlpha=.15; ctx.fillRect(0,y(hi),W,y(lo)-y(hi)); ctx.globalAlpha=1; }
    ctx.strokeStyle=S.css('--fg'); ctx.lineWidth=2; ctx.beginPath(); hist.forEach((m,i)=>{ const x=W-(hist.length-i)*W/300; i?ctx.lineTo(x,y(m)):ctx.moveTo(x,y(m)); }); ctx.stroke(); });
});
