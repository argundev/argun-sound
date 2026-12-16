S.tool(app=>{
  const A=S.ac(); let car=220, rate=10, vol=.3, duty=.5, nodes=null;
  app.innerHTML=`<div class="panel stack"><div class="center"><div class="readout" id="rd">10.0</div><span class="lbl">pulses per second</span><canvas id="cv" style="width:100%;height:80px"></canvas></div><div class="row" id="tr"></div><div class="pads" id="st" style="grid-template-columns:repeat(auto-fill,minmax(140px,1fr))"></div><div class="cols" id="kn"></div><p class="note">Isochronic tones pulse on and off, so unlike binaural beats they work without headphones.</p></div>`;
  const shape=()=>{ const n=2048, re=new Float32Array(n), im=new Float32Array(n); for(let k=1;k<n;k++) im[k]=0; const N=4096, s=new Float32Array(N); for(let i=0;i<N;i++){ const p=i/N; s[i]=p<duty?Math.pow(Math.sin(Math.PI*p/duty),2):0; } return s; };
  const start=()=>{ const t=S.now(), o=A.createOscillator(), g=A.createGain(), m=A.createGain(), out=A.createGain(); o.frequency.value=car; m.gain.value=0; out.gain.value=0; out.gain.setTargetAtTime(vol,t,.3);
    const lf=A.createBufferSource(); const buf=A.createBuffer(1,4096,A.sampleRate); buf.getChannelData(0).set(shape()); lf.buffer=buf; lf.loop=true; lf.playbackRate.value=rate*4096/A.sampleRate; lf.connect(m.gain); o.connect(m); m.connect(out); out.connect(S.out()); o.start(); lf.start(); nodes={o,lf,out}; };
  const stop=()=>{ if(!nodes) return; const n=nodes; n.out.gain.setTargetAtTime(0,S.now(),.2); setTimeout(()=>{n.o.stop();n.lf.stop();},1000); nodes=null; };
  const upd=()=>{ S.$('#rd',app).textContent=(+rate).toFixed(1); if(nodes){ nodes.o.frequency.setTargetAtTime(car,S.now(),.05); nodes.lf.playbackRate.value=rate*4096/A.sampleRate; } };
  const pb=S.playBtn(on=>on?start():stop());
  let tm; S.$('#tr',app).append(pb,S.seg([['0','∞'],['10','10m'],['20','20m'],['45','45m']],'0',v=>{ clearTimeout(tm); if(+v) tm=setTimeout(()=>pb.state&&pb.click(),v*60000); }));
  const rs=S.slider({label:'Pulse rate',min:1,max:40,step:.1,value:10,unit:' Hz',oninput:v=>{rate=v;upd();}});
  [['2','Delta','Sleep'],['6','Theta','Meditate'],['10','Alpha','Relax'],['15','Beta','Focus'],['40','Gamma','Peak']].forEach(([r,n,d])=>{ const p=S.h(`<div class="pad" style="aspect-ratio:auto;height:80px">${n}<small>${r} Hz · ${d}</small></div>`); p.onclick=()=>{ rate=+r; rs.set(rate); upd(); if(!pb.state) pb.click(); }; S.$('#st',app).appendChild(p); });
  S.$('#kn',app).append(rs,S.slider({label:'Tone',min:100,max:600,step:1,value:220,unit:' Hz',oninput:v=>{car=v;upd();}}),S.slider({label:'Volume',min:0,max:1,step:.01,value:.3,fmt:v=>Math.round(v*100)+'%',oninput:v=>{vol=v; nodes&&nodes.out.gain.setTargetAtTime(v,S.now(),.05);}}));
  const cv=S.$('#cv',app), ctx=S.canvas(cv,80);
  S.loop(t=>{ const W=cv.W,H=cv.H; ctx.clearRect(0,0,W,H); ctx.strokeStyle=S.css('--h'); ctx.lineWidth=2; ctx.beginPath(); const off=nodes?t/1000*rate:0; for(let x=0;x<W;x++){ const p=((x/W*4+off)%1+1)%1, v=p<duty?Math.pow(Math.sin(Math.PI*p/duty),2):0; const y=H-6-v*(H-12); x?ctx.lineTo(x,y):ctx.moveTo(x,y);} ctx.stroke(); });
});
