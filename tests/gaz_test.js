const {GAME,THREEJS}=require('./_game');
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];
for(const [tag,opt] of [['desk',{viewport:{width:1280,height:800}}],['phone',{...devices['iPhone 13']}]]){
const c=await b.newContext(opt);const p=await c.newPage();p.on('pageerror',e=>errs.push(tag+': '+e.message+' '+(e.stack||'').split('\n')[1]));
await p.addInitScript(()=>localStorage.setItem('brethren-settings',JSON.stringify({cutscenes:false,tutorial:false,view3d:false})));
await p.goto(GAME);await p.waitForTimeout(800);
await p.evaluate(()=>{ACT.toCreate();});await p.waitForTimeout(200);await p.evaluate(()=>{ACT.crStep({s:'2'});});await p.waitForTimeout(200);await p.evaluate(()=>ACT.crGo());await p.waitForTimeout(1500);
const r=await p.evaluate(()=>{closeModal&&closeModal();G.gold=5000;G.day=60;G.stats=G.stats||{};G.stats.prizes=4;G.stats.sunk=2;G.bounty={england:2200};
 news('The Hurricane of San Mateo strikes Bridgetown. Wharves smashed.','bad');news('A Spanish treasure galleon arrived at Havana.');bountyTick;
 // force a hunter
 G.bounty.england=6000;S.inPort=false;let tries=0;while(!G.ships.some(s=>s.hunter)&&tries<200){tries++;const rnd=Math.random;Math.random=()=>0.01;try{bountyTick()}finally{Math.random=rnd}}
 const h=G.ships.find(s=>s.hunter);S.inPort=true;G.bounty.england=2200;return{hunter:h&&h.name+' / '+h.captain,hid:h&&h.hunterId}});
await p.evaluate(()=>{S.tab='tavern';renderPort(true)});await p.waitForTimeout(300);
await p.evaluate(()=>gazette(S.port));await p.waitForTimeout(500);await p.screenshot({path:`gaz_${tag}.png`});
const b0=await p.evaluate(()=>G.bounty.england);await p.evaluate(()=>ACT.gazSpin({k:'dead'}));r.bounty=[b0,await p.evaluate(()=>G.bounty.england)];
await p.evaluate(()=>{const m=document.querySelector('#mp .mb');m&&(m.scrollTop=m.scrollHeight)});await p.waitForTimeout(200);await p.screenshot({path:`gaz_${tag}_2.png`});
r.overflow=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
console.log(tag,JSON.stringify(r));await c.close()}
console.log('ERRORS',errs);await b.close()})();
