S.tool(app=>{
  const A=S.ac(), D=S.drums;
  const lp=A.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=3200; const sat=A.createWaveShaper(); const cu=new Float32Array(1024); for(let i=0;i<1024;i++){ const x=i/512-1; cu[i]=Math.tanh(x*1.6); } sat.curve=cu;
  const wob=A.createDelay(.05), wl=A.createOscillator(), wg=A.createGain(); wob.delayTime.value=.01; wl.frequency.value=.4; wg.gain.value=.002; wl.connect(wg); wg.connect(wob.delayTime); wl.start();
  const bus=A.createGain(); bus.connect(wob); wob.connect(sat); sat.connect(lp); const rv=S.reverb(2.5,3), rg=A.createGain(); rg.gain.value=.25; lp.connect(S.out()); lp.connect(rv); rv.connect(rg); rg.connect(S.out());
  const vin=S.noiseSrc('white'), vf=A.createBiquadFilter(), vg=A.createGain(); vf.type='bandpass'; vf.frequency.value=3000; vg.gain.value=0; vin.connect(vf); vf.connect(vg); vg.connect(S.out()); vin.start();
  const crack=()=>{ if(vg.gain.value<.001&&Math.random()<.5) return; const t=S.now(), s=S.noiseSrc('white',false), b=A.createBiquadFilter(), g=A.createGain(); b.type='highpass'; b.frequency.value=2000; g.gain.setValueAtTime(S.rand(.05,.25)*crackV,t); g.gain.exponentialRampToValueAtTime(.001,t+.004); s.connect(b); b.connect(g); g.connect(S.out()); s.start(t); s.stop(t+.01); };
  let crackV=.6, ci=null;
  const KEYS={Cmaj7:[48,52,55,59],Am7:[45,48,52,55],Dm7:[50,53,57,60],G7:[43,47,50,53],Fmaj7:[41,45,48,52],Em7:[40,43,47,50],Bbmaj7:[46,50,53,57],Ebmaj7:[39,43,46,50]};
  const PR=[['Cmaj7','Am7','Dm7','G7'],['Fmaj7','Em7','Dm7','Cmaj7'],['Dm7','G7','Cmaj7','Am7'],['Ebmaj7','Dm7','Cmaj7','Bbmaj7'],['Am7','Fmaj7','Cmaj7','G7']];
  let prog=PR[0], drums=true, keysOn=true, mel=true, bar=0;
  const pat={k:[0,7,10],s:[4,12],h:[0,2,4,6,8,10,12,14]};
  const ep=(m,t,d,v=.6)=>{ const vv=S.V.ep(S.mtof(m),t,bus,v); setTimeout(()=>vv.stop(S.now()),(t-S.now()+d)*1000); };
  const clock=S.clock({bpm:78,swing:.35,steps:16,onStep:(s,t)=>{
    if(s===0) bar++;
    const ch=KEYS[prog[(bar)%4]];
    if(drums){ if(pat.k.includes(s)) D.kick(t,bus,{vol:.9,decay:.35}); if(pat.s.includes(s)) D.snare(t,bus,{vol:.5,decay:.15}); if(pat.h.includes(s)) D.hat(t,bus,{vol:s%4===2?.5:.3}); }
    if(keysOn&&(s===0||(s===10&&Math.random()<.5))) ch.forEach((m,i)=>ep(m+12,t+i*.012,1.6,.45));
    if(keysOn&&s===0) ep(ch[0]-12,t,1.8,.7);
    if(mel&&s%2===0&&Math.random()<.32){ ep(S.pick(ch)+24+S.pick([0,0,2,-1]),t,.5,.35); }
  }});
  app.innerHTML=`<div class="panel stack"><div class="center" style="padding:8px 0"><div id="rec" style="width:180px;height:180px;border-radius:50%;background:repeating-radial-gradient(circle,#111 0 2px,#1c1c1c 2px 4px);display:grid;place-items:center;box-shadow:0 0 0 1px var(--line2)"><i style="width:60px;height:60px;border-radius:50%;background:var(--h);display:block"></i></div></div><div class="row" id="tr"></div><div class="row" id="pr"></div><div class="cols" id="kn"></div></div>`;
  let rot=0, rid=null; const rec=S.$('#rec',app);
  const pb=S.playBtn(on=>{ if(on){ clock.start(); vg.gain.setTargetAtTime(.012*crackV,S.now(),.5); ci=setInterval(crack,90); rid=S.loop(()=>{ rot+=.6; rec.style.transform=`rotate(${rot}deg)`; }); } else { clock.stop(); vg.gain.setTargetAtTime(0,S.now(),.2); clearInterval(ci); rid&&rid(); } });
  const tg=(n,get,set)=>{ const b=S.h(`<button class="btn on">${n}</button>`); b.onclick=()=>{ set(!get()); b.classList.toggle('on',get()); }; return b; };
  S.$('#tr',app).append(pb,tg('Drums',()=>drums,v=>drums=v),tg('Keys',()=>keysOn,v=>keysOn=v),tg('Melody',()=>mel,v=>mel=v));
  const ns=S.h(`<button class="btn sm">${S.ICON.dice} New progression</button>`); ns.onclick=()=>{ prog=S.pick(PR); pp.textContent=prog.join(' · '); };
  const pp=S.h(`<span class="mono sub">${prog.join(' · ')}</span>`); S.$('#pr',app).append(ns,pp);
  S.$('#kn',app).append(S.slider({label:'Tempo',min:60,max:96,step:1,value:78,unit:' bpm',oninput:v=>clock.bpm=v}),S.slider({label:'Swing',min:0,max:.6,step:.01,value:.35,fmt:v=>Math.round(v*100)+'%',oninput:v=>clock.swing=v}),
    S.slider({label:'Tape warmth',min:800,max:8000,step:1,value:3200,unit:' Hz',oninput:v=>lp.frequency.value=v}),S.slider({label:'Wobble',min:0,max:.006,step:.0001,value:.002,fmt:v=>Math.round(v/.006*100)+'%',oninput:v=>wg.gain.value=v}),
    S.slider({label:'Vinyl crackle',min:0,max:1.5,step:.01,value:.6,fmt:v=>Math.round(v*100)+'%',oninput:v=>{crackV=v; if(pb.state) vg.gain.value=.012*v;}}));
});
