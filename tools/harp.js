S.tool(app=>{
  let scale='major', root=48; const N=29;
  const bus=S.bus({rev:.4}), pl=S.V.pluck({decay:.998,bright:.35,vol:.4,dur:4});
  app.innerHTML=`<div class="panel stack"><div class="row" id="tr"></div><div id="hp" style="display:flex;height:320px;gap:0;touch-action:none;user-select:none;cursor:pointer;border-radius:var(--r2);background:var(--bg2);padding:14px 10px"></div><p class="hint">Swipe across the strings for a glissando · tap to pluck</p></div>`;
  const hp=S.$('#hp',app);
  const render=()=>{ hp.innerHTML=''; for(let i=0;i<N;i++){ const m=S.scaleNote(scale,root,i), c=m%12===0?'var(--acc)':(m%12===5||m%12===7)&&scale==='major'?'var(--fg)':'var(--mut)';
    hp.appendChild(S.h(`<div data-i="${i}" style="flex:1;display:flex;justify-content:center;align-items:flex-end;padding-top:${(i/N)*100}px"><i style="display:block;width:${2.4-i/N*1.4}px;height:100%;background:${c};border-radius:2px;transition:transform .1s"></i></div>`)); } };
  render();
  const pluck=i=>{ const m=S.scaleNote(scale,root,i); pl(S.mtof(m),S.now(),bus,.9); const s=hp.children[i].firstChild; s.style.transform='scaleX(3)'; setTimeout(()=>s.style.transform='',140); };
  let last=-1, down=false;
  const at=e=>{ const r=hp.getBoundingClientRect(); return S.clamp(Math.floor((e.clientX-r.left)/r.width*N),0,N-1); };
  hp.addEventListener('pointerdown',e=>{ S.ac(); hp.setPointerCapture(e.pointerId); down=true; last=at(e); pluck(last); });
  hp.addEventListener('pointermove',e=>{ if(!down) return; const i=at(e); if(i!==last){ const s=Math.sign(i-last); for(let k=last+s;k!==i+s;k+=s) pluck(k); last=i; } });
  hp.addEventListener('pointerup',()=>down=false);
  const gl=S.h('<button class="btn">Glissando</button>'); gl.onclick=()=>{ for(let i=0;i<N;i++) setTimeout(()=>pluck(i),i*35); };
  S.$('#tr',app).append(S.seg([['major','Major'],['minor','Minor'],['pentatonic','Pentatonic'],['lydian','Lydian'],['japanese','Japanese']],'major',v=>{scale=v;render();}),gl,
    S.slider({label:'Key',min:43,max:55,step:1,value:48,fmt:v=>S.nname(+v).replace(/\d/,''),oninput:v=>{root=v;render();}}),
    S.slider({label:'Reverb',min:0,max:1.2,step:.01,value:.4,fmt:v=>Math.round(v*100)+'%',oninput:v=>bus.rev.value=v}));
});
