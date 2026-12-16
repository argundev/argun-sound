S.tool(app=>{
  const A=S.ac(); let carrier=200, beat=10, vol=.4, playing=false, nodes=null, bgVol=0;
  const STATES=[['2','Delta · 2 Hz','Deep sleep'],['6','Theta · 6 Hz','Meditation'],['10','Alpha · 10 Hz','Relaxed focus'],['16','Beta · 16 Hz','Alert thinking'],['40','Gamma · 40 Hz','Peak focus']];
  app.innerHTML=`<div class="panel stack"><div class="center" style="padding:10px 0 4px"><div style="position:relative;width:240px;height:240px"><canvas id="cv" style="width:240px;height:240px"></canvas><div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center"><b class="mono" id="bt" style="font-size:52px;letter-spacing:-.04em">10.0</b><span class="sub">Hz beat</span></div></div><p class="note" style="max-width:460px">🎧 Use headphones — each ear gets a slightly different tone, and your brain hears the difference as a pulse.</p></div>
  <div class="row" id="tr"></div><div class="pads" id="st" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))"></div><div class="cols" id="kn"></div></div>`;
  const start=()=>{ const t=S.now(), m=A.createChannelMerger(2), g=A.createGain(); g.gain.value=0; g.gain.setTargetAtTime(vol,t,.5);
    const l=A.createOscillator(), r=A.createOscillator(); l.frequency.value=carrier-beat/2; r.frequency.value=carrier+beat/2; l.connect(m,0,0); r.connect(m,0,1); m.connect(g);
    const n=S.noiseSrc('pink'), ng=A.createGain(), nf=A.createBiquadFilter(); nf.type='lowpass'; nf.frequency.value=1200; ng.gain.value=bgVol; n.connect(nf); nf.connect(ng); ng.connect(g); n.start();
    g.connect(S.out()); l.start(); r.start(); nodes={l,r,g,ng,n}; };
  const stop=()=>{ if(!nodes) return; const t=S.now(), n=nodes; n.g.gain.setTargetAtTime(0,t,.3); setTimeout(()=>{n.l.stop();n.r.stop();n.n.stop();},1500); nodes=null; };
  const upd=()=>{ S.$('#bt',app).textContent=(+beat).toFixed(1); if(nodes){ const t=S.now(); nodes.l.frequency.setTargetAtTime(carrier-beat/2,t,.1); nodes.r.frequency.setTargetAtTime(carrier+beat/2,t,.1);} };
  const pb=S.playBtn(on=>{playing=on; on?start():stop();});
  let tm; S.$('#tr',app).append(pb,S.seg([['0','∞'],['10','10m'],['20','20m'],['45','45m']],'0',v=>{clearTimeout(tm); if(+v) tm=setTimeout(()=>{if(playing)pb.click();},v*60000);}));
  const stEl=S.$('#st',app);
  STATES.forEach(([b,n,d])=>stEl.appendChild(S.h(`<div class="pad" data-b="${b}" style="aspect-ratio:auto;height:86px">${n.split(' · ')[0]}<small>${n.split(' · ')[1]} · ${d}</small></div>`)));
  stEl.onclick=e=>{ const p=e.target.closest('.pad'); if(!p) return; beat=+p.dataset.b; bs.set(beat); upd(); [...stEl.children].forEach(x=>x.style.borderColor=x===p?'var(--h)':''); if(!playing) pb.click(); };
  const bs=S.slider({label:'Beat',min:.5,max:45,step:.1,value:10,unit:' Hz',oninput:v=>{beat=v;upd();}});
  S.$('#kn',app).append(bs,S.slider({label:'Carrier',min:80,max:500,step:1,value:200,unit:' Hz',oninput:v=>{carrier=v;upd();}}),
    S.slider({label:'Volume',min:0,max:1,step:.01,value:.4,fmt:v=>Math.round(v*100)+'%',oninput:v=>{vol=v; nodes&&nodes.g.gain.setTargetAtTime(v,S.now(),.05);}}),
    S.slider({label:'Pink noise bed',min:0,max:1,step:.01,value:0,fmt:v=>v?Math.round(v*100)+'%':'off',oninput:v=>{bgVol=v; nodes&&(nodes.ng.gain.value=v);}}));
  const cv=S.$('#cv',app), ctx=S.canvas(cv,240);
  S.loop(t=>{ const W=240,H=240; ctx.clearRect(0,0,W,H); const ph=playing?(t/1000*beat)%1:0, pulse=playing?(.5+.5*Math.cos(ph*2*Math.PI)):0;
    ctx.strokeStyle=S.css('--line2'); ctx.lineWidth=2; ctx.beginPath(); ctx.arc(120,120,100,0,7); ctx.stroke();
    ctx.strokeStyle=S.css('--h'); ctx.lineWidth=6; ctx.globalAlpha=.25+pulse*.75; ctx.beginPath(); ctx.arc(120,120,100+pulse*10,0,7); ctx.stroke(); ctx.globalAlpha=1; });
});
