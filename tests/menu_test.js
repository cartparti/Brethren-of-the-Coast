const {GAME,THREEJS}=require('./_game');
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});const ctx=await b.newContext({viewport:{width:1280,height:800}});
await ctx.route('**/three.min.js',r=>r.fulfill({path:THREEJS,contentType:'application/javascript'}));
const p=await ctx.newPage();await p.addInitScript(()=>{try{const s=JSON.parse(localStorage.getItem("brethren-settings")||"{}");s.cutscenes=false;localStorage.setItem("brethren-settings",JSON.stringify(s))}catch(e){}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' @ '+(e.stack||'').split('\n')[1]));
await p.goto(GAME);await p.waitForTimeout(1200);await p.screenshot({path:'m_title_empty.png'});
for(const a of ['settings','guide','legends','achievements','credits','loadMenu']){await p.click(`#title [data-a="${a}"]`);await p.waitForTimeout(300);await p.screenshot({path:`m_${a}.png`});await p.click('#mp [data-a="mainMenu"]');await p.waitForTimeout(150)}
// settings interactions
await p.click('#title [data-a="settings"]');await p.click('[data-a="setVal"][data-k="diff"][data-v="hard"]');await p.click('[data-a="setVal"][data-k="uiz"][data-v="1.15"]');await p.click('[data-a="setTog"][data-k="shake"]');
console.log('settings',await p.evaluate(()=>JSON.stringify(SET)+' DIFF '+DIFF()));await p.click('[data-a="setVal"][data-k="uiz"][data-v="1"]');await p.click('#mp [data-a="mainMenu"]');
// new game, save to slot, pause menu
await p.click('[data-a="toCreate"]');await p.click('[data-a="crStep"][data-s="2"]');await p.click('[data-a="crGo"]');await p.waitForTimeout(1500);
await p.evaluate(()=>{closeModal();G.gold=12000;G.stats.prizes=1});await p.waitForTimeout(2600);
console.log('ach',await p.evaluate(()=>Object.keys(ACHS).join(',')+' toast:'+$('#toast').textContent));
await p.keyboard.press('Escape');await p.waitForTimeout(300);await p.screenshot({path:'m_pause.png'});
await p.click('#mp [data-a="saveMenu"]');await p.click('[data-a="saveSlot"][data-k="brethren-slot-2"]');await p.waitForTimeout(300);await p.screenshot({path:'m_save.png'});
console.log('slots',await p.evaluate(()=>SLOTS.map(s=>{const m=slotMeta(s.k);return s.n+':'+(m?m.name+' d'+m.day:'-')}).join(' | ')));
// quit to menu & continue
await p.click('#mp [data-a="pause"]');await p.click('#mp [data-a="quitMenu"]');await p.click('#mp [data-a="saveQuit"]');await p.waitForTimeout(600);await p.screenshot({path:'m_title_cont.png'});
await p.click('#title [data-a="continue"]');await p.waitForTimeout(800);console.log('continued',await p.evaluate(()=>S.screen+' '+G.player.name+' gold '+G.gold));
// load slot 2
await p.evaluate(()=>{G.gold=1});await p.evaluate(()=>{closeModal();ACT.pause()});await p.click('#mp [data-a="loadMenu"]');await p.click('[data-a="loadSlot"][data-k="brethren-slot-2"]');await p.waitForTimeout(500);
console.log('loaded slot2 gold',await p.evaluate(()=>G.gold));
// retire -> legend
await p.evaluate(()=>{closeModal();ACT.pause()});await p.click('#mp [data-a="retire"]');await p.click('#mp [data-a="retire"]');await p.waitForTimeout(300);await p.screenshot({path:'m_retire.png'});
await p.click('#mp [data-a="toMenu"]');await p.waitForTimeout(400);await p.click('#title [data-a="legends"]');await p.waitForTimeout(300);await p.screenshot({path:'m_legends2.png'});
console.log('legends',await p.evaluate(()=>legends().map(l=>l.name+' '+legendScore(l)).join(',')));
// walk menu button
await p.click('#mp [data-a="mainMenu"]');await p.click('#title [data-a="continue"]').catch(()=>{});await p.waitForTimeout(500);
console.log('ERRORS',JSON.stringify(errs));
const ph=await b.newContext({...devices['iPhone 13']});const q=await ph.newPage();q.on('pageerror',e=>errs.push(e.message));await q.goto(GAME);await q.waitForTimeout(1200);await q.screenshot({path:'m_phone.png'});
console.log('ERRORS2',JSON.stringify(errs));await b.close()})();
