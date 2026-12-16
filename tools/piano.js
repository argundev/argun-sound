S.tool(app=>{
  const A=S.ac(), bus=S.bus({rev:.22}); let sustain=false, bright=.5, vol=.8; const vs={}, sus=new Set();
  const outG=A.createGain(); outG.gain.value=vol; outG.connect(bus);
  const on=m=>{ const t=S.now(), f=S.mtof(m), g=A.createGain(), fl=A.createBiquadFilter(); fl.type='lowpass';
    fl.frequency.setValueAtTime(Math.min(16000,f*(4+bright*14)),t); fl.frequency.exponentialRampToValueAtTime(Math.max(300,f*(1.5+bright*3)),t+1.5);
    const dec=S.clamp(6-(m-48)/12,1.2,8);
    g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.35,t+.004); g.gain.setTargetAtTime(.12,t+.004,.15); g.gain.setTargetAtTime(0,t+.3,dec/3);
    const os=[[1,1,'triangle'],[2,.35,'sine'],[3,.12,'sine'],[1.002,.5,'sawtooth']].map(([mul,v,ty])=>{ const o=A.createOscillator(),og=A.createGain(); o.type=ty; o.frequency.value=f*mul; og.gain.value=v*(ty==='sawtooth'?.15:1); o.connect(og); og.connect(fl); o.start(t); o.stop(t+dec*2.5); return o; });
    // hammer
    const n=S.noiseSrc('white',false), nf=A.createBiquadFilter(), ng=A.createGain(); nf.type='bandpass'; nf.frequency.value=f*3; ng.gain.setValueAtTime(.06,t); ng.gain.exponentialRampToValueAtTime(.001,t+.03); n.connect(nf); nf.connect(ng); ng.connect(outG); n.start(t); n.stop(t+.05);
    fl.connect(g); g.connect(outG); if(vs[m]) rel(vs[m]); vs[m]={g,os}; };
  const rel=v=>{ const t=S.now(); v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(v.g.gain.value,t); v.g.gain.setTargetAtTime(0,t,.08); v.os.forEach(o=>o.stop(t+.6)); };
  const off=m=>{ if(sustain){ sus.add(m); return; } if(vs[m]){ rel(vs[m]); delete vs[m]; } };
  app.innerHTML=`<div class="panel stack"><div class="row" id="tr"></div><div id="kb"></div><p class="hint">Keys A–K play, Z / X shift octave, hold Shift for sustain pedal</p></div>`;
  const kb=S.keyboard(S.$('#kb',app),{start:36,octaves:innerWidth<700?2:4,onDown:on,onUp:off}); kb.el.style.height='230px';
  const pedal=S.h('<button class="btn">Sustain pedal</button>');
  const setSus=v=>{ sustain=v; pedal.classList.toggle('on',v); if(!v){ sus.forEach(m=>{ if(!kb.held.has(m)&&vs[m]){rel(vs[m]);delete vs[m];} }); sus.clear(); } };
  pedal.onclick=()=>setSus(!sustain);
  addEventListener('keydown',e=>{ if(e.key==='Shift') setSus(true); }); addEventListener('keyup',e=>{ if(e.key==='Shift') setSus(false); });
  S.$('#tr',app).append(pedal,
    S.slider({label:'Brightness',min:0,max:1,step:.01,value:.5,fmt:v=>Math.round(v*100)+'%',oninput:v=>bright=v}),
    S.slider({label:'Room',min:0,max:1,step:.01,value:.22,fmt:v=>Math.round(v*100)+'%',oninput:v=>bus.rev.value=v}),
    S.slider({label:'Volume',min:0,max:1.2,step:.01,value:.8,fmt:v=>Math.round(v*100)+'%',oninput:v=>outG.gain.value=v}));
});
