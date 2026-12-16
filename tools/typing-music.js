S.tool(app=>{
  let scale='pentatonic', inst='bell', chords=true;
  const bus=S.bus({rev:.4,delay:.2,time:.33,fb:.3}); let wc=0, chord=0;
  const CH=[[0,4,7],[5,9,12],[7,11,14],[9,12,16]];
  app.innerHTML=`<div class="panel stack"><textarea id="tx" rows="8" placeholder="Start typing… every key plays a note" style="font-size:18px;font-family:var(--f);line-height:1.6"></textarea><div class="row" id="tr"></div><canvas id="cv" style="width:100%;height:80px;display:block"></canvas><p class="hint">Letters play the melody, Space moves the harmony, Enter plays a chord, Backspace plays low.</p></div>`;
  const tx=S.$('#tx',app), cv=S.$('#cv',app), ctx=S.canvas(cv,80), parts=[];
  const play=(m,v=.2)=>{ const f=S.mtof(m), t=S.now(); if(inst==='bell') S.V.glock(f,t,bus,v*2.5); else if(inst==='pluck') S.V.pluck({vol:.4})(f,t,bus); else if(inst==='marimba') S.V.marimba(f,t,bus,v*2.5); else S.voice(f,t,{type:'square',d:.15,vol:v*.4,out:bus}); parts.push({x:Math.random(),m,a:1}); };
  tx.addEventListener('keydown',e=>{ S.ac(); if(e.metaKey||e.ctrlKey) return; const k=e.key;
    if(k===' '){ wc++; chord=(chord+1)%4; if(chords) CH[chord].forEach(i=>S.voice(S.mtof(48+i),S.now(),{type:'sine',d:1.5,vol:.05,out:bus})); return; }
    if(k==='Enter'){ CH[chord].forEach((i,j)=>setTimeout(()=>play(60+i,.2),j*60)); return; }
    if(k==='Backspace'){ play(43,.15); return; }
    if(k.length===1){ const c=k.toLowerCase().charCodeAt(0); play(S.scaleNote(scale,60+CH[chord][0]%12-(CH[chord][0]>6?12:0),(c*5)%10),.2); } });
  S.$('#tr',app).append(S.seg([['bell','Bells'],['marimba','Marimba'],['pluck','Pluck'],['chip','8-bit']],'bell',v=>inst=v),S.seg([['pentatonic','Pentatonic'],['major','Major'],['minor','Minor'],['japanese','Japanese']],'pentatonic',v=>scale=v));
  const cb=S.h('<button class="btn on">Space chords</button>'); cb.onclick=()=>{chords=!chords;cb.classList.toggle('on',chords);}; S.$('#tr',app).append(cb);
  S.loop(()=>{ const W=cv.W,H=cv.H; ctx.clearRect(0,0,W,H); for(let i=parts.length-1;i>=0;i--){ const p=parts[i]; p.a*=.96; if(p.a<.02){parts.splice(i,1);continue;} ctx.fillStyle=S.css('--h'); ctx.globalAlpha=p.a; ctx.beginPath(); ctx.arc(p.x*W,H-((p.m-40)/50)*H,4+(1-p.a)*20,0,7); ctx.fill(); } ctx.globalAlpha=1; });
  tx.focus();
});
