S.tool(app=>{
  const SC={'D Kurd':[50,57,58,60,62,64,65,67,69],'C Major':[48,55,60,62,64,65,67,69,71],'Celtic':[50,57,60,62,64,65,69,72,74],'Hijaz':[50,57,58,61,62,64,65,67,69],'Pygmy':[53,56,58,60,63,65,67,68,72]};
  const sg=S.seg(Object.keys(SC),'D Kurd',k=>{ S.$$('[data-m]',app).forEach((p,i)=>{ p.dataset.m=SC[k][i]; p.firstChild.nodeValue=S.nname(SC[k][i]); }); });
  S.instrument(app,{voice:(f,t,o,v)=>S.V.handpan(f,t,o,v),rev:.45,layout:'circle',notes:SC['D Kurd'],sustain:false,hint:'Tap the tone fields · keys A S D F G H J K L',extra:[sg]});
});
