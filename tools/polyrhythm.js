S.tool(app=>{
  let a=3, b=2, c=0, bpm=60, playing=false, timer=null, cycleStart=0, nextCycle=0;
  const flashes={a:[],b:[],c:[]};
  const sndA=t=>S.voice(880,t,{type:'triangle',d:.06,vol:.35}), sndB=t=>S.drums.rim(t,S.out(),{vol:1}), sndC=t=>S.drums.kick(t,S.out(),{vol:.6,decay:.2});
  app.innerHTML=`<div class="panel stack"><canvas id="cv" style="width:100%;height:min(60vh,460px);display:block"></canvas><div class="row" id="tr"></div><div class="cols" id="kn"></div><div class="row" id="pr"><span class="lbl">Presets</span></div></div>`;
  const sched=()=>{ const now=S.now(), cyc=60/bpm*Math.max(1,b);
    while(nextCycle<now+.2){ const base=nextCycle; for(let i=0;i<a;i++){ const t=base+i*cyc/a; sndA(t); S.at(t,()=>flashes.a.push({i,k:1})); }
      for(let i=0;i<b;i++){ const t=base+i*cyc/b; sndB(t); S.at(t,()=>flashes.b.push({i,k:1})); }
      if(c) for(let i=0;i<c;i++){ const t=base+i*cyc/c; sndC(t); S.at(t,()=>flashes.c.push({i,k:1})); }
      cycleStart=base; nextCycle+=cyc; } };
  const start=()=>{ S.ac(); nextCycle=S.now()+.1; cycleStart=nextCycle; playing=true; timer=setInterval(sched,30); sched(); };
  const stop=()=>{ playing=false; clearInterval(timer); };
  const restart=()=>{ if(playing){ stop(); start(); } };
  const pb=S.playBtn(on=>on?start():stop());
  const sa=S.slider({label:'Voice A (high)',min:1,max:12,step:1,value:3,oninput:v=>{a=v;restart();}}), sb=S.slider({label:'Voice B (click)',min:1,max:12,step:1,value:2,oninput:v=>{b=v;restart();}}), sc=S.slider({label:'Voice C (kick)',min:0,max:12,step:1,value:0,fmt:v=>v?v:'off',oninput:v=>{c=v;restart();}});
  S.$('#tr',app).append(pb,S.slider({label:'Tempo (B beats)',min:30,max:200,step:1,value:60,unit:' bpm',oninput:v=>bpm=v}));
  S.$('#kn',app).append(sa,sb,sc);
  [[3,2,0],[4,3,0],[5,4,0],[5,3,0],[7,4,0],[3,2,4],[5,4,3],[7,5,3]].forEach(p=>{ const btn=S.h(`<button class="btn sm">${p.filter(Boolean).join(' : ')}</button>`); btn.onclick=()=>{ [a,b,c]=p; sa.set(a); sb.set(b); sc.set(c); restart(); if(!playing) pb.click(); }; S.$('#pr',app).appendChild(btn); });
  const cv=S.$('#cv',app), ctx=S.canvas(cv);
  const poly=(n,R,cx,cy,col,key,prog)=>{ if(!n) return; const pts=[]; for(let i=0;i<n;i++){ const ang=-Math.PI/2+i/n*Math.PI*2; pts.push([cx+Math.cos(ang)*R,cy+Math.sin(ang)*R]); }
    ctx.strokeStyle=col; ctx.globalAlpha=.35; ctx.lineWidth=2; ctx.beginPath(); if(n>1){ pts.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p)); ctx.closePath(); } ctx.stroke(); ctx.globalAlpha=1;
    const fl=flashes[key]; pts.forEach((p,i)=>{ const f=fl.filter(x=>x.i===i).reduce((m,x)=>Math.max(m,x.k),0); ctx.fillStyle=col; ctx.beginPath(); ctx.arc(p[0],p[1],7+f*10,0,7); ctx.fill(); });
    // moving dot along polygon
    if(playing){ const seg=prog*n, i=Math.floor(seg)%n, k=seg-Math.floor(seg), p0=pts[i], p1=pts[(i+1)%n]; const x=n>1?p0[0]+(p1[0]-p0[0])*k:cx+Math.cos(-Math.PI/2+prog*Math.PI*2)*R, y=n>1?p0[1]+(p1[1]-p0[1])*k:cy+Math.sin(-Math.PI/2+prog*Math.PI*2)*R; ctx.fillStyle=S.css('--fg'); ctx.beginPath(); ctx.arc(x,y,5,0,7); ctx.fill(); }
    fl.forEach(x=>x.k*=.88); flashes[key]=fl.filter(x=>x.k>.02); };
  S.loop(()=>{ const W=cv.W,H=cv.H; ctx.clearRect(0,0,W,H); const cyc=60/bpm*Math.max(1,b); const prog=playing?(((S.now()-cycleStart)/cyc)%1+1)%1:0; const R=Math.min(W,H)*.4, cx=W/2, cy=H/2;
    ctx.strokeStyle=S.css('--line2'); ctx.lineWidth=1; ctx.beginPath(); ctx.arc(cx,cy,R,0,7); ctx.stroke();
    poly(c,R*.45,cx,cy,'#3dd6b0','c',prog); poly(b,R*.72,cx,cy,'#ff4f1a','b',prog); poly(a,R,cx,cy,'#18b7ff','a',prog);
    ctx.fillStyle=S.css('--fg'); ctx.font='700 28px Space Grotesk'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText([a,b,c].filter(Boolean).join(':'),cx,cy); });
});
