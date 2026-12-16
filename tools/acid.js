S.tool(app=>{
  // 16 steps: note (0-12 semitone), on, accent, slide
  let st = S.store('acid') || Array.from({length:16},(_,i)=>({n:[0,0,12,0,3,0,0,7,0,10,0,0,5,0,12,3][i],on:[1,0,1,1,1,0,1,1,0,1,1,0,1,0,1,1][i],a:i%4===2,s:i%7===3}));
  let root=36, cutoff=600, reso=18, envAmt=3000, decay=.25, wave='sawtooth', dist=.4;
  const A=S.ac();
  const vco=A.createOscillator(), vcf=A.createBiquadFilter(), vca=A.createGain(), sh=A.createWaveShaper(), post=A.createGain();
  vco.type=wave; vcf.type='lowpass'; vca.gain.value=0; post.gain.value=.5;
  const curve=k=>{const n=1024,c=new Float32Array(n);for(let i=0;i<n;i++){const x=i*2/n-1;c[i]=(1+k)*x/(1+k*Math.abs(x));}return c;};
  sh.curve=curve(dist*20);
  vco.connect(vcf); vcf.connect(vca); vca.connect(sh); sh.connect(post);
  const bus=S.bus({rev:.1,delay:.2,time:60/124*.75,fb:.3}); post.connect(bus); vco.start();
  const D=S.drums; let drums=true;
  app.innerHTML=`<div class="panel stack"><div class="row" id="tr"></div><div style="overflow-x:auto;margin:0 -4px;padding:0 4px 6px"><div id="g" style="display:grid;grid-template-columns:repeat(16,minmax(30px,1fr));gap:5px;min-width:560px"></div></div><div class="cols" id="kn"></div><div class="row" id="ex"></div></div>`;
  const g=S.$('#g',app);
  const NN=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B','C+'];
  const render=()=>{ g.innerHTML=st.map((s,i)=>`<div class="ac" data-i="${i}" style="display:flex;flex-direction:column;gap:4px">
    <button class="cell ${s.on?'on':''}" data-k="on" style="aspect-ratio:auto;height:34px"></button>
    <div data-k="n" style="height:120px;border-radius:7px;background:var(--bg2);position:relative;cursor:ns-resize;touch-action:none;overflow:hidden"><i style="position:absolute;left:0;right:0;bottom:0;height:${(s.n/12)*100}%;background:${s.on?'var(--h)':'var(--line2)'};border-radius:5px"></i><small style="position:absolute;top:4px;left:0;right:0;text-align:center;font:10px var(--m);color:var(--mut)">${NN[s.n]}</small></div>
    <button class="cell ${s.a?'on':''}" data-k="a" style="aspect-ratio:auto;height:22px;font:9px var(--m)">ACC</button>
    <button class="cell ${s.s?'on':''}" data-k="s" style="aspect-ratio:auto;height:22px;font:9px var(--m)">SL</button></div>`).join(''); S.store('acid',st); };
  render();
  let drag=null;
  g.addEventListener('pointerdown',e=>{const col=e.target.closest('.ac'); if(!col) return; const i=+col.dataset.i, k=e.target.closest('[data-k]')?.dataset.k; S.ac();
    if(k==='n'){ drag={i,el:e.target.closest('[data-k]')}; setN(e); } else if(k){ st[i][k]=!st[i][k]; render(); } });
  const setN=e=>{ const r=drag.el.getBoundingClientRect(); const v=Math.round(S.clamp(1-(e.clientY-r.top)/r.height,0,1)*12); if(v!==st[drag.i].n){ st[drag.i].n=v; st[drag.i].on=true; render(); drag.el=g.children[drag.i].querySelector('[data-k=n]'); preview(v);} };
  addEventListener('pointermove',e=>drag&&setN(e)); addEventListener('pointerup',()=>drag=null);
  const preview=n=>{const t=S.now(); vco.frequency.setValueAtTime(S.mtof(root+n),t); trig(t,false,.15);};
  const trig=(t,acc,len)=>{ const pk=acc?1:.6; vca.gain.cancelScheduledValues(t); vca.gain.setTargetAtTime(pk,t,.003); vca.gain.setTargetAtTime(0,t+len,.01);
    vcf.frequency.cancelScheduledValues(t); vcf.frequency.setValueAtTime(cutoff+envAmt*(acc?1.6:1),t); vcf.frequency.setTargetAtTime(cutoff,t+.005,decay/3); vcf.Q.value=reso; };
  const clock=S.clock({bpm:124,onStep:(i,t)=>{
    const s=st[i], prev=st[(i+15)%16], step=60/clock.bpm/4;
    if(s.on){ const f=S.mtof(root+s.n);
      if(prev.s&&prev.on){ vco.frequency.setTargetAtTime(f,t,.03); } else { vco.frequency.setValueAtTime(f,t); }
      if(!(prev.s&&prev.on)) trig(t,s.a,s.s?step*1.02:step*.55); else { vca.gain.cancelScheduledValues(t); vca.gain.setTargetAtTime(s.a?1:.6,t,.003); vca.gain.setTargetAtTime(0,t+(s.s?step*1.02:step*.55),.01); }
    }
    if(drums){ if(i%4===0) D.kick(t,S.out(),{vol:.9}); if(i%4===2) D.hat(t,S.out(),{vol:.6}); if(i===4||i===12) D.clap(t,S.out(),{vol:.6}); }
    S.at(t,()=>[...g.children].forEach((c,j)=>c.firstElementChild.classList.toggle('now',j===i)));
  }});
  const tr=S.$('#tr',app);
  tr.append(S.playBtn(on=>on?clock.start():(clock.stop(),vca.gain.setTargetAtTime(0,S.now(),.01))),
    S.slider({label:'Tempo',min:80,max:160,step:1,value:124,unit:' bpm',oninput:v=>clock.bpm=v}),
    S.seg([['sawtooth','Saw'],['square','Square']],'sawtooth',v=>vco.type=v));
  const dB=S.h('<button class="btn on">Drums</button>'); dB.onclick=()=>{drums=!drums;dB.classList.toggle('on',drums);}; tr.append(dB);
  const kn=S.$('#kn',app);
  kn.append(S.slider({label:'Cutoff',min:80,max:3000,step:1,value:600,unit:' Hz',oninput:v=>cutoff=v}),
    S.slider({label:'Resonance',min:0,max:30,step:.1,value:18,oninput:v=>reso=v}),
    S.slider({label:'Env mod',min:0,max:6000,step:1,value:3000,oninput:v=>envAmt=v}),
    S.slider({label:'Decay',min:.05,max:1,step:.01,value:.25,unit:'s',oninput:v=>decay=v}),
    S.slider({label:'Drive',min:0,max:1,step:.01,value:.4,fmt:v=>Math.round(v*100)+'%',oninput:v=>sh.curve=curve(v*20)}),
    S.slider({label:'Root',min:24,max:48,step:1,value:36,fmt:v=>S.nname(+v),oninput:v=>root=v}));
  const ex=S.$('#ex',app);
  const rb=S.h(`<button class="btn sm">${S.ICON.dice} Random line</button>`);
  rb.onclick=()=>{ const sc=[0,3,5,7,10,12,0,0]; st=st.map(()=>({n:S.pick(sc),on:Math.random()<.75,a:Math.random()<.25,s:Math.random()<.2})); render(); };
  const sh2=S.h(`<button class="btn sm">Shift →</button>`); sh2.onclick=()=>{st.unshift(st.pop());render();};
  ex.append(rb,sh2);
});
