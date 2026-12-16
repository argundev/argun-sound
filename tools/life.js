S.tool(app=>{
  const C=24, R=12; let g=Array.from({length:R},()=>Array(C).fill(0)), scale='pentatonic', col=0, gen=0;
  const bus=S.bus({rev:.35,delay:.2});
  app.innerHTML=`<div class="panel stack"><div class="row" id="tr"></div><div id="gr" style="display:grid;grid-template-columns:repeat(${C},1fr);gap:3px;touch-action:none"></div><span class="mono sub" id="gn">Generation 0</span><p class="hint">Conway's Game of Life as a sequencer: a playhead scans the columns, live cells sing. After each pass the colony evolves.</p></div>`;
  const gr=S.$('#gr',app); for(let r=0;r<R;r++) for(let c=0;c<C;c++) gr.appendChild(S.h(`<div class="cell" data-r="${r}" data-c="${c}" style="border-radius:3px"></div>`));
  const cells=[...gr.children];
  const draw=()=>cells.forEach((x,i)=>{ const r=Math.floor(i/C), c=i%C; x.classList.toggle('on',!!g[r][c]); x.classList.toggle('now',c===col); });
  const step=()=>{ const n=g.map((row,r)=>row.map((v,c)=>{ let k=0; for(let dr=-1;dr<=1;dr++) for(let dc=-1;dc<=1;dc++){ if(!dr&&!dc) continue; k+=g[(r+dr+R)%R][(c+dc+C)%C]; } return (v&&(k===2||k===3))||(!v&&k===3)?1:0; })); g=n; gen++; S.$('#gn',app).textContent=S.t('Generation')+' '+gen; };
  let paint=null; gr.addEventListener('pointerdown',e=>{ const x=e.target.closest('.cell'); if(!x) return; S.ac(); paint=g[+x.dataset.r][+x.dataset.c]?0:1; g[+x.dataset.r][+x.dataset.c]=paint; draw(); });
  gr.addEventListener('pointerover',e=>{ const x=e.target.closest('.cell'); if(x&&paint!==null){ g[+x.dataset.r][+x.dataset.c]=paint; draw(); } }); addEventListener('pointerup',()=>paint=null);
  const seed=()=>{ g=g.map(r=>r.map(()=>Math.random()<.22?1:0)); gen=0; draw(); };
  const clock=S.clock({bpm:120,steps:1e6,onStep:(s,t)=>{ const c=s%C; let k=0; for(let r=0;r<R;r++) if(g[r][c]&&k<4){ k++; S.voice(S.mtof(S.scaleNote(scale,48,R-1-r)),t,{type:'triangle',d:.4,vol:.1,out:bus}); }
    S.at(t,()=>{ col=c; if(c===C-1) step(); draw(); }); }});
  const sd=S.h(`<button class="btn">${S.ICON.dice} Seed</button>`); sd.onclick=seed;
  const gl=S.h('<button class="btn">Glider</button>'); gl.onclick=()=>{ [[0,1],[1,2],[2,0],[2,1],[2,2]].forEach(([r,c])=>g[r+1][c+1]=1); draw(); };
  const cl=S.h('<button class="btn">Clear</button>'); cl.onclick=()=>{ g=g.map(r=>r.map(()=>0)); gen=0; draw(); };
  S.$('#tr',app).append(S.playBtn(on=>on?clock.start():clock.stop()),sd,gl,cl,S.seg([['pentatonic','Pentatonic'],['minpent','Minor'],['japanese','Japanese'],['major','Major']],'pentatonic',v=>scale=v),S.slider({label:'Tempo',min:60,max:240,step:1,value:120,unit:' bpm',oninput:v=>clock.bpm=v}));
  seed();
});
