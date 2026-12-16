(function(){
S.header();
S.footer(S.$('#ft'));
const TRL=S.lang==='tr';
if(TRL){ S.$('.hero h1').innerHTML='Biraz<br><span>gürültü</span><br>yap<em>.</em>'; document.title='Argun Sound — Tarayıcında 100 ücretsiz ses oyuncağı'; }
const SAY={
  en:{hi:"Hi, I'm Argun! Press my keys and I'll sing.",idle:"Go on, press one. I don't bite.",unjam:"Phew. Good session.",
    sing:["La la laaa!","Higher! Higher!","Ooh, I like that one.","Do it again!","Encore!","I'm basically a pop star now.","Was that a C? It felt like a C."],
    tap:["Boop! That tickles.","My antenna picks up good vibes.","100 toys and I've tried them all. Twice.","Headphones on. Volume sensible.","Psst — try the Drum Machine.","I only have one eye, but two ears. Kind of."]},
  tr:{hi:"Selam, ben Argun! Tuşlara bas, ben söyleyeyim.",idle:"Hadi, birine bas. Ben ısırmam.",unjam:"Oh be. Güzel seanstı.",
    sing:["La la laaa!","Daha tiz! Daha tiz!","Ooo, bunu sevdim.","Bir daha!","Bis! Bis!","Resmen pop yıldızıyım.","Bu Do muydu? Do gibi hissettirdi."],
    tap:["Bup! Gıdıklandım.","Antenim güzel frekanslar yakalıyor.","100 oyuncak var, hepsini denedim. İki kere.","Kulaklık takılı, ses makul seviyede.","Pst — Davul Makinesi'ni dene.","Tek gözüm var ama iki kulağım var. Sayılır."]}
}[S.lang];

const grid=S.$('#grid'), q=S.$('#q'), tabs=S.$('#tabs'), C=S.cats();
let cat='all';
S.$('#cnt').textContent=TOOLS.length;
S.$('#ihn').textContent=TOOLS.length+' '+(TRL?'oyuncak':'toys');
grid.innerHTML=TOOLS.map((T,i)=>`<li data-c="${T[3]}" data-s="${(T[1]+' '+T[2]+' '+(T[5]||'')+' '+(T[6]||'')+' '+C[T[3]]).toLowerCase()}"><a class="card" href="${T[0]}/" data-i="${i}" title="${S.esc(S.td(T))}"><div class="n"><span>№ ${String(i+1).padStart(3,'0')}</span><span class="c">${C[T[3]]}</span></div>${S.wave(T[0])}<h3>${S.tn(T)}</h3><p>${S.td(T)}</p></a></li>`).join('');
const counts={all:TOOLS.length}; TOOLS.forEach(t=>counts[t[3]]=(counts[t[3]]||0)+1);
tabs.innerHTML=[['all',S.t('All')],...Object.entries(C)].map(([k,v])=>`<button data-k="${k}" class="${k==='all'?'on':''}">${v}<sup>${counts[k]}</sup></button>`).join('');
tabs.onclick=e=>{ const b=e.target.closest('button'); if(!b) return; cat=b.dataset.k; S.$$('button',tabs).forEach(x=>x.classList.toggle('on',x===b)); filter(); S.blip(60+[...tabs.children].indexOf(b)*2); };
const filter=()=>{ const s=q.value.trim().toLowerCase(); let n=0; S.$$('li',grid).forEach(li=>{ const ok=(cat==='all'||li.dataset.c===cat)&&(!s||li.dataset.s.includes(s)); li.hidden=!ok; n+=ok; }); S.$('#empty').hidden=n>0; };
q.oninput=filter;
addEventListener('keydown',e=>{ if(e.key==='/'&&document.activeElement!==q){e.preventDefault();q.focus();} if(e.key==='Escape'){q.value='';filter();q.blur();} });

const tk=S.$('#tk'); const items=TOOLS.map(T=>`<span>${S.tn(T)}</span><b></b>`).join(''); tk.innerHTML=items+items;

const PENT=[0,2,4,7,9]; let unlocked=false;
addEventListener('pointerdown',()=>{unlocked=true;S.ac();},{once:true});

// peeking Argun comments on hovered card
const peek=S.$('#peek'); peek.querySelector('.pa').innerHTML=S.argun('float'); const pk=S.argunLive(peek.querySelector('.argun')), pb=peek.querySelector('.bub');
new IntersectionObserver(es=>es.forEach(e=>peek.classList.toggle('show',e.isIntersecting)),{threshold:.05}).observe(grid);
let pkT; grid.addEventListener('pointerover',e=>{ const a=e.target.closest('.card'); if(!a||a.contains(e.relatedTarget)||e.pointerType!=='mouse') return; const i=+a.dataset.i;
  if(unlocked) S.blip(60+PENT[i%5]+12*Math.floor((i%10)/5),.04);
  clearTimeout(pkT); pkT=setTimeout(()=>{ const l=S.line(TOOLS[i][0]); if(l) S.say(pb,l,pk); },160); });
grid.addEventListener('pointerleave',()=>{ clearTimeout(pkT); pb.classList.remove('pop'); });

S.$('#lucky').onclick=e=>{ e.preventDefault(); const cards=S.$$('.card').filter(c=>!c.parentNode.hidden); let k=0; const pick=S.pick(cards);
  const iv=setInterval(()=>{ cards.forEach(c=>c.classList.remove('flash')); const c=k<14?S.pick(cards):pick; c.classList.add('flash'); S.blip(60+PENT[k%5]+(k>7?12:0),.06); if(k===0) c.scrollIntoView({block:'center',behavior:'smooth'}); if(k++>=15){ clearInterval(iv); pick.scrollIntoView({block:'center',behavior:'smooth'}); setTimeout(()=>location.href=pick.getAttribute('href'),700); } },90); };

const rec=(S.store('recent')||[]).map(s=>TOOLS.find(t=>t[0]===s)).filter(Boolean);
if(rec.length){ const r=S.$('#recent'); r.hidden=false; r.innerHTML=`<span>${S.t('Recently played')}</span>`+rec.map(t=>`<a href="${t[0]}/">${S.tn(t)}</a>`).join(''); }

/* ---------- Argun sings ---------- */
const ah=S.$('#ah'); ah.innerHTML=S.argun('float'); const ar=S.argunLive(ah.querySelector('.argun'),{gain:1.3}), hb=S.$('#hb'), sun=S.$('.sun');
setTimeout(()=>S.say(hb,SAY.hi,ar),500);
const F={a:[850,1220],e:[480,1850],i:[330,2300],o:[520,880],u:[360,720]};
let bus;
const sing=(m,v,t,dur)=>{ const a=S.ac(); if(!bus) bus=S.bus({rev:.3,delay:.18,time:.28,fb:.25});
  const f=S.mtof(m), o=a.createOscillator(), o2=a.createOscillator(), g=a.createGain(), lfo=a.createOscillator(), lg=a.createGain();
  o.type='sawtooth'; o2.type='triangle'; o.frequency.setValueAtTime(f*.96,t); o.frequency.exponentialRampToValueAtTime(f,t+.06); o2.frequency.value=f*2.003;
  lfo.frequency.value=5.6; lg.gain.setValueAtTime(0,t); lg.gain.linearRampToValueAtTime(f*.014,t+.25); lfo.connect(lg); lg.connect(o.frequency);
  const mix=a.createGain(); o.connect(mix); const g2=a.createGain(); g2.gain.value=.12; o2.connect(g2); g2.connect(mix);
  const [f1,f2]=F[v]; [[f1,7,1],[f2,9,.55],[f2*1.9,10,.2]].forEach(([fr,Q,gn])=>{ const bp=a.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=fr; bp.Q.value=Q; const bg=a.createGain(); bg.gain.value=gn*2.6; mix.connect(bp); bp.connect(bg); bg.connect(g); });
  g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.55,t+.035); g.connect(bus);
  [o,o2,lfo].forEach(x=>x.start(t));
  const stop=(at)=>{ at=Math.max(at,a.currentTime); g.gain.cancelScheduledValues(at); g.gain.setValueAtTime(g.gain.value||.55,at); g.gain.linearRampToValueAtTime(0,at+.22); [o,o2,lfo].forEach(x=>x.stop(at+.25)); };
  if(dur) stop(t+dur); return stop; };
const KEYS=[['do',0,'o'],['re',2,'e'],['mi',4,'i'],['sol',7,'o'],['la',9,'a']];
const keysEl=S.$('#keys'), kb='qwertasdfg';
const list=[]; [12,0].forEach(oc=>KEYS.forEach(([s,n,v])=>list.push({s,m:60+oc+n,v,hi:oc>0})));
keysEl.innerHTML=list.map((k,i)=>`<button class="key ${k.hi?'hi':''}" data-i="${i}">${k.s}<small>${kb[i].toUpperCase()}</small></button>`).join('');
const btns=[...keysEl.children]; let cur=null, ptr=null, notes=0, lastAct=0;
const down=i=>{ const k=list[i]; if(cur&&cur.i===i) return; up(); S.ac(); const stop=sing(k.m,k.v,S.now()); cur={i,stop}; btns[i].classList.add('on');
  ar.sing=6+(k.hi?6:0); S.argunArm(ar,true); S.$('#stn').textContent=S.nname(k.m); sun.style.transform=`scale(${1.03+(k.hi?.03:0)})`; lastAct=Date.now();
  if(++notes===1||Math.random()<.14) S.say(hb,S.pick(SAY.sing),null); };
const up=()=>{ if(!cur) return; cur.stop(S.now()); btns[cur.i].classList.remove('on'); cur=null; ar.sing=0; S.argunArm(ar,false); sun.style.transform=''; };
const at=e=>{ const el=document.elementFromPoint(e.clientX,e.clientY); const b=el&&el.closest('.key'); return b?+b.dataset.i:null; };
keysEl.addEventListener('pointerdown',e=>{ const i=at(e); if(i===null) return; e.preventDefault(); keysEl.setPointerCapture(e.pointerId); ptr=e.pointerId; down(i); });
keysEl.addEventListener('pointermove',e=>{ if(ptr!==e.pointerId) return; const i=at(e); if(i===null) up(); else down(i); });
const rel=()=>{ ptr=null; up(); }; keysEl.addEventListener('pointerup',rel); keysEl.addEventListener('pointercancel',rel);
addEventListener('keydown',e=>{ if(e.repeat||document.activeElement===q||e.metaKey||e.ctrlKey) return; const i=kb.indexOf(e.key.toLowerCase()); if(i>=0) down(i); });
addEventListener('keyup',e=>{ const i=kb.indexOf(e.key.toLowerCase()); if(i>=0&&cur&&cur.i===i) up(); });

// tap Argun
S.$('.scene').addEventListener('click',e=>{ if(e.target.closest('.bub')) return; S.ac(); sing(72+S.pick([0,4,7]),'u',S.now(),.16); S.say(hb,S.pick(SAY.tap),ar); lastAct=Date.now(); });

// jam mode: each press plays the next Turkish folk song (window.SONGS, assets/songs.js)
const jb=S.$('#jam'), jst=S.$('#jst'); let jam=null, si=(S.store('jam')??-1);
const near=m=>{ let bi=0,bd=99; list.forEach((k,i)=>{ const d=Math.abs(k.m-m); if(d<bd){bd=d;bi=i;} }); return bi; };
const flashKey=(i,t,m)=>{ const d=Math.max(0,(t-S.now())*1000); setTimeout(()=>{ btns[i].classList.add('on'); S.$('#stn').textContent=S.nname(Math.round(m)); setTimeout(()=>btns[i].classList.remove('on'),150); },d); };
const VW=['a','o','e','a','u','i'];
const DR={'2/4':[[0,'k'],[1,'r'],[2,'t'],[3,'r']],'9/8':[[0,'k'],[2,'t'],[4,'k'],[6,'t'],[7,'r'],[8,'r']],'10/8':[[0,'k'],[3,'t'],[5,'k'],[7,'t'],[8,'r']]};
const pluck=(m,t,d)=>{ const a=S.ac(), o=a.createOscillator(), f=a.createBiquadFilter(), g=a.createGain(), len=Math.min(d,.6)+.25;
  o.type='sawtooth'; o.frequency.value=S.mtof(m); f.type='lowpass'; f.Q.value=2; f.frequency.setValueAtTime(3800,t); f.frequency.exponentialRampToValueAtTime(500,t+len);
  g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.16,t+.005); g.gain.exponentialRampToValueAtTime(.001,t+len); o.connect(f); f.connect(g); g.connect(bus); o.start(t); o.stop(t+len+.05); };
const playSong=()=>{ if(jam) clearInterval(jam); si=(si+1)%SONGS.length; S.store('jam',si);
  const so=SONGS[si], D=S.drums, out=S.out(), e8=so.w/8, meas=so.u[0]*(8/so.u[1])*e8, pat=DR[so.u.join('/')]||DR['2/4'];
  const t0=S.now()+.12, len=so.ev.reduce((a,e)=>a+e[1],0), tEnd=t0+len*2; let i=0, t=t0, mi=0, ms0=t0-so.ph*meas;
  jam=setInterval(()=>{ const hz=S.now()+.15;
    while(t<hz && t<tEnd-.01){ const [m,d]=so.ev[i]; if(m&&!cur){ sing(m,VW[i%VW.length],t,Math.max(.12,d*.92)); pluck(m,t,d); flashKey(near(m),t,m); } t+=d; i=(i+1)%so.ev.length; }
    while(ms0+mi*meas<hz && ms0+mi*meas<tEnd){ const base=ms0+mi*meas; pat.forEach(([p,k])=>{ const tt=base+p*e8; if(tt<t0-.01||tt>=tEnd) return;
      if(k==='k') D.kick(tt,out,{vol:.75}); else if(k==='t') D.tom(tt,out,{vol:.4,pitch:1.5}); else D.rim(tt,out,{vol:.14}); }); mi++; }
    if(S.now()>tEnd+.3) stopJam(); },25);
  jst.hidden=false; jb.classList.add('on'); jb.textContent=`${S.t('Jam')} ${si+1}/${SONGS.length}`; S.say(hb,'♪ '+so.n,ar); lastAct=Date.now(); };
const stopJam=()=>{ if(!jam) return; clearInterval(jam); jam=null; jst.hidden=true; jb.classList.remove('on'); jb.textContent=S.t('Jam'); S.say(hb,SAY.unjam,ar); };
jb.onclick=()=>{ S.ac(); if(!bus) bus=S.bus({rev:.3,delay:.18,time:.28,fb:.25}); playSong(); };
jst.onclick=stopJam;

setTimeout(()=>{ if(!lastAct) S.say(hb,SAY.idle,ar); },9000);
})();
