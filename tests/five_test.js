const {GAME,THREEJS}=require('./_game');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});const ctx=await b.newContext({viewport:{width:1280,height:800}});
await ctx.route('**/three.min.js',r=>r.fulfill({path:THREEJS,contentType:'application/javascript'}));
const p=await ctx.newPage();await p.addInitScript(()=>{try{const s=JSON.parse(localStorage.getItem("brethren-settings")||"{}");s.cutscenes=false;localStorage.setItem("brethren-settings",JSON.stringify(s))}catch(e){}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' @ '+(e.stack||'').split('\n')[1]));p.on('console',m=>{if(m.type()==='error'&&!/net::|Failed to load/.test(m.text()))errs.push('console '+m.text())});
await p.goto(GAME);await p.waitForTimeout(800);
await p.click('[data-a="toCreate"]');await p.click('[data-a="crStep"][data-s="2"]');await p.click('[data-a="crGo"]');await p.waitForTimeout(1500);
// 1 customise
await p.evaluate(()=>{closeModal();G.gold=9000;openPort(S.port);openService('yard')});await p.waitForTimeout(300);
await p.evaluate(()=>{ACT.paint({k:'hull',v:'#6a1c14'});ACT.paint({k:'sail',v:'#2c2c2c'});ACT.paint({k:'trim',v:'#c8ccd0'});ACT.fig({v:'dragon'})});await p.waitForTimeout(300);
await p.evaluate(()=>{const el=[...document.querySelectorAll('#mp h3')].find(h=>h.textContent.includes('Paint'));el&&el.scrollIntoView()});await p.screenshot({path:'v_yard.png'});
console.log('look',await p.evaluate(()=>JSON.stringify(G.shipLook)+' speed '+shipStats().speed.toFixed(3)));
// 2 fleet: capture and keep
await p.evaluate(()=>{closeModal();ACT.leavePort();G.ship.crew=40;const s=G.ships.find(x=>x.kind==='merchant')||G.ships[0];showLoot(s,true)});await p.waitForTimeout(300);await p.screenshot({path:'v_loot.png'});
await p.click('[data-a="keepPrize"]');await p.waitForTimeout(300);
await p.evaluate(()=>{const s=G.ships.find(x=>x.kind==='merchant')||G.ships[0];G.ship.crew=Math.max(G.ship.crew,80);showLoot(s,true)});await p.click('[data-a="keepPrize"]');
console.log('fleet',await p.evaluate(()=>JSON.stringify((G.fleet||[]).map(c=>c.name+' '+c.type+' '+c.crew))+' crew '+G.ship.crew+' cargo '+shipStats().cargo));
await p.evaluate(()=>{cam.z=3;cam.x=G.x;cam.y=G.y;S.follow=true;G.target={x:G.x+200,y:G.y}});await p.waitForTimeout(2500);await p.evaluate(()=>{G.target=null});await p.screenshot({path:'v_fleetmap.png'});
// battle with allies
await p.evaluate(()=>{const e=G.ships.find(x=>x.kind!=='merchant')||G.ships[0];startBattle(e);B.camZ=.8});await p.waitForTimeout(4000);await p.screenshot({path:'v_battle.png'});
console.log('allies',await p.evaluate(()=>B.allies.map(a=>a.name+' '+Math.round(a.x)+','+Math.round(a.y)+' hull '+Math.round(a.hull)).join(' | ')+' balls '+B.balls.length));
await p.evaluate(()=>{B.en.hull=0});await p.waitForTimeout(3000);await p.evaluate(()=>closeModal());
// 3 hurricane
await p.evaluate(()=>{S.screen='map';enterMap();G.storms=[{x:G.x+30,y:G.y,vx:-30,vy:-5,r:70,age:2,life:12}];cam.z=1.2;cam.x=G.x;cam.y=G.y});await p.waitForTimeout(300);
await p.evaluate(()=>{for(let i=0;i<20;i++)stormTick(.05)});await p.waitForTimeout(500);await p.screenshot({path:'v_storm.png'});
console.log('storm',await p.evaluate(()=>'weather '+G.weather+' hull '+Math.round(G.ship.hull)+' speedmult '+(playerSpeed()).toFixed(1)));
console.log('wreck',await p.evaluate(()=>{const n0=(G.fleet||[]).length;shipwreck();return G.ship.name+' '+G.ship.type+' fleet '+n0+'->'+(G.fleet||[]).length+' | '+document.querySelector('#mp h2').textContent}));
await p.evaluate(()=>closeModal());
// 4 treasure
await p.evaluate(()=>{G.storms=[];const q=addTreasure();G.x=q.x;G.y=q.y;startTreasureIsland(q)});await p.waitForTimeout(2500);await p.screenshot({path:'v_island_chart.png'});
await p.evaluate(()=>closeModal());await p.waitForTimeout(600);await p.screenshot({path:'v_island.png'});
console.log('treasure',await p.evaluate(()=>{const T0=S.treasure;ACT.digHere();const miss=T0.tries;S.me.x=T0.spot.x;S.me.y=T0.spot.y;const g=G.gold;ACT.digHere();return 'clue '+T0.lmN+' '+T0.paces+' '+T0.dir+' tries '+miss+' found '+T0.found}));
await p.waitForTimeout(800);await p.screenshot({path:'v_treasure.png'});
const fight=await p.evaluate(()=>!!document.querySelector('[data-a="tFight"]'));if(fight){await p.click('[data-a="tFight"]');await p.waitForTimeout(1500);await p.screenshot({path:'v_beach.png'});await p.evaluate(()=>{for(const u of BD.foes.splice(0)){u.hp=0;BD.downed.push(u)}boardEnd(true,true)});await p.waitForTimeout(800)}
console.log('after treasure',await p.evaluate(()=>S.screen+' gold '+G.gold+' modal '+(document.querySelector('#mp h2')||{}).textContent));
await p.evaluate(()=>{closeModal();ACT.islandLeave()});await p.waitForTimeout(400);
// 5 family
await p.evaluate(()=>{S.towns={};G.x=PORTMAP[G.home].x;G.y=PORTMAP[G.home].y;S.port=G.home;enterTown(G.home)});await p.waitForTimeout(1200);
console.log('suitor',await p.evaluate(()=>{const n=S.scene.npcs.find(n=>/Eligible|Warming|Smitten/.test(n.role||''));if(!n)return 'none';const st=courtState(G.home);for(let i=0;i<4;i++)courtAct(G.home,'gift');propose(G.home);return n.name+' a='+st.a+' married '+!!G.family}));
await p.waitForTimeout(300);await p.screenshot({path:'v_wedding.png'});
console.log('kids',await p.evaluate(()=>{closeModal();G.family.due=G.t-1;familyDay();G.family.kids[0].born-=150*12;return JSON.stringify(G.family.kids)}));
await p.evaluate(()=>ACT.openCaptain());await p.waitForTimeout(300);await p.evaluate(()=>{const el=[...document.querySelectorAll('#mp h3')].find(h=>h.textContent==='Family');el&&el.scrollIntoView()});await p.screenshot({path:'v_family.png'});
await p.evaluate(()=>{closeModal();gameOver('Test death.')});await p.waitForTimeout(400);await p.screenshot({path:'v_heir_offer.png'});
await p.click('[data-a="heir"]');await p.waitForTimeout(800);
console.log('heir',await p.evaluate(()=>JSON.stringify({name:G.player.name,age:G.player.age,over:G.over,dyn:G.dynasty,gold:G.gold,ship:G.ship.name,port:S.port})));
console.log('ERRORS',JSON.stringify(errs));await b.close()})();
