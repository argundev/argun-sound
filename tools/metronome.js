S.tool(app=>{
  let bpm=S.store('met-bpm')||100, beats=4, sub=1, sound='click', accents=[2,1,1,1], vol=.8;
  const SND={click:(t,a)=>S.voice(a===2?1900:a===1?1300:900,t,{type:'square',d:.02,vol:.18*vol*(a?1:.5),filter:5000}),
    wood:(t,a)=>S.drums.rim(t,S.out(),{vol:vol*(a===2?1.3:a?1:.5)}),
    beep:(t,a)=>S.voice(a===2?1760:a===1?880:660,t,{type:'sine',d:.07,vol:.3*vol*(a?1:.5)}),
    cow:(t,a)=>S.drums.cow(t,S.out(),{vol:vol*(a===2?1.2:a?.8:.4)})};
  app.innerHTML=`<div class="panel stack"><div class="center"><div class="row" id="dots" style="justify-content:center;gap:12px"></div><div class="readout" id="rd" style="cursor:ns-resize;touch-action:none">100</div><span class="sub" id="it">Andante</span>
  <div class="row" style="justify-content:center"><button class="btn" data-d="-5">−5</button><button class="btn" data-d="-1">−1</button><span id="pp"></span><button class="btn" data-d="1">+1</button><button class="btn" data-d="5">+5</button></div></div>
  <div class="cols" id="kn"></div><div class="row" id="opt"></div><p class="hint">Space = start/stop · ↑/↓ = tempo · T = tap · Drag the number · Click dots to change accents</p></div>`;
  const rd=S.$('#rd',app), dots=S.$('#dots',app);
  const it=b=>b<60?'Largo':b<76?'Adagio':b<108?'Andante':b<120?'Moderato':b<156?'Allegro':b<176?'Vivace':'Presto';
  const setB=v=>{ bpm=S.clamp(Math.round(v),20,300); rd.textContent=bpm; S.$('#it',app).textContent=it(bpm); clock.bpm=bpm*sub/1; bs.set(bpm); S.store('met-bpm',bpm); clock.bpm=bpm; };
  const renderDots=()=>{ dots.innerHTML=accents.map((a,i)=>`<i data-i="${i}" style="width:${a===2?26:a?20:14}px;height:${a===2?26:a?20:14}px;border-radius:50%;background:var(--line2);cursor:pointer;transition:transform .05s"></i>`).join(''); };
  dots.onclick=e=>{ const d=e.target.closest('i'); if(!d) return; const i=+d.dataset.i; accents[i]=(accents[i]+1)%3; renderDots(); };
  const clock=S.clock({bpm,div:1,steps:999999,onStep:(s,t)=>{}});
  clock.onStep=(s,t)=>{ const total=beats*sub, k=s%total, beat=Math.floor(k/sub), isSub=k%sub!==0;
    SND[sound](t, isSub?0:accents[beat]);
    if(!isSub) S.at(t,()=>{ [...dots.children].forEach((d,i)=>{ d.style.background=i===beat?(accents[i]===2?'var(--acc)':'var(--fg)'):'var(--line2)'; d.style.transform=i===beat?'scale(1.25)':''; }); }); };
  const pb=S.playBtn(on=>{ if(on){ clock.div=sub; clock.start(); } else { clock.stop(); [...dots.children].forEach(d=>{d.style.background='var(--line2)';d.style.transform='';}); } },'Start');
  S.$('#pp',app).appendChild(pb);
  app.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>setB(bpm+ +b.dataset.d));
  const bs=S.slider({label:'Tempo',min:20,max:300,step:1,value:bpm,unit:' bpm',oninput:v=>setB(v)});
  S.$('#kn',app).append(bs,
    S.slider({label:'Beats per bar',min:1,max:12,step:1,value:4,oninput:v=>{beats=v; accents=Array.from({length:v},(_,i)=>i===0?2:1); renderDots();}}),
    S.slider({label:'Volume',min:0,max:1.5,step:.01,value:.8,fmt:v=>Math.round(v*100)+'%',oninput:v=>vol=v}));
  S.$('#opt',app).append(S.seg([['1','♩'],['2','♪♪'],['3','Triplet'],['4','16ths']],'1',v=>{sub=+v; clock.div=sub;}),
    S.seg([['click','Click'],['wood','Wood'],['beep','Beep'],['cow','Cowbell']],'click',v=>sound=v));
  let drag=null; rd.addEventListener('pointerdown',e=>{drag={y:e.clientY,b:bpm}; rd.setPointerCapture(e.pointerId);});
  rd.addEventListener('pointermove',e=>{ if(drag) setB(drag.b+(drag.y-e.clientY)/3); }); rd.addEventListener('pointerup',()=>drag=null);
  let taps=[];
  addEventListener('keydown',e=>{ if(e.target.tagName==='INPUT'&&e.target.type!=='range') return;
    if(e.code==='Space'){e.preventDefault();pb.click();} if(e.key==='ArrowUp'){e.preventDefault();setB(bpm+1);} if(e.key==='ArrowDown'){e.preventDefault();setB(bpm-1);}
    if(e.key==='t'){ const n=performance.now(); taps=taps.filter(x=>n-x<2500); taps.push(n); if(taps.length>1){ setB(60000/((taps.at(-1)-taps[0])/(taps.length-1))); } } });
  renderDots(); setB(bpm);
});
