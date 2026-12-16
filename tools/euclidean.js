S.tool(app=>{
  const D=S.drums;
  const euc=(k,n,rot)=>{ const p=[]; for(let i=0;i<n;i++) p.push(Math.floor((i*k)/n)!==Math.floor(((i-1)*k)/n)?1:0); p[0]=k>0?1:0; return p.map((_,i)=>p[(i-rot+n*4)%n]); };
  const R=[{n:'Kick',f:D.kick,k:4,s:16,r:0,c:'#ff4f1a'},{n:'Snare',f:D.snare,k:2,s:16,r:4,c:'#ff3d7f'},{n:'Hat',f:D.hat,k:7,s:16,r:0,c:'#ffcc00'},{n:'Perc',f:D.perc,k:5,s:12,r:2,c:'#3dd6b0'}];
  const step=[0,0,0,0];
  app.innerHTML=`<div class="panel stack"><div class="row" id="tr"></div><canvas id="cv" style="width:100%;height:min(52vh,420px);display:block"></canvas><div class="cols" id="rs"></div></div>`;
  const rs=S.$('#rs',app);
  R.forEach(r=>{ const b=S.h(`<div class="stack" style="gap:6px"><span class="lbl" style="color:${r.c}">${r.n}</span></div>`);
    b.append(S.slider({label:'Hits',min:0,max:16,step:1,value:r.k,oninput:v=>r.k=Math.min(v,r.s)}),S.slider({label:'Steps',min:2,max:16,step:1,value:r.s,oninput:v=>{r.s=v;r.k=Math.min(r.k,v);}}),S.slider({label:'Rotate',min:0,max:15,step:1,value:r.r,oninput:v=>r.r=v})); rs.appendChild(b); });
  let glob=0; const flash=[0,0,0,0];
  const clock=S.clock({bpm:112,steps:1e6,onStep:(s,t)=>{ R.forEach((r,i)=>{ const p=euc(r.k,r.s,r.r), x=s%r.s; if(p[x]) { r.f(t,S.out(),{vol:.9}); S.at(t,()=>flash[i]=1); } S.at(t,()=>step[i]=x); }); }});
  S.$('#tr',app).append(S.playBtn(on=>on?clock.start():clock.stop()),S.slider({label:'Tempo',min:60,max:180,step:1,value:112,unit:' bpm',oninput:v=>clock.bpm=v}));
  const cv=S.$('#cv',app), ctx=S.canvas(cv);
  S.loop(()=>{ const W=cv.W,H=cv.H,cx=W/2,cy=H/2,M=Math.min(W,H)*.46; ctx.clearRect(0,0,W,H);
    R.forEach((r,i)=>{ const rad=M*(1-i*.22), p=euc(r.k,r.s,r.r); ctx.strokeStyle=S.css('--line2'); ctx.lineWidth=1; ctx.beginPath(); ctx.arc(cx,cy,rad,0,7); ctx.stroke();
      const pts=[]; for(let j=0;j<r.s;j++){ const a=-Math.PI/2+j/r.s*Math.PI*2, x=cx+Math.cos(a)*rad, y=cy+Math.sin(a)*rad; if(p[j]) pts.push([x,y]);
        ctx.fillStyle=p[j]?r.c:S.css('--line2'); const cur=clock.running&&step[i]===j; ctx.beginPath(); ctx.arc(x,y,(p[j]?6:3)+(cur?4:0)+(cur&&p[j]?flash[i]*4:0),0,7); ctx.fill(); }
      if(pts.length>1){ ctx.strokeStyle=r.c; ctx.globalAlpha=.3; ctx.beginPath(); pts.forEach((q,k)=>k?ctx.lineTo(...q):ctx.moveTo(...q)); ctx.closePath(); ctx.stroke(); ctx.globalAlpha=1; } flash[i]*=.85; }); });
});
