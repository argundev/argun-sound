S.tool(app=>{
  let buf=null, proc=null, name='audio', speed=1, semi=0, keep=true, src=null, startAt=0, offset=0, playing=false, busy=null;
  const A=S.ac();
  // WSOLA time-stretch: T>1 = longer. Pitch preserved.
  const stretch=(b,T)=>{ if(Math.abs(T-1)<.001) return b; const N=2048, Hs=512, Ha=Hs/T, D=384, ch=b.numberOfChannels, len=b.length, outLen=Math.ceil(len*T)+N;
    const w=new Float32Array(N); for(let i=0;i<N;i++) w[i]=.5-.5*Math.cos(2*Math.PI*i/N);
    const out=[...Array(ch)].map(()=>new Float32Array(outLen)), ins=[...Array(ch)].map((_,c)=>b.getChannelData(c)), x=ins[0];
    let prev=0; const frames=Math.floor((outLen-N)/Hs);
    for(let k=0;k<frames;k++){ const nat=Math.round(k*Ha); let best=nat;
      if(k>0){ const tgt=prev+Hs; let bc=-Infinity; for(let d=-D;d<=D;d+=8){ const p=nat+d; if(p<0||p+N>=len) continue; let c=0; for(let i=0;i<Hs*2;i+=8) c+=x[p+i]*x[tgt+i]; if(c>bc){bc=c;best=p;} } }
      if(best+N>=len) break; prev=best; const o=k*Hs; for(let c=0;c<ch;c++){ const I=ins[c], O=out[c]; for(let i=0;i<N;i++) O[o+i]+=I[best+i]*w[i]*.5; } }
    const r=A.createBuffer(ch,Math.floor(len*T),b.sampleRate); for(let c=0;c<ch;c++) r.getChannelData(c).set(out[c].subarray(0,r.length)); return r; };
  const ratio=()=>Math.pow(2,semi/12);
  const rebuild=()=>{ clearTimeout(busy); S.$('#inf',app).textContent=S.t('Processing…'); busy=setTimeout(()=>{ const was=playing; const pos=curPos(); stop(true); proc=keep?stretch(buf,ratio()/speed):buf; info(); if(was){ offset=pos; play(); } },60); };
  const rate=()=>keep?ratio():speed*ratio();
  const curPos=()=>playing&&proc?offset+(A.currentTime-startAt)*rate()/(proc.duration/buf.duration):offset; // position in source seconds
  app.innerHTML=`<div class="panel stack"><div id="fi"></div><div id="ed" class="stack" hidden><canvas class="viz" id="cv" style="height:110px;cursor:pointer"></canvas><div class="row" id="tr"></div><div class="cols" id="kn"></div><div class="row" id="pr"></div><p class="hint" id="inf"></p></div></div>`;
  const cv=S.$('#cv',app), ctx=S.canvas(cv,110);
  S.fileIn(S.$('#fi',app),(b,f)=>{ buf=b; name=f.name.replace(/\.[^.]+$/,''); S.$('#ed',app).hidden=false; stop(); offset=0; S.drawBuf(ctx,cv,buf,{col:S.css('--mut')}); rebuild(); });
  const play=()=>{ stop(true); src=A.createBufferSource(); src.buffer=proc; src.playbackRate.value=rate(); src.connect(S.out()); const k=proc.duration/buf.duration; src.start(0,Math.min(offset*k,proc.duration-.01)); startAt=A.currentTime; playing=true; src.onended=()=>{ if(playing){ playing=false; pb.set(false); offset=0; } }; };
  const stop=(keepPos)=>{ if(src){ if(keepPos!==true) offset=curPos(); src.onended=null; try{src.stop()}catch(e){} src=null; } playing=false; };
  const pb=S.playBtn(on=>on?play():stop());
  const info=()=>{ S.$('#inf',app).textContent=`${S.fmtT(buf.duration)} → ${S.fmtT(buf.duration/speed)} · ${speed.toFixed(2)}× · ${semi>0?'+':''}${semi} st`; };
  cv.addEventListener('pointerdown',e=>{ if(!buf) return; const r=cv.getBoundingClientRect(); offset=(e.clientX-r.left)/r.width*buf.duration; if(playing) play(); });
  const kp=S.h('<button class="btn on">Keep pitch</button>'); kp.onclick=()=>{ keep=!keep; kp.classList.toggle('on',keep); rebuild(); };
  const dl=S.h(`<button class="btn">${S.ICON.dl} Download WAV</button>`);
  dl.onclick=async()=>{ const r=rate(), O=new OfflineAudioContext(proc.numberOfChannels,Math.ceil(proc.length/r),proc.sampleRate), s=O.createBufferSource(); s.buffer=proc; s.playbackRate.value=r; s.connect(O.destination); s.start(); S.download(S.wav(await O.startRendering()),`${name}-${speed}x${semi?'-'+semi+'st':''}.wav`); };
  S.$('#tr',app).append(pb,kp,dl);
  const live=()=>{ if(!keep&&src) { src.playbackRate.value=rate(); info(); } else rebuild(); };
  const sp=S.slider({label:'Speed',min:.25,max:3,step:.01,value:1,unit:'×',oninput:v=>{speed=v; live();}});
  const pt=S.slider({label:'Pitch',min:-12,max:12,step:1,value:0,fmt:v=>(v>0?'+':'')+v+' st',oninput:v=>{semi=v; live();}});
  S.$('#kn',app).append(sp,pt);
  [['0.5×',.5,0,1],['0.75×',.75,0,1],['1×',1,0,1],['1.25×',1.25,0,1],['1.5×',1.5,0,1],['2×',2,0,1],['Nightcore',1.25,0,0],['Slowed',.82,0,0]].forEach(([l,s,p,k])=>{ const b=S.h(`<button class="btn sm">${l}</button>`); b.onclick=()=>{ speed=s; semi=p; keep=!!k; sp.set(s); pt.set(p); kp.classList.toggle('on',keep); if(buf) rebuild(); }; S.$('#pr',app).appendChild(b); });
});
