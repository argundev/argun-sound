S.tool(app=>{
  let planets=[{r:.25,sp:1,a:0,m:0},{r:.42,sp:.5,a:1.5,m:2},{r:.6,sp:.333,a:3,m:4},{r:.78,sp:.25,a:.6,m:7}], bpm=60, scale='pentatonic', playing=false;
  const bus=S.bus({rev:.45,delay:.25,time:.5,fb:.35}); const cols=['#ff4f1a','#18b7ff','#3dd6b0','#ffb21a','#ff3d7f','#7a6cff','#c4e02a','#a8a59b'];
  app.innerHTML=`<div class="panel stack"><canvas id="cv" style="width:100%;height:min(58vh,460px);display:block;touch-action:none;cursor:crosshair"></canvas><div class="row" id="tr"></div><p class="hint">Planets ring when they cross the vertical line. Click inside an orbit area to add a planet — distance sets its speed and pitch.</p></div>`;
  const cv=S.$('#cv',app), ctx=S.canvas(cv);
  cv.addEventListener('pointerdown',e=>{ S.ac(); const b=cv.getBoundingClientRect(), x=e.clientX-b.left-cv.W/2, y=e.clientY-b.top-cv.H/2, M=Math.min(cv.W,cv.H)*.47, r=S.clamp(Math.hypot(x,y)/M,.1,1);
    const ratios=[1,.75,.666,.5,.333,.25,.2]; planets.push({r,sp:ratios[Math.min(6,Math.floor(r*7))],a:Math.atan2(y,x),m:Math.floor((1-r)*10)}); if(planets.length>12) planets.shift(); });
  const cl=S.h('<button class="btn">Clear</button>'); cl.onclick=()=>planets=[];
  const rn=S.h(`<button class="btn">${S.ICON.dice} Random system</button>`); rn.onclick=()=>{ planets=Array.from({length:5},(_,i)=>({r:.2+i*.15,sp:S.pick([1,.75,.5,.666,.333,.25]),a:Math.random()*7,m:S.pick([0,2,4,5,7,9])})); };
  S.$('#tr',app).append(S.playBtn(on=>playing=on),rn,cl,S.seg([['pentatonic','Pentatonic'],['major','Major'],['minpent','Minor'],['lydian','Lydian']],'pentatonic',v=>scale=v),S.slider({label:'Speed',min:20,max:160,step:1,value:60,unit:' rpm',oninput:v=>bpm=v}));
  let last=performance.now();
  S.loop(t=>{ const W=cv.W,H=cv.H,cx=W/2,cy=H/2,M=Math.min(W,H)*.47, dt=(t-last)/1000; last=t; ctx.clearRect(0,0,W,H);
    ctx.strokeStyle=S.css('--fg'); ctx.globalAlpha=.5; ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(cx,cy-M); ctx.stroke(); ctx.globalAlpha=1;
    ctx.fillStyle=S.css('--fg'); ctx.beginPath(); ctx.arc(cx,cy,8,0,7); ctx.fill();
    planets.forEach((p,i)=>{ ctx.strokeStyle=S.css('--line2'); ctx.beginPath(); ctx.arc(cx,cy,p.r*M,0,7); ctx.stroke();
      if(playing){ const prev=p.a; p.a+=dt*p.sp*bpm/60*Math.PI*2; const top=-Math.PI/2; const k0=Math.floor((prev-top)/(Math.PI*2)), k1=Math.floor((p.a-top)/(Math.PI*2)); if(k1>k0){ p.f=1; S.V.glock(S.mtof(S.scaleNote(scale,60,p.m)),S.now(),bus,.6); } }
      const x=cx+Math.cos(p.a)*p.r*M, y=cy+Math.sin(p.a)*p.r*M; p.f=(p.f||0)*.92; ctx.fillStyle=cols[i%cols.length]; ctx.beginPath(); ctx.arc(x,y,7+p.f*8,0,7); ctx.fill(); }); });
});
