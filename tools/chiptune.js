S.tool(app=>{ const V=S.V; V.chipWave='square'; V.chipArp=false;
  const ab=S.h('<button class="btn">Arpeggio</button>'); ab.onclick=()=>{V.chipArp=!V.chipArp;ab.classList.toggle('on',V.chipArp);};
  S.instrument(app,{voice:(f,t,o)=>V.chip(f,t,o),rev:.05,delay:.2,start:60,extra:[S.seg([['square','Square'],['triangle','Triangle'],['sawtooth','Saw']],'square',v=>V.chipWave=v),ab]}); });
