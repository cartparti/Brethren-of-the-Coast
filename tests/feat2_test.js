const {GAME,THREEJS}=require('./_game');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});const ctx=await b.newContext({viewport:{width:1280,height:800}});
await ctx.route('**/three.min.js',r=>r.fulfill({path:THREEJS,contentType:'application/javascript'}));
const p=await ctx.newPage();await p.addInitScript(()=>{try{const s=JSON.parse(localStorage.getItem("brethren-settings")||"{}");s.cutscenes=false;localStorage.setItem("brethren-settings",JSON.stringify(s))}catch(e){}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' @ '+(e.stack||'').split('\n')[1]));
await p.goto(GAME);await p.waitForTimeout(800);
await p.click('[data-a="toCreate"]');await p.click('[data-a="crStep"][data-s="2"]');await p.click('[data-a="crGo"]');await p.waitForTimeout(1500);
console.log('songs',await p.evaluate(()=>Object.keys(SONGS).map(k=>{const s=SONGS[k]();return k+':'+s.len+' steps, '+Object.values(s.at).flat().length+' notes'}).join(' | ')));
console.log('music',await p.evaluate(()=>JSON.stringify({ctx:!!SND.c,state:SND.c&&SND.c.state,song:MUS.song&&MUS.song.id,key:MUS.key})));
// bounty
await p.evaluate(()=>{closeModal();attackRep('england','navy');attackRep('england','navy');attackRep('england','merchant');addBounty('england',1200,'test')});
console.log('bounty',await p.evaluate(()=>JSON.stringify(G.bounty)));
await p.evaluate(()=>{S.towns={};enterTown('portroyal')});await p.waitForTimeout(1500);
console.log('posters',await p.evaluate(()=>S.scene.acts.filter(a=>a.label==='Read the wanted poster').length+' modal:'+S.modal));
await p.evaluate(()=>{if(S.modal&&document.querySelector('[data-a="gsBribe"]')){/*guard stop*/}});await p.screenshot({path:'g_town.png'});
await p.evaluate(()=>{closeModal();wantedPoster('england')});await p.waitForTimeout(400);await p.screenshot({path:'g_poster.png'});
await p.evaluate(()=>{closeModal();guardStop('portroyal','england')});await p.waitForTimeout(300);await p.screenshot({path:'g_guard.png'});await p.click('[data-a="gsTalk"]');
// pet
await p.evaluate(()=>{closeModal();G.gold=1000;S.petK='dog';ACT.buyPet()});await p.waitForTimeout(400);
for(let i=0;i<20;i++){await p.keyboard.down('d');await p.waitForTimeout(60);await p.keyboard.up('d')}await p.waitForTimeout(600);
console.log('pet',await p.evaluate(()=>{const n=S.scene.npcs.find(n=>n.pet);return JSON.stringify({name:G.pet.name,d:n&&Math.hypot(n.x-S.me.x,n.y-S.me.y).toFixed(2)})}));
await p.screenshot({path:'g_pet_walk.png'});
// tavern pet seller + dice player
console.log('tavern npcs',await p.evaluate(()=>{S.port='portroyal';const t=genTavern('portroyal',{name:'T',x:0,y:0,w:1,h:1},TSTYLE.england,'england');startWalk(t,{x:9,y:11});return t.npcs.map(n=>n.role).filter(r=>/animals|dice|Your/.test(r)).join(', ')}));await p.waitForTimeout(1500);
await p.screenshot({path:'g_tavern.png'});
// monkey in boarding with pet attack
await p.evaluate(()=>{S.petK='monkey';ACT.buyPet();closeWalk&&closeWalk()});await p.waitForTimeout(300);
await p.evaluate(()=>{S.petK='dog';ACT.buyPet();closeModal();ACT.leavePort&&ACT.leavePort();startBattle(G.ships[0]);B.over=true;startBoarding(false);BD.round=1;nextTurnForce=1});await p.waitForTimeout(800);
await p.evaluate(()=>{const orig=Math.random;Math.random=()=>0.01;petAttack();Math.random=orig;renderBoard()});await p.waitForTimeout(250);await p.screenshot({path:'g_pet_board.png'});
console.log('petlog',await p.evaluate(()=>BD.log.slice(0,90)));
// hunter
await p.evaluate(()=>{BD.over=true;$('#board').hidden=true;S.screen='map';enterMap();G.bounty.england=6000;const o=Math.random;Math.random=()=>0.05;bountyTick();Math.random=o;const h=G.ships.find(s=>s.hunter);encounter(h)});await p.waitForTimeout(300);await p.screenshot({path:'g_hunter.png'});
console.log('hunter',await p.evaluate(()=>{const h=G.ships.find(s=>s.hunter);return h.type+' '+hostileShip(h)}));
// pardon in governor tab
await p.evaluate(()=>{closeModal();const pp=PORTMAP.portroyal;G.x=pp.x;G.y=pp.y;S.port='portroyal';openPort('portroyal');openService('gov')});await p.waitForTimeout(400);
console.log('pardon btn',await p.evaluate(()=>!!document.querySelector('[data-a="pardon"]')));
await p.evaluate(()=>{G.gold=99999;ACT.pardon({f:'england'})});console.log('after pardon',await p.evaluate(()=>G.bounty.england));
// music switching
for(const sc of ['map','battle','board']){await p.evaluate(sc=>{S.screen=sc;musSync()},sc);await p.waitForTimeout(900);console.log('mus',sc,await p.evaluate(()=>MUS.song&&MUS.song.id))}
console.log('ERRORS',JSON.stringify(errs));await b.close()})();
