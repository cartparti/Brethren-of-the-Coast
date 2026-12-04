const {GAME,THREEJS}=require('./_game');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});const ctx=await b.newContext({viewport:{width:1280,height:800}});
await ctx.route('**/three.min.js',r=>r.fulfill({path:THREEJS,contentType:'application/javascript'}));
const p=await ctx.newPage();await p.addInitScript(()=>{try{const s=JSON.parse(localStorage.getItem("brethren-settings")||"{}");s.cutscenes=false;localStorage.setItem("brethren-settings",JSON.stringify(s))}catch(e){}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' @ '+(e.stack||'').split('\n')[1]));
await p.goto(GAME);await p.waitForTimeout(800);
await p.click('[data-a="toCreate"]');await p.click('[data-a="crStep"][data-s="2"]');await p.click('[data-a="crGo"]');await p.waitForTimeout(1500);
console.log('items',await p.evaluate(()=>{const w=Object.values(ITEMS).filter(i=>i.slot==='blade'||i.slot==='gun');return w.length+' weapons, legendary '+w.filter(i=>i.tier===3).length}));
// weapon + stance sheet
await p.evaluate(()=>{closeModal();const c=document.createElement('canvas');c.width=1240;c.height=760;c.id='ws';c.style.cssText='position:fixed;left:0;top:0;z-index:999;background:#5b7f9a';document.body.appendChild(c);const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  const L=G.player.look;const wl=['dirk','belaying','hanger','machete','tomahawk','smallsword','espada','scimitar','broadsword','pike','halberd','morgan@','widow'];
  wl.forEach((w,i)=>{const sp=spriteFor(L,'f',w.replace('@',''),'guard',0,'angry',0);g.drawImage(sp,10+i*94,10,90,125);g.fillStyle='#fff';g.font='11px sans-serif';g.fillText(w,14+i*94,148)});
  const poses=['guard','parry','taunt','wounded','fear','triumph','attack','shoot','hit'];const L2=randomLook('pirates','captain');
  poses.forEach((ps,i)=>{const sp=spriteFor(L2,'f','cutlass/'+(i===7?'musket':'pistol'),ps,1,{guard:'angry',parry:'angry',taunt:'smug',wounded:'hurt',fear:'scared',triumph:'shout',attack:'shout',shoot:'angry',hit:'hurt'}[ps],0);g.drawImage(sp,10+i*135,180,125,173);g.fillStyle='#fff';g.font='14px sans-serif';g.fillText(ps,40+i*135,370)});
  ['rifle','blunder','grenade'].forEach((gt,i)=>{const sp=spriteFor(L,'f','sabre/'+gt,'shoot',1,'angry',0);g.drawImage(sp,10+i*160,420,150,208)})});
await p.locator('#ws').screenshot({path:'w_sheet.png'});await p.evaluate(()=>document.getElementById('ws').remove());
// outfitter + arms chest
await p.evaluate(()=>{G.gold=5000;openPort(S.port);openService('outfit')});await p.waitForTimeout(300);await p.screenshot({path:'w_outfit.png'});
await p.evaluate(()=>{const b=document.querySelector('[data-a="buyItem"][data-k^="broadsword"],[data-a="buyItem"][data-k^="scimitar"],[data-a="buyItem"][data-k^="hanger"]');b&&b.click()});
console.log('gear',await p.evaluate(()=>G.player.gear.blade+' inv '+JSON.stringify(G.player.inv)));
await p.evaluate(()=>{gainWeapon('matador','Test');gainWeapon('rifle@2','Test');closeModal();ACT.openCaptain()});await p.waitForTimeout(300);
await p.evaluate(()=>document.querySelector('#mp h3:last-of-type')&&0);await p.screenshot({path:'w_chest.png',fullPage:false});
await p.evaluate(()=>{const i=G.player.inv.indexOf('matador');ACT.equipInv({i});const j=G.player.inv.indexOf('rifle@2');ACT.equipInv({i:j})});
console.log('equipped',await p.evaluate(()=>G.player.gear.blade+' / '+G.player.gear.gun+' skills '+unitFromPlayer().skills.join(',')));
// boarding with stances
await p.evaluate(()=>{closeModal();ACT.leavePort();startBattle(G.ships[0]);B.over=true;startBoarding(false)});await p.waitForTimeout(1600);await p.screenshot({path:'w_board.png'});
await p.evaluate(()=>{const u=BD.allies.find(a=>a.ref==='player');BD.cur=u;perform(u,'thrust',BD.foes[0])});await p.waitForTimeout(900);
console.log('bleed test',await p.evaluate(()=>{const u=BD.allies[0],t=BD.foes[0];weaponTraits({wB:{trait:'bleed'}},{type:'mel',bleed:3},t);return 'bleed '+t.bleed}));
await p.evaluate(()=>{BD.over=true;$('#board').hidden=true;S.screen='map';enterMap()});
// world: simulate days
console.log('world',await p.evaluate(()=>{for(let i=0;i<120;i++){G.day++;G.t+=1;worldDay()}for(let k=0;k<400;k++){updateAI(.01);skirmishTick(.01)}return 'wars '+JSON.stringify(WARS)+' news '+(G.news||[]).length+' | '+(G.news||[]).slice(0,4).map(n=>n.t).join(' || ')}));
await p.evaluate(()=>{const a=G.ships.find(s=>s.kind==='pirate'),m=G.ships.find(s=>s.kind==='merchant');if(a&&m){m.x=G.x+20;m.y=G.y;a.x=G.x+24;a.y=G.y+2;a.fight={w:m.id,t:5,lead:true};m.fight={w:a.id,t:99}}cam.z=3;cam.x=G.x+10;cam.y=G.y;S.follow=false;G.t=Math.floor(G.t)+.65});
await p.evaluate(()=>{for(let i=0;i<60;i++)skirmishTick(.01)});await p.waitForTimeout(400);await p.screenshot({path:'w_map.png'});
// tavern news + town chatter
await p.evaluate(()=>{G.t=Math.floor(G.t)+.2;openPort(G.home);openService('tavern')});await p.waitForTimeout(300);await p.screenshot({path:'w_tavern.png'});
await p.evaluate(()=>{closeModal();S.towns={};enterTown(G.home)});await p.waitForTimeout(800);
await p.evaluate(()=>{S.chatT=0;for(const n of S.scene.npcs){if(!n.animal&&Math.hypot(n.x-S.me.x,n.y-S.me.y)<11){n.say={txt:chatterLine(S.scene,n),until:performance.now()+5000}}}});await p.waitForTimeout(1200);await p.screenshot({path:'w_town.png'});
console.log('bubbles',await p.evaluate(()=>document.querySelectorAll('#bubbles .bubble').length));
console.log('ERRORS',JSON.stringify(errs));await b.close()})();
