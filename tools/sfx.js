S.tool(app=>{
  const R=S.rand;
  const P={
    Coin:()=>({w:'square',f:R(700,1100),f2:0,jump:R(1.3,1.6),jt:R(.04,.09),d:R(.2,.4),sl:0,vib:0,noise:0}),
    Laser:()=>({w:S.pick(['square','sawtooth']),f:R(800,1800),f2:R(80,300),d:R(.1,.3),sl:1,vib:0,noise:0}),
    Jump:()=>({w:'square',f:R(150,300),f2:R(500,900),d:R(.15,.3),sl:1,vib:0,noise:0}),
    Explosion:()=>({w:'none',f:0,d:R(.5,1.2),noise:1,nf:R(400,1500),nf2:60}),
    Hit:()=>({w:'sawtooth',f:R(200,500),f2:R(40,100),d:R(.08,.18),sl:1,noise:.5,nf:R(1000,3000),nf2:200}),
    Powerup:()=>({w:S.pick(['square','triangle']),f:R(200,400),f2:R(800,1600),d:R(.4,.7),sl:1,vib:R(10,20),arp:true}),
    Blip:()=>({w:S.pick(['square','sine','triangle']),f:R(400,1200),f2:0,d:R(.05,.12),sl:0,vib:0}),
    Alarm:()=>({w:'square',f:R(500,900),f2:0,d:R(.6,1),sl:0,vib:R(6,12),vd:R(.2,.4)}),
    Random:()=>({w:S.pick(['square','sawtooth','triangle','sine']),f:R(100,1800),f2:R(50,1800),d:R(.05,.8),sl:Math.random()<.6?1:0,vib:Math.random()<.3?R(4,30):0,noise:Math.random()<.25?R(.2,1):0,nf:R(200,4000),nf2:R(50,2000),jump:Math.random()<.3?R(1.2,2):0,jt:R(.03,.15)})
  };
  let cur=P.Coin(), vol=.5, crush=true, hist=[];
  const A=S.ac();
  const crushCurve=()=>{ const n=1024,c=new Float32Array(n),st=8; for(let i=0;i<n;i++){ const x=i*2/n-1; c[i]=Math.round(x*st)/st; } return c; };
  const play=(p=cur)=>{ const A=S.ac(), t=A.currentTime, g=A.createGain(), sh=A.createWaveShaper(); sh.curve=crush?crushCurve():null;
    g.gain.setValueAtTime(vol,t); g.gain.setValueAtTime(vol,t+p.d*.6); g.gain.exponentialRampToValueAtTime(.001,t+p.d); sh.connect(g); g.connect(S.out());
    if(p.w&&p.w!=='none'){ const o=A.createOscillator(); o.type=p.w; o.frequency.setValueAtTime(p.f,t);
      if(p.sl&&p.f2) o.frequency.exponentialRampToValueAtTime(Math.max(30,p.f2),t+p.d);
      if(p.jump) o.frequency.setValueAtTime(p.f*p.jump,t+p.jt);
      if(p.arp){ for(let i=1;i<6;i++) o.frequency.setValueAtTime(p.f*(1+i*.25),t+i*p.d/6); }
      if(p.vib){ const l=A.createOscillator(),lg=A.createGain(); l.frequency.value=p.vib; lg.gain.value=p.f*(p.vd||.08); l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t+p.d); }
      const og=A.createGain(); og.gain.value=.5; o.connect(og); og.connect(sh); o.start(t); o.stop(t+p.d+.02); }
    if(p.noise){ const n=S.noiseSrc('white',false), f=A.createBiquadFilter(), ng=A.createGain(); f.type='lowpass'; f.frequency.setValueAtTime(p.nf,t); f.frequency.exponentialRampToValueAtTime(Math.max(40,p.nf2||100),t+p.d); ng.gain.value=p.noise; n.connect(f); f.connect(ng); ng.connect(sh); n.start(t); n.stop(t+p.d+.02); }
    flash(); };
  app.innerHTML=`<div class="panel stack"><div class="pads" id="pads" style="grid-template-columns:repeat(auto-fill,minmax(120px,1fr))"></div><div class="row" id="tr"></div><div id="hs" class="row"></div><p class="hint">Click a category to generate a new random sound. Space replays. Download saves a WAV.</p></div>`;
  const pads=S.$('#pads',app), cols=['#ffcc00','#ff3d7f','#3dd6b0','#ff4f1a','#a8a59b','#7a6cff','#18b7ff','#ff7a1a','#c4e02a'];
  Object.keys(P).forEach((k,i)=>pads.appendChild(S.h(`<div class="pad" data-k="${k}" style="--h:${cols[i]};aspect-ratio:auto;height:90px">${k}<small>generate</small></div>`)));
  let lastPad;
  const flash=()=>{ if(!lastPad) return; lastPad.classList.remove('hit'); void lastPad.offsetWidth; lastPad.classList.add('hit'); setTimeout(()=>lastPad.classList.remove('hit'),120); };
  pads.addEventListener('pointerdown',e=>{ const p=e.target.closest('.pad'); if(!p) return; lastPad=p; cur=P[p.dataset.k](); cur.k=p.dataset.k; play(); addHist(cur); });
  const hs=S.$('#hs',app);
  const addHist=p=>{ hist.unshift(p); hist=hist.slice(0,10); hs.innerHTML='<span class="lbl">History</span>'+hist.map((h,i)=>`<button class="btn sm" data-i="${i}">${h.k} ${i+1}</button>`).join(''); };
  hs.onclick=e=>{ const b=e.target.closest('button'); if(b){ cur=hist[+b.dataset.i]; play(); } };
  const tr=S.$('#tr',app);
  const rp=S.h(`<button class="btn pri">${S.ICON.play} Replay</button>`); rp.onclick=()=>play();
  const cb=S.h('<button class="btn on">8-bit crush</button>'); cb.onclick=()=>{crush=!crush;cb.classList.toggle('on',crush);};
  const dl=S.h(`<button class="btn">${S.ICON.dl} Download WAV</button>`);
  dl.onclick=async()=>{ const sr=44100, O=new OfflineAudioContext(1,Math.ceil(sr*(cur.d+.1)),sr); const real=S.ac; const realOut=S.out; S.ac=()=>O; S.out=()=>O.destination;
    const savedNoise=S.noiseSrc; S.noiseSrc=()=>{ const s=O.createBufferSource(); const b=O.createBuffer(1,sr*2,sr); const d=b.getChannelData(0); for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1; s.buffer=b; return s; };
    try{ play(); } finally { S.ac=real; S.out=realOut; S.noiseSrc=savedNoise; }
    const buf=await O.startRendering(); S.download(S.wav(buf),`sfx-${(cur.k||'sound').toLowerCase()}.wav`); };
  tr.append(rp,cb,dl,S.slider({label:'Volume',min:0,max:1,step:.01,value:.5,fmt:v=>Math.round(v*100)+'%',oninput:v=>vol=v}));
  addEventListener('keydown',e=>{ if(e.code==='Space'&&e.target===document.body){e.preventDefault();play();} });
});
