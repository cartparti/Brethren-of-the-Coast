// 1.37: event queue, save versions/backup/export/import, HUD patching, black-livery surrender
const {GAME}=require('./_game');
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const errs=[];
const c=await b.newContext({viewport:{width:1280,height:800},acceptDownloads:true});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.addInitScript(()=>localStorage.setItem('brethren-settings',JSON.stringify({cutscenes:false,tutorial:false,view3d:false})));
await p.goto(GAME);await p.waitForTimeout(800);
await p.evaluate(()=>{ACT.toCreate();});await p.waitForTimeout(200);await p.evaluate(()=>{ACT.crStep({s:'2'});});await p.waitForTimeout(200);await p.evaluate(()=>ACT.crGo());await p.waitForTimeout(1500);
await p.evaluate(()=>{closeModal();ACT.leavePort()});await p.waitForTimeout(400);
const r={};
// --- event queue: two events raised in the same sailing tick both get shown, in order
r.queue=await p.evaluate(()=>{const seen=[];S._tick=true;showEvent('First','a',[{l:'ok',f:()=>''}]);showEvent('Second','b',[{l:'ok',f:()=>''}]);S._tick=false;
  seen.push(document.querySelector('#mp h2').textContent,EVQ.length);ACT.evc({i:0});evFlush();seen.push(document.querySelector('#mp h2').textContent,EVQ.length);ACT.evc({i:0});evFlush();seen.push(S.modal);return seen});
// outside a tick, showEvent still replaces immediately (UI flows)
r.direct=await p.evaluate(()=>{showEvent('A','a',[{l:'ok',f:()=>''}]);showEvent('B','b',[{l:'ok',f:()=>''}]);const t=document.querySelector('#mp h2').textContent;closeModal();return [t,EVQ.length]});
// real sailing: force many days to pass and make sure nothing throws and queued events drain
r.sail=await p.evaluate(async()=>{let shown=0;const _g=gameOver;gameOver=function(t){window.__go=String(t).slice(0,200)+' day'+G.day;return _g.apply(this,arguments)};const _se=showEvent;showEvent=function(){shown++;return _se.apply(this,arguments)};
  for(let i=0;i<40;i++){G.ship.crew=Math.max(G.ship.crew,30);G.cargo.food=200;G.cargo.water=200;G.morale=Math.max(G.morale,50);G.t=G.day+.999;G.target={x:G.x+5,y:G.y};if(S.screen==='map'){S.modal=false;$('#modal').hidden=true}updateSailing(.05);while(EVQ.length&&S.screen==='map'){closeModal();evFlush()}}
  showEvent=_se;closeModal();return {shown,left:EVQ.length,screen:S.screen}});
await p.evaluate(()=>{if(S.screen!=='map'){try{enterMap()}catch(e){}}closeModal()});
// --- saves
r.save=await p.evaluate(()=>{S.forceSave=true;saveGame();G.gold=12345;saveGame();S.forceSave=false;const cur=JSON.parse(localStorage.getItem(SAVEKEY)),prev=JSON.parse(localStorage.getItem(SAVEKEY+':prev'));return {ver:cur.saveVer,gold:cur.gold,prevGold:prev.gold!==12345}});
r.corrupt=await p.evaluate(()=>{localStorage.setItem(SAVEKEY,'{"broken');S.loadKey=SAVEKEY;const g=loadGame();S.loadKey=null;return g?{ok:true,name:g.player.name}:{ok:false}});
r.migrate=await p.evaluate(()=>{const g=JSON.parse(JSON.stringify(G));delete g.saveVer;delete g.storms;delete g.wrecks;delete g.shipLook.emb;localStorage.setItem('brethren-slot-3',JSON.stringify(g));S.loadKey='brethren-slot-3';const m=loadGame();S.loadKey=null;
  return {ver:m.saveVer,storms:Array.isArray(m.storms),wrecks:Array.isArray(m.wrecks),emb:m.shipLook.emb}});
r.newer=await p.evaluate(()=>{const g=JSON.parse(JSON.stringify(G));g.saveVer=99;return migrateSave(g).saveVer});
// export via the slots modal
await p.evaluate(()=>{S.forceSave=true;saveGame();S.forceSave=false;slotsModal('load')});await p.waitForTimeout(300);await p.screenshot({path:'p0_slots.png'});
const [dl]=await Promise.all([p.waitForEvent('download'),p.click('[data-a="expSlot"][data-k="brethren-save-v1"]')]);const fp='p0_export.json';await dl.saveAs(fp);
const ex=JSON.parse(fs.readFileSync(fp,'utf8'));r.export={game:ex.game,name:ex.data.player.name,ver:ex.saveVer};
// import into slot 2
await p.evaluate(()=>{localStorage.removeItem('brethren-slot-2');localStorage.removeItem('brethren-slot-2:meta');slotsModal('load')});await p.waitForTimeout(200);
const [fc]=await Promise.all([p.waitForEvent('filechooser'),p.click('[data-a="impSlot"][data-k="brethren-slot-2"]')]);await fc.setFiles(fp);await p.waitForTimeout(500);
r.import=await p.evaluate(()=>{const m=slotMeta('brethren-slot-2');return m&&m.name});
fs.writeFileSync('p0_bad.json','{"hello":1}');await p.evaluate(()=>slotsModal('load'));
const [fc2]=await Promise.all([p.waitForEvent('filechooser'),p.click('[data-a="impSlot"][data-k="brethren-slot-1"]')]);await fc2.setFiles('p0_bad.json');await p.waitForTimeout(400);
r.badImport=await p.evaluate(()=>localStorage.getItem('brethren-slot-1')===null);
await p.evaluate(()=>closeModal());
// --- HUD only patches changed chips
r.hud=await p.evaluate(()=>{hud();const H=$('#hud');const por=H.querySelector('.por'),k=H.children.length;hud();const same=H.querySelector('.por')===por;G.gold+=7;hud();const same2=H.querySelector('.por')===por;
  const gold=[...H.querySelectorAll('.chip')].find(c=>c.textContent.includes('Gold'));const t0=performance.now();for(let i=0;i<200;i++)hud();const ms=(performance.now()-t0)/200;return {same,same2,gold:gold&&gold.textContent,clk:!!H.querySelector('.clk'),ms:+ms.toFixed(3)}});
// --- black livery surrender threshold
r.surr=await p.evaluate(()=>{const L=SL();L.hull='#1c1814';L.sail='#2c2c2c';return livery()});
await p.screenshot({path:'p0_map.png'});
console.log(JSON.stringify(r));
const ok=r.queue[0]==='First'&&r.queue[1]===1&&r.queue[2]==='Second'&&r.queue[3]===0&&r.queue[4]===false&&r.direct[0]==='B'&&r.direct[1]===0&&r.sail.left===0
 &&r.save.ver===2&&r.save.gold===12345&&r.save.prevGold&&r.corrupt.ok&&r.migrate.ver===2&&r.migrate.storms&&r.migrate.wrecks&&r.migrate.emb==='none'&&r.newer===99
 &&r.export.game==='brethren-of-the-coast'&&r.import===r.export.name&&r.badImport&&r.hud.same&&r.hud.same2&&r.hud.clk&&r.surr==='black';
if(!ok)errs.push('assertions failed');
console.log('ERRORS',errs);await b.close();process.exit(errs.length?1:0)})();
