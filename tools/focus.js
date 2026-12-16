S.tool(app=>{
  const A=S.ac(); let work=25, brk=5, phase='work', left=work*60, running=false, iv=null, sess=S.store('focus-n')||0, snd='rain', bg=null;
  app.innerHTML=`<div class="panel stack"><div class="center" style="padding:14px 0"><span class="lbl" id="ph">Focus</span><div class="readout" id="rd">25:00</div><div style="width:min(520px,100%);height:6px;background:var(--line2);border-radius:9px;overflow:hidden"><i id="bar" style="display:block;height:100%;width:0;background:var(--h);transition:width .3s"></i></div><span class="sub" id="ss"></span><div class="row" id="tr" style="justify-content:center"></div></div><div class="cols" id="kn"></div><div class="row" id="bgr"><span class="lbl">Background</span></div></div>`;
  const rd=S.$('#rd',app), bar=S.$('#bar',app);
  const fmt=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
  const draw=()=>{ rd.textContent=fmt(left); const tot=(phase==='work'?work:brk)*60; bar.style.width=(100-left/tot*100)+'%'; S.$('#ph',app).textContent=phase==='work'?'Focus':'Break'; S.$('#ss',app).textContent=`${sess} session${sess===1?'':'s'} completed today`; document.title=`${fmt(left)} · ${phase==='work'?'Focus':'Break'} — Argun Sound`; };
  const chime=()=>{ const t=S.now(); [72,76,79,84].forEach((m,i)=>S.bell(S.mtof(m),t+i*.18,{vol:.18,dec:3})); };
  const BG={off:null,rain:g=>{const n=S.noiseSrc('pink'),f=A.createBiquadFilter();f.type='highpass';f.frequency.value=600;n.connect(f);f.connect(g);n.start();return n;},
    brown:g=>{const n=S.noiseSrc('brown');n.connect(g);n.start();return n;},
    waves:g=>{const n=S.noiseSrc('brown'),f=A.createBiquadFilter(),e=A.createGain();f.type='lowpass';f.frequency.value=700;n.connect(f);f.connect(e);e.connect(g);const l=A.createOscillator(),lg=A.createGain();l.frequency.value=.09;lg.gain.value=.6;l.connect(lg);lg.connect(e.gain);l.start();n.start();return n;},
    drone:g=>{const os=[48,55,60,64].map(m=>{const o=A.createOscillator();o.frequency.value=S.mtof(m);const og=A.createGain();og.gain.value=.08;o.connect(og);og.connect(g);o.start();return o;});return {stop:()=>os.forEach(o=>o.stop())};}};
  const bgG=A.createGain(); bgG.gain.value=0; bgG.connect(S.out()); let bgVol=.35;
  const bgStart=()=>{ bgStop(); if(BG[snd]&&phase==='work'){ bg=BG[snd](bgG); bgG.gain.setTargetAtTime(bgVol,S.now(),1); } };
  const bgStop=()=>{ bgG.gain.setTargetAtTime(0,S.now(),.3); const b=bg; bg=null; if(b) setTimeout(()=>b.stop(),1200); };
  const tick=()=>{ left--; if(left<=0){ chime(); if(phase==='work'){ sess++; S.store('focus-n',sess); phase='break'; left=brk*60; bgStop(); } else { phase='work'; left=work*60; bgStart(); } if(Notification?.permission==='granted') new Notification(phase==='work'?'Back to focus':'Take a break'); } draw(); };
  const pb=S.playBtn(on=>{ running=on; if(on){ iv=setInterval(tick,1000); bgStart(); if(window.Notification&&Notification.permission==='default') Notification.requestPermission(); } else { clearInterval(iv); bgStop(); } },'Start');
  const rs=S.h('<button class="btn big">Reset</button>'); rs.onclick=()=>{ phase='work'; left=work*60; draw(); };
  const sk=S.h('<button class="btn big">Skip</button>'); sk.onclick=()=>{ left=1; tick(); };
  S.$('#tr',app).append(pb,rs,sk);
  S.$('#kn',app).append(S.slider({label:'Focus',min:5,max:90,step:5,value:25,unit:' min',oninput:v=>{work=v; if(phase==='work'&&!running){left=v*60;draw();}}}),
    S.slider({label:'Break',min:1,max:30,step:1,value:5,unit:' min',oninput:v=>{brk=v; if(phase==='break'&&!running){left=v*60;draw();}}}),
    S.slider({label:'Background volume',min:0,max:1,step:.01,value:.35,fmt:v=>Math.round(v*100)+'%',oninput:v=>{bgVol=v; if(bg) bgG.gain.setTargetAtTime(v,S.now(),.1);}}));
  S.$('#bgr',app).append(S.seg([['off','Silence'],['rain','Rain'],['brown','Brown noise'],['waves','Waves'],['drone','Drone']],'rain',v=>{snd=v; if(running) bgStart();}));
  const tc=S.h('<button class="btn sm">Test chime</button>'); tc.onclick=chime; S.$('#bgr',app).append(tc);
  draw();
});
