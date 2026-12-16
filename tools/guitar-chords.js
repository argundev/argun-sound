S.tool(app=>{
  // frets per string low E -> high e, -1 = muted
  const C={C:[-1,3,2,0,1,0],D:[-1,-1,0,2,3,2],E:[0,2,2,1,0,0],F:[1,3,3,2,1,1],G:[3,2,0,0,0,3],A:[-1,0,2,2,2,0],B:[-1,2,4,4,4,2],
    Cm:[-1,3,5,5,4,3],Dm:[-1,-1,0,2,3,1],Em:[0,2,2,0,0,0],Fm:[1,3,3,1,1,1],Gm:[3,5,5,3,3,3],Am:[-1,0,2,2,1,0],Bm:[-1,2,4,4,3,2],
    C7:[-1,3,2,3,1,0],D7:[-1,-1,0,2,1,2],E7:[0,2,0,1,0,0],G7:[3,2,0,0,0,1],A7:[-1,0,2,0,2,0],B7:[-1,2,1,2,0,2],
    Cmaj7:[-1,3,2,0,0,0],Dmaj7:[-1,-1,0,2,2,2],Fmaj7:[-1,-1,3,2,1,0],Gmaj7:[3,2,0,0,0,2],Amaj7:[-1,0,2,1,2,0],Am7:[-1,0,2,0,1,0],Em7:[0,2,0,0,0,0],Dm7:[-1,-1,0,2,1,1],Dsus4:[-1,-1,0,2,3,3],Asus2:[-1,0,2,2,0,0]};
  const OPEN=[40,45,50,55,59,64]; let cur='C', grp='Major';
  const G={Major:['C','D','E','F','G','A','B'],Minor:['Cm','Dm','Em','Fm','Gm','Am','Bm'],'7th':['C7','D7','E7','G7','A7','B7'],'Maj7 / m7':['Cmaj7','Dmaj7','Fmaj7','Gmaj7','Amaj7','Am7','Em7','Dm7'],Sus:['Dsus4','Asus2']};
  const bus=S.bus({rev:.15}), pl=S.V.pluck({decay:.995,bright:.55,vol:.4});
  app.innerHTML=`<div class="panel stack"><div class="row" id="gp"></div><div class="row" id="ch" style="gap:6px"></div><div class="row" style="align-items:flex-start;gap:36px"><canvas id="cv" style="width:240px;height:300px"></canvas><div class="stack" style="flex:1;min-width:200px"><div style="font-size:64px;font-weight:600;letter-spacing:-.05em" id="nm"></div><span class="mono sub" id="ns"></span><div class="row" id="tr"></div></div></div></div>`;
  const cv=S.$('#cv',app), ctx=S.canvas(cv,300);
  const notes=()=>C[cur].map((f,i)=>f<0?null:OPEN[i]+f);
  const strum=(d=1)=>{ S.ac(); const ns=notes(); const ord=d>0?[0,1,2,3,4,5]:[5,4,3,2,1,0]; ord.forEach((s,i)=>{ if(ns[s]!=null) setTimeout(()=>pl(S.mtof(ns[s]),S.now(),bus),i*25); }); };
  const draw=()=>{ const W=240,H=300,x0=30,y0=40,sw=(W-60)/5,fh=50; ctx.clearRect(0,0,W,H); const f=C[cur], min=Math.min(...f.filter(x=>x>0)), base=Math.max(...f)>4?min:1;
    ctx.strokeStyle=S.css('--fg'); ctx.lineWidth=1; for(let s=0;s<6;s++){ ctx.beginPath(); ctx.moveTo(x0+s*sw,y0); ctx.lineTo(x0+s*sw,y0+fh*5); ctx.stroke(); } for(let k=0;k<=5;k++){ ctx.lineWidth=k===0&&base===1?5:1; ctx.beginPath(); ctx.moveTo(x0,y0+k*fh); ctx.lineTo(x0+5*sw,y0+k*fh); ctx.stroke(); }
    if(base>1){ ctx.fillStyle=S.css('--mut'); ctx.font='12px Space Mono'; ctx.fillText(base+'fr',2,y0+fh*.6); }
    f.forEach((fr,s)=>{ const x=x0+s*sw; ctx.fillStyle=S.css('--fg'); ctx.font='14px Space Grotesk'; ctx.textAlign='center'; if(fr<0) ctx.fillText('×',x,y0-12); else if(fr===0){ ctx.strokeStyle=S.css('--fg'); ctx.beginPath(); ctx.arc(x,y0-16,6,0,7); ctx.stroke(); } else { ctx.fillStyle=S.css('--h'); ctx.beginPath(); ctx.arc(x,y0+(fr-base+.5)*fh,12,0,7); ctx.fill(); } }); ctx.textAlign='left';
    S.$('#nm',app).textContent=cur; S.$('#ns',app).textContent=notes().map(m=>m==null?'×':S.nname(m)).join('  '); };
  const renderCh=()=>{ S.$('#ch',app).innerHTML=G[grp].map(c=>`<button class="btn sm ${c===cur?'on':''}" data-c="${c}">${c}</button>`).join(''); };
  S.$('#ch',app).onclick=e=>{ const b=e.target.closest('button'); if(b){ cur=b.dataset.c; renderCh(); draw(); strum(); } };
  S.$('#gp',app).append(S.seg(Object.keys(G).map(k=>[k,S.t(k)]),'Major',v=>{grp=v; cur=G[v][0]; renderCh(); draw();}));
  const sd=S.h(`<button class="btn pri">Strum ↓</button>`); sd.onclick=()=>strum(1); const su=S.h('<button class="btn">Strum ↑</button>'); su.onclick=()=>strum(-1);
  const ar=S.h('<button class="btn">Arpeggio</button>'); ar.onclick=()=>{ S.ac(); notes().forEach((m,i)=>m!=null&&setTimeout(()=>pl(S.mtof(m),S.now(),bus),i*220)); };
  S.$('#tr',app).append(sd,su,ar); renderCh(); draw();
});
