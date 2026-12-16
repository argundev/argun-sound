S.tool(app=>{
  const A=S.ac(); let f=S.store('tone-f')||440, type='sine', vol=.3, osc=null, g=null, pan=0, sweep=null;
  const fToX=f=>Math.log(f/20)/Math.log(1000), xToF=x=>20*Math.pow(1000,x);
  app.innerHTML=`<div class="panel stack"><div class="center"><div class="readout" id="rd" style="cursor:ew-resize;touch-action:none">440</div><span class="lbl" id="nn">Hz · A4</span></div>
  <div class="ctl"><label>Frequency (log)<b id="fl">440 Hz</b></label><input type="range" id="fr" min="0" max="1" step="0.0001"></div>
  <div class="row" id="tr" style="justify-content:center"></div><div class="cols" id="kn"></div><div class="row" id="pr"><span class="lbl">Quick</span></div><p class="note">⚠ Start with low volume. High frequencies and long exposure can be unpleasant or harmful.</p></div>`;
  const fr=S.$('#fr',app);
  const set=v=>{ f=S.clamp(v,20,20000); fr.value=fToX(f); S.fill(fr); S.$('#rd',app).textContent=f<100?f.toFixed(1):Math.round(f); S.$('#fl',app).textContent=f.toFixed(1)+' Hz'; const m=Math.round(S.ftom(f)); S.$('#nn',app).textContent=`Hz · ${S.nname(m)} ${(()=>{const c=Math.round((S.ftom(f)-m)*100);return c?(c>0?'+':'')+c+'¢':''})()}`; if(osc) osc.frequency.setTargetAtTime(f,S.now(),.01); S.store('tone-f',f); };
  fr.oninput=()=>set(xToF(+fr.value));
  const pn=A.createStereoPanner();
  const pb=S.playBtn(on=>{ if(on){ osc=A.createOscillator(); g=A.createGain(); osc.type=type; osc.frequency.value=f; g.gain.value=0; g.gain.setTargetAtTime(vol*vol,S.now(),.02); osc.connect(g); g.connect(pn); pn.connect(S.out()); osc.start(); } else { g.gain.setTargetAtTime(0,S.now(),.02); osc.stop(S.now()+.2); osc=null; clearInterval(sweep); } });
  const step=d=>{ const b=S.h(`<button class="btn">${d>1?'×2':d<1?'÷2':''}</button>`); b.onclick=()=>set(f*d); return b; };
  const oct=S.h('<button class="btn">−1 st</button>'), oct2=S.h('<button class="btn">+1 st</button>'); oct.onclick=()=>set(f/Math.pow(2,1/12)); oct2.onclick=()=>set(f*Math.pow(2,1/12));
  S.$('#tr',app).append(step(.5),oct,pb,oct2,step(2));
  S.$('#kn',app).append(S.seg([['sine','Sine'],['square','Square'],['sawtooth','Saw'],['triangle','Triangle']],'sine',v=>{type=v; if(osc) osc.type=v;}),
    S.slider({label:'Volume',min:0,max:1,step:.01,value:.3,fmt:v=>Math.round(v*100)+'%',oninput:v=>{vol=v; g&&g.gain.setTargetAtTime(v*v,S.now(),.02);}}),
    S.slider({label:'Balance',min:-1,max:1,step:.01,value:0,fmt:v=>v==0?'Center':v<0?'L '+Math.round(-v*100):'R '+Math.round(v*100),oninput:v=>pn.pan.value=v}));
  [[60,'60 Hz hum'],[100,'100'],[256,'256 C'],[432,'432'],[440,'440 A4'],[1000,'1 kHz'],[4000,'4 kHz'],[10000,'10 kHz']].forEach(([v,l])=>{ const b=S.h(`<button class="btn sm">${l}</button>`); b.onclick=()=>set(v); S.$('#pr',app).appendChild(b); });
  const sw=S.h('<button class="btn sm">Sweep 20 Hz → 20 kHz</button>'); sw.onclick=()=>{ if(!osc) pb.click(); let x=0; clearInterval(sweep); sweep=setInterval(()=>{ x+=.0025; set(xToF(x)); if(x>=1) clearInterval(sweep); },40); }; S.$('#pr',app).appendChild(sw);
  let drag=null; const rd=S.$('#rd',app); rd.addEventListener('pointerdown',e=>{drag={x:e.clientX,f};rd.setPointerCapture(e.pointerId);}); rd.addEventListener('pointermove',e=>{ if(drag) set(drag.f*Math.pow(2,(e.clientX-drag.x)/200)); }); rd.addEventListener('pointerup',()=>drag=null);
  addEventListener('keydown',e=>{ if(e.code==='Space'&&e.target.tagName!=='INPUT'){e.preventDefault();pb.click();} if(e.key==='ArrowRight') set(f*1.01); if(e.key==='ArrowLeft') set(f/1.01); });
  set(f);
});
