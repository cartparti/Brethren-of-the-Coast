const {GAME,THREEJS}=require('./_game');
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:800}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message+' @ '+(e.stack||'').split('\n')[1]));
await p.goto(GAME);await p.waitForTimeout(800);
await p.click('[data-a="toCreate"]');await p.click('[data-a="crStep"][data-s="2"]');await p.waitForTimeout(400);
console.log('fits',await p.evaluate(()=>[...document.querySelectorAll('[data-a="startFit"]')].map(b=>b.textContent).join(' | ')));
await p.click('[data-a="startFit"][data-i="1"]');await p.waitForTimeout(300);await p.screenshot({path:'u_fit1.png'});
await p.click('[data-a="etab"][data-t="tattoos"]');await p.waitForTimeout(200);await p.evaluate(()=>{S.draft.tCh=2;S.draft.tRA=7;S.draft.tLA=3;S.draft.tLg=1;S.draft.tNk=1;reEdit()});
await p.click('[data-a="pund"][data-v="1"]');await p.waitForTimeout(600);await p.screenshot({path:'u_under_m.png'});
await p.evaluate(()=>{S.draft.g=1;S.draft.fh=0;S.draft.h=2;reEdit()});await p.waitForTimeout(600);await p.screenshot({path:'u_under_f.png'});
await p.click('[data-a="pund"][data-v="0"]');await p.click('[data-a="startFit"][data-i="5"]').catch(async()=>{await p.click('[data-a="etab"][data-t="body"]');await p.click('[data-a="startFit"][data-i="5"]')});await p.waitForTimeout(500);await p.screenshot({path:'u_fit5.png'});
// start the game with cutscenes on: prologue then tutorial
await p.click('[data-a="crGo"]');await p.waitForTimeout(1200);
console.log('prologue',await p.evaluate(()=>CUT&&CUT.shots.length+' hold? '+CUT.shots.some(s=>s.bg==='hold')));
await p.evaluate(()=>{while(CUT)cutNext()});await p.waitForTimeout(600);
console.log('tutorial',await p.evaluate(()=>CUT&&CUT.shots.length));await p.keyboard.press('Space');await p.keyboard.press('Space');await p.keyboard.press('Space');await p.keyboard.press('Space');await p.waitForTimeout(1300);await p.screenshot({path:'u_tut_cut.png'});
await p.evaluate(()=>{while(CUT)cutNext()});await p.waitForTimeout(900);await p.screenshot({path:'u_tip1.png'});
const st=()=>p.evaluate(()=>G.tut.i+' '+document.querySelector('#tut .tutt').textContent.slice(0,50));console.log('step',await st());
await p.evaluate(()=>{closeModal();openService('market');G.gold=500;ACT.provision()});await p.waitForTimeout(900);console.log('after provision',await st());
await p.evaluate(()=>{ACT.ptab({t:'tavern'})});await p.waitForTimeout(900);console.log('after tavern',await st());
await p.evaluate(()=>{closeModal();ACT.openQuests()});await p.waitForTimeout(900);console.log('after log',await st());
await p.evaluate(()=>{closeModal();ACT.leavePort();G.target={x:G.x+60,y:G.y}});await p.waitForTimeout(900);console.log('after sail',await st());await p.screenshot({path:'u_tip4.png'});
await p.evaluate(()=>{const s=spawnShip('merchant');encounter(s)});await p.waitForTimeout(900);console.log('after hail',await st());
await p.evaluate(()=>{closeModal();const o=PORTS.find(x=>x.id!==G.tut.first&&welcome(PS(x.id).faction));openPort(o.id)});await p.waitForTimeout(1500);await p.evaluate(()=>{while(CUT)cutNext();closeModal()});await p.waitForTimeout(900);console.log('after port2',await p.evaluate(()=>G.tut.i+' '+document.querySelector('#tut').textContent.slice(0,60)));
// optional story: offer at day 6, decline, no slavers
console.log('story',await p.evaluate(()=>{closeModal();G.day=7;G.story={};const r=Math.random;Math.random=()=>.1;storyCheckPort(G.home);Math.random=r;return 'ch '+G.story.ch+' asked '+G.story.asked}));await p.waitForFunction(()=>/Old Sailor/.test($('#mp').textContent),null,{timeout:8000}).catch(()=>{});
console.log('offer',await p.evaluate(()=>$('#mp').textContent.slice(0,80)));await p.screenshot({path:'u_offer.png'});
console.log('decline',await p.evaluate(()=>{ACT.evc({i:'1'});closeModal();for(let i=0;i<30;i++)slaverTick();return 'slavers '+G.ships.filter(s=>s.slaver).length+' ch '+G.story.ch}));
console.log('accept',await p.evaluate(()=>{G.story.askAgain=0;const r=Math.random;Math.random=()=>.1;storyCheckPort(G.home);Math.random=r;return 1}));await p.waitForTimeout(1200);await p.evaluate(()=>ACT.evc({i:'0'}));await p.waitForTimeout(600);
console.log('accepted',await p.evaluate(()=>{const c=!!CUT;while(CUT)cutNext();for(let i=0;i<30;i++)slaverTick();return 'cut '+c+' ch '+G.story.ch+' slavers '+G.ships.filter(s=>s.slaver).length+' log '+G.logs.slice(-3).map(l=>l.m).join(' / ')}));
// guide has replay button; settings has tutorial toggle
console.log('guide',await p.evaluate(()=>{closeModal();guideModal();return !!document.querySelector('[data-a="tutReplay"]')}));console.log('settings',await p.evaluate(()=>{closeModal();settingsModal();return document.querySelector('#mp').textContent.includes('Tutorial tips')}));
console.log('ERRORS',JSON.stringify(errs));
// phone sticky preview
const p2=await (await b.newContext(devices['iPhone 13'])).newPage();await p2.goto(GAME);await p2.waitForTimeout(800);await p2.click('[data-a="toCreate"]');await p2.click('[data-a="crStep"][data-s="2"]');await p2.waitForTimeout(300);await p2.click('[data-a="etab"][data-t="face"]');await p2.waitForTimeout(300);
await p2.evaluate(()=>{const mp=document.querySelector('#mp');mp.scrollTop=400;window.scrollTo(0,400)});await p2.waitForTimeout(500);await p2.screenshot({path:'u_phone.png'});
console.log('phone pv',await p2.evaluate(()=>{const r=document.querySelector('canvas[data-look="draft"]').getBoundingClientRect();return JSON.stringify([Math.round(r.top),Math.round(r.height)])}));
await b.close()})();
