S.tool(app=>{
  let mic=null, ana=null, cal=S.store('db-cal')||94, peak=0, min=999, avg=[], hist=[];
  const LV=[[30,'Whisper'],[40,'Quiet library'],[50,'Quiet office'],[60,'Conversation'],[70,'Vacuum cleaner'],[80,'Busy street'],[90,'Lawn mower'],[100,'Motorcycle'],[110,'Concert']];
  app.innerHTML=`<div class="panel stack"><div class="center"><div class="readout" id="rd">—</div><span class="lbl">dB (estimated)</span><span class="sub" id="lv">&nbsp;</span><div class="row" id="tr" style="justify-content:center"></div></div><canvas class="viz" id="cv" style="height:160px"></canvas>
  <div class="cols"><div><span class="lbl">Min</span><div class="big-n" id="mn">—</div></div><div><span class="lbl">Avg</span><div class="big-n" id="av">—</div></div><div><span class="lbl">Max</span><div class="big-n" id="mx">—</div></div></div><div id="kn"></div><p class="note">Phone and laptop mics aren't calibrated, so treat values as a rough guide. Use the offset slider to match a real meter.</p></div>`;
  const cv=S.$('#cv',app), ctx=S.canvas(cv,160);
  const go=S.h(`<button class="btn pri big">${S.ICON.mic}<span>Start</span></button>`);
  go.onclick=async()=>{ if(mic){ mic.stop(); mic=null; ana=null; go.innerHTML=`${S.ICON.mic}<span>Start</span>`; return; }
    try{ mic=await S.mic(); ana=S.ac().createAnalyser(); ana.fftSize=2048; mic.src.connect(ana); go.innerHTML=`${S.ICON.stop}<span>Stop</span>`; }catch(e){ S.$('#lv',app).textContent=S.t('Microphone access was blocked.'); } };
  const rs=S.h('<button class="btn big">Reset</button>'); rs.onclick=()=>{ peak=0; min=999; avg=[]; hist=[]; };
  S.$('#tr',app).append(go,rs);
  S.$('#kn',app).append(S.slider({label:'Calibration offset',min:70,max:120,step:1,value:cal,unit:' dB',oninput:v=>{cal=v;S.store('db-cal',v);}}));
  const d=new Float32Array(2048); let lt=0, sm=0;
  S.loop(t=>{ const W=cv.W,H=cv.H; if(ana&&t-lt>60){ lt=t; ana.getFloatTimeDomainData(d); let s=0; for(let i=0;i<d.length;i++) s+=d[i]*d[i]; const rms=Math.sqrt(s/d.length), db=S.clamp(20*Math.log10(rms+1e-9)+cal,0,130); sm=sm?sm*.7+db*.3:db;
      peak=Math.max(peak,sm); min=Math.min(min,sm); avg.push(sm); if(avg.length>600) avg.shift(); hist.push(sm); if(hist.length>300) hist.shift();
      S.$('#rd',app).textContent=sm.toFixed(0); const l=LV.reduce((a,b)=>sm>=b[0]-5?b:a,LV[0]); S.$('#lv',app).textContent=S.t('Like')+': '+S.t(l[1]);
      S.$('#rd',app).style.color=sm>85?'var(--acc)':''; S.$('#mn',app).textContent=min.toFixed(0); S.$('#mx',app).textContent=peak.toFixed(0); S.$('#av',app).textContent=(avg.reduce((a,b)=>a+b,0)/avg.length).toFixed(0); }
    ctx.clearRect(0,0,W,H); [40,60,80,100].forEach(v=>{ const y=H-v/130*H; ctx.fillStyle=S.css('--line2'); ctx.fillRect(0,y,W,1); ctx.fillStyle=S.css('--mut'); ctx.font='10px Space Mono'; ctx.fillText(v,4,y-3); });
    hist.forEach((v,i)=>{ const x=W-(hist.length-i)*W/300, h=v/130*H; ctx.fillStyle=v>85?S.css('--acc'):S.css('--fg'); ctx.fillRect(x,H-h,W/300+.5,h); }); });
});
