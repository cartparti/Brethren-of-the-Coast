const {GAME,THREEJS}=require('./_game');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:800}});await p.addInitScript(()=>{try{const s=JSON.parse(localStorage.getItem("brethren-settings")||"{}");s.cutscenes=false;localStorage.setItem("brethren-settings",JSON.stringify(s))}catch(e){}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(GAME);await p.waitForTimeout(700);
await p.click('[data-a="toCreate"]');await p.click('[data-a="crStep"][data-s="2"]');await p.click('[data-a="crGo"]');await p.waitForTimeout(300);await p.evaluate(()=>ACT.leavePort());
await p.evaluate(()=>{const s=G.ships.find(x=>x.kind==='navy')||G.ships[0];s.type='frigate';s.guns=24;s.crew=160;s.hullPct=1;startBattle(s);B.me.hull=B.me.maxHull=4000;B.en.hull=B.en.maxHull=4000;B.en.x=B.me.x;B.en.y=B.me.y-110;B.en.h=B.me.h=0;B.me.sail=0;B.en.sail=0;G.cargo.shot=900});
for(let i=0;i<7;i++){await p.evaluate(()=>{B.me.reload={'-1':0,'1':0};fire(B.me,-1);B.en.reload={'-1':0,'1':0};fire(B.en,1)});await p.waitForTimeout(650)}
await p.evaluate(()=>{B.en.sails=10;B.me.fires.push({x:0,y:0,i:1});B.en.fires.push({x:10,y:0,i:1.2})});await p.waitForTimeout(1600);
await p.screenshot({path:'g_sea.png'});
await p.evaluate(()=>{B.en.hull=0});await p.waitForTimeout(1000);await p.screenshot({path:'g_sink.png'});
await p.waitForTimeout(2600);
await p.evaluate(()=>{closeModal();G.ship.crew=150;ACT.raid({p:'campeche',m:'bombard'})});await p.waitForTimeout(10000);await p.screenshot({path:'g_raid.png'});
console.log('ERRORS',JSON.stringify(errs));await b.close()})();
