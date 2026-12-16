S.tool(app=>{
  let scale='major', root=60;
  const bus=S.bus({rev:.35,delay:.12,time:.4,fb:.3}), A=S.ac();
  // kalimba layout: center lowest, alternating outward
  const N=17, KEYS='qwertyuiop[]asdfg';
  app.innerHTML=`<div class="panel stack"><div class="row" id="tr"></div><div id="kal" style="display:flex;gap:6px;justify-content:center;align-items:flex-start;padding:30px 12px 18px;border-radius:24px;background:linear-gradient(180deg,#c98b52,#8f5a2e);touch-action:none;user-select:none"></div><p class="hint">Tap or drag across tines · keys Q → G</p></div>`;
  const kal=S.$('#kal',app);
  const order=[]; for(let i=0;i<N;i++) order.push(i%2? (N-1)/2+Math.ceil(i/2) : (N-1)/2-i/2);
  const degFor=pos=>{ const k=order.indexOf(pos); return k; };
  const note=d=>S.scaleNote(scale,root,d);
  const render=()=>{ kal.innerHTML=''; for(let pos=0;pos<N;pos++){ const d=degFor(pos); const h=210-d*7; kal.appendChild(S.h(`<div class="tine" data-d="${d}" style="flex:1;max-width:44px;height:${h}px;border-radius:6px 6px 20px 20px;background:linear-gradient(90deg,#d9dadf,#fff 40%,#b9bcc4);box-shadow:0 4px 10px rgba(0,0,0,.25);display:flex;align-items:flex-end;justify-content:center;padding-bottom:8px;font:10px var(--m);color:#555;cursor:pointer;transition:transform .06s;transform-origin:top">${S.nname(note(d)).replace(/\d/,'')}</div>`)); } };
  render();
  const pluck=d=>{ const t=S.now(), f=S.mtof(note(d));
    [[1,.5,1.8],[5.4,.12,.25],[2.0,.1,.6]].forEach(([m,v,dec])=>{ const o=A.createOscillator(),g=A.createGain(); o.frequency.value=f*m; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v*.5,t+.002); g.gain.exponentialRampToValueAtTime(.0001,t+dec*(1.3-d/N*.5)); o.connect(g); g.connect(bus); o.start(t); o.stop(t+dec*1.4); });
    const el=kal.querySelector(`[data-d="${d}"]`); el.style.transform='scaleY(.97) rotate(.6deg)'; el.style.filter='brightness(1.15)'; setTimeout(()=>{el.style.transform='';el.style.filter='';},120); };
  let down=false, last=null;
  kal.addEventListener('pointerdown',e=>{ S.ac(); down=true; kal.setPointerCapture(e.pointerId); const t=document.elementFromPoint(e.clientX,e.clientY)?.closest('.tine'); if(t){last=t;pluck(+t.dataset.d);} });
  kal.addEventListener('pointermove',e=>{ if(!down) return; const t=document.elementFromPoint(e.clientX,e.clientY)?.closest('.tine'); if(t&&t!==last){last=t;pluck(+t.dataset.d);} });
  addEventListener('pointerup',()=>{down=false;last=null;});
  addEventListener('keydown',e=>{ if(e.repeat) return; const i=KEYS.indexOf(e.key.toLowerCase()); if(i>=0){S.ac();pluck(i);} });
  S.$('#tr',app).append(S.seg([['major','Major'],['pentatonic','Pentatonic'],['minor','Minor'],['japanese','Japanese'],['lydian','Lydian']],'major',v=>{scale=v;render();}),
    S.slider({label:'Key',min:55,max:67,step:1,value:60,fmt:v=>S.nname(+v).replace(/\d/,''),oninput:v=>{root=v;render();}}),
    S.slider({label:'Echo',min:0,max:.7,step:.01,value:.12,fmt:v=>Math.round(v*100)+'%',oninput:v=>bus.dly.value=v}));
  const auto=S.h(`<button class="btn">${S.ICON.play} Auto play</button>`); let at=null;
  auto.onclick=()=>{ if(at){clearInterval(at);at=null;auto.classList.remove('on');return;} auto.classList.add('on'); let d=0; at=setInterval(()=>{ d=S.clamp(d+S.pick([-2,-1,1,2,0,3,-3]),0,N-1); pluck(d); if(Math.random()<.3) setTimeout(()=>pluck(S.clamp(d-2,0,N-1)),120); },320); };
  S.$('#tr',app).append(auto);
});
