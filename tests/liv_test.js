const {GAME,THREEJS}=require('./_game');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];
const c=await b.newContext({viewport:{width:1280,height:800}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.addInitScript(()=>localStorage.setItem('brethren-settings',JSON.stringify({cutscenes:false,tutorial:false,view3d:false})));
await p.goto(GAME);await p.waitForTimeout(800);
await p.evaluate(()=>{ACT.toCreate();});await p.waitForTimeout(200);await p.evaluate(()=>{ACT.crStep({s:'2'});});await p.waitForTimeout(200);await p.evaluate(()=>ACT.crGo());await p.waitForTimeout(1500);
await p.evaluate(()=>{closeModal&&closeModal();G.gold=9000;G.cargo.rum=10;S.tab='yard';renderPort(true)});await p.waitForTimeout(300);
await p.evaluate(()=>{ACT.paint({k:'hull',v:'#1c1814'});ACT.paint({k:'sail',v:'#8a2a1c'});ACT.embSet({v:'skull'});ACT.penSet({v:'#d8a830'});ACT.lantSet()});await p.waitForTimeout(300);
const r={liv:await p.evaluate(()=>livery())};
await p.evaluate(()=>{const el=document.querySelector('[data-shipprev]');el&&el.scrollIntoView()});await p.waitForTimeout(200);await p.screenshot({path:'liv_yard.png'});
await p.evaluate(()=>ACT.renameAsk());await p.waitForTimeout(200);await p.fill('#rnIn','Black Wren');await p.evaluate(()=>ACT.renameGo({r:'1'}));r.name=await p.evaluate(()=>G.ship.name);
await p.evaluate(()=>{closeModal();});await p.waitForTimeout(200);
// town walk with moored ship
await p.evaluate(()=>{if(typeof ACT.walkTown==='function')ACT.walkTown();});await p.waitForTimeout(1200);await p.screenshot({path:'liv_town.png'});
await p.evaluate(()=>{try{closeWalk()}catch(e){}ACT.leavePort();G.t=G.day+.95;cam.z=4;cam.x=G.x;cam.y=G.y;S.follow=false});await p.waitForTimeout(500);await p.screenshot({path:'liv_map.png'});
await p.evaluate(()=>{const s=G.ships.find(s=>s.kind==='merchant')||G.ships[0];s.x=G.x+30;s.y=G.y;startBattle(s)});await p.waitForTimeout(1500);await p.screenshot({path:'liv_battle.png'});
r.liv2=await p.evaluate(()=>{const L=SL();L.hull='#1f2e4c';L.sail='#fbf8f0';L.emb='star';L.trim='#d8a830';return livery()});
console.log(JSON.stringify(r));console.log('ERRORS',errs);await b.close()})();
