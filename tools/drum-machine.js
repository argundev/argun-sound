S.tool(app=>{
  const D=S.drums;
  const voices=[['Kick',D.kick],['Snare',D.snare],['Clap',D.clap],['Hat',D.hat],['Open',D.ohat],['Tom',D.tom],['Rim',D.rim],['Cow',D.cow]];
  const PRESETS={
    'Four':['1000100010001000','0000100000001000','0000000000000000','1010101010101010','0000000000000000','0000000000000000','0000000000000000','0000000000000000'],
    'Boom bap':['1000000010100000','0000100000001000','0000000000000000','1010101010101010','0000000000000010','0000000000000000','0000000000000000','0000000000000000'],
    'House':['1000100010001000','0000000000000000','0000100000001000','0010001000100010','0000000000000000','0000000000000000','0001000000010000','0000000000000000'],
    'Trap':['1000000000100000','0000000010000000','0000000000000000','1111101111111011','0000000000000000','0000000000000110','0000000000000000','0000000000000000'],
    'Reggaeton':['1000100010001000','0001001000010010','0000000000000000','1010101010101010','0000000000000000','0000000000000000','0001001000010010','0000000000000000'],
    'Funk':['1000001000100100','0000100100001000','0000000000000000','1111111111111111','0000000000000000','0000000000000000','0000000000000001','1000000000000000']
  };
  let pat = S.store('dm')||PRESETS['Four'].map(r=>[...r].map(Number));
  const vol=voices.map(()=>1), mute=voices.map(()=>false);
  const out=S.ac().createGain(); out.connect(S.out());
  app.innerHTML=`<div class="panel stack"><div class="row" id="tr"></div><div class="seq" id="seq"></div><div class="row" id="pr"><span class="lbl">Patterns</span></div></div>`;
  const seq=S.$('#seq',app);
  voices.forEach(([n],r)=>{
    const row=S.h(`<div class="r"><span title="Click to mute">${n}</span>${pat[r].map((v,c)=>`<div class="cell ${v?'on':''}" data-r="${r}" data-c="${c}"></div>`).join('')}</div>`);
    row.querySelector('span').onclick=e=>{mute[r]=!mute[r];e.target.style.opacity=mute[r]?.3:1; if(!mute[r]) voices[r][1](S.now(),out);};
    seq.appendChild(row);
  });
  let paint=null;
  seq.addEventListener('pointerdown',e=>{const c=e.target.closest('.cell'); if(!c) return; S.ac(); const r=+c.dataset.r,k=+c.dataset.c; paint=pat[r][k]?0:1; set(r,k,paint); if(paint) voices[r][1](S.now(),out,{vol:.7}); });
  seq.addEventListener('pointerover',e=>{const c=e.target.closest('.cell'); if(c&&paint!==null) set(+c.dataset.r,+c.dataset.c,paint);});
  addEventListener('pointerup',()=>{paint=null;S.store('dm',pat);});
  const set=(r,c,v)=>{pat[r][c]=v; seq.children[r].children[c+1].classList.toggle('on',!!v);};
  const cells=S.$$('.cell',seq);
  const clock=S.clock({bpm:110,onStep:(s,t)=>{
    voices.forEach(([n,f],r)=>{ if(pat[r][s]&&!mute[r]) f(t,out,{vol:s%4===0?1:.8}); });
    S.at(t,()=>{ cells.forEach(c=>c.classList.toggle('now',+c.dataset.c===s)); });
  }});
  const tr=S.$('#tr',app);
  const pb=S.playBtn(on=>{ on?clock.start():(clock.stop(),cells.forEach(c=>c.classList.remove('now'))); });
  tr.append(pb,
    S.slider({label:'Tempo',min:60,max:180,step:1,value:110,unit:' bpm',oninput:v=>clock.bpm=v}),
    S.slider({label:'Swing',min:0,max:.6,step:.01,value:0,fmt:v=>Math.round(v*100)+'%',oninput:v=>clock.swing=v}),
    S.slider({label:'Volume',min:0,max:1.5,step:.01,value:1,fmt:v=>Math.round(v*100)+'%',oninput:v=>out.gain.value=v}));
  const pr=S.$('#pr',app);
  Object.keys(PRESETS).forEach(k=>{const b=S.h(`<button class="btn sm">${k}</button>`); b.onclick=()=>{PRESETS[k].forEach((row,r)=>[...row].forEach((v,c)=>set(r,c,+v))); S.store('dm',pat);}; pr.appendChild(b);});
  const rnd=S.h(`<button class="btn sm">${S.ICON.dice} Random</button>`); rnd.onclick=()=>{const p=[.5,.25,.1,.6,.08,.08,.12,.05]; pat.forEach((row,r)=>row.forEach((_,c)=>set(r,c,Math.random()<p[r]*(c%4===0&&r===0?1.8:1)?1:0))); S.store('dm',pat);};
  const clr=S.h(`<button class="btn sm">Clear</button>`); clr.onclick=()=>{pat.forEach((row,r)=>row.forEach((_,c)=>set(r,c,0)));S.store('dm',pat);};
  pr.append(rnd,clr);
  addEventListener('keydown',e=>{ if(e.code==='Space'&&e.target===document.body){e.preventDefault();pb.click();} });
  app.insertAdjacentHTML('beforeend','<p class="hint" style="margin-top:14px">Space = play/stop · drag to paint steps · click a row name to mute</p>');
});
