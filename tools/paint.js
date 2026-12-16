S.tool(app=>{
  let strokes=[], cur=null, color=0, scale='pentatonic', speed=6, ph=0, playing=false;
  const P=[['#ff4f1a','sawtooth','Brass'],['#18b7ff','sine','Flute'],['#3dd6b0','triangle','Soft'],['#7a6cff','square','Chip']];
  const bus=S.bus({rev:.35,delay:.15});
  app.innerHTML=`<div class="panel stack"><div class="row" id="tr"></div><canvas id="cv" style="width:100%;height:min(56vh,440px);display:block;border-radius:var(--r2);background:var(--bg2);touch-action:none;cursor:crosshair"></canvas><p class="hint">Paint with your finger. The playhead sweeps left → right; height is pitch, color is the instrument.</p></div>`;
  const cv=S.$('#cv',app), ctx=S.canvas(cv);
  const pos=e=>{ const r=cv.getBoundingClientRect(); return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]; };
  cv.addEventListener('pointerdown',e=>{ S.ac(); cv.setPointerCapture(e.pointerId); cur={c:color,pts:[pos(e)]}; strokes.push(cur); });
  cv.addEventListener('pointermove',e=>{ if(cur) cur.pts.push(pos(e)); });
  cv.addEventListener('pointerup',()=>cur=null);
  const tr=S.$('#tr',app);
  const sw=S.h('<div class="row" style="gap:6px"></div>'); P.forEach(([c,w,n],i)=>{ const b=S.h(`<button class="btn sm ${i===0?'on':''}" style="gap:6px"><i style="width:10px;height:10px;border-radius:50%;background:${c}"></i>${n}</button>`); b.onclick=()=>{ color=i; [...sw.children].forEach(x=>x.classList.toggle('on',x===b)); }; sw.appendChild(b); });
  const cl=S.h('<button class="btn">Clear</button>'); cl.onclick=()=>strokes=[];
  const un=S.h('<button class="btn">Undo</button>'); un.onclick=()=>strokes.pop();
  tr.append(S.playBtn(on=>{ playing=on; }),sw,un,cl,S.seg([['pentatonic','Pentatonic'],['major','Major'],['minor','Minor'],['japanese','Japanese']],'pentatonic',v=>scale=v),S.slider({label:'Speed',min:2,max:16,step:.5,value:6,unit:' s',oninput:v=>speed=v}));
  let last=performance.now(); const active=new Map();
  S.loop(t=>{ const W=cv.W,H=cv.H, dt=(t-last)/1000; last=t; ctx.clearRect(0,0,W,H);
    for(let i=1;i<16;i++){ ctx.fillStyle=S.css('--line'); ctx.fillRect(0,i*H/16,W,1); }
    const prev=ph; if(playing){ ph=(ph+dt/speed)%1; }
    strokes.forEach((s,si)=>{ ctx.strokeStyle=P[s.c][0]; ctx.lineWidth=6; ctx.lineCap='round'; ctx.lineJoin='round'; ctx.beginPath(); s.pts.forEach(([x,y],i)=>i?ctx.lineTo(x*W,y*H):ctx.moveTo(x*W,y*H)); ctx.stroke();
      if(!playing) return; s.pts.forEach(([x,y],i)=>{ const crossed=prev<=ph?(x>prev&&x<=ph):(x>prev||x<=ph); if(crossed&&i%3===0){ const key=si+':'+Math.floor(y*16); if(active.get(key)>t-120) return; active.set(key,t);
        const m=S.scaleNote(scale,48,Math.floor((1-y)*16)); S.voice(S.mtof(m),S.now(),{type:P[s.c][1],d:.25,s:.3,dur:.12,vol:P[s.c][1]==='square'||P[s.c][1]==='sawtooth'?.06:.13,out:bus,filter:2500}); } }); });
    if(playing){ ctx.fillStyle=S.css('--fg'); ctx.fillRect(ph*W-1,0,2,H); } });
  // sample strokes
  strokes.push({c:1,pts:Array.from({length:60},(_,i)=>[.05+i/66,.5+Math.sin(i/6)*.25])});
});
