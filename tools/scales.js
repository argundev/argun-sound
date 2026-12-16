S.tool(app=>{
  const SC={'Major (Ionian)':[0,2,4,5,7,9,11],'Natural minor':[0,2,3,5,7,8,10],'Harmonic minor':[0,2,3,5,7,8,11],'Melodic minor':[0,2,3,5,7,9,11],'Dorian':[0,2,3,5,7,9,10],'Phrygian':[0,1,3,5,7,8,10],'Lydian':[0,2,4,6,7,9,11],'Mixolydian':[0,2,4,5,7,9,10],'Locrian':[0,1,3,5,6,8,10],
    'Major pentatonic':[0,2,4,7,9],'Minor pentatonic':[0,3,5,7,10],'Blues':[0,3,5,6,7,10],'Whole tone':[0,2,4,6,8,10],'Chromatic':[0,1,2,3,4,5,6,7,8,9,10,11],'Hijaz':[0,1,4,5,7,8,10],'Japanese (In)':[0,1,5,7,8],'Hungarian minor':[0,2,3,6,7,8,11]};
  let name='Major (Ionian)', root=0, bpm=160, timers=[];
  const bus=S.bus({rev:.2});
  app.innerHTML=`<div class="panel stack"><div class="row" id="tr"></div><div id="kb"></div><div class="row" style="justify-content:space-between"><span class="mono" id="nt" style="font-size:18px"></span><span class="mono sub" id="iv"></span></div><div class="row" id="pl"></div></div>`;
  const ks=S.h(`<select>${S.NOTES.map((n,i)=>`<option value="${i}">${n}</option>`).join('')}</select>`); ks.onchange=()=>{root=+ks.value;show();};
  const ss=S.h(`<select>${Object.keys(SC).map(n=>`<option>${n}</option>`).join('')}</select>`); ss.onchange=()=>{name=ss.value;show();};
  S.$('#tr',app).append(ks,ss);
  const kb=S.keyboard(S.$('#kb',app),{start:48,octaves:2,onDown:m=>{ const v=S.V.ep(S.mtof(m),S.now(),bus,.6); setTimeout(()=>v.stop(S.now()),900); },onUp:()=>{}});
  const show=()=>{ const s=SC[name]; S.$$('[data-m]',kb.el).forEach(k=>{ const m=+k.dataset.m, d=((m-root)%12+12)%12, inS=s.includes(d); k.style.background=inS?(d===0?'var(--h)':(k.classList.contains('b')?'color-mix(in oklab,var(--h) 70%,#000)':'color-mix(in oklab,var(--h) 30%,var(--bg))')):''; });
    S.$('#nt',app).textContent=s.map(i=>S.NOTES[(root+i)%12]).join('  '); S.$('#iv',app).textContent=s.map((x,i)=>i?{1:'H',2:'W',3:'W+H',4:'2W'}[x-s[i-1]]:'').filter(Boolean).concat({1:'H',2:'W',3:'W+H',4:'2W'}[12-s.at(-1)]).join(' · '); };
  const play=(dir)=>{ timers.forEach(clearTimeout); timers=[]; const s=SC[name], ns=[...s.map(i=>48+root+i),60+root]; const seq=dir==='up'?ns:dir==='down'?ns.slice().reverse():[...ns,...ns.slice(0,-1).reverse()]; const b=60/bpm;
    seq.forEach((m,i)=>timers.push(setTimeout(()=>{ kb.down(m); setTimeout(()=>kb.up(m),b*900); },i*b*1000))); };
  [['up','▲ Up'],['down','▼ Down'],['both','▲▼ Both']].forEach(([d,l])=>{ const b=S.h(`<button class="btn">${l}</button>`); b.onclick=()=>{S.ac();play(d);}; S.$('#pl',app).appendChild(b); });
  S.$('#pl',app).append(S.slider({label:'Tempo',min:60,max:300,step:1,value:160,unit:' bpm',oninput:v=>bpm=v}));
  show();
});
