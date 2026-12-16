S.tool(app=>{
  const A=S.ac(); let scale='pentatonic', root=60, density=.55, playing=false, bpm=84;
  const bus=S.bus({rev:.45,delay:.18,time:60/84*.75,fb:.35});
  const dots=[];
  const ping=(m,t,v=.22)=>{ const f=S.mtof(m); [[1,1,2.2],[3.01,.18,.4],[6.2,.06,.15]].forEach(([mul,vv,dec])=>{ const o=A.createOscillator(),g=A.createGain(); o.frequency.value=f*mul; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v*vv,t+.002); g.gain.exponentialRampToValueAtTime(.0001,t+dec); o.connect(g); g.connect(bus); o.start(t); o.stop(t+dec+.05); });
    S.at(t,()=>dots.push({m,x:Math.random(),a:1,r:0})); };
  // markov-ish melody with motif memory
  let deg=4, motif=[], bar=0;
  const clock=S.clock({bpm:84,div:2,steps:16,onStep:(s,t)=>{
    if(s===0){ bar++; if(bar%4===0||!motif.length){ motif=Array.from({length:8},()=>Math.random()<density?S.pick([-2,-1,1,1,2,0,3,-3]):null); } }
    const mv=motif[s%8];
    if(mv!==null&&mv!==undefined&&Math.random()<.92){ deg=S.clamp(deg+mv,0,12); ping(S.scaleNote(scale,root,deg),t); }
    if(s%8===0){ ping(S.scaleNote(scale,root-12,S.pick([0,0,3,4])),t,.14); }
    if(s%4===2&&Math.random()<density*.5){ ping(S.scaleNote(scale,root,deg+2),t+.01,.1); }
  }});
  app.innerHTML=`<div class="panel stack"><canvas id="cv" style="width:100%;height:300px;display:block;border-radius:var(--r2);background:var(--bg2)"></canvas><div class="row" id="tr"></div><div class="cols" id="kn"></div></div>`;
  S.$('#tr',app).append(S.playBtn(on=>{ playing=on; on?clock.start():clock.stop(); }),
    S.seg([['pentatonic','Pentatonic'],['major','Major'],['minpent','Minor pent'],['japanese','Japanese'],['lydian','Lydian']],'pentatonic',v=>scale=v));
  S.$('#kn',app).append(S.slider({label:'Tempo',min:50,max:140,step:1,value:84,unit:' bpm',oninput:v=>{clock.bpm=v; bus.dtime.value=60/v*.75;}}),
    S.slider({label:'Density',min:.15,max:1,step:.01,value:.55,fmt:v=>Math.round(v*100)+'%',oninput:v=>density=v}),
    S.slider({label:'Key',min:55,max:67,step:1,value:60,fmt:v=>S.nname(+v).replace(/\d/,''),oninput:v=>root=v}),
    S.slider({label:'Echo',min:0,max:.7,step:.01,value:.18,fmt:v=>Math.round(v*100)+'%',oninput:v=>bus.dly.value=v}));
  const cv=S.$('#cv',app), ctx=S.canvas(cv,300);
  S.loop(()=>{ const W=cv.W,H=cv.H; ctx.clearRect(0,0,W,H);
    for(let i=dots.length-1;i>=0;i--){ const d=dots[i]; d.a*=.985; d.r+=.6; if(d.a<.02){dots.splice(i,1);continue;} const y=H-((d.m-root+14)/40)*H, x=20+d.x*(W-40);
      ctx.fillStyle=S.css('--h'); ctx.globalAlpha=d.a; ctx.beginPath(); ctx.arc(x,y,4+d.a*4,0,7); ctx.fill(); ctx.strokeStyle=S.css('--h'); ctx.globalAlpha=d.a*.4; ctx.beginPath(); ctx.arc(x,y,d.r+6,0,7); ctx.stroke(); }
    ctx.globalAlpha=1; });
});
