S.tool(app=>{
  const A=S.ac(), out=S.bus({rev:.15}), D=S.drums;
  const nz=(t,d,f,type='bandpass',q=1,v=.5,nt='white')=>{ const s=S.noiseSrc(nt,false), b=A.createBiquadFilter(), g=A.createGain(); s.buffer=S.noise(nt,4); b.type=type; b.frequency.value=f; b.Q.value=q; g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.001,t+d); s.connect(b); b.connect(g); g.connect(out); s.start(t); s.stop(t+d+.05); return {b,g}; };
  const tone=(t,f,d,type='sine',v=.3,f2)=>{ const o=A.createOscillator(), g=A.createGain(); o.type=type; o.frequency.setValueAtTime(f,t); if(f2) o.frequency.exponentialRampToValueAtTime(f2,t+d); g.gain.setValueAtTime(v,t); g.gain.setValueAtTime(v,t+d*.8); g.gain.exponentialRampToValueAtTime(.001,t+d); o.connect(g); g.connect(out); o.start(t); o.stop(t+d+.02); return o; };
  const SB={
    'Air horn':t=>{ [233,277,349,466].forEach(f=>{ const o=tone(t,f,1.2,'sawtooth',.08); }); },
    'Applause':t=>{ for(let i=0;i<120;i++) nz(t+Math.random()*2.5,.03,S.rand(1500,4000),'bandpass',1.5,S.rand(.1,.35)); },
    'Drum roll':t=>{ for(let i=0;i<36;i++) D.snare(t+i*.045,out,{vol:.2+i/50,decay:.08}); D.crash(t+36*.045,out); D.kick(t+36*.045,out); },
    'Rimshot':t=>{ D.snare(t,out); D.kick(t+.25,out); D.snare(t+.4,out); D.crash(t+.4,out,{vol:.7}); },
    'Sad trombone':t=>{ [[311,.45],[294,.45],[277,.45],[262,1.4]].reduce((tt,[f,d])=>{ const o=tone(tt,f,d,'sawtooth',.12); if(d>1){ const l=A.createOscillator(),lg=A.createGain(); l.frequency.value=6; lg.gain.value=8; l.connect(lg); lg.connect(o.frequency); l.start(tt); l.stop(tt+d); } return tt+d; },t); },
    'Ta-da':t=>{ [[60,.12],[64,.12],[67,.12],[72,.9]].reduce((tt,[m,d])=>{ [0,4,7].forEach(i=>tone(tt,S.mtof(m+(d>.5?i:0)),d,'square',.06)); return tt+d; },t); },
    'Crickets':t=>{ for(let k=0;k<12;k++) for(let j=0;j<3;j++) tone(t+k*.25+j*.05,4500,.03,'sine',.08); },
    'Ding':t=>S.V.bell(880,t,out,1.2),
    'Wrong':t=>{ tone(t,180,.3,'square',.15); tone(t+.32,140,.5,'square',.15); },
    'Correct':t=>{ tone(t,880,.1,'sine',.25); tone(t+.1,1320,.25,'sine',.25); },
    'Boing':t=>{ const o=tone(t,150,.6,'triangle',.4,400); const l=A.createOscillator(),lg=A.createGain(); l.frequency.value=18; lg.gain.value=60; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t+.6); },
    'Whoosh':t=>{ const n=nz(t,.8,400,'bandpass',2,.6,'pink'); n.b.frequency.exponentialRampToValueAtTime(4000,t+.4); n.b.frequency.exponentialRampToValueAtTime(300,t+.8); n.g.gain.setValueAtTime(0,t); n.g.gain.linearRampToValueAtTime(.6,t+.35); n.g.gain.exponentialRampToValueAtTime(.001,t+.8); },
    'Explosion':t=>{ const n=nz(t,2,1200,'lowpass',1,1.5,'brown'); n.b.frequency.exponentialRampToValueAtTime(60,t+2); D.kick(t,out,{pitch:.5,decay:1}); },
    'Laser':t=>tone(t,1800,.25,'sawtooth',.15,120),
    'Doorbell':t=>{ S.V.bell(659,t,out,.8); S.V.bell(523,t+.5,out,.8); },
    'Clock tick':t=>{ for(let i=0;i<4;i++) D.rim(t+i*.5,out,{vol:.8}); },
    'Heartbeat':t=>{ for(let i=0;i<3;i++){ D.kick(t+i*.8,out,{pitch:.5,vol:.9}); D.kick(t+i*.8+.25,out,{pitch:.45,vol:.6}); } },
    'Countdown':t=>{ [0,1,2].forEach(i=>tone(t+i,880,.15,'sine',.25)); tone(t+3,1760,.7,'sine',.3); },
    'Phone ring':t=>{ for(let i=0;i<2;i++) for(let k=0;k<20;k++){ tone(t+i*1.2+k*.05,1300,.025,'sine',.15); tone(t+i*1.2+k*.05+.025,1600,.025,'sine',.15); } },
    'Magic':t=>{ for(let i=0;i<14;i++) S.V.glock(S.mtof(72+[0,4,7,11,12,16,19][i%7]+12*Math.floor(i/7)),t+i*.05,out,.4); }
  };
  const cols=['#ff4f1a','#ffb21a','#ff3d7f','#7a6cff','#3dd6b0','#18b7ff','#c4e02a','#f5a65b','#9b5cff','#a8a59b'];
  const KEYS='1234567890qwertyuiop';
  app.innerHTML=`<div class="panel stack"><div class="pads" id="pd" style="grid-template-columns:repeat(auto-fill,minmax(130px,1fr))"></div><p class="hint">Keys 1–0 and Q–P · every sound is synthesized live, no samples</p></div>`;
  const pd=S.$('#pd',app); Object.keys(SB).forEach((n,i)=>pd.appendChild(S.h(`<div class="pad" data-n="${n}" style="--h:${cols[i%10]};aspect-ratio:auto;height:96px">${n}<small>${KEYS[i].toUpperCase()}</small></div>`)));
  const fire=p=>{ S.ac(); SB[p.dataset.n](S.now()+.01); p.classList.remove('hit'); void p.offsetWidth; p.classList.add('hit'); setTimeout(()=>p.classList.remove('hit'),150); };
  pd.addEventListener('pointerdown',e=>{ const p=e.target.closest('.pad'); if(p) fire(p); });
  addEventListener('keydown',e=>{ if(e.repeat) return; const i=KEYS.indexOf(e.key.toLowerCase()); if(i>=0&&pd.children[i]) fire(pd.children[i]); });
});
