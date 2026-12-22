(function(){
window.__errs=[]; addEventListener("error",e=>window.__errs.push(e.message+" @"+(e.filename||"").split("/").pop()+":"+e.lineno));
const S = window.S = {};
const root = document.currentScript.src.replace(/assets\/core\.js.*$/,'');
S.root = root;

/* ---------- audio ---------- */
let ac, master, comp, an, abuf;
S.ac = () => {
  if(!ac){
    ac = new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});
    comp = ac.createDynamicsCompressor(); comp.threshold.value=-10; comp.ratio.value=4;
    master = ac.createGain(); master.gain.value = .9;
    master.connect(comp); comp.connect(ac.destination);
    an = ac.createAnalyser(); an.fftSize=1024; abuf=new Float32Array(an.fftSize); comp.connect(an);
  }
  if(ac.state==='suspended') ac.resume();
  return ac;
};
S.out = () => (S.ac(), master);
S.now = () => S.ac().currentTime;
S.level = () => { if(!an||ac.state!=='running') return 0; an.getFloatTimeDomainData(abuf); let m=0; for(let i=0;i<abuf.length;i+=2) m+=abuf[i]*abuf[i]; return Math.sqrt(m/(abuf.length/2)); };
S.mtof = m => 440*Math.pow(2,(m-69)/12);
S.ftom = f => 69+12*Math.log2(f/440);
S.NOTES = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
S.nname = m => S.NOTES[((m%12)+12)%12]+(Math.floor(m/12)-1);
S.rand = (a,b) => a+Math.random()*(b-a);
S.pick = a => a[Math.floor(Math.random()*a.length)];
S.clamp = (v,a,b) => Math.min(b,Math.max(a,v));
S.SCALES = {
  major:[0,2,4,5,7,9,11], minor:[0,2,3,5,7,8,10], pentatonic:[0,2,4,7,9], minpent:[0,3,5,7,10],
  dorian:[0,2,3,5,7,9,10], lydian:[0,2,4,6,7,9,11], japanese:[0,1,5,7,8], blues:[0,3,5,6,7,10]
};
S.scaleNote = (scale,root,i) => { const s=S.SCALES[scale]||scale; const o=Math.floor(i/s.length); return root+o*12+s[((i%s.length)+s.length)%s.length]; };

const nb = {};
S.noise = (type='white', sec=2) => {
  const k=type+sec; if(nb[k]) return nb[k];
  const a=S.ac(), len=a.sampleRate*sec, b=a.createBuffer(1,len,a.sampleRate), d=b.getChannelData(0);
  let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0,last=0;
  for(let i=0;i<len;i++){
    const w=Math.random()*2-1;
    if(type==='pink'){ b0=.99886*b0+w*.0555179;b1=.99332*b1+w*.0750759;b2=.969*b2+w*.153852;b3=.8665*b3+w*.3104856;b4=.55*b4+w*.5329522;b5=-.7616*b5-w*.016898; d[i]=(b0+b1+b2+b3+b4+b5+b6+w*.5362)*.11; b6=w*.115926; }
    else if(type==='brown'){ last=(last+.02*w)/1.02; d[i]=last*3.5; }
    else d[i]=w;
  }
  return nb[k]=b;
};
S.noiseSrc = (type, loop=true) => { const s=S.ac().createBufferSource(); s.buffer=S.noise(type, loop?4:2); s.loop=loop; return s; };

let irCache={};
S.reverb = (sec=2.5, decay=3) => {
  const a=S.ac(); const k=sec+'_'+decay;
  const c=a.createConvolver();
  if(!irCache[k]){
    const len=a.sampleRate*sec, b=a.createBuffer(2,len,a.sampleRate);
    for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch); for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/len,decay);}
    irCache[k]=b;
  }
  c.buffer=irCache[k]; return c;
};
// send bus: dry + reverb
S.bus = ({rev=.25, delay=0, time=.3, fb=.35}={}) => {
  const a=S.ac(), inp=a.createGain(), dry=a.createGain(), wet=a.createGain(), r=S.reverb();
  inp.connect(dry); inp.connect(r); r.connect(wet); dry.connect(S.out()); wet.connect(S.out());
  wet.gain.value=rev;
  const d=a.createDelay(2), dg=a.createGain(), df=a.createGain();
  d.delayTime.value=time; df.gain.value=fb; dg.gain.value=delay;
  inp.connect(d); d.connect(df); df.connect(d); d.connect(dg); dg.connect(S.out()); dg.connect(r);
  inp.rev=wet.gain; inp.dly=dg.gain; inp.dtime=d.delayTime; inp.dfb=df.gain;
  return inp;
};

S.env = (param, t, {a=.005,d=.1,s=0,r=.1,peak=1,hold=0}={}) => {
  param.cancelScheduledValues(t); param.setValueAtTime(0.0001,t);
  param.linearRampToValueAtTime(peak,t+a);
  param.setTargetAtTime(s*peak+0.0001,t+a+hold,d/3);
};

/* drums */
const D = S.drums = {};
D.kick = (t,out,{pitch=1,decay=.45,vol=1}={}) => { const a=S.ac(),o=a.createOscillator(),g=a.createGain(); o.frequency.setValueAtTime(150*pitch,t); o.frequency.exponentialRampToValueAtTime(42*pitch,t+.12); g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.001,t+decay); o.connect(g);g.connect(out); o.start(t);o.stop(t+decay+.05);
  const c=a.createOscillator(),cg=a.createGain(); c.frequency.value=1200; cg.gain.setValueAtTime(.25*vol,t); cg.gain.exponentialRampToValueAtTime(.001,t+.012); c.connect(cg);cg.connect(out);c.start(t);c.stop(t+.02); };
D.snare = (t,out,{pitch=1,decay=.2,vol=1}={}) => { const a=S.ac(),n=S.noiseSrc('white',false),f=a.createBiquadFilter(),g=a.createGain(); f.type='highpass';f.frequency.value=1200; g.gain.setValueAtTime(.8*vol,t); g.gain.exponentialRampToValueAtTime(.001,t+decay); n.connect(f);f.connect(g);g.connect(out); n.start(t);n.stop(t+decay+.05);
  const o=a.createOscillator(),og=a.createGain(); o.type='triangle'; o.frequency.setValueAtTime(220*pitch,t); o.frequency.exponentialRampToValueAtTime(140*pitch,t+.1); og.gain.setValueAtTime(.6*vol,t); og.gain.exponentialRampToValueAtTime(.001,t+.12); o.connect(og);og.connect(out);o.start(t);o.stop(t+.15); };
D.hat = (t,out,{decay=.05,vol=1,open=false}={}) => { const a=S.ac(),g=a.createGain(),f=a.createBiquadFilter(),hp=a.createBiquadFilter(); f.type='bandpass';f.frequency.value=10000; hp.type='highpass';hp.frequency.value=7000; const dc=open?.32:decay;
  g.gain.setValueAtTime(.32*vol,t); g.gain.exponentialRampToValueAtTime(.001,t+dc);
  [2,3,4.16,5.43,6.79,8.21].forEach(r=>{const o=a.createOscillator();o.type='square';o.frequency.value=40*r*10;o.connect(f);o.start(t);o.stop(t+dc+.05);});
  f.connect(hp);hp.connect(g);g.connect(out); };
D.ohat = (t,out,o={}) => D.hat(t,out,{...o,open:true});
D.clap = (t,out,{vol=1}={}) => { const a=S.ac(),n=S.noiseSrc('white',false),f=a.createBiquadFilter(),g=a.createGain(); f.type='bandpass';f.frequency.value=1500;f.Q.value=1.2;
  g.gain.setValueAtTime(0,t); [0,.011,.023].forEach(d=>{g.gain.setValueAtTime(.9*vol,t+d);g.gain.exponentialRampToValueAtTime(.1,t+d+.01);}); g.gain.setValueAtTime(.7*vol,t+.035); g.gain.exponentialRampToValueAtTime(.001,t+.22);
  n.connect(f);f.connect(g);g.connect(out);n.start(t);n.stop(t+.3); };
D.tom = (t,out,{pitch=1,vol=1}={}) => { const a=S.ac(),o=a.createOscillator(),g=a.createGain(); o.frequency.setValueAtTime(180*pitch,t); o.frequency.exponentialRampToValueAtTime(90*pitch,t+.3); g.gain.setValueAtTime(.8*vol,t); g.gain.exponentialRampToValueAtTime(.001,t+.4); o.connect(g);g.connect(out);o.start(t);o.stop(t+.45); };
D.rim = (t,out,{vol=1}={}) => { const a=S.ac(),o=a.createOscillator(),g=a.createGain(),f=a.createBiquadFilter(); o.type='square';o.frequency.value=1700;f.type='bandpass';f.frequency.value=1700; g.gain.setValueAtTime(.5*vol,t); g.gain.exponentialRampToValueAtTime(.001,t+.03); o.connect(f);f.connect(g);g.connect(out);o.start(t);o.stop(t+.05); };
D.cow = (t,out,{vol=1}={}) => { const a=S.ac(),g=a.createGain(),f=a.createBiquadFilter(); f.type='bandpass';f.frequency.value=800; g.gain.setValueAtTime(.35*vol,t); g.gain.exponentialRampToValueAtTime(.001,t+.35); [540,800].forEach(fr=>{const o=a.createOscillator();o.type='square';o.frequency.value=fr;o.connect(f);o.start(t);o.stop(t+.4);}); f.connect(g);g.connect(out); };
D.crash = (t,out,{vol=1}={}) => { const a=S.ac(),n=S.noiseSrc('white',false),f=a.createBiquadFilter(),g=a.createGain(); f.type='highpass';f.frequency.value=5000; g.gain.setValueAtTime(.5*vol,t); g.gain.exponentialRampToValueAtTime(.001,t+1.4); n.connect(f);f.connect(g);g.connect(out);n.start(t);n.stop(t+1.5); };
D.perc = (t,out,{pitch=1,vol=1}={}) => { const a=S.ac(),o=a.createOscillator(),g=a.createGain(); o.type='sine'; o.frequency.setValueAtTime(600*pitch,t); o.frequency.exponentialRampToValueAtTime(300*pitch,t+.08); g.gain.setValueAtTime(.6*vol,t); g.gain.exponentialRampToValueAtTime(.001,t+.15); o.connect(g);g.connect(out);o.start(t);o.stop(t+.2); };

/* simple pluck / bell voices */
S.voice = (freq,t,{type='triangle',a=.005,d=.6,s=0,r=.3,vol=.3,dur=0,out,detune=0,filter=0}={}) => {
  const A=S.ac(), o=A.createOscillator(), g=A.createGain(); o.type=type; o.frequency.value=freq; o.detune.value=detune;
  let n=o; if(filter){const f=A.createBiquadFilter();f.frequency.value=filter;o.connect(f);n=f;}
  n.connect(g); g.connect(out||S.out());
  g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(vol,t+a); g.gain.setTargetAtTime(vol*s+0.0001,t+a,d/3);
  const end = dur? t+dur : t+a+d*2;
  if(dur){ g.gain.cancelScheduledValues(end); g.gain.setTargetAtTime(0.0001,end,r/3); }
  o.start(t); if(dur||!s) o.stop(end+r*2+.1);
  return {o,g,stop:(tt=S.now())=>{g.gain.cancelScheduledValues(tt);g.gain.setTargetAtTime(0.0001,tt,r/3);o.stop(tt+r*2+.1);}};
};
S.bell = (freq,t,{vol=.25,dec=2.5,out}={}) => {
  const A=S.ac(); [[1,1],[2.76,.45],[5.4,.25],[8.93,.12]].forEach(([m,v])=>{ const o=A.createOscillator(),g=A.createGain(); o.frequency.value=freq*m; g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(vol*v,t+.003); g.gain.exponentialRampToValueAtTime(.0001,t+dec/m*1.5); o.connect(g);g.connect(out||S.out()); o.start(t);o.stop(t+dec*1.6); });
};
S.blip = (m, vol=.08) => { if(!S.soundOn()) return; const a=S.ac(),t=a.currentTime; S.voice(S.mtof(m),t,{type:'sine',d:.25,vol}); };
S.soundOn = () => localStorage.getItem('snd')!=='0';

/* scheduler: lookahead */
S.clock = ({bpm=120, steps=16, div=4, onStep, swing=0}) => {
  let timer=null, next=0, step=0; const c = {bpm, steps, div, swing, running:false, onStep};
  const tick = () => {
    const a=S.ac();
    while(next < a.currentTime + .12){
      const sw = (step%2===1) ? c.swing*(60/c.bpm/c.div)*.66 : 0;
      c.onStep(step, next+sw);
      next += 60/c.bpm/c.div; step = (step+1)%c.steps;
    }
  };
  c.start = () => { if(c.running) return; S.ac(); step=0; next=S.now()+.06; c.running=true; timer=setInterval(tick,25); tick(); };
  c.stop = () => { c.running=false; clearInterval(timer); };
  c.toggle = () => c.running? c.stop() : c.start();
  return c;
};
// visual sync helper: call fn at audio time t
S.at = (t, fn) => { const ms=(t-S.now())*1000; setTimeout(fn, Math.max(0,ms)); };

/* mic */
S.mic = async (opts={}) => {
  const stream = await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false,...opts}});
  const src = S.ac().createMediaStreamSource(stream);
  return {stream, src, stop:()=>stream.getTracks().forEach(t=>t.stop())};
};

/* ---------- dom ---------- */
S.$ = (s,r=document) => r.querySelector(s);
S.$$ = (s,r=document) => [...r.querySelectorAll(s)];
S.h = html => { const t=document.createElement('template'); t.innerHTML=html.trim(); return t.content.children.length===1? t.content.firstElementChild : t.content; };
S.esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
S.fill = r => { r.style.setProperty('--p', ((r.value-r.min)/(r.max-r.min)*100)+'%'); };
S.slider = ({label,min=0,max=1,step=.01,value=.5,unit='',fmt,oninput}) => {
  const f = fmt || (v => (+v).toFixed(step<1? (step<.1?2:1):0)+unit);
  const el = S.h(`<div class="ctl"><label>${label}<b>${f(value)}</b></label><input type="range" min="${min}" max="${max}" step="${step}" value="${value}"></div>`);
  const r = el.querySelector('input'), b = el.querySelector('b'); S.fill(r);
  r.addEventListener('input',()=>{ S.fill(r); b.textContent=f(r.value); oninput && oninput(+r.value); });
  el.input=r; el.set=v=>{r.value=v;S.fill(r);b.textContent=f(v);};
  return el;
};
S.seg = (opts, value, onchange) => {
  const el = S.h(`<div class="seg">${opts.map(o=>{const [v,l]=Array.isArray(o)?o:[o,o];return `<button data-v="${v}" class="${v==value?'on':''}">${l}</button>`}).join('')}</div>`);
  el.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; el.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b)); onchange && onchange(b.dataset.v); });
  el.set = v => el.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x.dataset.v==v));
  return el;
};
S.ICON = {
  play:'<svg viewBox="0 0 24 24"><path d="M7 4.5v15l13-7.5z"/></svg>',
  stop:'<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
  pause:'<svg viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
  rec:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7"/></svg>',
  dice:'<svg viewBox="0 0 24 24"><path d="M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm3 3.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm8 8a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm-4-4a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z"/></svg>',
  mic:'<svg viewBox="0 0 24 24"><path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-2.1A7 7 0 0 0 19 12z"/></svg>',
  dl:'<svg viewBox="0 0 24 24"><path d="M11 4h2v9l3.5-3.5 1.4 1.4L12 16.8 6.1 10.9l1.4-1.4L11 13zM5 18h14v2H5z"/></svg>',
  trash:'<svg viewBox="0 0 24 24"><path d="M9 3h6l1 2h4v2H4V5h4zm-3 6h12l-1 12H7z"/></svg>'
};
S.playBtn = (onToggle, label='Play') => {
  const b = S.h(`<button class="btn pri big">${S.ICON.play}<span>${label}</span></button>`);
  b.state=false;
  b.set = on => { b.state=on; b.innerHTML = (on?S.ICON.stop:S.ICON.play)+`<span>${on?'Stop':label}</span>`; b.classList.toggle('acc',on); b.classList.toggle('pri',!on); };
  b.onclick = () => { S.ac(); b.set(!b.state); onToggle(b.state); };
  return b;
};
S.canvas = (cv, h) => {
  const ctx = cv.getContext('2d');
  const fit = () => { const r=cv.getBoundingClientRect(), d=Math.min(2,devicePixelRatio||1); cv.width=Math.round(r.width*d); cv.height=Math.round((h||r.height)*d); ctx.setTransform(d,0,0,d,0,0); cv.W=r.width; cv.H=h||r.height; };
  fit(); new ResizeObserver(fit).observe(cv);
  return ctx;
};
S.loop = fn => { let id, on=true; const f=(t)=>{ if(!on) return; fn(t); id=requestAnimationFrame(f); }; id=requestAnimationFrame(f); return ()=>{on=false;cancelAnimationFrame(id);}; };
S.css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
S.dark = () => matchMedia('(prefers-color-scheme: dark)').matches;
S.store = (k,v) => { k='snd:'+k; if(v===undefined){ try{return JSON.parse(localStorage.getItem(k));}catch(e){return null;} } localStorage.setItem(k,JSON.stringify(v)); };
S.download = (blob,name) => { const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),4000); };
S.wav = (buf) => {
  const ch=buf.numberOfChannels, len=buf.length*ch*2+44, ab=new ArrayBuffer(len), v=new DataView(ab); let p=0;
  const w=s=>{for(let i=0;i<s.length;i++)v.setUint8(p++,s.charCodeAt(i));}, u32=x=>{v.setUint32(p,x,true);p+=4;}, u16=x=>{v.setUint16(p,x,true);p+=2;};
  w('RIFF');u32(len-8);w('WAVE');w('fmt ');u32(16);u16(1);u16(ch);u32(buf.sampleRate);u32(buf.sampleRate*ch*2);u16(ch*2);u16(16);w('data');u32(len-44);
  const data=[];for(let c=0;c<ch;c++)data.push(buf.getChannelData(c));
  for(let i=0;i<buf.length;i++)for(let c=0;c<ch;c++){const s=Math.max(-1,Math.min(1,data[c][i]));v.setInt16(p,s<0?s*0x8000:s*0x7fff,true);p+=2;}
  return new Blob([ab],{type:'audio/wav'});
};

/* keyboard (piano) component */
const KEYMAP = 'awsedftgyhujkolp;\''.split(''); // from C
S.keyboard = (host, {start=48, octaves=2, labels=true, onDown, onUp}) => {
  const el = S.h('<div class="kbd"></div>'); host.appendChild(el);
  const keys = {}; let base=start;
  const build = () => {
    el.innerHTML=''; const total=octaves*12+1; const whites=[];
    for(let i=0;i<total;i++){ const m=base+i, n=m%12; if([1,3,6,8,10].includes(n)) continue; whites.push(m); }
    const ww = 100/whites.length;
    whites.forEach(m=>{ const k=S.h(`<div class="w" data-m="${m}">${labels&&m%12===0?S.nname(m):''}</div>`); el.appendChild(k); keys[m]=k; });
    for(let i=0;i<total;i++){ const m=base+i, n=m%12; if(![1,3,6,8,10].includes(n)) continue; const wi=whites.indexOf(m-1); const k=S.h(`<div class="b" data-m="${m}"></div>`); k.style.left=`calc(${(wi+1)*ww}% - ${ww*.32}%)`; k.style.width=ww*.64+'%'; el.appendChild(k); keys[m]=k; }
  };
  build();
  const held = new Set();
  const down = m => { if(held.has(m)) return; held.add(m); keys[m]&&keys[m].classList.add('down'); onDown&&onDown(m); };
  const up = m => { if(!held.has(m)) return; held.delete(m); keys[m]&&keys[m].classList.remove('down'); onUp&&onUp(m); };
  const ptr = new Map();
  el.addEventListener('pointerdown',e=>{ S.ac(); el.setPointerCapture(e.pointerId); const k=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-m]'); if(k){ptr.set(e.pointerId,+k.dataset.m);down(+k.dataset.m);} });
  el.addEventListener('pointermove',e=>{ if(!ptr.has(e.pointerId)) return; const k=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-m]'); const m=k?+k.dataset.m:null; const p=ptr.get(e.pointerId); if(m!==p){ up(p); if(m!=null){down(m);ptr.set(e.pointerId,m);} else ptr.set(e.pointerId,null);} });
  const end = e=>{ if(!ptr.has(e.pointerId)) return; const p=ptr.get(e.pointerId); if(p!=null) up(p); ptr.delete(e.pointerId); };
  el.addEventListener('pointerup',end); el.addEventListener('pointercancel',end);
  let oct=0;
  addEventListener('keydown',e=>{ if(e.repeat||e.metaKey||e.ctrlKey||/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
    if(e.key==='z'){oct=Math.max(-2,oct-1);return;} if(e.key==='x'){oct=Math.min(2,oct+1);return;}
    const i=KEYMAP.indexOf(e.key.toLowerCase()); if(i<0) return; S.ac(); down(base+12+i+oct*12-(octaves<2?12:0)); e.preventDefault(); });
  addEventListener('keyup',e=>{ const i=KEYMAP.indexOf(e.key.toLowerCase()); if(i<0) return; [ -2,-1,0,1,2 ].forEach(o=>up(base+12+i+o*12-(octaves<2?12:0))); });
  return {el, down, up, held, setBase:b=>{base=b;build();}};
};

/* ---------- i18n ---------- */
S.lang = (()=>{ const u=new URLSearchParams(location.search).get('lang'); if(u==='tr'||u==='en'){ localStorage.setItem('lang',u); return u; } return localStorage.getItem('lang')==='tr'?'tr':'en'; })();
document.documentElement.lang = S.lang;
const TRD = window.TR || {};
S.t = s => S.lang==='tr' ? (TRD[s] ?? s) : s;
S.tn = T => S.lang==='tr' && T[5] ? T[5] : T[1];
S.td = T => S.lang==='tr' && T[6] ? T[6] : T[2];
S.cats = () => Object.fromEntries(Object.entries(CATS).map(([k,v])=>[k,S.t(v)]));
const trNode = n => { const raw=n.nodeValue, k=raw.trim(); if(!k||!(k in TRD)) return; n.nodeValue = raw.replace(k, TRD[k]); };
S.translate = root => { if(S.lang!=='tr'||!root) return;
  if(root.nodeType===3){ trNode(root); return; }
  if(root.nodeType!==1) return;
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT); let n; while((n=w.nextNode())) trNode(n);
  [root,...root.querySelectorAll('[placeholder],[title]')].forEach(el=>{ ['placeholder','title'].forEach(a=>{ const v=el.getAttribute&&el.getAttribute(a); if(v&&TRD[v]) el.setAttribute(a,TRD[v]); }); }); };
if(S.lang==='tr'){
  const mo=new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(S.translate)));
  addEventListener('DOMContentLoaded',()=>{ S.translate(document.body); mo.observe(document.body,{childList:true,subtree:true}); });
  if(document.readyState!=='loading'){ setTimeout(()=>{ S.translate(document.body); mo.observe(document.body,{childList:true,subtree:true}); }); }
}

/* ---------- page chrome ---------- */
const sndIcon = on => on? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg>' : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 10l4 4M21 10l-4 4"/></svg>';
const INK='#121212', CREAM='#FBEDE0', ORG='#FF4A1C';
S.mark = () => `<svg class="mark" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="18" fill="${CREAM}"/><path d="M12 62C10 44 16 22 32 21C48 22 54 44 52 62Z" fill="${INK}"/><path d="M31 22L32 12" stroke="${INK}" stroke-width="3"/><circle class="mt" cx="32" cy="10" r="4.5" fill="${ORG}"/><path d="M14 35C14 11 50 11 50 35" fill="none" stroke="${ORG}" stroke-width="5" stroke-linecap="round"/><rect x="7" y="30" width="11" height="17" rx="5" fill="${ORG}"/><rect x="46" y="30" width="11" height="17" rx="5" fill="${ORG}"/><circle cx="32" cy="42" r="11" fill="${CREAM}"/><circle class="mp" cx="33" cy="43" r="5.5" fill="${INK}"/></svg>`;
S.header = () => {
  const hdr = document.getElementById('hdr'); if(!hdr) return;
  const L = S.lang==='tr' ? '<span>EN</span><b>TR</b>' : '<b>EN</b><span>TR</span>';
  hdr.outerHTML = `<header class="top"><div class="wrap"><a class="brand" href="${root}">${S.mark()}<span>argun<em>/sound</em></span></a>
  <nav><a href="${root}#all">${S.t('Index')}</a><a class="ext" href="https://games.argun.dev">${S.t('Games')}</a><a class="ext" href="https://tools.argun.dev">${S.t('Tools')}</a><a class="ext" href="https://argun.dev">argun.dev</a><button class="lang" id="lang" title="Language">${L}</button><button class="snd" id="sndt" title="UI sounds">${sndIcon(S.soundOn())}</button></nav></div></header>`;
  const t=document.getElementById('sndt'); t.onclick=()=>{ const on=!S.soundOn(); localStorage.setItem('snd',on?'1':'0'); t.innerHTML=sndIcon(on); if(on) S.blip(72); };
  document.getElementById('lang').onclick=()=>{ { const n=S.lang==='tr'?'en':'tr'; window.DIL ? DIL.set(n) : localStorage.setItem('lang',n); } const u=new URL(location.href); u.searchParams.delete('lang'); history.replaceState(null,'',u); location.reload(); };
};
/* ---------- Argun (mascot) ---------- */
S.argun = (cls='') => `<svg class="argun ${cls}" viewBox="-150 -172 300 290" aria-hidden="true">
<ellipse class="a-sh" cx="0" cy="100" rx="90" ry="10"/>
<g class="a-b"><g class="a-sq">
<path d="M-9 -92C-15 -110 -11 -124 1 -130C-3 -116 7 -106 7 -92Z" fill="${INK}"/><circle class="a-tip" cx="3" cy="-133" r="12" fill="${ORG}"/>
<path d="M-86 10C-108 18 -112 34 -104 46" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round"/>
<path class="a-arm" d="M86 10C108 18 112 34 104 46" data-up="M86 6C112 -4 122 -30 118 -54" data-dn="M86 10C108 18 112 34 104 46" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round"/>
<path d="M-75 90C-100 90 -105 60 -93 20C-81 -30 -55 -90 0 -95C55 -90 81 -30 93 20C105 60 100 90 75 90C55 90 51 72 35 72C19 72 17 90 0 90C-17 90 -19 72 -35 72C-51 72 -55 90 -75 90Z" fill="${INK}"/>
<path d="M-97 42L97 42" stroke="${CREAM}" stroke-width="5"/><circle cx="-97" cy="42" r="10" fill="${ORG}"/><circle cx="97" cy="42" r="10" fill="${ORG}"/>
<g class="a-eye"><circle cx="0" cy="-22" r="40" fill="${CREAM}"/><g class="a-pu"><circle cx="3" cy="-20" r="19" fill="${INK}"/><circle cx="10" cy="-28" r="6" fill="${CREAM}"/></g></g>
<path class="a-smile" d="M-22 16Q0 32 22 16" fill="none" stroke="${CREAM}" stroke-width="6" stroke-linecap="round"/>
<ellipse class="a-mo" cx="0" cy="26" rx="13" ry="0" fill="${CREAM}"/>
<ellipse cx="-56" cy="10" rx="11" ry="6" fill="${ORG}"/><ellipse cx="56" cy="10" rx="11" ry="6" fill="${ORG}"/>
<g class="a-phones"><path d="M-98 -6C-108 -136 108 -136 98 -6" fill="none" stroke="${INK}" stroke-width="20" stroke-linecap="round"/><path class="a-band" d="M-98 -6C-108 -136 108 -136 98 -6" fill="none" stroke="${CREAM}" stroke-width="10" stroke-linecap="round"/>
<rect x="-122" y="-40" width="38" height="62" rx="17" fill="${CREAM}" stroke="${INK}" stroke-width="5"/><rect x="84" y="-40" width="38" height="62" rx="17" fill="${CREAM}" stroke="${INK}" stroke-width="5"/>
<rect x="-112" y="-28" width="18" height="38" rx="9" fill="${ORG}" stroke="${INK}" stroke-width="3"/><rect x="94" y="-28" width="18" height="38" rx="9" fill="${ORG}" stroke="${INK}" stroke-width="3"/></g>
</g></g></svg>`;
const AR=new Set(); let arLoop=false, px=innerWidth/2, py=innerHeight/3;
addEventListener('pointermove',e=>{px=e.clientX;py=e.clientY;},{passive:true});
S.argunLive = (svg, opt={}) => { const o={svg,pu:svg.querySelector('.a-pu'),mo:svg.querySelector('.a-mo'),sm:svg.querySelector('.a-smile'),sq:svg.querySelector('.a-sq'),tip:svg.querySelector('.a-tip'),arm:svg.querySelector('.a-arm'),lv:0,gain:opt.gain||1,onLoud:opt.onLoud,loud:0};
  AR.add(o); if(arLoop) return o; arLoop=true;
  S.loop(()=>{ const L=S.level(); AR.forEach(a=>{ const r=a.svg.getBoundingClientRect(); if(r.bottom<0||r.top>innerHeight) return;
    const cx=r.left+r.width/2, cy=r.top+r.height*.4, dx=px-cx, dy=py-cy, d=Math.hypot(dx,dy)||1, k=Math.min(1,d/300)*10;
    a.pu.setAttribute('transform',`translate(${(dx/d*k).toFixed(1)} ${(dy/d*k).toFixed(1)})`);
    const v=Math.min(1,L*a.gain*5); a.lv=Math.max(v,a.lv*.82);
    const open=a.lv>.06||a.sing; const ry=a.sing?Math.max(a.lv*22,a.sing):a.lv*22;
    a.mo.setAttribute('ry',open?Math.min(20,4+ry).toFixed(1):0); a.sm.style.opacity=open?0:1;
    a.sq.setAttribute('transform',`translate(0 90) scale(${(1+a.lv*.07).toFixed(3)} ${(1-a.lv*.09).toFixed(3)}) translate(0 -90)`);
    a.tip.setAttribute('r',(12+a.lv*9).toFixed(1));
    if(a.onLoud){ if(a.lv>.25) a.loud++; else a.loud=Math.max(0,a.loud-1); if(a.loud>20){ a.loud=-9999; a.onLoud(); } }
  }); });
  return o; };
S.argunArm = (o, up) => o.arm.setAttribute('d', up?o.arm.dataset.up:o.arm.dataset.dn);
// speech bubble with typewriter
S.say = (el, text, o) => { clearInterval(el._t); clearTimeout(el._w); const sp=el.querySelector('span')||el; let i=0; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
  if(o){ o.svg.classList.add('talk'); S.argunArm(o,true); }
  sp.textContent=''; el._t=setInterval(()=>{ sp.textContent=text.slice(0,++i); if(i>=text.length){ clearInterval(el._t); el._w=setTimeout(()=>{ if(o){ o.svg.classList.remove('talk'); S.argunArm(o,false); } },900); } },22); };
S.line = slug => { const l=(window.LINES||{})[slug]; return l? (S.lang==='tr'?l[1]:l[0]) : ''; };
S.react = () => S.pick((window.REACT||{})[S.lang]||['!']);
// per-tool waveform glyph
S.hashN = slug => { let h=2166136261; for(const c of slug){ h^=c.charCodeAt(0); h=Math.imul(h,16777619)>>>0; } return h; };
S.wave = (slug) => { let r=S.hashN(slug); const b=[]; for(let i=0;i<9;i++){ r=(Math.imul(r^(r>>>13),2246822507)+i*97)>>>0; b.push(22+(r%79)); } return `<span class="wv">${b.map((h,i)=>`<i style="height:${h}%;--d:${(-i*.13).toFixed(2)}s"></i>`).join('')}</span>`; };
S.footer = host => { host.insertAdjacentHTML('beforeend', `<footer class="sfoot"><div class="sf1">${S.mark()}<div><b>argun<em>/sound</em></b><span>${S.t('Made with Web Audio. Nothing leaves your browser.')}</span></div></div><nav><a href="${root}legal/privacy/">${S.t('Privacy Policy')}</a><a href="${root}legal/terms/">${S.t('Terms of Service')}</a><a href="https://games.argun.dev">${S.t('Games')}</a><a href="https://coop.argun.dev">Coop</a><a href="https://arena.argun.dev">Arena</a><a href="https://tools.argun.dev">${S.t('Tools')}</a><a href="https://argun.dev">argun.dev</a><a href="mailto:hello@argun.dev">hello@argun.dev</a></nav><div data-social></div><small>© 2026 argun.dev</small></footer>`); };
const SAFE={
  brain:["These tones are for relaxing and having fun. The brainwave labels are popular associations, not proven effects, and this is not a medical treatment. Don't use it while driving. If you have epilepsy or a seizure disorder, ask a doctor first.","Bu tonlar rahatlamak ve eğlenmek içindir. Beyin dalgası etiketleri yaygın çağrışımlardır, kanıtlanmış etkiler değildir; bu bir tıbbi tedavi değildir. Araç kullanırken dinleme. Epilepsi ya da nöbet geçmişin varsa önce bir doktora danış."],
  breath:["If you feel dizzy or uncomfortable, stop and breathe normally. This is a relaxation aid, not a medical treatment.","Başın döner ya da rahatsız hissedersen dur ve normal nefes al. Bu bir rahatlama yardımcısıdır, tıbbi tedavi değildir."],
  sleep:["Keep the volume low for long listening, especially with headphones. For babies: keep it quiet and the device well away from the crib.","Uzun dinlemelerde, özellikle kulaklıkla, sesi kısık tut. Bebekler için: sesi düşük tut ve cihazı beşikten uzak yerleştir."],
  loud:["Start with a low volume. Loud, high-pitched or long sounds can harm your hearing and your speakers.","Kısık sesle başla. Yüksek, tiz ya da uzun süreli sesler kulaklarına ve hoparlörlerine zarar verebilir."]};
const SAFE_FOR={binaural:'brain',isochronic:'brain',solfeggio:'brain',breathing:'breath',sleep:'sleep',noise:'sleep',fan:'sleep',heartbeat:'sleep',shepard:'loud','speaker-test':'loud',hearing:'loud'};
S.tool = (init) => {
  S.header();
  const slug = document.body.dataset.tool, i = TOOLS.findIndex(t=>t[0]===slug), T = TOOLS[i];
  document.documentElement.style.setProperty('--h', ORG);
  if(S.lang==='tr') document.title = `${S.tn(T)} — Argun Sound`;
  const main = document.querySelector('main');
  const prev = TOOLS[(i-1+TOOLS.length)%TOOLS.length], next = TOOLS[(i+1)%TOOLS.length];
  main.insertAdjacentHTML('afterbegin', `<div class="thead"><div class="disc" title="Argun">${S.argun('float')}</div><div class="ttl"><div class="bub" id="bub"><span></span></div><div class="k"><b>№ ${String(i+1).padStart(3,'0')}</b><span>${S.t(CATS[T[3]])}</span></div><h1>${S.tn(T)}</h1><p>${S.td(T)}</p></div></div>`);
  main.insertAdjacentHTML('beforeend', `<nav class="tfoot"><a href="${root}${prev[0]}/">${S.wave(prev[0])}<span><small>← ${S.t('Previous')}</small><b>${S.tn(prev)}</b></span></a><a href="${root}${next[0]}/"><span><small>${S.t('Next')} →</small><b>${S.tn(next)}</b></span>${S.wave(next[0])}</a></nav>`);
  S.footer(main);
  const bub=S.$('#bub'), ar=S.argunLive(main.querySelector('.thead .argun'),{onLoud:()=>S.say(bub,S.react(),ar)});
  setTimeout(()=>S.say(bub,S.line(slug)||S.td(T),ar),350);
  main.querySelector('.disc').onclick=()=>{ S.say(bub,S.line(slug)||S.td(T),ar); S.blip(72+S.pick([0,4,7,12]),.06); };
  try{ const r=(S.store('recent')||[]).filter(s=>s!==slug); r.unshift(slug); S.store('recent', r.slice(0,6)); }catch(e){}
  const app = document.getElementById('app'); app.classList.add('fade-in');
  init(app, T);
  const sk=SAFE_FOR[slug]; if(sk) app.insertAdjacentHTML('beforeend',`<p class="note warn">⚠ ${SAFE[sk][S.lang==='tr'?1:0]}</p>`);
};
addEventListener('pointerdown', ()=>{ if(ac && ac.state==='suspended') ac.resume(); }, {passive:true});
})();
