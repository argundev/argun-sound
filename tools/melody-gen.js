S.tool(app=>{
  let scale='major', root=60, len=16, mel=[], rest=.2, range=8, wave='triangle', loop=true;
  const bus=S.bus({rev:.25,delay:.15});
  const gen=()=>{ let d=0; mel=[]; for(let i=0;i<len;i++){ if(i>0&&Math.random()<rest){ mel.push(null); continue; } const step=S.pick([-2,-1,-1,1,1,2,0,3,-3]); d=S.clamp(d+step,-2,range); if(i===len-1) d=S.pick([0,7>range?0:7]); mel.push(d); } draw(); };
  app.innerHTML=`<div class="panel stack"><div class="row" id="tr"></div><canvas class="viz" id="cv" style="height:220px"></canvas><span class="mono sub" id="nt"></span><div class="cols" id="kn"></div></div>`;
  const cv=S.$('#cv',app), ctx=S.canvas(cv,220); let cur=-1;
  const draw=()=>{ const W=cv.W,H=cv.H; ctx.clearRect(0,0,W,H); const bw=W/len; mel.forEach((d,i)=>{ if(d===null) return; const y=H-((d+3)/(range+5))*H; ctx.fillStyle=i===cur?S.css('--acc'):S.css('--fg'); ctx.beginPath(); ctx.roundRect(i*bw+3,y-6,bw-6,12,4); ctx.fill(); });
    S.$('#nt',app).textContent=mel.map(d=>d===null?'—':S.nname(S.scaleNote(scale,root,d))).join(' '); };
  new ResizeObserver(draw).observe(cv);
  const clock=S.clock({bpm:110,div:2,steps:1e6,onStep:(s,t)=>{ const i=s%len; if(!loop&&s>=len){ clock.stop(); pb.set(false); return; } const d=mel[i]; if(d!==null) S.voice(S.mtof(S.scaleNote(scale,root,d)),t,{type:wave,d:.35,s:.4,dur:60/clock.bpm/2*.9,vol:.2,out:bus,filter:3000}); S.at(t,()=>{cur=i;draw();}); }});
  const pb=S.playBtn(on=>on?clock.start():clock.stop());
  const nb=S.h(`<button class="btn">${S.ICON.dice} Generate</button>`); nb.onclick=gen;
  const lb=S.h('<button class="btn on">Loop</button>'); lb.onclick=()=>{loop=!loop;lb.classList.toggle('on',loop);};
  S.$('#tr',app).append(pb,nb,lb,S.seg([['major','Major'],['minor','Minor'],['pentatonic','Pentatonic'],['dorian','Dorian'],['blues','Blues']],'major',v=>{scale=v;draw();}),S.seg([['triangle','Soft'],['square','8-bit'],['sawtooth','Bright']],'triangle',v=>wave=v));
  S.$('#kn',app).append(S.slider({label:'Length',min:4,max:32,step:1,value:16,unit:' notes',oninput:v=>{len=v;gen();}}),S.slider({label:'Rests',min:0,max:.6,step:.01,value:.2,fmt:v=>Math.round(v*100)+'%',oninput:v=>rest=v}),
    S.slider({label:'Range',min:3,max:14,step:1,value:8,unit:' steps',oninput:v=>range=v}),S.slider({label:'Tempo',min:60,max:200,step:1,value:110,unit:' bpm',oninput:v=>clock.bpm=v}),S.slider({label:'Key',min:55,max:67,step:1,value:60,fmt:v=>S.nname(+v).replace(/\d/,''),oninput:v=>{root=v;draw();}}));
  gen();
});
