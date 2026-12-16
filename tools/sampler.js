S.tool(app=>{
  let buf=null, base=60, start=0, end=1, loop=false, rel=.2, rev=false;
  const A=S.ac(), bus=S.bus({rev:.15}); const vs={};
  app.innerHTML=`<div class="panel stack"><div class="row" id="tr"></div><div id="fi"></div><canvas class="viz" id="cv" style="height:120px"></canvas><div class="cols" id="kn"></div><div id="kb"></div><p class="hint">Record a sound (or load a file), then play it across the keyboard. C4 plays the original pitch.</p></div>`;
  const cv=S.$('#cv',app), ctx=S.canvas(cv,120);
  const draw=()=>{ if(!buf) return; S.drawBuf(ctx,cv,buf,{col:S.css('--mut')}); ctx.fillStyle=S.css('--h'); ctx.globalAlpha=.18; ctx.fillRect(start*cv.W,0,(end-start)*cv.W,cv.H); ctx.globalAlpha=1; };
  const set=b=>{ buf=b; draw(); S.voiceTest&&0; };
  const recB=S.h(`<button class="btn pri">${S.ICON.rec}<span>Record 2 s</span></button>`);
  recB.onclick=async()=>{ let m; try{ m=await S.mic({echoCancellation:true}); }catch(e){ return; } const r=new MediaRecorder(m.stream), ch=[]; r.ondataavailable=e=>ch.push(e.data); r.onstop=async()=>{ m.stop(); recB.classList.remove('acc'); set(await A.decodeAudioData(await new Blob(ch).arrayBuffer())); }; r.start(); recB.classList.add('acc'); setTimeout(()=>r.stop(),2000); };
  const demo=S.h('<button class="btn">Demo sound</button>'); demo.onclick=()=>{ const sr=A.sampleRate, b=A.createBuffer(1,sr*1.5,sr), d=b.getChannelData(0); for(let i=0;i<d.length;i++){ const t=i/sr; d[i]=(Math.sin(2*Math.PI*261.63*t)*.6+Math.sin(2*Math.PI*523.25*t)*.2*Math.exp(-t*3)+(Math.random()*2-1)*.3*Math.exp(-t*40))*Math.exp(-t*2); } set(b); };
  S.$('#tr',app).append(recB,demo);
  S.fileIn(S.$('#fi',app),b=>set(b),'Or drop an audio file here');
  const lb=S.h('<button class="btn">Loop</button>'); lb.onclick=()=>{loop=!loop;lb.classList.toggle('on',loop);};
  const rb=S.h('<button class="btn">Reverse</button>'); rb.onclick=()=>{ rev=!rev; rb.classList.toggle('on',rev); if(buf){ for(let c=0;c<buf.numberOfChannels;c++) buf.getChannelData(c).reverse(); draw(); } };
  S.$('#tr',app).append(lb,rb);
  S.$('#kn',app).append(S.slider({label:'Start',min:0,max:.95,step:.001,value:0,fmt:v=>Math.round(v*100)+'%',oninput:v=>{start=Math.min(v,end-.02);draw();}}),S.slider({label:'End',min:.05,max:1,step:.001,value:1,fmt:v=>Math.round(v*100)+'%',oninput:v=>{end=Math.max(v,start+.02);draw();}}),
    S.slider({label:'Release',min:.01,max:2,step:.01,value:.2,unit:'s',oninput:v=>rel=v}),S.slider({label:'Reverb',min:0,max:1,step:.01,value:.15,fmt:v=>Math.round(v*100)+'%',oninput:v=>bus.rev.value=v}));
  S.keyboard(S.$('#kb',app),{start:48,octaves:2,onDown:m=>{ if(!buf) return; const s=A.createBufferSource(), g=A.createGain(); s.buffer=buf; s.playbackRate.value=Math.pow(2,(m-base)/12); s.loop=loop; s.loopStart=start*buf.duration; s.loopEnd=end*buf.duration; s.connect(g); g.connect(bus);
      s.start(0,start*buf.duration,loop?undefined:(end-start)*buf.duration); vs[m]={s,g}; },
    onUp:m=>{ const v=vs[m]; if(!v) return; const t=S.now(); v.g.gain.setTargetAtTime(0,t,rel/4); v.s.stop(t+rel*2); delete vs[m]; }});
  demo.click();
});
