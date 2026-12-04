const {GAME,THREEJS}=require('./_game');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});const ctx=await b.newContext({viewport:{width:1280,height:800}});
await ctx.route('**/three.min.js',r=>r.fulfill({path:THREEJS,contentType:'application/javascript'}));
const p=await ctx.newPage();await p.addInitScript(()=>{try{const s=JSON.parse(localStorage.getItem("brethren-settings")||"{}");s.cutscenes=false;localStorage.setItem("brethren-settings",JSON.stringify(s))}catch(e){}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' @ '+(e.stack||'').split('\n')[1]));
await p.goto(GAME);await p.waitForTimeout(800);
await p.click('[data-a="toCreate"]');await p.click('[data-a="crStep"][data-s="2"]');await p.click('[data-a="crGo"]');await p.waitForTimeout(1500);
await p.evaluate(()=>{closeModal();ACT.flag()});await p.waitForTimeout(300);await p.screenshot({path:'f_editor.png'});
await p.click('[data-a="flagPre"][data-i="4"]');await p.click('[data-a="flagSet"][data-k="pat"][data-v="border"]');await p.click('[data-a="flagSet"][data-k="c2"][data-v="#c9a24a"]');await p.waitForTimeout(200);await p.screenshot({path:'f_editor2.png'});
console.log('flag',await p.evaluate(()=>JSON.stringify(G.flag)+' fly '+flyKey()));
// emblem sheet
await p.evaluate(()=>{closeModal();const c=document.createElement('canvas');c.width=1200;c.height=420;c.id='fs';c.style.cssText='position:fixed;left:0;top:0;z-index:999;background:#7ab';document.body.appendChild(c);const g=c.getContext('2d');FLAGEM.forEach(([e],i)=>{g.drawImage(mkFlag({field:'#141414',pat:FLAGPAT[i%FLAGPAT.length][0],c2:'#6a0e0e',em:e,ec:'#f2ece0'}),20+(i%6)*195,20+Math.floor(i/6)*140,172,115)});['england','spain','france','dutch','pirates','independent'].forEach((f,i)=>g.drawImage(flagCv(f),20+i*195,300,150,100))});
await p.locator('#fs').screenshot({path:'f_sheet.png'});await p.evaluate(()=>document.getElementById('fs').remove());
// map close-up
await p.evaluate(()=>{ACT.leavePort();cam.z=4;cam.x=G.x;cam.y=G.y;S.follow=false;const s=G.ships[0];s.x=G.x+25;s.y=G.y+8});await p.waitForTimeout(500);await p.screenshot({path:'f_map.png'});
// battle
await p.evaluate(()=>{startBattle(G.ships[0]);B.en.x=B.me.x+120;B.en.y=B.me.y+30;B.camZ=1.4});await p.waitForTimeout(1500);await p.screenshot({path:'f_battle.png'});
// boarding (we board them -> our ship behind)
await p.evaluate(()=>{B.over=true;startBoarding(false)});await p.waitForTimeout(1500);await p.screenshot({path:'f_board.png'});
await p.evaluate(()=>{BD.over=true;$('#board').hidden=true;S.screen='map';enterMap();enterShip(false)});await p.waitForTimeout(2500);await p.screenshot({path:'f_deck.png'});
// false colours
console.log('false',await p.evaluate(()=>{closeWalk&&closeWalk();const sp=spawnShip('navy','spain','havana');G.rep.spain=-40;const before=hostileShip(sp);G.fly='false:spain';const after=hostileShip(sp);attackRep('spain','navy');return before+' -> '+after+' -> fly '+flyKey()}));
console.log('ERRORS',JSON.stringify(errs));await b.close()})();
