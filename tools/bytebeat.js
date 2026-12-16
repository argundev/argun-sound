S.tool(app=>{
  const P=[['Classic','t*(t>>5|t>>8)>>(t>>16)'],['Crowd','((t<<1)^((t<<1)+(t>>7)&t>>12))|t>>(4-(1^7&(t>>19)))|t>>7'],['Sierpinski','t&t>>8'],['Melody','t*(42&t>>10)'],['Bass','(t*5&t>>7)|(t*3&t>>10)'],['Chaos','t*((t>>12|t>>8)&63&t>>4)'],['Arp','t*[1,1.25,1.5,2][t>>13&3]&128'],['Glitch','(t>>6|t|t>>(t>>16))*10+((t>>11)&7)']];
  let fn=null, t=0, rate=8000, sp=null, vol=.3, playing=false, err='';
  const A=S.ac(), g=A.createGain(), ana=A.createAnalyser(); g.gain.value=0; g.connect(ana); ana.connect(S.out());
  app.innerHTML=`<div class="panel stack"><textarea id="ex" rows="2" spellcheck="false" style="font-size:18px"></textarea><span class="mono hint" id="er"></span><div class="row" id="tr"></div><div class="row" id="pr"></div><canvas class="viz" id="cv" style="height:180px"></canvas><p class="hint">Each sample is computed from t (time). Output is used as 0–255. Uses JavaScript operators: & | ^ >> << * % etc.</p></div>`;
  const ex=S.$('#ex',app);
  const compile=()=>{ try{ const f=new Function('t','with(Math){return ('+ex.value+')}'); f(1); fn=f; S.$('#er',app).textContent=''; S.store('bb',ex.value); }catch(e){ S.$('#er',app).textContent='⚠ '+e.message; } };
  ex.value=S.store('bb')||P[0][1]; ex.oninput=compile; compile();
  const start=()=>{ sp=A.createScriptProcessor(2048,0,1); const step=rate/A.sampleRate; sp.onaudioprocess=e=>{ const o=e.outputBuffer.getChannelData(0), st=rate/A.sampleRate; for(let i=0;i<o.length;i++){ let v=0; try{ v=fn(Math.floor(t)); }catch(x){} o[i]=((v&255)/127.5-1); t+=st; } }; sp.connect(g); g.gain.setTargetAtTime(vol,S.now(),.02); };
  const stop=()=>{ g.gain.setTargetAtTime(0,S.now(),.02); setTimeout(()=>{ sp&&sp.disconnect(); sp=null; },100); };
  const rs=S.h('<button class="btn">Restart t</button>'); rs.onclick=()=>t=0;
  S.$('#tr',app).append(S.playBtn(on=>{ playing=on; on?start():stop(); }),rs,S.seg([['8000','8 kHz'],['11025','11 kHz'],['22050','22 kHz'],['44100','44 kHz']],'8000',v=>{ rate=+v; if(playing){ stop(); setTimeout(start,120); } }),
    S.slider({label:'Volume',min:0,max:.8,step:.01,value:.3,fmt:v=>Math.round(v*100)+'%',oninput:v=>{vol=v; if(playing) g.gain.value=v;}}));
  P.forEach(([n,e])=>{ const b=S.h(`<button class="btn sm">${n}</button>`); b.onclick=()=>{ ex.value=e; compile(); t=0; }; S.$('#pr',app).appendChild(b); });
  const cv=S.$('#cv',app), ctx=S.canvas(cv,180), d=new Float32Array(1024);
  S.loop(()=>{ const W=cv.W,H=cv.H; ctx.clearRect(0,0,W,H); ana.getFloatTimeDomainData(d); ctx.fillStyle=S.css('--h'); for(let i=0;i<d.length;i++){ ctx.fillRect(i/d.length*W,H/2-d[i]*H*.45,2,2); } });
});
