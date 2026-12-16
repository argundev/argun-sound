S.tool(app=>{
  const A=S.ac(); let root=38, mood='dorian', playing=false, layers=[], evolve=null;
  const master=A.createGain(); master.gain.value=0; const flt=A.createBiquadFilter(); flt.type='lowpass'; flt.frequency.value=1200; flt.Q.value=2;
  const rev=S.reverb(5,2.5), wet=A.createGain(); wet.gain.value=.6; flt.connect(master); flt.connect(rev); rev.connect(wet); wet.connect(master); master.connect(S.out());
  const ana=A.createAnalyser(); master.connect(ana);
  const fl=A.createOscillator(), flg=A.createGain(); fl.frequency.value=.05; flg.gain.value=600; fl.connect(flg); flg.connect(flt.frequency); fl.start();
  const MOODS={dorian:[0,7,12,14,19,22],minor:[0,7,12,15,19,24],major:[0,7,12,16,19,24],sus:[0,7,12,14,17,24],dark:[0,1,7,12,13,19],fifths:[0,7,12,19,24,31]};
  const build=()=>{ layers.forEach(l=>{l.g.gain.setTargetAtTime(0,S.now(),1.5); setTimeout(()=>l.os.forEach(o=>o.stop()),6000);}); layers=[];
    MOODS[mood].forEach((iv,i)=>{ const g=A.createGain(), pan=A.createStereoPanner(); pan.pan.value=(i%2?1:-1)*S.rand(.2,.8); g.gain.value=0; g.gain.setTargetAtTime(.09/(1+i*.3),S.now(),2);
      const os=[-6,6].map(dt=>{ const o=A.createOscillator(); o.type=i===0?'sawtooth':S.pick(['sawtooth','triangle','sine']); o.frequency.value=S.mtof(root+iv); o.detune.value=dt+S.rand(-3,3); o.connect(g); o.start(); return o; });
      const l=A.createOscillator(), lg=A.createGain(); l.frequency.value=S.rand(.02,.12); lg.gain.value=.05; l.connect(lg); lg.connect(g.gain); l.start(); os.push(l);
      g.connect(pan); pan.connect(flt); layers.push({g,os,iv}); }); };
  app.innerHTML=`<div class="panel stack"><canvas class="viz" id="cv" style="height:220px"></canvas><div class="row" id="tr"></div><div class="row" id="md"></div><div class="cols" id="kn"></div></div>`;
  const pb=S.playBtn(on=>{ playing=on; if(on){ build(); master.gain.setTargetAtTime(.8,S.now(),2); evolve=setInterval(()=>{ if(Math.random()<.4){ const l=S.pick(layers.slice(1)); if(l) l.g.gain.setTargetAtTime(S.rand(0,.1),S.now(),4);} },4000); } else { master.gain.setTargetAtTime(0,S.now(),1); clearInterval(evolve); setTimeout(()=>{ if(!playing){ layers.forEach(l=>l.os.forEach(o=>o.stop())); layers=[]; } },4000); } });
  S.$('#tr',app).append(pb,S.slider({label:'Root',min:26,max:50,step:1,value:38,fmt:v=>S.nname(+v),oninput:v=>{root=v; layers.forEach(l=>l.os.slice(0,2).forEach(o=>o.frequency.setTargetAtTime(S.mtof(v+l.iv),S.now(),.8)));}}));
  S.$('#md',app).append(S.seg(Object.keys(MOODS).map(k=>[k,k[0].toUpperCase()+k.slice(1)]),'dorian',v=>{mood=v; if(playing) build();}));
  S.$('#kn',app).append(S.slider({label:'Brightness',min:200,max:5000,step:1,value:1200,unit:' Hz',oninput:v=>flt.frequency.setTargetAtTime(v,S.now(),.3)}),
    S.slider({label:'Movement',min:0,max:2000,step:1,value:600,oninput:v=>flg.gain.value=v}),
    S.slider({label:'Space',min:0,max:1.5,step:.01,value:.6,fmt:v=>Math.round(v*100)+'%',oninput:v=>wet.gain.value=v}),
    S.slider({label:'Volume',min:0,max:1.2,step:.01,value:.8,fmt:v=>Math.round(v*100)+'%',oninput:v=>{ if(playing) master.gain.setTargetAtTime(v,S.now(),.1);}}));
  const cv=S.$('#cv',app), ctx=S.canvas(cv,220), d=new Float32Array(2048);
  S.loop(t=>{ const W=cv.W,H=cv.H; ctx.fillStyle=S.css('--bg2'); ctx.globalAlpha=.12; ctx.fillRect(0,0,W,H); ctx.globalAlpha=1; ana.getFloatTimeDomainData(d);
    ctx.strokeStyle=S.css('--h'); ctx.lineWidth=1.5; ctx.beginPath(); for(let i=0;i<d.length;i+=4){ const a=i/d.length*Math.PI*2+t/9000, r=H*.3+d[i]*H*.6; const x=W/2+Math.cos(a)*r*1.6, y=H/2+Math.sin(a)*r; i?ctx.lineTo(x,y):ctx.moveTo(x,y);} ctx.closePath(); ctx.stroke(); });
});
