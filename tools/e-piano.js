S.tool(app=>{
  const A=S.ac(), tr=A.createGain(), lf=A.createOscillator(), lg=A.createGain(); lf.frequency.value=4; lg.gain.value=0; lf.connect(lg); lg.connect(tr.gain); tr.gain.value=1; lf.start();
  const inst=S.instrument(app,{voice:(f,t,o,v)=>S.V.ep(f,t,tr,v),rev:.25,delay:.12,
    controls:[S.slider({label:'Tremolo',min:0,max:.6,step:.01,value:0,fmt:v=>v?Math.round(v*100)+'%':S.t('off'),oninput:v=>lg.gain.value=v}),S.slider({label:'Trem speed',min:1,max:10,step:.1,value:4,unit:' Hz',oninput:v=>lf.frequency.value=v})]});
  tr.connect(inst.out);
});
