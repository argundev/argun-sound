S.tool(app=>{
  let bpm=90, beats=[], hits=[], running=false, sub=1;
  const clock=S.clock({bpm:90,steps:1e6,onStep:(s,t)=>{ beats.push(t); if(beats.length>64) beats.shift(); S.voice(s%4===0?1600:1100,t,{type:'square',d:.02,vol:.12,filter:5000}); }});
  app.innerHTML=`<div class="panel stack"><div id="pad" class="center" style="min-height:300px;border-radius:var(--r2);background:var(--bg2);cursor:pointer;user-select:none;touch-action:manipulation"><div class="readout" id="rd" style="font-size:clamp(48px,9vw,110px)">—</div><span class="lbl" id="lb">Start, then tap on every click</span><canvas id="cv" style="width:min(600px,92%);height:90px"></canvas></div>
  <div class="row" id="tr"></div><div class="cols"><div><div class="big-n" id="av">—</div><span class="lbl">Average offset</span></div><div><div class="big-n" id="ac">—</div><span class="lbl">Accuracy</span></div><div><div class="big-n" id="ht">0</div><span class="lbl">Taps</span></div></div></div>`;
  const pad=S.$('#pad',app), cv=S.$('#cv',app), ctx=S.canvas(cv,90);
  const tap=()=>{ if(!running) return; const t=S.now(); const per=60/bpm; let best=null; beats.forEach(b=>{ if(best===null||Math.abs(t-b)<Math.abs(t-best)) best=b; }); if(best===null) return; let d=(t-best)*1000; if(Math.abs(d)>per*500) return;
    d-=((S.ac().outputLatency||0)+(S.ac().baseLatency||0))*1000*.5; hits.push(d); if(hits.length>40) hits.shift();
    S.$('#rd',app).textContent=(d>0?'+':'')+d.toFixed(0)+' ms'; S.$('#lb',app).textContent=Math.abs(d)<20?S.t('Perfect'):Math.abs(d)<45?S.t('Good'):d>0?S.t('Late'):S.t('Early');
    S.$('#rd',app).style.color=Math.abs(d)<20?'var(--ok)':Math.abs(d)<45?'':'var(--acc)';
    const av=hits.reduce((a,b)=>a+b,0)/hits.length, acc=hits.filter(x=>Math.abs(x)<35).length/hits.length*100;
    S.$('#av',app).textContent=(av>0?'+':'')+av.toFixed(0)+' ms'; S.$('#ac',app).textContent=acc.toFixed(0)+'%'; S.$('#ht',app).textContent=hits.length; draw(); };
  const draw=()=>{ const W=cv.W,H=cv.H; ctx.clearRect(0,0,W,H); ctx.fillStyle=S.css('--line2'); ctx.fillRect(W/2-1,0,2,H); ctx.fillStyle=S.css('--ok'); ctx.globalAlpha=.12; ctx.fillRect(W/2-W*.35*20/150,0,W*.7*20/150,H); ctx.globalAlpha=1;
    hits.forEach((d,i)=>{ const x=W/2+S.clamp(d/150,-1,1)*W*.45; ctx.fillStyle=i===hits.length-1?S.css('--h'):S.css('--fg'); ctx.globalAlpha=.25+.75*i/hits.length; ctx.beginPath(); ctx.arc(x,H/2,i===hits.length-1?7:4,0,7); ctx.fill(); }); ctx.globalAlpha=1;
    ctx.fillStyle=S.css('--mut'); ctx.font='10px Space Mono'; ctx.fillText(S.t('early'),4,H-4); ctx.textAlign='right'; ctx.fillText(S.t('late'),W-4,H-4); ctx.textAlign='left'; };
  pad.addEventListener('pointerdown',tap); addEventListener('keydown',e=>{ if(e.repeat||e.code!=='Space') return; e.preventDefault(); tap(); });
  const pb=S.playBtn(on=>{ running=on; if(on){ hits=[]; beats=[]; clock.start(); draw(); } else clock.stop(); },'Start');
  S.$('#tr',app).append(pb,S.slider({label:'Tempo',min:50,max:180,step:1,value:90,unit:' bpm',oninput:v=>{bpm=v;clock.bpm=v;}}));
  draw();
});
