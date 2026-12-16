(function(){
/* ===== voices ===== */
const V = S.V = {};
const A = () => S.ac();
const env = (g,t,{a=.005,peak=.3,dec=1,sus=0}={}) => { g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(peak,t+a); g.gain.setTargetAtTime(peak*sus+0.0001,t+a,dec/3); };
const rel = (g,os,t,r=.15) => { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(Math.max(g.gain.value,0.0001),t); g.gain.setTargetAtTime(0.0001,t,r/3); os.forEach(o=>{try{o.stop(t+r*2+.05)}catch(e){}}); };
const osc = (type,f,t,dest,gain=1,detune=0) => { const o=A().createOscillator(), g=A().createGain(); o.type=type; o.frequency.value=f; o.detune.value=detune; g.gain.value=gain; o.connect(g); g.connect(dest); o.start(t); return o; };

// partial-based mallet / bell
V.partials = (parts,{a=.002,dec=1.5,vol=.3,bend=0}={}) => (f,t,out,vel=1) => {
  const ac=A(), g=ac.createGain(); g.gain.value=vol*vel; g.connect(out); const os=[];
  parts.forEach(([m,v,d])=>{ const o=ac.createOscillator(), og=ac.createGain(); o.frequency.setValueAtTime(f*m*(bend?1+bend:1),t); if(bend) o.frequency.exponentialRampToValueAtTime(f*m,t+.05);
    og.gain.setValueAtTime(0,t); og.gain.linearRampToValueAtTime(v,t+a); og.gain.exponentialRampToValueAtTime(.0001,t+dec*d); o.connect(og); og.connect(g); o.start(t); o.stop(t+dec*d+.05); os.push(o); });
  return {stop:()=>{}}; };
V.marimba = V.partials([[1,1,1],[4,.25,.15],[9.9,.06,.05]],{dec:1.2,vol:.45});
V.xylophone = V.partials([[1,1,.6],[3,.35,.25],[6.27,.15,.1]],{dec:.9,vol:.35});
V.glock = V.partials([[1,1,1],[2.76,.4,.5],[5.4,.2,.25],[8.93,.1,.12]],{dec:2.8,vol:.25});
V.bell = V.partials([[.5,.6,1.4],[1,1,1],[1.19,.4,.9],[1.56,.3,.6],[2,.35,.5],[2.51,.2,.4],[3.01,.12,.25]],{dec:6,vol:.2});
V.steel = V.partials([[1,1,1],[2,.5,.6],[3,.25,.3],[4.07,.15,.2]],{dec:1.1,vol:.3,bend:.03});
V.handpan = V.partials([[1,1,1],[2,.35,.7],[3,.15,.4],[.5,.2,.8]],{a:.008,dec:3.2,vol:.38,bend:.015});

// Karplus-Strong pluck
const ksCache = {};
V.pluck = (opt={}) => (f,t,out,vel=1) => {
  const ac=A(), sr=ac.sampleRate, dec=opt.decay||.996, bright=opt.bright??.5, dur=opt.dur||3, key=f.toFixed(2)+dec+bright;
  let buf=ksCache[key];
  if(!buf){ const N=Math.round(sr/f), len=Math.floor(sr*dur); buf=ac.createBuffer(1,len,sr); const d=buf.getChannelData(0);
    for(let i=0;i<N;i++) d[i]=Math.random()*2-1;
    let lp=0; for(let i=0;i<N;i++){ lp=lp+(d[i]-lp)*(.2+bright*.8); d[i]=lp; }
    for(let i=N;i<len;i++) d[i]=dec*(.5*(d[i-N]+d[i-N-1]||0));
    ksCache[key]=buf; }
  const s=ac.createBufferSource(), g=ac.createGain(); s.buffer=buf; g.gain.value=(opt.vol||.5)*vel; s.connect(g); g.connect(out); s.start(t);
  return {stop:(tt=S.now())=>rel(g,[s],tt,opt.release||.12)}; };

// sustained voices (held until stop)
V.organ = (f,t,out) => { const ac=A(), g=ac.createGain(); env(g,t,{a:.01,peak:.16,sus:1,dec:.1}); const dest=V._organTrem?V._organTrem(g):g; g.connect(out);
  const os=[[.5,.6],[1,1],[1.5,.4],[2,.7],[3,.35],[4,.3],[6,.15]].map(([m,v])=>osc('sine',f*m,t,g,v*(V.organDraw?V.organDraw[m]??1:1)));
  const ck=osc('square',f*8,t,g,.05); ck.stop(t+.02); return {stop:tt=>rel(g,os,tt,.06)}; };
V.ep = (f,t,out,vel=1) => { const ac=A(), g=ac.createGain(), c=ac.createOscillator(), m=ac.createOscillator(), mg=ac.createGain(), m2=ac.createOscillator(), m2g=ac.createGain();
  c.frequency.value=f; m.frequency.value=f; m2.frequency.value=f*14; mg.gain.setValueAtTime(f*2.2*vel,t); mg.gain.exponentialRampToValueAtTime(f*.15,t+1.2); m2g.gain.setValueAtTime(f*.8,t); m2g.gain.exponentialRampToValueAtTime(1,t+.1);
  m.connect(mg); mg.connect(c.frequency); m2.connect(m2g); m2g.connect(c.frequency); c.connect(g); g.connect(out); env(g,t,{a:.003,peak:.32*vel,sus:.0,dec:3.5}); [c,m,m2].forEach(o=>o.start(t));
  return {stop:tt=>rel(g,[c,m,m2],tt,.25)}; };
V.strings = (f,t,out) => { const ac=A(), g=ac.createGain(), fl=ac.createBiquadFilter(); fl.type='lowpass'; fl.frequency.value=Math.min(9000,f*6); fl.connect(g); g.connect(out); env(g,t,{a:.35,peak:.09,sus:.85,dec:.6});
  const vib=ac.createOscillator(), vg=ac.createGain(); vib.frequency.value=5.2; vg.gain.value=7; vib.connect(vg); vib.start(t);
  const os=[-12,-4,5,11].map(d=>{ const o=osc('sawtooth',f,t,fl,.5,d); vg.connect(o.detune); return o; }); os.push(vib); return {stop:tt=>rel(g,os,tt,.8)}; };
V.flute = (f,t,out) => { const ac=A(), g=ac.createGain(); g.connect(out); env(g,t,{a:.08,peak:.22,sus:.8,dec:.3});
  const vib=ac.createOscillator(), vg=ac.createGain(); vib.frequency.value=5; vg.gain.value=f*.006; vib.connect(vg); vib.start(t+.25);
  const o=osc('sine',f,t,g,1); const o2=osc('sine',f*2,t,g,.12); const o3=osc('triangle',f*3,t,g,.03); vg.connect(o.frequency);
  const n=S.noiseSrc('white'), nf=ac.createBiquadFilter(), ng=ac.createGain(); nf.type='bandpass'; nf.frequency.value=f*2; nf.Q.value=2; ng.gain.value=.12; n.connect(nf); nf.connect(ng); ng.connect(g); n.start(t);
  return {stop:tt=>rel(g,[o,o2,o3,vib,n],tt,.12)}; };
V.chip = (f,t,out) => { const ac=A(), g=ac.createGain(); g.connect(out); env(g,t,{a:.002,peak:.11,sus:.7,dec:.2}); const o=osc(V.chipWave||'square',f,t,g,1);
  if(V.chipArp){ const st=[1,1.26,1.5,2]; for(let i=0;i<64;i++) o.frequency.setValueAtTime(f*st[i%4],t+i*.05); }
  return {stop:tt=>rel(g,[o],tt,.03)}; };
V.bass = (f,t,out) => { const ac=A(), g=ac.createGain(), fl=ac.createBiquadFilter(); fl.type='lowpass'; fl.Q.value=6; fl.frequency.setValueAtTime(f*14,t); fl.frequency.setTargetAtTime(f*2.5,t,.08); fl.connect(g); g.connect(out); env(g,t,{a:.004,peak:.3,sus:.6,dec:.3});
  const os=[osc('sawtooth',f,t,fl,.6),osc('square',f/2,t,fl,.4,4),osc('sine',f/2,t,g,.6)]; return {stop:tt=>rel(g,os,tt,.08)}; };
const VOW={a:[800,1150,2900],e:[400,1600,2700],i:[270,2140,2950],o:[450,800,2830],u:[325,700,2530]};
V.vowel='a';
V.choir = (f,t,out) => { const ac=A(), g=ac.createGain(); g.connect(out); env(g,t,{a:.25,peak:.5,sus:.85,dec:.5});
  const src=ac.createGain(); const vib=ac.createOscillator(), vg=ac.createGain(); vib.frequency.value=5.5; vg.gain.value=12; vib.connect(vg); vib.start(t);
  const os=[-9,0,8].map(d=>{ const o=osc('sawtooth',f,t,src,.33,d); vg.connect(o.detune); return o; }); os.push(vib);
  VOW[V.vowel].forEach((ff,i)=>{ const b=ac.createBiquadFilter(); b.type='bandpass'; b.frequency.value=ff; b.Q.value=12; const bg=ac.createGain(); bg.gain.value=[1,.6,.3][i]; src.connect(b); b.connect(bg); bg.connect(g); });
  return {stop:tt=>rel(g,os,tt,.5)}; };

/* ===== instrument page ===== */
S.instrument = (app, cfg) => {
  const ac=A(), bus=S.bus({rev:cfg.rev??.25, delay:cfg.delay||0}), outG=ac.createGain(); outG.gain.value=cfg.vol||1; outG.connect(bus);
  let voice=cfg.voice, sustain=false, oct=0; const vs={}, sus=new Set();
  app.innerHTML=`<div class="panel stack"><div class="row" id="ir"></div><div id="ik"></div><div class="cols" id="ic"></div><p class="hint">${cfg.hint||'Keys A W S E D F T G Y H U J K · Z / X octave · Shift = sustain'}</p></div>`;
  const on=(m,vel=1)=>{ const t=S.now(); if(vs[m]) vs[m].stop(t); vs[m]=voice(S.mtof(m+oct*12),t,outG,vel)||{stop:()=>{}}; };
  const off=m=>{ if(sustain){ sus.add(m); return; } if(vs[m]){ vs[m].stop(S.now()); delete vs[m]; } };
  const host=S.$('#ik',app); let kb;
  if(cfg.layout==='circle'){ kb=S.circlePads(host,cfg.notes,on,off); }
  else if(cfg.layout==='pads'){ kb=S.notePads(host,cfg.notes,on,off,cfg.labels); }
  else { kb=S.keyboard(host,{start:cfg.start||48,octaves:cfg.octaves||(innerWidth<700?2:3),onDown:on,onUp:off}); }
  const ir=S.$('#ir',app);
  if(cfg.presets){ const ps=S.seg(Object.keys(cfg.presets).map(k=>[k,S.t(k)]),Object.keys(cfg.presets)[0],k=>{ cfg.presets[k](); }); ir.append(ps); cfg.presets[Object.keys(cfg.presets)[0]](); }
  if(cfg.sustain!==false){ const pd=S.h('<button class="btn">Sustain</button>'); const setS=v=>{ sustain=v; pd.classList.toggle('on',v); if(!v){ sus.forEach(m=>{ if(vs[m]&&!(kb.held&&kb.held.has(m))){ vs[m].stop(S.now()); delete vs[m]; } }); sus.clear(); } };
    pd.onclick=()=>setS(!sustain); addEventListener('keydown',e=>{ if(e.key==='Shift') setS(true); }); addEventListener('keyup',e=>{ if(e.key==='Shift') setS(false); }); ir.append(pd); }
  (cfg.extra||[]).forEach(el=>ir.append(el));
  const ic=S.$('#ic',app);
  (cfg.controls||[]).forEach(c=>ic.append(c));
  ic.append(S.slider({label:'Reverb',min:0,max:1.2,step:.01,value:cfg.rev??.25,fmt:v=>Math.round(v*100)+'%',oninput:v=>bus.rev.value=v}),
    S.slider({label:'Volume',min:0,max:1.5,step:.01,value:cfg.vol||1,fmt:v=>Math.round(v*100)+'%',oninput:v=>outG.gain.value=v}));
  if(cfg.layout&&cfg.layout!=='keys') ic.append(S.slider({label:'Transpose',min:-12,max:12,step:1,value:0,fmt:v=>(v>0?'+':'')+v,oninput:v=>oct=v/12}));
  return {on,off,bus,out:outG,setVoice:v=>voice=v};
};
S.notePads = (host, notes, on, off, labels) => {
  const KEYS='asdfghjkl;qwertyuiop'; const el=S.h(`<div class="pads" style="grid-template-columns:repeat(${Math.min(notes.length,innerWidth<700?4:8)},1fr)"></div>`); host.appendChild(el);
  notes.forEach((m,i)=>el.appendChild(S.h(`<div class="pad" data-m="${m}" data-i="${i}" style="aspect-ratio:1/1.1">${labels?labels[i]:S.nname(m)}<small>${(KEYS[i]||'').toUpperCase()}</small></div>`)));
  const held=new Set(); const dn=(i)=>{ const p=el.children[i]; if(!p||held.has(i)) return; held.add(i); p.classList.add('hit'); on(+p.dataset.m); }, up=i=>{ if(!held.has(i)) return; held.delete(i); el.children[i].classList.remove('hit'); off(+el.children[i].dataset.m); };
  el.addEventListener('pointerdown',e=>{ const p=e.target.closest('.pad'); if(!p) return; S.ac(); const i=+p.dataset.i; dn(i); const u=()=>{up(i);removeEventListener('pointerup',u);}; addEventListener('pointerup',u); });
  addEventListener('keydown',e=>{ if(e.repeat||/INPUT|TEXTAREA/.test(document.activeElement.tagName)) return; const i=KEYS.indexOf(e.key.toLowerCase()); if(i>=0&&i<notes.length){S.ac();dn(i);} });
  addEventListener('keyup',e=>{ const i=KEYS.indexOf(e.key.toLowerCase()); if(i>=0) up(i); });
  return {el,held:new Set()};
};
S.circlePads = (host, notes, on, off) => {
  const el=S.h('<div style="position:relative;width:min(440px,100%);aspect-ratio:1;margin:0 auto;border-radius:50%;background:radial-gradient(circle at 40% 35%,color-mix(in oklab,var(--fg) 14%,var(--bg)),var(--bg2));border:1px solid var(--line2);touch-action:none"></div>'); host.appendChild(el);
  const KEYS='asdfghjkl'; const n=notes.length-1;
  notes.forEach((m,i)=>{ const c=i===0, ang=(i-1)/n*Math.PI*2-Math.PI/2, r=c?0:36, x=50+Math.cos(ang)*r, y=50+Math.sin(ang)*r, sz=c?28:18;
    el.appendChild(S.h(`<div class="pad" data-m="${m}" data-i="${i}" style="position:absolute;left:${x-sz/2}%;top:${y-sz/2}%;width:${sz}%;height:${sz}%;aspect-ratio:auto;border-radius:50%;align-items:center;justify-content:center;padding:0;background:var(--bg)">${S.nname(m)}<small>${KEYS[i].toUpperCase()}</small></div>`)); });
  const hit=i=>{ const p=el.children[i]; S.ac(); on(+p.dataset.m); p.classList.remove('hit'); void p.offsetWidth; p.classList.add('hit'); setTimeout(()=>p.classList.remove('hit'),150); };
  el.addEventListener('pointerdown',e=>{ const p=e.target.closest('.pad'); if(p) hit(+p.dataset.i); });
  addEventListener('keydown',e=>{ if(e.repeat) return; const i=KEYS.indexOf(e.key.toLowerCase()); if(i>=0&&i<notes.length) hit(i); });
  return {el,held:new Set()};
};

/* ===== ambient channels ===== */
S.ambChannels = () => {
  const ac=A();
  const bf=(type,f,q=1)=>{const b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;return b;};
  const lfo=(rate,amt,param,base)=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=rate;g.gain.value=amt;o.connect(g);g.connect(param);if(base!=null)param.value=base;o.start();return o;};
  const click=(g,t,f,q,v,d,type='white')=>{ const s=S.noiseSrc(type,false), b=bf('bandpass',f,q), e=ac.createGain(); e.gain.setValueAtTime(v,t); e.gain.exponentialRampToValueAtTime(.001,t+d); s.connect(b);b.connect(e);e.connect(g); s.start(t); s.stop(t+d+.02); };
  return {
    rain:{n:'Rain',i:'🌧',build(g){ const n=S.noiseSrc('pink'),h=bf('highpass',500),l=bf('lowpass',9000); n.connect(h);h.connect(l);l.connect(g); n.start(); this.ev=()=>{ for(let k=0;k<6;k++) click(g,S.now()+Math.random()*.2,S.rand(2000,7000),8,S.rand(.05,.25),.03); }; this.rate=200; }},
    heavyrain:{n:'Downpour',i:'☔',build(g){ const n=S.noiseSrc('white'),l=bf('lowpass',5000),e=ac.createGain(); e.gain.value=.5; n.connect(l);l.connect(e);e.connect(g); n.start(); const b=S.noiseSrc('brown'),bl=bf('lowpass',300); b.connect(bl); bl.connect(g); b.start(); lfo(.15,.15,e.gain,.5); }},
    roof:{n:'Rain on roof',i:'🏠',build(g){ const n=S.noiseSrc('brown'),l=bf('lowpass',900); n.connect(l);l.connect(g); n.start(); this.ev=()=>{ for(let k=0;k<4;k++) click(g,S.now()+Math.random()*.15,S.rand(600,1800),4,S.rand(.2,.6),.05); }; this.rate=120; }},
    thunder:{n:'Thunder',i:'⛈',build(g){ this.ev=()=>{ if(Math.random()>.06) return; const t=S.now(), s=S.noiseSrc('brown',false), f=bf('lowpass',S.rand(150,400)), e=ac.createGain(); s.buffer=S.noise('brown',8); e.gain.setValueAtTime(0,t); e.gain.linearRampToValueAtTime(S.rand(1.5,3),t+S.rand(.05,.6)); e.gain.exponentialRampToValueAtTime(.001,t+S.rand(4,7)); s.connect(f);f.connect(e);e.connect(g); s.start(t); s.stop(t+8); }; this.rate=500; }},
    wind:{n:'Wind',i:'🌬',build(g){ const n=S.noiseSrc('pink'),f=bf('bandpass',500,1.5),e=ac.createGain(); e.gain.value=.8; n.connect(f);f.connect(e);e.connect(g); n.start(); lfo(.07,350,f.frequency,550); lfo(.11,.5,e.gain,.8); }},
    waves:{n:'Waves',i:'🌊',build(g){ const n=S.noiseSrc('brown'),f=bf('lowpass',600),e=ac.createGain(); n.connect(f);f.connect(e);e.connect(g); n.start(); lfo(.09,.7,e.gain,.8); lfo(.09,450,f.frequency,700); const n2=S.noiseSrc('pink'),f2=bf('highpass',1500),e2=ac.createGain(); n2.connect(f2);f2.connect(e2);e2.connect(g); n2.start(); lfo(.09,.12,e2.gain,.12); }},
    gulls:{n:'Seagulls',i:'🕊',build(g){ this.ev=()=>{ if(Math.random()>.12) return; const t=S.now(), o=ac.createOscillator(), e=ac.createGain(), p=ac.createStereoPanner(); p.pan.value=S.rand(-1,1); o.type='sawtooth'; const f=S.rand(1200,1800); o.frequency.setValueAtTime(f,t); o.frequency.linearRampToValueAtTime(f*1.4,t+.12); o.frequency.linearRampToValueAtTime(f*.8,t+.4); const bp=bf('bandpass',f*1.2,5); e.gain.setValueAtTime(0,t); e.gain.linearRampToValueAtTime(.05,t+.05); e.gain.linearRampToValueAtTime(0,t+.42); o.connect(bp);bp.connect(e);e.connect(p);p.connect(g); o.start(t); o.stop(t+.45); }; this.rate=700; }},
    stream:{n:'Stream',i:'💧',build(g){ const n=S.noiseSrc('white'),f=bf('bandpass',1800,.8),e=ac.createGain(); e.gain.value=.35; n.connect(f);f.connect(e);e.connect(g); n.start(); lfo(3.3,600,f.frequency,1800); lfo(7.1,300,f.frequency); }},
    fire:{n:'Fireplace',i:'🔥',build(g){ const n=S.noiseSrc('brown'),f=bf('lowpass',300),e=ac.createGain(); e.gain.value=1.2; n.connect(f);f.connect(e);e.connect(g); n.start(); lfo(.3,.4,e.gain,1.2); this.ev=()=>{ const c=Math.random()<.5?1:Math.floor(S.rand(2,6)); for(let k=0;k<c;k++) click(g,S.now()+k*S.rand(.01,.05),S.rand(1500,5000),3,S.rand(.2,.8),S.rand(.005,.03)); }; this.rate=140; }},
    birds:{n:'Birds',i:'🐦',build(g){ const r=S.reverb(2,4), rg=ac.createGain(); rg.gain.value=.4; r.connect(rg); rg.connect(g); this.ev=()=>{ if(Math.random()>.35) return; const t0=S.now(), base=S.rand(2500,5000), cnt=Math.floor(S.rand(2,7)), pan=ac.createStereoPanner(); pan.pan.value=S.rand(-.8,.8); pan.connect(g); pan.connect(r);
        for(let k=0;k<cnt;k++){ const t=t0+k*S.rand(.08,.16), o=ac.createOscillator(), e=ac.createGain(); o.frequency.setValueAtTime(base*S.rand(.9,1.2),t); o.frequency.exponentialRampToValueAtTime(base*S.rand(.6,1.5),t+.07); e.gain.setValueAtTime(0,t); e.gain.linearRampToValueAtTime(.08,t+.01); e.gain.exponentialRampToValueAtTime(.001,t+.09); o.connect(e); e.connect(pan); o.start(t); o.stop(t+.1);} }; this.rate=600; }},
    owl:{n:'Owl',i:'🦉',build(g){ this.ev=()=>{ if(Math.random()>.05) return; const t0=S.now(), r=S.reverb(3,3); r.connect(g); [0,.5,.75].forEach(d=>{ const t=t0+d, o=ac.createOscillator(), e=ac.createGain(); o.frequency.setValueAtTime(420,t); o.frequency.linearRampToValueAtTime(380,t+.3); e.gain.setValueAtTime(0,t); e.gain.linearRampToValueAtTime(.08,t+.05); e.gain.linearRampToValueAtTime(0,t+.3); o.connect(e); e.connect(g); e.connect(r); o.start(t); o.stop(t+.35); }); }; this.rate=1000; }},
    night:{n:'Crickets',i:'🦗',build(g){ this.ev=()=>{ const t0=S.now(), pan=ac.createStereoPanner(); pan.pan.value=S.rand(-1,1); pan.connect(g); const f=S.rand(4200,4800); for(let k=0;k<3;k++){ const t=t0+k*.05+Math.random()*.01, o=ac.createOscillator(), e=ac.createGain(); o.frequency.value=f; e.gain.setValueAtTime(0,t); e.gain.linearRampToValueAtTime(.03,t+.005); e.gain.linearRampToValueAtTime(0,t+.03); o.connect(e); e.connect(pan); o.start(t); o.stop(t+.04);} }; this.rate=260; }},
    cafe:{n:'Café murmur',i:'☕',build(g){ const n=S.noiseSrc('pink'),f=bf('bandpass',700,.6),e=ac.createGain(); e.gain.value=.5; n.connect(f);f.connect(e);e.connect(g); n.start(); lfo(.5,250,f.frequency,700); lfo(.23,.15,e.gain,.5); this.ev=()=>{ if(Math.random()>.12) return; S.bell(S.rand(2400,4200),S.now(),{vol:.05,dec:.5,out:g}); }; this.rate=300; }},
    espresso:{n:'Espresso machine',i:'♨',build(g){ this.ev=()=>{ if(Math.random()>.03) return; const t=S.now(), s=S.noiseSrc('white',false), f=bf('bandpass',3000,1), e=ac.createGain(); s.buffer=S.noise('white',4); e.gain.setValueAtTime(0,t); e.gain.linearRampToValueAtTime(.12,t+.3); e.gain.linearRampToValueAtTime(0,t+3); s.connect(f);f.connect(e);e.connect(g); s.start(t); s.stop(t+3.2); }; this.rate=1000; }},
    train:{n:'Train',i:'🚆',build(g){ const n=S.noiseSrc('brown'),f=bf('lowpass',220),e=ac.createGain(); e.gain.value=1; n.connect(f);f.connect(e);e.connect(g); n.start(); let k=0; this.ev=()=>{ k++; if(k%8<2) click(g,S.now(),300,1,1.5,.12,'brown'); }; this.rate=150; }},
    keys:{n:'Typing',i:'⌨',build(g){ this.ev=()=>{ if(Math.random()>.55) return; click(g,S.now(),S.rand(2500,4500),2,S.rand(.15,.4),.025); }; this.rate=110; }},
    hum:{n:'Fan hum',i:'🌀',build(g){ const n=S.noiseSrc('brown'),f=bf('lowpass',400),e=ac.createGain(); e.gain.value=.8; n.connect(f);f.connect(e);e.connect(g); n.start(); osc('sine',60,ac.currentTime,g,.03); }},
    fan:{n:'Box fan',i:'💨',build(g){ const n=S.noiseSrc('pink'),f=bf('lowpass',1400),e=ac.createGain(); e.gain.value=.7; n.connect(f);f.connect(e);e.connect(g); n.start(); lfo(14,.06,e.gain,.7); osc('triangle',118,ac.currentTime,g,.012); }},
    ac:{n:'Air conditioner',i:'❄',build(g){ const n=S.noiseSrc('white'),f=bf('lowpass',2500),e=ac.createGain(); e.gain.value=.25; n.connect(f);f.connect(e);e.connect(g); n.start(); osc('sine',50,ac.currentTime,g,.04); osc('sine',100,ac.currentTime,g,.015); }},
    heart:{n:'Heartbeat',i:'♥',build(g){ this.bpm=60; let k=0; this.ev=()=>{ }; const self=this; const loop=()=>{ if(self.stopped) return; const t=S.now()+.05; [0,.28].forEach((d,i)=>{ const o=ac.createOscillator(), e=ac.createGain(); o.frequency.setValueAtTime(i?55:65,t+d); o.frequency.exponentialRampToValueAtTime(30,t+d+.12); e.gain.setValueAtTime(0,t+d); e.gain.linearRampToValueAtTime(i?.6:1,t+d+.01); e.gain.exponentialRampToValueAtTime(.001,t+d+.18); o.connect(e); e.connect(g); o.start(t+d); o.stop(t+d+.2); }); setTimeout(loop,60000/self.bpm); }; loop(); }},
    clock:{n:'Clock',i:'🕰',build(g){ const self=this; let k=0; self.bpm=60; const loop=()=>{ const t=S.now()+.03; k++; click(g,t,k%2?3200:2600,6,.9,.02); click(g,t+.004,1200,3,.3,.03); setTimeout(loop,60000/self.bpm); }; loop(); }},
    traffic:{n:'Traffic',i:'🚗',build(g){ const n=S.noiseSrc('brown'),f=bf('lowpass',500),e=ac.createGain(); e.gain.value=.7; n.connect(f);f.connect(e);e.connect(g); n.start(); lfo(.05,.25,e.gain,.7);
      this.ev=()=>{ const t=S.now(); if(Math.random()<.25){ const s=S.noiseSrc('pink',false), b=bf('bandpass',S.rand(300,900),1), e2=ac.createGain(), p=ac.createStereoPanner(), d=S.rand(2,5); s.buffer=S.noise('pink',8); p.pan.setValueAtTime(-1,t); p.pan.linearRampToValueAtTime(1,t+d); e2.gain.setValueAtTime(0,t); e2.gain.linearRampToValueAtTime(.5,t+d/2); e2.gain.linearRampToValueAtTime(0,t+d); s.connect(b);b.connect(e2);e2.connect(p);p.connect(g); s.start(t); s.stop(t+d); }
        if(Math.random()<.02){ [400,500].forEach(fr=>{ const o=ac.createOscillator(), e3=ac.createGain(), b=bf('lowpass',1500); o.type='sawtooth'; o.frequency.value=fr*S.rand(.95,1.05); e3.gain.setValueAtTime(0,t); e3.gain.linearRampToValueAtTime(.03,t+.02); e3.gain.setValueAtTime(.03,t+.35); e3.gain.linearRampToValueAtTime(0,t+.4); o.connect(b);b.connect(e3);e3.connect(g); o.start(t); o.stop(t+.45); }); } }; this.rate=800; }},
    space:{n:'Ship hum',i:'🛰',build(g){ [40,40.3,80.2,120.5].forEach((f,i)=>osc(i<2?'sawtooth':'sine',f,ac.currentTime,g,[.05,.05,.03,.02][i])); const n=S.noiseSrc('brown'),l=bf('lowpass',180); n.connect(l); l.connect(g); n.start(); }},
    cosmic:{n:'Cosmic drift',i:'✦',build(g){ const r=S.reverb(6,2); r.connect(g); this.ev=()=>{ if(Math.random()>.25) return; const t=S.now(), m=S.pick([60,63,65,67,70,72,75,79]); const o=ac.createOscillator(), e=ac.createGain(); o.frequency.value=S.mtof(m); e.gain.setValueAtTime(0,t); e.gain.linearRampToValueAtTime(.04,t+2); e.gain.linearRampToValueAtTime(0,t+6); o.connect(e); e.connect(r); o.start(t); o.stop(t+6.2); }; this.rate=900; }},
    bubbles:{n:'Bubbles',i:'🫧',build(g){ const n=S.noiseSrc('brown'),l=bf('lowpass',350),e=ac.createGain(); e.gain.value=.8; n.connect(l);l.connect(e);e.connect(g); n.start(); this.ev=()=>{ if(Math.random()>.5) return; const t=S.now(), o=ac.createOscillator(), e2=ac.createGain(), f=S.rand(300,1200); o.frequency.setValueAtTime(f,t); o.frequency.exponentialRampToValueAtTime(f*2.5,t+.06); e2.gain.setValueAtTime(0,t); e2.gain.linearRampToValueAtTime(.06,t+.005); e2.gain.exponentialRampToValueAtTime(.001,t+.07); o.connect(e2); e2.connect(g); o.start(t); o.stop(t+.08); }; this.rate=160; }},
    whale:{n:'Whale song',i:'🐋',build(g){ const r=S.reverb(5,2); r.connect(g); this.ev=()=>{ if(Math.random()>.08) return; const t=S.now(), o=ac.createOscillator(), e=ac.createGain(), b=bf('lowpass',800), f=S.rand(150,400); o.type='triangle'; o.frequency.setValueAtTime(f,t); o.frequency.linearRampToValueAtTime(f*S.rand(.5,1.8),t+2); o.frequency.linearRampToValueAtTime(f*S.rand(.6,1.2),t+3.5); e.gain.setValueAtTime(0,t); e.gain.linearRampToValueAtTime(.06,t+.8); e.gain.linearRampToValueAtTime(0,t+3.6); o.connect(b);b.connect(e);e.connect(r); o.start(t); o.stop(t+3.8); }; this.rate=900; }},
    shush:{n:'Shush',i:'🤫',build(g){ const n=S.noiseSrc('white'),b=bf('bandpass',3000,.7),e=ac.createGain(); e.gain.value=.4; n.connect(b);b.connect(e);e.connect(g); n.start(); lfo(.4,.35,e.gain,.4); }},
    purr:{n:'Cat purr',i:'🐈',build(g){ const n=S.noiseSrc('brown'),l=bf('lowpass',250),e=ac.createGain(); e.gain.value=0; n.connect(l);l.connect(e);e.connect(g); n.start(); const m=ac.createOscillator(),mg=ac.createGain(); m.frequency.value=25; mg.gain.value=.9; m.connect(mg); mg.connect(e.gain); m.start(); lfo(.33,.5,mg.gain,.9); }},
    pink:{n:'Pink noise',i:'◌',build(g){ const n=S.noiseSrc('pink'); n.connect(g); n.start(); }},
    brown:{n:'Brown noise',i:'●',build(g){ const n=S.noiseSrc('brown'); n.connect(g); n.start(); }},
    white:{n:'White noise',i:'○',build(g){ const n=S.noiseSrc('white'),e=ac.createGain(); e.gain.value=.4; n.connect(e); e.connect(g); n.start(); }},
    drone:{n:'Soft drone',i:'∿',build(g){ [48,55,60,64].forEach(m=>{ const o=osc('sine',S.mtof(m),ac.currentTime,g,.05); lfo(S.rand(.05,.15),.02,o.detune); }); }}
  };
};
// ambient mixer UI. opts: {mix:{k:v}, keys:[...], scenes:{name:{k:v}}, extra:fn(app,ch,master)}
S.ambient = (app, opts={}) => {
  const ac=A(), master=ac.createGain(); master.gain.value=1; master.connect(S.out());
  const CH=S.ambChannels(), keys=opts.keys||Object.keys(CH); const skey=opts.store||('amb-'+document.body.dataset.tool);
  const st=S.store(skey)||{...(opts.mix||{})};
  app.innerHTML=`<div class="panel stack"><div class="row" id="atr"></div>${opts.top||''}<div class="cols" id="ach" style="grid-template-columns:repeat(auto-fill,minmax(210px,1fr))"></div><div class="row" id="apr"></div></div>`;
  const chEl=S.$('#ach',app), ctl={}; let playing=false;
  keys.forEach(k=>{ const c=CH[k]; c.g=ac.createGain(); c.g.gain.value=0; c.g.connect(master);
    const box=S.h(`<div style="display:flex;gap:12px;align-items:center;padding:6px 0"><span style="font-size:20px;width:26px;text-align:center;opacity:.35;transition:opacity .2s">${c.i}</span></div>`);
    const s=S.slider({label:c.n,min:0,max:1,step:.01,value:st[k]||0,fmt:v=>v>0?Math.round(v*100)+'%':S.t('off'),oninput:v=>setV(k,v)}); box.appendChild(s); chEl.appendChild(box); ctl[k]={s,box}; });
  const setV=(k,v,save=true)=>{ const c=CH[k]; st[k]=v; if(save) S.store(skey,st); ctl[k].box.firstChild.style.opacity=v>0?1:.35;
    if(!playing) return; if(v>0&&!c.on){ c.on=true; c.build(c.g); if(c.ev) c.iv=setInterval(()=>{ if(c.g.gain.value>.001) c.ev(); },c.rate); }
    c.g.gain.setTargetAtTime(v*v*1.2,S.now(),.3); };
  keys.forEach(k=>setV(k,st[k]||0,false));
  const pb=S.playBtn(on=>{ playing=on; if(on){ master.gain.setTargetAtTime(mv,S.now(),.3); keys.forEach(k=>setV(k,st[k]||0,false)); } else master.gain.setTargetAtTime(0,S.now(),.3); });
  let mv=1, tm=null;
  S.$('#atr',app).append(pb,S.slider({label:'Master',min:0,max:1.5,step:.01,value:1,fmt:v=>Math.round(v*100)+'%',oninput:v=>{mv=v; if(playing) master.gain.setTargetAtTime(v,S.now(),.05);}}),
    S.seg([['0','∞'],['15','15m'],['30','30m'],['60','1h'],['120','2h']],'0',v=>{ clearTimeout(tm); if(+v) tm=setTimeout(()=>{ if(playing){ master.gain.setTargetAtTime(0,S.now(),8); setTimeout(()=>playing&&pb.click(),20000);} },v*60000); }));
  if(opts.scenes){ S.$('#apr',app).innerHTML='<span class="lbl">Scenes</span>'; Object.entries(opts.scenes).forEach(([n,v])=>{ const b=S.h(`<button class="btn sm">${S.t(n)}</button>`); b.onclick=()=>{ keys.forEach(k=>{ ctl[k].s.set(v[k]||0); setV(k,v[k]||0); }); if(!playing) pb.click(); }; S.$('#apr',app).appendChild(b); }); }
  const api={CH,master,pb,isPlaying:()=>playing,set:(k,v)=>{ctl[k].s.set(v);setV(k,v);}};
  opts.extra&&opts.extra(app,api);
  return api;
};

/* ===== audio file input ===== */
S.fileIn = (host, onBuf, label='Drop an audio file or click to choose') => {
  const el=S.h(`<label class="drop"><input type="file" accept="audio/*,video/*" hidden><div style="font-size:15px;color:var(--fg)">${S.t(label)}</div><div class="hint" style="margin-top:6px">MP3 · WAV · M4A · OGG · FLAC — ${S.t('stays on your device')}</div></label>`); host.appendChild(el);
  const inp=el.querySelector('input');
  const go=async f=>{ if(!f) return; el.querySelector('div').textContent=S.t('Decoding…'); try{ const b=await S.ac().decodeAudioData(await f.arrayBuffer()); el.querySelector('div').textContent=f.name; onBuf(b,f); }catch(e){ el.querySelector('div').textContent=S.t('Could not read this file'); } };
  inp.onchange=()=>go(inp.files[0]);
  el.addEventListener('dragover',e=>{e.preventDefault();el.classList.add('over');}); el.addEventListener('dragleave',()=>el.classList.remove('over'));
  el.addEventListener('drop',e=>{e.preventDefault();el.classList.remove('over');go(e.dataTransfer.files[0]);});
  return el;
};
S.drawBuf = (ctx,cv,buf,{from=0,to=1,col}={}) => { const W=cv.W,H=cv.H; ctx.clearRect(0,0,W,H); const d=buf.getChannelData(0), a=Math.floor(from*d.length), b=Math.floor(to*d.length), st=Math.max(1,Math.ceil((b-a)/W)); ctx.fillStyle=col||S.css('--fg');
  for(let x=0;x<W;x++){ let mx=0; for(let i=0;i<st;i+=Math.max(1,st>>4)){ const v=Math.abs(d[a+x*st+i]||0); if(v>mx) mx=v; } const h=Math.max(1,mx*H*.95); ctx.fillRect(x,(H-h)/2,1,h); } };
S.pitch = (b,sr) => { let n=b.length, rms=0; for(let i=0;i<n;i++) rms+=b[i]*b[i]; rms=Math.sqrt(rms/n); if(rms<.012) return -1;
  let r1=0,r2=n-1; for(let i=0;i<n/2;i++) if(Math.abs(b[i])<.2){r1=i;break;} for(let i=1;i<n/2;i++) if(Math.abs(b[n-i])<.2){r2=n-i;break;}
  const x=b.slice(r1,r2); n=x.length; const c=new Float32Array(n); for(let i=0;i<n;i++) for(let j=0;j<n-i;j++) c[i]+=x[j]*x[j+i];
  let d=0; while(d<n-1&&c[d]>c[d+1]) d++; let mx=-1,mp=-1; for(let i=d;i<n;i++) if(c[i]>mx){mx=c[i];mp=i;} if(mp<1) return -1;
  let T0=mp; const a=c[T0-1],bb=c[T0],cc=c[T0+1]; const A2=(a+cc-2*bb)/2, B=(cc-a)/2; if(A2) T0-=B/(2*A2); return sr/T0; };
S.pitchMic = async (onF) => { const m=await S.mic(), an=S.ac().createAnalyser(); an.fftSize=2048; m.src.connect(an); const buf=new Float32Array(2048); let lt=0;
  const stop=S.loop(t=>{ if(t-lt<50) return; lt=t; an.getFloatTimeDomainData(buf); const f=S.pitch(buf,S.ac().sampleRate); onF(f>50&&f<1500?f:-1, buf); });
  return {stop:()=>{ stop(); m.stop(); }}; };
S.fmtT = s => { s=Math.max(0,s); const m=Math.floor(s/60); return m+':'+(s%60).toFixed(1).padStart(4,'0'); };
})();
