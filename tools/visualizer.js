S.tool(app=>{
  let mode='bars', src=null, el=null, mic=null;
  const A=S.ac(), ana=A.createAnalyser(); ana.fftSize=2048; ana.smoothingTimeConstant=.8;
  app.innerHTML=`<div class="panel stack"><div id="fi"></div><div class="row" id="tr"></div><canvas id="cv" style="width:100%;height:min(60vh,480px);display:block;border-radius:var(--r2);background:#070707"></canvas><audio id="au" controls style="width:100%"></audio></div>`;
  const au=S.$('#au',app); let node=null;
  S.fileIn(S.$('#fi',app),()=>{},'Drop a song or click to choose').querySelector('input').onchange=function(){ const f=this.files[0]; if(!f) return; load(f); };
  S.$('.drop',app).addEventListener('drop',e=>{ const f=e.dataTransfer.files[0]; if(f) load(f); },true);
  const load=f=>{ S.ac(); au.src=URL.createObjectURL(f); if(!node){ node=A.createMediaElementSource(au); node.connect(ana); ana.connect(S.out()); } S.$('.drop div',app).textContent=f.name; au.play(); };
  const mb=S.h(`<button class="btn">${S.ICON.mic} Use mic</button>`); mb.onclick=async()=>{ if(mic){ mic.stop(); mic=null; mb.classList.remove('on'); return; } try{ mic=await S.mic(); mic.src.connect(ana); mb.classList.add('on'); }catch(e){} };
  S.$('#tr',app).append(S.seg([['bars','Bars'],['radial','Radial'],['wave','Wave'],['particles','Particles']],'bars',v=>mode=v),mb);
  const fs=S.h('<button class="btn">Fullscreen</button>'); fs.onclick=()=>S.$('#cv',app).requestFullscreen?.(); S.$('#tr',app).append(fs);
  const cv=S.$('#cv',app), ctx=S.canvas(cv), fd=new Uint8Array(ana.frequencyBinCount), td=new Uint8Array(ana.fftSize); const P=[]; let hue=0;
  S.loop(()=>{ const W=cv.W,H=cv.H; ana.getByteFrequencyData(fd); ana.getByteTimeDomainData(td); let bass=0; for(let i=0;i<12;i++) bass+=fd[i]; bass/=12*255; hue=(hue+.3+bass)%360;
    ctx.fillStyle=`rgba(7,7,7,${mode==='particles'?.2:.35})`; ctx.fillRect(0,0,W,H);
    if(mode==='bars'){ const n=72, bw=W/n; for(let i=0;i<n;i++){ const v=fd[Math.floor(Math.pow(i/n,1.7)*fd.length*.7)]/255, h=v*H*.9; ctx.fillStyle=`hsl(${(hue+i*3)%360},85%,${45+v*20}%)`; ctx.fillRect(i*bw+1,H-h,bw-2,h); } }
    else if(mode==='radial'){ const cx=W/2,cy=H/2,R=Math.min(W,H)*.18*(1+bass*.4), n=128; ctx.lineWidth=2; for(let i=0;i<n;i++){ const v=fd[Math.floor(i/n*fd.length*.6)]/255, a=i/n*Math.PI*2; ctx.strokeStyle=`hsl(${(hue+i*2)%360},90%,60%)`; ctx.beginPath(); ctx.moveTo(cx+Math.cos(a)*R,cy+Math.sin(a)*R); ctx.lineTo(cx+Math.cos(a)*(R+v*Math.min(W,H)*.3),cy+Math.sin(a)*(R+v*Math.min(W,H)*.3)); ctx.stroke(); } }
    else if(mode==='wave'){ ctx.lineWidth=3; ctx.strokeStyle=`hsl(${hue},90%,60%)`; ctx.beginPath(); for(let i=0;i<td.length;i+=2){ const x=i/td.length*W, y=H/2+(td[i]-128)/128*H*.45; i?ctx.lineTo(x,y):ctx.moveTo(x,y); } ctx.stroke(); }
    else { if(bass>.5) for(let k=0;k<Math.floor(bass*6);k++) P.push({x:W/2,y:H/2,vx:S.rand(-1,1)*bass*12,vy:S.rand(-1,1)*bass*12,a:1,h:hue+S.rand(-30,30)}); for(let i=P.length-1;i>=0;i--){ const p=P[i]; p.x+=p.vx; p.y+=p.vy; p.a*=.97; if(p.a<.03){P.splice(i,1);continue;} ctx.fillStyle=`hsla(${p.h},90%,60%,${p.a})`; ctx.beginPath(); ctx.arc(p.x,p.y,3,0,7); ctx.fill(); }
      ctx.strokeStyle=`hsl(${hue},90%,60%)`; ctx.beginPath(); ctx.arc(W/2,H/2,30+bass*80,0,7); ctx.stroke(); } });
});
