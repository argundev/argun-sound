S.tool(app=>{
  let balls=[], grav=.25, scale='pentatonic', walls=true;
  const bus=S.bus({rev:.35,delay:.15});
  app.innerHTML=`<div class="panel stack"><canvas id="cv" style="width:100%;height:min(60vh,480px);display:block;border-radius:var(--r2);background:var(--bg2);touch-action:none;cursor:crosshair"></canvas><div class="row" id="tr"></div><p class="hint">Click to drop a ball · drag to throw it · the floor is a keyboard, walls ping too.</p></div>`;
  const cv=S.$('#cv',app), ctx=S.canvas(cv); const cols=['#ff4f1a','#ffb21a','#ff3d7f','#7a6cff','#3dd6b0','#18b7ff','#c4e02a'];
  const ZN=10; const flash=new Array(ZN).fill(0);
  const ping=(i,v)=>{ const m=S.scaleNote(scale,60,i); S.V.glock(S.mtof(m),S.now(),bus,S.clamp(v/12,.15,1.2)); };
  let drag=null;
  cv.addEventListener('pointerdown',e=>{ S.ac(); const r=cv.getBoundingClientRect(); drag={x:e.clientX-r.left,y:e.clientY-r.top,t:performance.now()}; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointerup',e=>{ if(!drag) return; const r=cv.getBoundingClientRect(), x=e.clientX-r.left, y=e.clientY-r.top; balls.push({x:drag.x,y:drag.y,vx:(x-drag.x)/8,vy:(y-drag.y)/8,r:S.rand(8,16),c:S.pick(cols)}); if(balls.length>30) balls.shift(); drag=null; });
  const cl=S.h('<button class="btn">Clear</button>'); cl.onclick=()=>balls=[];
  const rn=S.h('<button class="btn">Rain balls</button>'); rn.onclick=()=>{ for(let i=0;i<8;i++) setTimeout(()=>balls.push({x:Math.random()*cv.W,y:-10,vx:S.rand(-2,2),vy:0,r:S.rand(7,14),c:S.pick(cols)}),i*150); };
  S.$('#tr',app).append(cl,rn,S.seg([['pentatonic','Pentatonic'],['major','Major'],['minpent','Minor'],['japanese','Japanese']],'pentatonic',v=>scale=v),
    S.slider({label:'Gravity',min:.05,max:.8,step:.01,value:.25,oninput:v=>grav=v}));
  S.loop(()=>{ const W=cv.W,H=cv.H; ctx.clearRect(0,0,W,H); const zw=W/ZN;
    for(let i=0;i<ZN;i++){ ctx.fillStyle=S.css('--fg'); ctx.globalAlpha=.08+flash[i]*.8; ctx.fillRect(i*zw+1,H-10,zw-2,10); flash[i]*=.9; } ctx.globalAlpha=1;
    balls.forEach(b=>{ b.vy+=grav; b.x+=b.vx; b.y+=b.vy;
      if(b.y+b.r>H-10){ b.y=H-10-b.r; const v=Math.abs(b.vy); b.vy*=-.86; if(v>1.2){ const z=S.clamp(Math.floor(b.x/zw),0,ZN-1); ping(z,v); flash[z]=1; } }
      if(b.x-b.r<0){ b.x=b.r; b.vx*=-.9; if(Math.abs(b.vx)>1) ping(ZN+2,Math.abs(b.vx)); } if(b.x+b.r>W){ b.x=W-b.r; b.vx*=-.9; if(Math.abs(b.vx)>1) ping(ZN+3,Math.abs(b.vx)); }
      b.vx*=.999; ctx.fillStyle=b.c; ctx.beginPath(); ctx.arc(b.x,b.y,b.r,0,7); ctx.fill(); });
    if(drag){ ctx.strokeStyle=S.css('--mut'); ctx.setLineDash([4,4]); ctx.beginPath(); ctx.arc(drag.x,drag.y,12,0,7); ctx.stroke(); ctx.setLineDash([]); } });
  rn.click&&setTimeout(()=>{},0);
});
