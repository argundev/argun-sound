S.tool(app=>{
  let mic=null, ana=null, rec=null, chunks=[], devs=[], dev='';
  app.innerHTML=`<div class="panel stack"><div class="row" id="tr"></div><div class="row" style="gap:16px;align-items:center"><span class="lbl" style="width:60px">Level</span><div style="flex:1;height:14px;border-radius:7px;background:var(--bg2);overflow:hidden;position:relative"><i id="lv" style="display:block;height:100%;width:0;background:linear-gradient(90deg,var(--ok) 60%,var(--acc2) 80%,var(--acc))"></i><i id="pk" style="position:absolute;top:0;bottom:0;width:2px;background:var(--fg);left:0"></i></div><span class="mono" id="db" style="width:70px;text-align:right">—</span></div>
  <canvas class="viz" id="cv" style="height:140px"></canvas><div class="cols" id="st"></div><div class="row" id="rc"></div><audio id="au" controls style="width:100%" hidden></audio></div>`;
  const cv=S.$('#cv',app), ctx=S.canvas(cv,140), au=S.$('#au',app);
  const sel=S.h('<select style="max-width:280px"><option value="">Default microphone</option></select>'); sel.onchange=()=>{ dev=sel.value; if(mic) start(); };
  const go=S.h(`<button class="btn pri">${S.ICON.mic}<span>Test microphone</span></button>`);
  const start=async()=>{ if(mic) mic.stop(); try{ mic=await S.mic(dev?{deviceId:{exact:dev}}:{}); ana=S.ac().createAnalyser(); ana.fftSize=2048; mic.src.connect(ana); go.innerHTML=`${S.ICON.stop}<span>Stop</span>`;
      const tr=mic.stream.getAudioTracks()[0], s=tr.getSettings(); S.$('#st',app).innerHTML=`<div class="note"><span class="lbl">Device</span><div style="color:var(--fg)">${S.esc(tr.label||'—')}</div></div><div class="note"><span class="lbl">Sample rate</span><div style="color:var(--fg)">${s.sampleRate||S.ac().sampleRate} Hz</div></div><div class="note"><span class="lbl">Channels</span><div style="color:var(--fg)">${s.channelCount||1}</div></div><div class="note"><span class="lbl">Status</span><div style="color:var(--ok)" id="ok">Listening…</div></div>`; S.translate(S.$('#st',app));
      devs=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='audioinput'); sel.innerHTML=`<option value="">${S.t('Default microphone')}</option>`+devs.map(d=>`<option value="${d.deviceId}" ${d.deviceId===dev?'selected':''}>${S.esc(d.label||d.deviceId.slice(0,8))}</option>`).join(''); recB.disabled=false;
    }catch(e){ S.$('#st',app).innerHTML=`<div class="note" style="color:var(--acc)">${S.t('Microphone access was blocked.')}</div>`; } };
  go.onclick=()=>{ if(mic){ mic.stop(); mic=null; ana=null; go.innerHTML=`${S.ICON.mic}<span>${S.t('Test microphone')}</span>`; return; } start(); };
  const recB=S.h(`<button class="btn" disabled>${S.ICON.rec} Record 5 s &amp; play back</button>`);
  recB.onclick=()=>{ if(!mic) return; chunks=[]; rec=new MediaRecorder(mic.stream); rec.ondataavailable=e=>chunks.push(e.data); rec.onstop=()=>{ au.hidden=false; au.src=URL.createObjectURL(new Blob(chunks,{type:rec.mimeType})); au.play(); recB.classList.remove('acc'); }; rec.start(); recB.classList.add('acc'); setTimeout(()=>rec.state==='recording'&&rec.stop(),5000); };
  S.$('#tr',app).append(go,sel); S.$('#rc',app).append(recB);
  const d=new Float32Array(2048); let peak=0, heard=false;
  S.loop(()=>{ const W=cv.W,H=cv.H; ctx.clearRect(0,0,W,H); if(!ana) return; ana.getFloatTimeDomainData(d); let s=0,mx=0; for(let i=0;i<d.length;i++){ s+=d[i]*d[i]; mx=Math.max(mx,Math.abs(d[i])); } const db=20*Math.log10(Math.sqrt(s/d.length)+1e-9);
    const p=S.clamp((db+60)/60,0,1); peak=Math.max(peak*.995,p); S.$('#lv',app).style.width=p*100+'%'; S.$('#pk',app).style.left=peak*100+'%'; S.$('#db',app).textContent=db.toFixed(0)+' dBFS';
    if(!heard&&db>-45){ heard=true; const ok=S.$('#ok',app); if(ok) ok.textContent='✓ '+S.t('Your microphone works'); }
    ctx.strokeStyle=mx>.98?S.css('--acc'):S.css('--fg'); ctx.lineWidth=1.5; ctx.beginPath(); for(let i=0;i<d.length;i++){ const x=i/d.length*W, y=H/2+d[i]*H*.48; i?ctx.lineTo(x,y):ctx.moveTo(x,y);} ctx.stroke(); });
});
