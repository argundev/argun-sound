S.tool(app=>{
  S.ambient(app,{store:'amb',mix:{rain:.6,cafe:.3},keys:['rain','thunder','wind','waves','stream','fire','birds','night','cafe','train','keys','hum','traffic','bubbles','whale','owl'],
    scenes:{'Rainy café':{rain:.6,cafe:.45,thunder:.2},'Campfire':{fire:.7,night:.4,wind:.2,owl:.4},'Beach':{waves:.75,wind:.25,birds:.15},'Forest':{birds:.6,stream:.4,wind:.3},'Storm':{rain:.85,thunder:.7,wind:.5},'Night train':{train:.6,rain:.3},'Office':{keys:.4,cafe:.3,hum:.4},'Deep sea':{bubbles:.6,whale:.6}}});
});
