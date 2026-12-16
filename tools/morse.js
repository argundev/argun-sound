S.tool(app=>{
  const M={a:'.-',b:'-...',c:'-.-.',d:'-..',e:'.',f:'..-.',g:'--.',h:'....',i:'..',j:'.---',k:'-.-',l:'.-..',m:'--',n:'-.',o:'---',p:'.--.',q:'--.-',r:'.-.',s:'...',t:'-',u:'..-',v:'...-',w:'.--',x:'-..-',y:'-.--',z:'--..',
    0:'-----',1:'.----',2:'..---',3:'...--',4:'....-',5:'.....',6:'-....',7:'--...',8:'---..',9:'----.','.':'.-.-.-',',':'--..--','?':'..--..','!':'-.-.--','/':'-..-.','@':'.--.-.','=':'-...-','\'':'.----.','(':'-.--.',')':'-.--.-',':':'---...','&':'.-...'};
  const R=Object.fromEntries(Object.entries(M).map(([k,v])=>[v,k]));
  let wpm=18, tone=650, playing=null, vol=.35;
  app.innerHTML=`<div class="panel stack"><textarea id="tx" rows="3" placeholder="Type a message…" style="font-size:20px">SOS hello world</textarea>
  <div id="mo" class="mono" style="font-size:22px;letter-spacing:.1em;line-height:1.7;min-height:44px;word-break:break-word"></div>
  <div class="row" id="tr"></div><div class="cols" id="kn"></div>
  <div><span class="lbl">Key it yourself</span><div class="row" style="margin-top:8px"><button class="btn big" id="key" style="touch-action:none;min-width:160px;justify-content:center">Hold to key</button><div class="mono" id="kin" style="font-size:22px;flex:1;min-height:30px"></div><div class="mono" id="kout" style="font-size:24px;font-weight:700"></div><button class="btn sm" id="kclr">Clear</button></div><p class="hint" style="margin-top:6px">Or hold the Space bar. Short = dot, long = dash.</p></div></div>`;
  const tx=S.$('#tx',app), mo=S.$('#mo',app);
  const enc=s=>s.toLowerCase().split('').map(c=>c===' '?'/':M[c]||'').filter(Boolean);
  const render=(hi=-1)=>{ mo.innerHTML=enc(tx.value).map((c,i)=>`<span style="${i===hi?'color:var(--h)':''}">${c.replace(/\./g,'•').replace(/-/g,'—')}</span>`).join(' '); };
  tx.oninput=()=>render();
  const play=()=>{ stop(); const A=S.ac(), u=1.2/wpm, o=A.createOscillator(), g=A.createGain(); o.frequency.value=tone; g.gain.value=0; o.connect(g); g.connect(S.out());
    let t=A.currentTime+.1; const codes=enc(tx.value); codes.forEach((c,i)=>{ S.at(t,()=>render(i)); if(c==='/'){ t+=u*4; return; } [...c].forEach(s=>{ const d=s==='.'?u:u*3; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vol,t+.004); g.gain.setValueAtTime(vol,t+d-.004); g.gain.linearRampToValueAtTime(0,t+d); t+=d+u; }); t+=u*2; });
    o.start(); o.stop(t+.1); S.at(t,()=>{render();pb.set(false);}); playing=o; };
  const stop=()=>{ if(playing) try{playing.stop()}catch(e){} playing=null; render(); };
  const pb=S.playBtn(on=>on?play():stop());
  const dl=S.h(`<button class="btn">${S.ICON.dl} WAV</button>`);
  dl.onclick=async()=>{ const sr=22050, u=1.2/wpm; let T=.2; enc(tx.value).forEach(c=>{ if(c==='/'){T+=u*4;return;} [...c].forEach(s=>T+=(s==='.'?u:u*3)+u); T+=u*2; });
    const O=new OfflineAudioContext(1,Math.ceil(sr*T),sr), o=O.createOscillator(), g=O.createGain(); o.frequency.value=tone; g.gain.value=0; o.connect(g); g.connect(O.destination); let t=.1;
    enc(tx.value).forEach(c=>{ if(c==='/'){t+=u*4;return;} [...c].forEach(s=>{ const d=s==='.'?u:u*3; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vol,t+.004); g.gain.setValueAtTime(vol,t+d-.004); g.gain.linearRampToValueAtTime(0,t+d); t+=d+u; }); t+=u*2; });
    o.start(); S.download(S.wav(await O.startRendering()),'morse.wav'); };
  const cp=S.h('<button class="btn">Copy code</button>'); cp.onclick=()=>navigator.clipboard?.writeText(enc(tx.value).join(' '));
  S.$('#tr',app).append(pb,dl,cp);
  S.$('#kn',app).append(S.slider({label:'Speed',min:5,max:40,step:1,value:18,unit:' wpm',oninput:v=>wpm=v}),S.slider({label:'Tone',min:300,max:1200,step:1,value:650,unit:' Hz',oninput:v=>tone=v}),S.slider({label:'Volume',min:0,max:1,step:.01,value:.35,fmt:v=>Math.round(v*100)+'%',oninput:v=>vol=v}));
  // straight key
  let ko=null, kg=null, kt=0, sym='', gap=null, out='';
  const kin=S.$('#kin',app), kout=S.$('#kout',app);
  const kd=()=>{ if(ko) return; const A=S.ac(); clearTimeout(gap); ko=A.createOscillator(); kg=A.createGain(); ko.frequency.value=tone; kg.gain.value=0; kg.gain.setTargetAtTime(vol,A.currentTime,.003); ko.connect(kg); kg.connect(S.out()); ko.start(); kt=performance.now(); S.$('#key',app).classList.add('on'); };
  const ku=()=>{ if(!ko) return; kg.gain.setTargetAtTime(0,S.now(),.003); ko.stop(S.now()+.05); ko=null; S.$('#key',app).classList.remove('on'); const dt=performance.now()-kt, u=1200/wpm; sym+=dt<u*2?'.':'-'; kin.textContent=sym.replace(/\./g,'•').replace(/-/g,'—');
    gap=setTimeout(()=>{ out+=R[sym]||'?'; sym=''; kin.textContent=''; kout.textContent=out.toUpperCase(); gap=setTimeout(()=>{ out+=' '; kout.textContent=out.toUpperCase(); },u*5); },u*3); };
  const key=S.$('#key',app); key.addEventListener('pointerdown',e=>{key.setPointerCapture(e.pointerId);kd();}); key.addEventListener('pointerup',ku); key.addEventListener('pointercancel',ku);
  addEventListener('keydown',e=>{ if(e.code==='Space'&&document.activeElement!==tx){ e.preventDefault(); if(!e.repeat) kd(); } }); addEventListener('keyup',e=>{ if(e.code==='Space'&&document.activeElement!==tx) ku(); });
  S.$('#kclr',app).onclick=()=>{ out=''; sym=''; kout.textContent=''; kin.textContent=''; };
  render();
});
