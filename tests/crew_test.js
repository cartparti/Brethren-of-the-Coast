const {GAME,THREEJS}=require('./_game');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];
const c=await b.newContext({viewport:{width:1280,height:800}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.addInitScript(()=>localStorage.setItem('brethren-settings',JSON.stringify({cutscenes:false,tutorial:false,view3d:false})));
await p.goto(GAME);await p.waitForTimeout(800);
await p.evaluate(()=>{ACT.toCreate();});await p.waitForTimeout(200);await p.evaluate(()=>{ACT.crStep({s:'2'});});await p.waitForTimeout(200);await p.evaluate(()=>ACT.crGo());await p.waitForTimeout(1500);
await p.evaluate(()=>{closeModal&&closeModal();ACT.leavePort();G.ship.type='brigantine';G.ship.crew=60});await p.waitForTimeout(500);
const r=await p.evaluate(()=>{rosterFill(true);const R=roster();R[0].post='mate';R[1].loy=15;R[2].loy=80;return{n:R.length,traits:R.map(h=>h.trait).join(',')}});
await p.evaluate(()=>crewRoster());await p.waitForTimeout(500);await p.screenshot({path:'crew_roster.png'});
// each event type
const seen={};for(let i=0;i<40;i++){const t=await p.evaluate(()=>{closeModal();S.modal=null;CUT=null;crewEvent();const h=document.querySelector('#mp h2');return h?h.textContent:null});if(t)seen[t]=(seen[t]||0)+1;await p.evaluate(()=>{const bs=[...document.querySelectorAll('#mp button')].filter(b=>!/close/i.test(b.dataset.a||''));if(bs.length)bs[0].click()});await p.waitForTimeout(80);await p.evaluate(()=>{const bs=[...document.querySelectorAll('#mp button')];if(bs.length)bs[0].click()});await p.waitForTimeout(60)}
r.events=seen;
// a battle death and burial
await p.evaluate(()=>{closeModal();S.modal=null;const h=roster()[3];h.trait='brave';loseHand(h,'killed in action against the Test');});
await p.evaluate(()=>{closeModal();S.modal=null;CUT=null;burialCheck()});await p.waitForTimeout(400);await p.screenshot({path:'crew_burial.png'});
await p.evaluate(()=>{const bs=[...document.querySelectorAll('#mp button')];if(bs.length)bs[0].click()});await p.waitForTimeout(200);
r.mut=await p.evaluate(()=>{closeModal();S.modal=null;roster()[1].loy=10;mutinyEvent();return document.querySelector('#mp h2')&&document.querySelector('#mp h2').textContent});
await p.screenshot({path:'crew_mutiny.png'});
await p.evaluate(()=>{closeModal();S.modal=null;for(let i=0;i<60;i++){G.t=G.day+1;G.day++;newDay();closeModal();S.modal=null}});
await p.evaluate(()=>crewRoster());await p.waitForTimeout(400);await p.screenshot({path:'crew_roster2.png',fullPage:false});
r.after=await p.evaluate(()=>({n:roster().length,fallen:(G.fallen||[]).length}));
console.log(JSON.stringify(r));console.log('ERRORS',errs);await b.close()})();
