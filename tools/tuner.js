S.tool(app=>{
  let ref=440, mic=null, ana=null, buf=null, inst='chromatic', smooth=null;
  const INST={chromatic:null,guitar:[40,45,50,55,59,64],bass:[28,33,38,43],ukulele:[67,60,64,69],violin:[55,62,69,76]};
  app.innerHTML=`<div class="panel stack"><div class="center" style="padding:10px 0"><div id="nt" style="font-size:clamp(90px,18vw,180px);font-weight:800;letter-spacing:-.06em;line-height:.9">—</div><span class="mono sub" id="hz">Press start and play a note</span>
  <div style="position:relative;width:min(560px,100%);height:70px"><div style="position:absolute;left:0;right:0;top:34px;height:2px;background:var(--line2)"></div><div id="tk"></div><div id="nd" style="position:absolute;top:8px;left:50%;width:4px;height:54px;margin-left:-2px;border-radius:3px;background:var(--fg);transition:left .08s,background .2s"></div></div>
  <div class="mono" id="ct" style="font-size:20px">0 ¢</div><div class="row" id="st" style="justify-content:center"></div><div class="row" id="tr" style="justify-content:center"></div></div><div class="cols" id="kn"></div></div>`;
  const tk=S.$('#tk',app); for(let c=-50;c<=50;c+=10) tk.insertAdjacentHTML('beforeend',`<i style="position:absolute;left:${50+c}%;top:${c===0?20:28}px;width:2px;height:${c===0?30:14}px;background:${c===0?'var(--ok)':'var(--line2)'}"></i>`);
  const startB=S.h(`<button class="btn pri big">${S.ICON.mic}<span>Start tuner</span></button>`);
  startB.onclick=async()=>{ if(mic){ mic.stop(); mic=null; startB.innerHTML=`${S.ICON.mic}<span>Start tuner</span>`; return; }
    try{ mic=await S.mic(); ana=S.ac().createAnalyser(); ana.fftSize=4096; buf=new Float32Array(ana.fftSize); mic.src.connect(ana); startB.innerHTML=`${S.ICON.stop}<span>Stop</span>`; }catch(e){ S.$('#hz',app).textContent='Microphone access was blocked.'; } };
  const refTone=S.h('<button class="btn big">Reference tone</button>'); let rt=null;
  refTone.onclick=()=>{ if(rt){rt.stop();rt=null;refTone.classList.remove('on');return;} rt=S.voice(ref,S.now(),{type:'sine',a:.05,s:1,d:.1,vol:.2,r:.1}); refTone.classList.add('on'); };
  S.$('#tr',app).append(startB,refTone);
  S.$('#kn',app).append(S.seg([['chromatic','Chromatic'],['guitar','Guitar'],['bass','Bass'],['ukulele','Ukulele'],['violin','Violin']],'chromatic',v=>{inst=v;renderStrings();}),
    S.slider({label:'A4 reference',min:415,max:466,step:1,value:440,unit:' Hz',oninput:v=>ref=v}));
  const renderStrings=()=>{ const s=INST[inst]; S.$('#st',app).innerHTML=s?s.map(m=>`<button class="btn sm" data-m="${m}">${S.nname(m)}</button>`).join(''):''; };
  S.$('#st',app).onclick=e=>{ const b=e.target.closest('[data-m]'); if(b) S.voice(ref*Math.pow(2,(+b.dataset.m-69)/12),S.now(),{type:'triangle',d:1.5,vol:.25}); };
  // autocorrelation (ACF2+)
  const detect=(b,sr)=>{ let n=b.length, rms=0; for(let i=0;i<n;i++) rms+=b[i]*b[i]; rms=Math.sqrt(rms/n); if(rms<.01) return -1;
    let r1=0,r2=n-1; const th=.2; for(let i=0;i<n/2;i++) if(Math.abs(b[i])<th){r1=i;break;} for(let i=1;i<n/2;i++) if(Math.abs(b[n-i])<th){r2=n-i;break;}
    const x=b.slice(r1,r2); n=x.length; const c=new Float32Array(n); for(let i=0;i<n;i++) for(let j=0;j<n-i;j++) c[i]+=x[j]*x[j+i];
    let d=0; while(c[d]>c[d+1]) d++; let mx=-1,mp=-1; for(let i=d;i<n;i++) if(c[i]>mx){mx=c[i];mp=i;}
    let T0=mp; const a=c[T0-1],bb=c[T0],cc=c[T0+1]; const A2=(a+cc-2*bb)/2, B=(cc-a)/2; if(A2) T0=T0-B/(2*A2); return sr/T0; };
  let lastT=0;
  S.loop(t=>{ if(!ana||t-lastT<45) return; lastT=t; ana.getFloatTimeDomainData(buf); const f=detect(buf.subarray(0,2048),S.ac().sampleRate);
    if(f<30||f>2000){ return; }
    smooth=smooth?smooth*.6+f*.4:f; if(Math.abs(smooth-f)/f>.06) smooth=f;
    const mf=69+12*Math.log2(smooth/ref); let m=Math.round(mf);
    const s=INST[inst]; if(s){ m=s.reduce((a,b)=>Math.abs(b-mf)<Math.abs(a-mf)?b:a); }
    const cents=Math.round((mf-m)*100), cc=S.clamp(cents,-50,50);
    S.$('#nt',app).innerHTML=S.NOTES[(m%12+12)%12]+`<small style="font-size:.35em;color:var(--mut);font-weight:500">${Math.floor(m/12)-1}</small>`;
    S.$('#hz',app).textContent=smooth.toFixed(1)+' Hz';
    S.$('#ct',app).textContent=(cents>0?'+':'')+cents+' ¢';
    const nd=S.$('#nd',app); nd.style.left=(50+cc)+'%'; const ok=Math.abs(cents)<5; nd.style.background=ok?'var(--ok)':Math.abs(cents)<15?'var(--acc2)':'var(--acc)';
    S.$('#nt',app).style.color=ok?'var(--ok)':''; });
});
