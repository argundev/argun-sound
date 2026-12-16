S.tool(app=>{
  const PT={'Box 4-4-4-4':[4,4,4,4],'Relax 4-7-8':[4,7,8,0],'Calm 5-5':[5,0,5,0],'Energize 6-0-2':[6,0,2,0],'Coherent 5.5':[5.5,0,5.5,0]};
  const PH=['Breathe in','Hold','Breathe out','Hold'];
  let pat=PT['Box 4-4-4-4'], running=false, t0=0, cycles=0, snd=true, lastPh=-1, tone=null;
  const A=S.ac(), bus=S.bus({rev:.4}), tg=A.createGain(); tg.gain.value=0; tg.connect(bus); const to=A.createOscillator(), tf=A.createBiquadFilter(); to.type='triangle'; to.frequency.value=220; tf.type='lowpass'; tf.frequency.value=600; to.connect(tf); tf.connect(tg); to.start();
  app.innerHTML=`<div class="panel stack"><div class="center" style="padding:10px 0"><canvas id="cv" style="width:min(380px,100%);height:340px"></canvas><div style="font-size:30px;font-weight:600;letter-spacing:-.03em" id="ph">Ready</div><span class="mono sub" id="cy">0 cycles</span></div><div class="row" id="tr" style="justify-content:center"></div><div class="row" id="pt" style="justify-content:center"></div></div>`;
  const cv=S.$('#cv',app), ctx=S.canvas(cv,340);
  const pb=S.playBtn(on=>{ running=on; if(on){ t0=S.now(); cycles=0; lastPh=-1; } else { tg.gain.setTargetAtTime(0,S.now(),.3); S.$('#ph',app).textContent=S.t('Ready'); } },'Begin');
  const sb=S.h('<button class="btn on">Sound guide</button>'); sb.onclick=()=>{ snd=!snd; sb.classList.toggle('on',snd); if(!snd) tg.gain.setTargetAtTime(0,S.now(),.2); };
  S.$('#tr',app).append(pb,sb);
  S.$('#pt',app).append(S.seg(Object.keys(PT),'Box 4-4-4-4',k=>{ pat=PT[k]; t0=S.now(); }));
  S.loop(()=>{ const W=cv.W,H=cv.H,cx=W/2,cy=H/2; ctx.clearRect(0,0,W,H); let size=.35, ph=-1, k=0;
    if(running){ const tot=pat.reduce((a,b)=>a+b,0); let e=(S.now()-t0)%tot; cycles=Math.floor((S.now()-t0)/tot); for(let i=0;i<4;i++){ if(e<pat[i]){ ph=i; k=e/pat[i]; break; } e-=pat[i]; }
      size=ph===0?.35+.65*k:ph===1?1:ph===2?1-.65*k:.35;
      if(ph!==lastPh){ lastPh=ph; S.$('#ph',app).textContent=S.t(PH[ph]); S.$('#cy',app).textContent=cycles+' '+S.t('cycles'); if(snd){ S.V.bell(ph===0?440:ph===2?330:392,S.now(),bus,.25);
          const t=S.now(); tg.gain.cancelScheduledValues(t); if(ph===0){ to.frequency.setValueAtTime(196,t); to.frequency.linearRampToValueAtTime(294,t+pat[0]); tg.gain.setTargetAtTime(.12,t,.5); } else if(ph===2){ to.frequency.setValueAtTime(294,t); to.frequency.linearRampToValueAtTime(196,t+pat[2]); tg.gain.setTargetAtTime(.1,t,.5); } else tg.gain.setTargetAtTime(.02,t,.4); } } }
    const R=Math.min(W,H)*.45; ctx.strokeStyle=S.css('--line2'); ctx.lineWidth=1; ctx.beginPath(); ctx.arc(cx,cy,R,0,7); ctx.stroke();
    const g=ctx.createRadialGradient(cx,cy,0,cx,cy,R*size); g.addColorStop(0,S.css('--h')); g.addColorStop(1,'transparent'); ctx.fillStyle=g; ctx.globalAlpha=.6; ctx.beginPath(); ctx.arc(cx,cy,R*size,0,7); ctx.fill(); ctx.globalAlpha=1;
    ctx.strokeStyle=S.css('--fg'); ctx.lineWidth=2; ctx.beginPath(); ctx.arc(cx,cy,R*size,0,7); ctx.stroke();
    if(running&&ph>=0){ ctx.strokeStyle=S.css('--h'); ctx.lineWidth=4; ctx.beginPath(); ctx.arc(cx,cy,R,-Math.PI/2,-Math.PI/2+k*Math.PI*2); ctx.stroke(); } });
});
