S.tool(app=>{
  const N=16; let g=S.store('tm')||Array.from({length:N},()=>Array(N).fill(0)), scale='pentatonic';
  const bus=S.bus({rev:.35,delay:.25,time:.375,fb:.35});
  app.innerHTML=`<div class="panel stack"><div class="row" id="tr"></div><div id="gr" style="display:grid;grid-template-columns:repeat(${N},1fr);gap:4px;max-width:640px;margin:0 auto;width:100%;touch-action:none"></div><p class="hint">Click or drag to place notes. Every column is a step, every row a note.</p></div>`;
  const gr=S.$('#gr',app);
  for(let r=0;r<N;r++) for(let c=0;c<N;c++) gr.appendChild(S.h(`<div class="cell ${g[r][c]?'on':''}" data-r="${r}" data-c="${c}" style="border-radius:3px"></div>`));
  const cells=[...gr.children]; let paint=null;
  const set=(r,c,v)=>{ g[r][c]=v; cells[r*N+c].classList.toggle('on',!!v); };
  gr.addEventListener('pointerdown',e=>{ const x=e.target.closest('.cell'); if(!x) return; S.ac(); paint=g[+x.dataset.r][+x.dataset.c]?0:1; set(+x.dataset.r,+x.dataset.c,paint); });
  gr.addEventListener('pointerover',e=>{ const x=e.target.closest('.cell'); if(x&&paint!==null) set(+x.dataset.r,+x.dataset.c,paint); });
  addEventListener('pointerup',()=>{ paint=null; S.store('tm',g); });
  const clock=S.clock({bpm:110,onStep:(s,t)=>{ for(let r=0;r<N;r++) if(g[r][s]) S.voice(S.mtof(S.scaleNote(scale,48,N-1-r)),t,{type:'sine',d:.6,vol:.12,out:bus});
    S.at(t,()=>cells.forEach((x,i)=>{ const on=i%N===s; x.style.background=on&&x.classList.contains('on')?'var(--h)':''; x.style.opacity=on?1:''; })); }});
  const clr=S.h('<button class="btn">Clear</button>'); clr.onclick=()=>{ for(let r=0;r<N;r++) for(let c=0;c<N;c++) set(r,c,0); S.store('tm',g); };
  const rnd=S.h(`<button class="btn">${S.ICON.dice} Random</button>`); rnd.onclick=()=>{ for(let r=0;r<N;r++) for(let c=0;c<N;c++) set(r,c,Math.random()<.07?1:0); S.store('tm',g); };
  S.$('#tr',app).append(S.playBtn(on=>on?clock.start():clock.stop()),clr,rnd,S.seg([['pentatonic','Pentatonic'],['major','Major'],['minpent','Minor'],['japanese','Japanese']],'pentatonic',v=>scale=v),
    S.slider({label:'Tempo',min:60,max:180,step:1,value:110,unit:' bpm',oninput:v=>clock.bpm=v}));
});
