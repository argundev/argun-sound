S.tool(app=>{
  let from=80, to=140, inc=5, bars=4, bpm=80, beat=0, beats=4;
  const clock=S.clock({bpm:80,steps:1e6,onStep:(s,t)=>{ const b=s%beats; S.voice(b===0?1800:1100,t,{type:'square',d:.02,vol:.15,filter:5000});
    if(b===0&&s>0&&(s/beats)%bars===0){ bpm=Math.min(to,bpm+inc); if(bpm>=to&&mode==='stop'&&clock.bpm>=to){} clock.bpm=bpm; }
    S.at(t,()=>{ S.$('#rd',app).textContent=Math.round(clock.bpm); const bar=Math.floor(s/beats)%bars; S.$('#br',app).textContent=`${S.t('Bar')} ${bar+1}/${bars}`; S.$('#pg',app).style.width=((clock.bpm-from)/Math.max(1,to-from)*100)+'%'; [...S.$('#dt',app).children].forEach((d,i)=>d.style.background=i===b?'var(--h)':'var(--line2)'); }); }});
  let mode='stop';
  app.innerHTML=`<div class="panel stack"><div class="center"><div class="row" id="dt" style="gap:10px"></div><div class="readout" id="rd">80</div><span class="lbl" id="br">Bar 1/4</span><div style="width:min(520px,100%);height:4px;background:var(--line2);border-radius:4px;overflow:hidden"><i id="pg" style="display:block;height:100%;width:0;background:var(--h)"></i></div><div class="row" id="tr" style="justify-content:center"></div></div><div class="cols" id="kn"></div><p class="hint">The tempo rises by a step every few bars, from start to target. Great for building speed on scales and riffs.</p></div>`;
  const dots=()=>{ S.$('#dt',app).innerHTML=Array.from({length:beats},()=>'<i style="width:14px;height:14px;border-radius:50%;background:var(--line2);display:block"></i>').join(''); };
  S.$('#tr',app).append(S.playBtn(on=>{ if(on){ bpm=from; clock.bpm=from; clock.start(); } else clock.stop(); },'Start'));
  S.$('#kn',app).append(S.slider({label:'Start tempo',min:30,max:250,step:1,value:80,unit:' bpm',oninput:v=>{from=v; if(!clock.running) S.$('#rd',app).textContent=v;}}),S.slider({label:'Target tempo',min:40,max:300,step:1,value:140,unit:' bpm',oninput:v=>to=v}),
    S.slider({label:'Increase by',min:1,max:20,step:1,value:5,unit:' bpm',oninput:v=>inc=v}),S.slider({label:'Every',min:1,max:16,step:1,value:4,unit:' bars',oninput:v=>bars=v}),S.slider({label:'Beats per bar',min:2,max:7,step:1,value:4,oninput:v=>{beats=v;dots();}}));
  dots();
});
