S.tool(app=>{
  const A=S.ac(), out=S.bus({rev:.12});
  const drum=(f,dec,slap)=>(t)=>{ const o=A.createOscillator(), g=A.createGain(); o.frequency.setValueAtTime(f*1.6,t); o.frequency.exponentialRampToValueAtTime(f,t+.02); g.gain.setValueAtTime(.8,t); g.gain.exponentialRampToValueAtTime(.001,t+dec); o.connect(g); g.connect(out); o.start(t); o.stop(t+dec+.05);
    if(slap){ const n=S.noiseSrc('white',false), b=A.createBiquadFilter(), ng=A.createGain(); b.type='bandpass'; b.frequency.value=f*6; b.Q.value=2; ng.gain.setValueAtTime(.5,t); ng.gain.exponentialRampToValueAtTime(.001,t+.05); n.connect(b); b.connect(ng); ng.connect(out); n.start(t); n.stop(t+.06); } };
  const shaker=t=>{ const n=S.noiseSrc('white',false), b=A.createBiquadFilter(), g=A.createGain(); b.type='highpass'; b.frequency.value=6000; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.3,t+.03); g.gain.exponentialRampToValueAtTime(.001,t+.12); n.connect(b); b.connect(g); g.connect(out); n.start(t); n.stop(t+.15); };
  const P=[['Bongo hi','a',drum(420,.18)],['Bongo hi slap','s',drum(420,.08,1)],['Bongo lo','d',drum(300,.22)],['Bongo lo slap','f',drum(300,.09,1)],['Conga','g',drum(210,.35)],['Conga slap','h',drum(220,.12,1)],['Tumba','j',drum(150,.45)],['Tumba mute','k',drum(160,.08)],
    ['Shaker','l',shaker],['Clave',';',t=>S.voice(2500,t,{type:'sine',d:.06,vol:.4,out})],['Cowbell',"'",t=>S.drums.cow(t,out)],['Guiro','z',t=>{ for(let i=0;i<10;i++) S.drums.rim(t+i*.018,out,{vol:.3}); }]];
  const cols=['#f5a65b','#ff7a1a','#f5a65b','#ff7a1a','#c98b52','#ff4f1a','#8f5a2e','#a8a59b','#3dd6b0','#ffcc00','#18b7ff','#7a6cff'];
  app.innerHTML=`<div class="panel stack"><div class="pads" id="pd" style="grid-template-columns:repeat(auto-fill,minmax(120px,1fr))"></div><div class="row" id="tr"></div><p class="hint">Keys A → ' and Z · Groove plays a basic tumbao you can jam over</p></div>`;
  const pd=S.$('#pd',app); P.forEach(([n,k],i)=>pd.appendChild(S.h(`<div class="pad" data-i="${i}" style="--h:${cols[i]}">${n}<small>${k.toUpperCase()}</small></div>`)));
  const hit=(i,t=S.now())=>{ P[i][2](t); S.at(t,()=>{ const p=pd.children[i]; p.classList.remove('hit'); void p.offsetWidth; p.classList.add('hit'); setTimeout(()=>p.classList.remove('hit'),100); }); };
  pd.addEventListener('pointerdown',e=>{ const p=e.target.closest('.pad'); if(p){ S.ac(); hit(+p.dataset.i); } });
  addEventListener('keydown',e=>{ if(e.repeat) return; const i=P.findIndex(x=>x[1]===e.key.toLowerCase()); if(i>=0){ S.ac(); hit(i); } });
  const G={0:[9,6],2:[7],3:[4],4:[8],6:[5],7:[4],8:[9],10:[4,5],11:[7],12:[8],14:[4],15:[6]};
  const clock=S.clock({bpm:100,onStep:(s,t)=>{ (G[s]||[]).forEach(i=>hit(i,t)); if(s%2===0) hit(8,t); }});
  S.$('#tr',app).append(S.playBtn(on=>on?clock.start():clock.stop(),'Groove'),S.slider({label:'Tempo',min:70,max:140,step:1,value:100,unit:' bpm',oninput:v=>clock.bpm=v}));
});
