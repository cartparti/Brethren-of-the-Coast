const {GAME,THREEJS}=require('./_game');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:800}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message+' @ '+(e.stack||'').split('\n')[1]));
await p.goto(GAME);await p.waitForTimeout(800);
await p.click('[data-a="toCreate"]');await p.click('[data-a="crStep"][data-s="2"]');await p.click('[data-a="crGo"]');await p.waitForTimeout(1600);
const W=ms=>p.waitForTimeout(ms);
// find a foundable spot
const ok=await p.evaluate(()=>{cutEnd();cutEnd();closeModal();ACT.leavePort();closeModal();window.drain=()=>{let n=0;while(CUT&&n++<60)cutNext()};G.gold=20000;G.cargo.timber=60;G.cargo.stone=40;G.ship.crew=22;
  for(const i of ISLANDS){for(let a=0;a<12;a++){const x=i.x+Math.cos(a/12*6.28)*(i.r+10),y=i.y+Math.sin(a/12*6.28)*(i.r+10);if(isLand(x,y))continue;G.x=x;G.y=y;G.target=null;if(canFoundHere())return true}}return false});
console.log('spot',ok);
await p.evaluate(()=>{hud();ACT.foundAsk()});await W(300);await p.screenshot({path:'h_found.png'});
console.log('buttons',await p.evaluate(()=>[...document.querySelectorAll('[data-a="foundCol"]')].map(b=>b.textContent+(b.disabled?'(off)':'')).join(' | ')));
await p.click('[data-a="foundCol"][data-ch="haven"]');await W(1700);await p.keyboard.press('Space');await p.keyboard.press('Space');await W(1300);await p.screenshot({path:'h_raise.png'});await p.evaluate(()=>drain());await W(500);
console.log('colony',await p.evaluate(()=>{const c=G.colonies[0];return JSON.stringify({ch:c.charter,heat:c.heat,screen:S.screen,modal:S.modal,tab:S.ctab})}));
await p.screenshot({path:'h_tab.png'});
// fence and recruit
console.log('fence',await p.evaluate(()=>{const c=G.colonies[0];c.rovers=20;G.cargo.sugar=30;G.cargo.tobacco=20;G.ship.crew=10;const g0=G.gold;ACT.havenFenceAll();const fenced=G.gold-g0;ACT.havenRecruit({n:'5'});return 'got '+fenced+' treasury '+Math.round(c.treasury)+' crew '+G.ship.crew+' rovers '+c.rovers+' heat '+c.heat.toFixed(1)}));
await p.evaluate(()=>openColony('charter'));await W(300);await p.screenshot({path:'h_tab2.png'});
// walk the haven scene
await p.evaluate(()=>{closeModal();S.colRebuild=true;enterColony(G.colonies[0].id)});await W(1500);await p.screenshot({path:'h_scene.png'});
console.log('scene',await p.evaluate(()=>S.scene.sub+' npcs '+S.scene.npcs.filter(n=>['Fence','Rover recruiter','Rover'].includes(n.role)).length));
// days pass: dues, visitors, expedition
console.log('days',await p.evaluate(()=>{const c=G.colonies[0];c.heat=70;const t0=c.treasury;let exp=null;for(let i=0;i<200&&!c.exp;i++){G.day++;G.t++;colonyDay()}exp=c.exp?JSON.stringify(c.exp):'none';return 'dues '+Math.round(c.treasury-t0)+' exp '+exp+' visitors '+G.ships.filter(s=>s.visitor).length}));
console.log('news',await p.evaluate(()=>G.news.slice(0,2).map(n=>n.t).join(' | ')));
// encounter the squadron, then sink it
await p.evaluate(()=>{closeModal();S.screen='map';enterMap();const c=G.colonies[0];const s=G.ships.find(x=>x.expedition);encounter(s)});await W(300);await p.screenshot({path:'h_enc.png'});
console.log('sunk',await p.evaluate(()=>{closeModal();const c=G.colonies[0];const s=G.ships.find(x=>x.expedition);s._sunk=true;finishShip(s);return 'exp '+c.exp+' heat '+Math.round(c.heat)}));
// expedition that arrives and burns a weak haven
console.log('burn',await p.evaluate(()=>{closeModal();const c=G.colonies[0];c.b={stockade:1,houses:2};c.garrison=0;c.rovers=0;c.pop=30;c.treasury=500;havenExpedition(c);c.exp_str=200;c.exp.day=G.day;G.day++;colonyDay();return 'exp '+c.exp+' pop '+c.pop+' treasury '+c.treasury+' b '+JSON.stringify(c.b)}));
console.log('news2',await p.evaluate(()=>G.news[0].t));
// pardon back to lawful
console.log('pardon',await p.evaluate(()=>{S.colony=G.colonies[0].id;ACT.havenCharter({k:'lawful'});return G.colonies[0].charter}));
await p.evaluate(()=>{closeModal();const c=G.colonies[0];cam.x=c.x;cam.y=c.y;cam.z=1.6;S.follow=false;c.charter='haven'});await W(500);await p.screenshot({path:'h_map.png'});
console.log('ERRORS',JSON.stringify(errs));await b.close()})();
