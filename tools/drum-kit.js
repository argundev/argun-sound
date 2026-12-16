S.tool(app=>{
  const D=S.drums, out=S.bus({rev:.1});
  const K=[['Crash','q',D.crash,{},'#ffb21a',[12,8,22]],['Ride','p',(t,o)=>D.hat(t,o,{decay:.5}),{},'#ffb21a',[86,12,22]],['Hi-hat','w',D.hat,{},'#ffcc00',[16,38,15]],['Open hat','e',D.ohat,{},'#ffcc00',[10,62,13]],
    ['Tom 1','r',D.tom,{pitch:1.5},'#7a6cff',[38,20,16]],['Tom 2','u',D.tom,{pitch:1.15},'#7a6cff',[58,20,16]],['Floor tom','j',D.tom,{pitch:.75},'#7a6cff',[76,50,20]],
    ['Snare','f',D.snare,{},'#ff3d7f',[30,54,19]],['Kick','space',D.kick,{},'#ff4f1a',[50,64,26]],['Rim','d',D.rim,{},'#3dd6b0',[26,82,10]],['Cowbell','k',D.cow,{},'#3dd6b0',[68,30,10]],['Clap','g',D.clap,{},'#18b7ff',[90,80,11]]];
  app.innerHTML=`<div class="panel stack"><div id="kit" style="position:relative;width:100%;aspect-ratio:16/9;max-height:62vh;touch-action:none;user-select:none"></div><p class="hint">Space kick · F snare · W/E hats · R U J toms · Q crash · P ride · D rim · K cowbell · G clap</p></div>`;
  const kit=S.$('#kit',app);
  K.forEach(([n,k,f,o,c,[x,y,s]],i)=>kit.appendChild(S.h(`<div class="pad" data-i="${i}" style="--h:${c};position:absolute;left:${x-s/2}%;top:${y-s/2}%;width:${s}%;aspect-ratio:1;border-radius:50%;align-items:center;justify-content:center;text-align:center;padding:0;font-size:13px">${n}<small>${k.toUpperCase()}</small></div>`)));
  const hit=i=>{ const [n,k,f,o]=K[i]; f(S.now(),out,o); const p=kit.children[i]; p.classList.remove('hit'); void p.offsetWidth; p.classList.add('hit'); setTimeout(()=>p.classList.remove('hit'),110); };
  kit.addEventListener('pointerdown',e=>{ const p=e.target.closest('.pad'); if(p){ S.ac(); hit(+p.dataset.i); } });
  addEventListener('keydown',e=>{ if(e.repeat) return; const key=e.code==='Space'?'space':e.key.toLowerCase(); const i=K.findIndex(x=>x[1]===key); if(i>=0){ e.preventDefault(); S.ac(); hit(i); } });
});
