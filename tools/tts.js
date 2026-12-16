S.tool(app=>{
  const syn=window.speechSynthesis; let voices=[], rate=1, pitch=1, vol=1;
  app.innerHTML=`<div class="panel stack"><textarea id="tx" rows="6" style="font-size:18px;font-family:var(--f);line-height:1.55">Hello! I'm the voice built into your browser. Type anything and I'll read it out loud.</textarea><div class="row" id="tr"></div><div class="cols" id="kn"></div><p class="note" id="nt">Uses your browser's built-in voices. Some "online" voices (marked ☁) are processed by your browser vendor; local voices stay on your device.</p></div>`;
  if(!syn){ S.$('#nt',app).textContent=S.t('Your browser does not support speech synthesis.'); return; }
  const tx=S.$('#tx',app);
  if(S.lang==='tr') tx.value='Merhaba! Ben tarayıcınızın içindeki sesim. Bir şey yazın, size sesli okuyayım.';
  const vs=S.h('<select style="max-width:320px"></select>');
  const load=()=>{ voices=syn.getVoices(); const pref=S.lang==='tr'?'tr':'en'; const sorted=voices.slice().sort((a,b)=>(b.lang.startsWith(pref)-a.lang.startsWith(pref))||a.lang.localeCompare(b.lang)); vs.innerHTML=sorted.map(v=>`<option value="${S.esc(v.name)}">${v.localService?'':'☁ '}${S.esc(v.name)} — ${v.lang}</option>`).join(''); };
  load(); syn.onvoiceschanged=load;
  const speak=()=>{ syn.cancel(); const u=new SpeechSynthesisUtterance(tx.value); const v=voices.find(x=>x.name===vs.value); if(v){ u.voice=v; u.lang=v.lang; } u.rate=rate; u.pitch=pitch; u.volume=vol;
    u.onboundary=e=>{ if(e.name==='word'){ tx.focus(); tx.setSelectionRange(e.charIndex,e.charIndex+(e.charLength||tx.value.slice(e.charIndex).search(/\s|$/))); } }; u.onend=()=>pb.set(false); syn.speak(u); };
  const pb=S.playBtn(on=>on?speak():syn.cancel(),'Speak');
  const ps=S.h(`<button class="btn">${S.ICON.pause} Pause</button>`); ps.onclick=()=>{ if(syn.paused){ syn.resume(); ps.classList.remove('on'); } else { syn.pause(); ps.classList.add('on'); } };
  S.$('#tr',app).append(pb,ps,vs);
  S.$('#kn',app).append(S.slider({label:'Rate',min:.3,max:2.5,step:.05,value:1,unit:'×',oninput:v=>rate=v}),S.slider({label:'Pitch',min:0,max:2,step:.05,value:1,oninput:v=>pitch=v}),S.slider({label:'Volume',min:0,max:1,step:.01,value:1,fmt:v=>Math.round(v*100)+'%',oninput:v=>vol=v}));
});
