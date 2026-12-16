S.tool(app=>{
  let buf=null, name='audio', a=0, b=1, fin=0, fout=0, gain=1, rev=false, norm=false, mono=false, src=null, t0=0, drag=null;
  const A=S.ac();
  app.innerHTML=`<div class="panel stack"><div id="fi"></div><div id="ed" class="stack" hidden><div style="position:relative"><canvas class="viz" id="cv" style="height:160px;touch-action:none;cursor:ew-resize"></canvas></div><div class="row" style="justify-content:space-between"><span class="mono" id="sel"></span><span class="mono sub" id="len"></span></div><div class="row" id="tr"></div><div class="cols" id="kn"></div><div class="row" id="op"></div></div></div>`;
  const cv=S.$('#cv',app), ctx=S.canvas(cv,160);
  S.fileIn(S.$('#fi',app),(x,f)=>{ buf=x; name=f.name.replace(/\.[^.]+$/,''); a=0; b=1; S.$('#ed',app).hidden=false; info(); });
  const info=()=>{ S.$('#sel',app).textContent=S.fmtT(a*buf.duration)+' → '+S.fmtT(b*buf.duration); S.$('#len',app).textContent=S.t('Length')+' '+S.fmtT((b-a)*buf.duration); };
  const pos=e=>{ const r=cv.getBoundingClientRect(); return S.clamp((e.clientX-r.left)/r.width,0,1); };
  cv.addEventListener('pointerdown',e=>{ if(!buf) return; cv.setPointerCapture(e.pointerId); const p=pos(e); drag=Math.abs(p-a)<Math.abs(p-b)?'a':'b'; if(drag==='a') a=Math.min(p,b-.002); else b=Math.max(p,a+.002); info(); });
  cv.addEventListener('pointermove',e=>{ if(!drag) return; const p=pos(e); if(drag==='a') a=Math.min(p,b-.002); else b=Math.max(p,a+.002); info(); });
  cv.addEventListener('pointerup',()=>drag=null);
  const render=async(c)=>{ const sr=buf.sampleRate, s0=Math.floor(a*buf.length), s1=Math.floor(b*buf.length), len=s1-s0, ch=mono?1:buf.numberOfChannels, out=new AudioBuffer({length:len,numberOfChannels:ch,sampleRate:sr});
    let pk=0; for(let k=0;k<buf.numberOfChannels;k++){ const d=buf.getChannelData(k); for(let i=s0;i<s1;i++) pk=Math.max(pk,Math.abs(d[i])); }
    const g=(norm&&pk>0?.98/pk:1)*gain, fi=fin*sr, fo=fout*sr;
    for(let k=0;k<ch;k++){ const o=out.getChannelData(k); for(let i=0;i<len;i++){ let v=0; if(mono){ for(let q=0;q<buf.numberOfChannels;q++) v+=buf.getChannelData(q)[s0+i]; v/=buf.numberOfChannels; } else v=buf.getChannelData(k)[s0+i]; let e=1; if(i<fi) e=i/fi; if(len-i<fo) e=Math.min(e,(len-i)/fo); o[i]=v*g*e; } if(rev) o.reverse(); }
    return out; };
  const stop=()=>{ if(src){ src.onended=null; try{src.stop()}catch(e){} src=null; } };
  const pb=S.playBtn(async on=>{ stop(); if(!on) return; const o=await render(); src=A.createBufferSource(); src.buffer=o; src.connect(S.out()); src.start(); t0=A.currentTime; src.onended=()=>{ pb.set(false); src=null; }; },'Play selection');
  const dl=S.h(`<button class="btn">${S.ICON.dl} Download WAV</button>`); dl.onclick=async()=>S.download(S.wav(await render()),name+'-cut.wav');
  S.$('#tr',app).append(pb,dl);
  S.$('#kn',app).append(S.slider({label:'Fade in',min:0,max:5,step:.05,value:0,unit:'s',oninput:v=>fin=v}),S.slider({label:'Fade out',min:0,max:5,step:.05,value:0,unit:'s',oninput:v=>fout=v}),S.slider({label:'Volume',min:0,max:3,step:.01,value:1,fmt:v=>Math.round(v*100)+'%',oninput:v=>gain=v}));
  [['Reverse',()=>rev=!rev],['Normalize',()=>norm=!norm],['Mono',()=>mono=!mono]].forEach(([l,f])=>{ const x=S.h(`<button class="btn sm">${l}</button>`); x.onclick=()=>{ f(); x.classList.toggle('on'); }; S.$('#op',app).appendChild(x); });
  S.$('#op',app).insertAdjacentHTML('beforeend','<span class="hint">Drag on the waveform to move the start / end handles</span>');
  S.loop(()=>{ if(!buf) return; const W=cv.W,H=cv.H; S.drawBuf(ctx,cv,buf,{col:S.css('--mut')}); ctx.fillStyle=S.css('--bg'); ctx.globalAlpha=.7; ctx.fillRect(0,0,a*W,H); ctx.fillRect(b*W,0,W-b*W,H); ctx.globalAlpha=1;
    ctx.fillStyle=S.css('--h'); ctx.fillRect(a*W-1,0,3,H); ctx.fillRect(b*W-2,0,3,H);
    if(src){ const p=a+((A.currentTime-t0)/buf.duration); if(p<=b){ ctx.fillStyle=S.css('--fg'); ctx.fillRect(p*W,0,1.5,H); } } });
});
