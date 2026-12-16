S.tool(app=>{
  const A=S.ac(); const trem=A.createGain(), lf=A.createOscillator(), lg=A.createGain(), pan=A.createStereoPanner(), pg=A.createGain(); lf.frequency.value=0; lg.gain.value=0; lf.connect(lg); lg.connect(trem.gain); lf.connect(pg); pg.gain.value=0; pg.connect(pan.pan); lf.start(); trem.gain.value=.8; trem.connect(pan);
  const V=S.V; V.organDraw={.5:1,1:1,1.5:.5,2:.8,3:.4,4:.3,6:.15};
  const inst=S.instrument(app,{voice:(f,t,o)=>V.organ(f,t,trem),rev:.3,vol:1,
    presets:{'Gospel':()=>Object.assign(V.organDraw,{.5:1,1:1,1.5:.8,2:1,3:.6,4:.5,6:.3}),'Jazz':()=>Object.assign(V.organDraw,{.5:1,1:1,1.5:.9,2:0,3:0,4:0,6:0}),'Church':()=>Object.assign(V.organDraw,{.5:1,1:1,1.5:.3,2:1,3:.3,4:1,6:.6}),'Rock':()=>Object.assign(V.organDraw,{.5:.6,1:1,1.5:1,2:.8,3:.8,4:.4,6:.6})},
    controls:[S.seg([['0','Rotary off'],['0.8','Slow'],['6.5','Fast']],'0',v=>{ lf.frequency.setTargetAtTime(+v,S.now(),.6); lg.gain.value=+v?.25:0; pg.gain.value=+v?.6:0; })]});
  pan.connect(inst.out);
});
