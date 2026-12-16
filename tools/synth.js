S.tool(app=>{
  const p=Object.assign({w1:'sawtooth',w2:'square',mix:.4,det:12,oct2:0,cut:2200,res:4,fenv:1800,a:.01,d:.3,s:.6,r:.4,glide:0,vol:.5,dly:.25,rev:.25,lfo:0,lfoR:5},S.store('synth')||{});
  const save=()=>S.store('synth',p);
  const A=S.ac(), bus=S.bus({rev:p.rev,delay:p.dly,time:.33,fb:.4}), outG=A.createGain(); outG.gain.value=p.vol; outG.connect(bus);
  const lfo=A.createOscillator(), lfoG=A.createGain(); lfo.frequency.value=p.lfoR; lfoG.gain.value=p.lfo; lfo.connect(lfoG); lfo.start();
  const ana=A.createAnalyser(); ana.fftSize=2048; outG.connect(ana);
  const vs={};
  const on=m=>{ const t=S.now(), f=S.mtof(m);
    const o1=A.createOscillator(), o2=A.createOscillator(), g1=A.createGain(), g2=A.createGain(), fl=A.createBiquadFilter(), env=A.createGain();
    o1.type=p.w1; o2.type=p.w2; o1.frequency.value=f; o2.frequency.value=f*Math.pow(2,p.oct2); o2.detune.value=p.det; g1.gain.value=1-p.mix; g2.gain.value=p.mix;
    lfoG.connect(o1.detune); lfoG.connect(o2.detune);
    fl.type='lowpass'; fl.Q.value=p.res; fl.frequency.setValueAtTime(p.cut,t); fl.frequency.linearRampToValueAtTime(Math.min(18000,p.cut+p.fenv),t+p.a); fl.frequency.setTargetAtTime(p.cut,t+p.a,p.d/3);
    env.gain.setValueAtTime(0,t); env.gain.linearRampToValueAtTime(.3,t+p.a); env.gain.setTargetAtTime(.3*p.s+.0001,t+p.a,p.d/3);
    o1.connect(g1); o2.connect(g2); g1.connect(fl); g2.connect(fl); fl.connect(env); env.connect(outG); o1.start(t); o2.start(t);
    vs[m]={o1,o2,env}; };
  const off=m=>{ const v=vs[m]; if(!v) return; const t=S.now(); v.env.gain.cancelScheduledValues(t); v.env.gain.setValueAtTime(v.env.gain.value,t); v.env.gain.setTargetAtTime(0,t,p.r/4); v.o1.stop(t+p.r*2+.1); v.o2.stop(t+p.r*2+.1); delete vs[m]; };
  app.innerHTML=`<div class="panel stack"><canvas class="viz" id="cv" style="height:110px"></canvas>
  <div class="cols"><div class="stack" id="osc"><span class="lbl">Oscillators</span></div><div class="stack" id="flt"><span class="lbl">Filter</span></div><div class="stack" id="env"><span class="lbl">Envelope</span></div><div class="stack" id="fx"><span class="lbl">FX</span></div></div>
  <div class="row" id="pre"><span class="lbl">Presets</span></div><div id="kb"></div><p class="hint">Keyboard: A W S E D F T G Y H U J K O L P · Z / X shift octave</p></div>`;
  const W=[['sine','Sin'],['triangle','Tri'],['sawtooth','Saw'],['square','Sqr']];
  const ctl={};
  const sl=(host,k,o)=>{ ctl[k]=S.slider({...o,value:p[k],oninput:v=>{p[k]=v;o.cb&&o.cb(v);save();}}); S.$(host,app).appendChild(ctl[k]); };
  const sg1=S.seg(W,p.w1,v=>{p.w1=v;save();}), sg2=S.seg(W,p.w2,v=>{p.w2=v;save();});
  S.$('#osc',app).append(sg1,sg2);
  sl('#osc','mix',{label:'Osc 2 mix',min:0,max:1,step:.01,fmt:v=>Math.round(v*100)+'%'});
  sl('#osc','det',{label:'Detune',min:0,max:50,step:1,unit:'c'});
  sl('#osc','oct2',{label:'Osc 2 octave',min:-2,max:2,step:1});
  sl('#flt','cut',{label:'Cutoff',min:60,max:12000,step:1,unit:' Hz'});
  sl('#flt','res',{label:'Resonance',min:0,max:25,step:.1});
  sl('#flt','fenv',{label:'Env amount',min:0,max:8000,step:1});
  sl('#env','a',{label:'Attack',min:.001,max:2,step:.001,unit:'s'});
  sl('#env','d',{label:'Decay',min:.01,max:2,step:.01,unit:'s'});
  sl('#env','s',{label:'Sustain',min:0,max:1,step:.01,fmt:v=>Math.round(v*100)+'%'});
  sl('#env','r',{label:'Release',min:.01,max:4,step:.01,unit:'s'});
  sl('#fx','vol',{label:'Volume',min:0,max:1,step:.01,fmt:v=>Math.round(v*100)+'%',cb:v=>outG.gain.value=v});
  sl('#fx','dly',{label:'Delay',min:0,max:.8,step:.01,fmt:v=>Math.round(v*100)+'%',cb:v=>bus.dly.value=v});
  sl('#fx','rev',{label:'Reverb',min:0,max:1,step:.01,fmt:v=>Math.round(v*100)+'%',cb:v=>bus.rev.value=v});
  sl('#fx','lfo',{label:'Vibrato',min:0,max:60,step:1,unit:'c',cb:v=>lfoG.gain.value=v});
  const PRE={Lead:{w1:'sawtooth',w2:'square',mix:.4,det:12,oct2:0,cut:2200,res:4,fenv:1800,a:.01,d:.3,s:.6,r:.4,lfo:0},
    Pad:{w1:'sawtooth',w2:'sawtooth',mix:.5,det:18,oct2:0,cut:900,res:1,fenv:600,a:.8,d:1,s:.8,r:2,lfo:6},
    Pluck:{w1:'square',w2:'triangle',mix:.3,det:5,oct2:1,cut:400,res:8,fenv:5000,a:.002,d:.25,s:0,r:.3,lfo:0},
    Bass:{w1:'sawtooth',w2:'square',mix:.5,det:3,oct2:-1,cut:300,res:10,fenv:1500,a:.003,d:.2,s:.4,r:.1,lfo:0},
    Organ:{w1:'sine',w2:'sine',mix:.5,det:2,oct2:1,cut:6000,res:0,fenv:0,a:.01,d:.1,s:1,r:.1,lfo:12},
    Bell:{w1:'sine',w2:'triangle',mix:.35,det:0,oct2:2,cut:8000,res:0,fenv:0,a:.001,d:1.4,s:0,r:1.5,lfo:0}};
  Object.entries(PRE).forEach(([k,v])=>{ const b=S.h(`<button class="btn sm">${k}</button>`); b.onclick=()=>{ Object.assign(p,v); Object.keys(v).forEach(x=>ctl[x]&&ctl[x].set(v[x])); sg1.set(p.w1); sg2.set(p.w2); lfoG.gain.value=p.lfo; save(); on(60); setTimeout(()=>off(60),400); }; S.$('#pre',app).appendChild(b); });
  S.keyboard(S.$('#kb',app),{start:48,octaves:2,onDown:on,onUp:off});
  const cv=S.$('#cv',app), ctx=S.canvas(cv,110), d=new Float32Array(1024);
  S.loop(()=>{ const W=cv.W,H=cv.H; ctx.clearRect(0,0,W,H); ana.getFloatTimeDomainData(d); let z=0; for(let i=1;i<512;i++) if(d[i-1]<0&&d[i]>=0){z=i;break;}
    ctx.strokeStyle=S.css('--h'); ctx.lineWidth=2.5; ctx.beginPath(); for(let i=0;i<512;i++){ const x=i/511*W,y=H/2-d[i+z]*H*1.2; i?ctx.lineTo(x,y):ctx.moveTo(x,y);} ctx.stroke(); });
});
