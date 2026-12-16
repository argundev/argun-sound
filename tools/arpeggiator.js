S.tool(app=>{
  let mode='up', oct=2, rate=4, gate=.5, latch=true, wave='sawtooth', cutoff=2400;
  const held=new Set(); let notes=[], idx=0, dir=1;
  const bus=S.bus({rev:.2,delay:.3,time:.375,fb:.4});
  app.innerHTML=`<div class="panel stack"><div class="row" id="tr"></div><div class="cols" id="kn"></div><div id="viz" style="display:flex;gap:4px;height:56px;align-items:flex-end"></div><div id="kb"></div><p class="hint">Hold or tap keys (A–K on keyboard). Latch keeps the chord after release. Z / X = octave.</p></div>`;
  const viz=S.$('#viz',app);
  const rebuild=()=>{ const base=[...held].sort((a,b)=>a-b); notes=[]; for(let o=0;o<oct;o++) base.forEach(n=>notes.push(n+o*12));
    if(mode==='updown'&&notes.length>2) notes=[...notes,...notes.slice(1,-1).reverse()];
    if(mode==='down') notes.reverse();
    viz.innerHTML=notes.map(n=>`<i style="flex:1;border-radius:4px;background:var(--line2);height:${20+((n-36)%36)/36*80}%"></i>`).join(''); };
  let latched=false;
  const kb=S.keyboard(S.$('#kb',app),{start:48,octaves:2,
    onDown:m=>{ if(latch&&latched){ held.clear(); latched=false; } held.add(m); rebuild(); if(!clock.running) {idx=0;clock.start();} },
    onUp:m=>{ if(latch){ if(kb.held.size===0) latched=true; return; } held.delete(m); rebuild(); if(!held.size) clock.stop(); }});
  const clock=S.clock({bpm:120,div:4,onStep:(s,t)=>{
    if(!notes.length) return;
    if(mode==='random') idx=Math.floor(Math.random()*notes.length);
    const n=notes[idx%notes.length]; idx++;
    const len=60/clock.bpm/clock.div*gate*1.9;
    S.voice(S.mtof(n),t,{type:wave,a:.004,d:.2,s:.6,r:.08,dur:len,vol:.16,filter:cutoff,out:bus});
    const i=(idx-1)%notes.length; S.at(t,()=>[...viz.children].forEach((c,j)=>c.style.background=j===i?'var(--h)':'var(--line2)'));
  }});
  const tr=S.$('#tr',app);
  const lb=S.h('<button class="btn on">Latch</button>'); lb.onclick=()=>{latch=!latch;lb.classList.toggle('on',latch); if(!latch){held.clear();rebuild();clock.stop();}};
  const st=S.h(`<button class="btn">${S.ICON.stop} Stop</button>`); st.onclick=()=>{held.clear();rebuild();clock.stop();};
  tr.append(S.seg([['up','Up'],['down','Down'],['updown','Up-Down'],['random','Random']],'up',v=>{mode=v;rebuild();}),lb,st,
    S.seg([['sawtooth','Saw'],['square','Square'],['triangle','Tri']],'sawtooth',v=>wave=v));
  S.$('#kn',app).append(S.slider({label:'Tempo',min:60,max:200,step:1,value:120,unit:' bpm',oninput:v=>{clock.bpm=v;bus.dtime.value=60/v*.75;}}),
    S.slider({label:'Rate',min:1,max:4,step:1,value:3,fmt:v=>['1/4','1/8','1/12','1/16'][v-1],oninput:v=>clock.div=[1,2,3,4][v-1]}),
    S.slider({label:'Octaves',min:1,max:4,step:1,value:2,oninput:v=>{oct=v;rebuild();}}),
    S.slider({label:'Gate',min:.1,max:1,step:.01,value:.5,fmt:v=>Math.round(v*100)+'%',oninput:v=>gate=v}),
    S.slider({label:'Filter',min:200,max:8000,step:1,value:2400,unit:' Hz',oninput:v=>cutoff=v}),
    S.slider({label:'Echo',min:0,max:.7,step:.01,value:.3,fmt:v=>Math.round(v*100)+'%',oninput:v=>bus.dly.value=v}));
  clock.div=3;
});
