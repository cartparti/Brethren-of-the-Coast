const {GAME,THREEJS}=require('./_game');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:800}});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message+' @ '+(e.stack||'').split('\n')[1]));
await p.goto(GAME);await p.waitForTimeout(800);
await p.click('[data-a="toCreate"]');await p.click('[data-a="crStep"][data-s="2"]');await p.click('[data-a="crGo"]');await p.waitForTimeout(1600);
await p.evaluate(()=>{cutEnd();closeModal();window.drain=()=>{let n=0;while(CUT&&n++<60)cutNext()};G.gold=2000});
const W=ms=>p.waitForTimeout(ms);
const SHOTS={stew:1,goat:1,gull:1,burial:1,castaway:0,eclipse:1,plague:1,mermaid:1,fire:1,beard:1,derelict:1,birthday:1,stars:1,turtle:0,whale:1,parrot:1};
const evIds=await p.evaluate(()=>SEA_EV.map(e=>e.id));const res=[];
for(const id of evIds){
  await p.evaluate(id=>{closeModal();G.hands=null;hands();G.ship.sick=3;G.cargo.rum=20;G.cargo.medicine=20;G.pet=id==='parrot'?{kind:'parrot',name:'Admiral'}:null;G.flags=G.flags||{};G.flags.goat=false;G.weather='storm';const e=SEA_EV.find(x=>x.id===id);e.go()},id);
  await W(SHOTS[id]?1400:150);if(SHOTS[id]){await p.keyboard.press('Space');await p.keyboard.press('Space');await W(1300);await p.screenshot({path:`l_${id}.png`})}
  await p.evaluate(()=>drain());await W(80);
  const ok=await p.evaluate(()=>!!document.querySelector('[data-a="evc"]'));
  await p.evaluate(()=>{if(document.querySelector('[data-a="evc"]'))ACT.evc({i:'0'})});await W(200);
  const txt=await p.evaluate(()=>$('#mp').textContent.slice(0,90));await p.evaluate(()=>drain());await W(100);await p.evaluate(()=>drain());res.push(id+(ok?'':' NOCHOICE')+' -> '+txt);
}
console.log(res.join('\n'));
// port scenes
const PS_SHOTS={gallows:1,fest:1,kids:1,preacher:1,kin:1,pickpocket:1,stocks:1,fortune:0,oldfriend:1,wedding:0};
const pIds=await p.evaluate(()=>PORT_EV.map(e=>e.id));const pr=[];
for(const id of pIds){await p.evaluate(id=>{closeModal();S.port=G.home;G.hands=null;hands();G.fallen=[{n:'Lucky Ned',d:12,r:'gunner',how:'fever',g:0}];G.retired=[{n:'Old Silas',d:30,look:randomLook('pirates','crew')}];G.stats.prizes=5;PORT_EV.find(x=>x.id===id).go(G.home)},id);
  await W(PS_SHOTS[id]?1400:150);if(PS_SHOTS[id]){await p.keyboard.press('Space');await p.keyboard.press('Space');await W(1300);await p.screenshot({path:`l_p_${id}.png`})}
  await p.evaluate(()=>drain());await W(80);await p.evaluate(()=>{if(document.querySelector('[data-a="evc"]'))ACT.evc({i:'0'})});await W(150);pr.push(id+' -> '+await p.evaluate(()=>$('#mp').textContent.slice(0,80)));await p.evaluate(()=>{drain();closeModal()})}
console.log(pr.join('\n'));
// tavern card
await p.evaluate(()=>{closeModal();openPort(G.home)});await W(900);await p.evaluate(()=>{drain();closeModal();S.visit.side=OFFERS.elope(G.home);openService('tavern')});await W(500);await p.screenshot({path:'l_tavern.png'});
console.log('card',await p.evaluate(()=>!!document.querySelector('[data-a="sideHear"]')));
await p.evaluate(()=>ACT.sideHear());await W(1400);await p.keyboard.press('Space');await p.keyboard.press('Space');await W(1300);await p.screenshot({path:'l_elope_pitch.png'});await p.evaluate(()=>drain());await W(100);await p.evaluate(()=>ACT.evc({i:'0'}));await W(100);
await p.evaluate(()=>{closeModal();ACT.leavePort&&ACT.leavePort();closeModal()});await W(500);
// side quests resolve
const sr=[];
for(const k of ['letter','castaway','castaway','wreck','ghost','parrot','medicine','crate','elope']){
  const r=await p.evaluate(k=>{closeModal();drain();let q=G.quests.find(x=>x.type==='side'&&x.k===k&&!x.done&&!x.failed);if(!q)q=sideAdd(OFFERS[k](G.home).q);G.cargo.medicine=20;
    if(q.mx!=null&&!q.back){G.x=q.mx;G.y=q.my;G.target=null;S.screen='map';hud();const btn=!!document.querySelector('[data-a="sideGo"]');ACT.sideGo({q:String(q.id)});return k+' marker btn '+btn}else{sidePort(q.to);return k+' port'}},k);
  await W(1400);await p.keyboard.press('Space');await p.keyboard.press('Space');await W(1200);await p.screenshot({path:`l_q_${k}${sr.filter(x=>x.startsWith(k)).length}.png`});await p.evaluate(()=>drain());await W(100);
  await p.evaluate(()=>{if(document.querySelector('[data-a="evc"]'))ACT.evc({i:'0'})});await W(150);await p.evaluate(()=>{drain();closeModal()});
  // follow up returns
  const r2=await p.evaluate(k=>{const q=G.quests.filter(x=>x.type==='side'&&x.k===k).pop();if(q.back&&!q.done){sidePort(q.to);drain();return ' -> returned '+q.done}const s=G.ships.find(s=>s.side===q.id&&s.ghost);if(s){finishShip(s);return ' ghostship'}return ' done='+q.done+' failed='+!!q.failed},k);
  await W(1200);await p.evaluate(()=>{drain();closeModal()});sr.push(r+r2)}
// elope father chase
const fr=await p.evaluate(()=>{const q=sideAdd(OFFERS.elope(G.home).q);let n=0;while(!q.chased&&n++<200)sideDay();const s=G.ships.find(s=>s.father&&s.side===q.id);encounter(s);return 'chased '+q.chased+' ship '+(s&&s.name)+' hostile '+hostileShip(s)});await W(300);await p.screenshot({path:'l_father_enc.png'});
await p.evaluate(()=>{closeModal();const s=G.ships.find(s=>s.father);finishShip(s)});await W(2400);await p.screenshot({path:'l_father.png'});await p.evaluate(()=>{drain();closeModal()});
sr.push(fr);console.log(sr.join('\n'));
// milestones
await p.evaluate(()=>{landfall(G.home,31)});await W(1400);await p.keyboard.press('Space');await p.keyboard.press('Space');await W(1200);await p.screenshot({path:'l_land.png'});await p.evaluate(()=>drain());
await p.evaluate(()=>{G.fallen=[{n:'Lucky Ned',d:12},{n:'Gaffer Abel',d:40}];hundredDays()});await W(400);for(let i=0;i<3;i++){await p.keyboard.press('Space');await p.keyboard.press('Space')}await W(1300);await p.screenshot({path:'l_100.png'});await p.evaluate(()=>drain());
await p.evaluate(()=>{G.player.age=34.999;ageTick()});await W(2200);await p.screenshot({path:'l_bday.png'});await p.evaluate(()=>drain());
await p.evaluate(()=>{G.ms={};G.stats.prizes=1;const s=spawnShip('merchant');finishShip(s)});await W(1000);console.log('firstprize',await p.evaluate(()=>!!CUT));await p.evaluate(()=>{drain();closeModal()});
// ship card + quest log + markers
await p.evaluate(()=>{ACT.openShip()});await W(300);console.log('hands card',await p.evaluate(()=>$('#mp').textContent.includes('Notable hands')));await p.evaluate(()=>closeModal());
await p.evaluate(()=>{sideAdd(OFFERS.wreck(G.home).q);const q=G.quests.filter(q=>q.type==='side').pop();G.x=q.mx+60;G.y=q.my;cam.x=q.mx;cam.y=q.my;cam.z=1.5;S.follow=false;hud()});await W(600);await p.screenshot({path:'l_marker.png'});
await p.evaluate(()=>ACT.openQuests());await W(300);await p.screenshot({path:'l_log.png'});await p.evaluate(()=>closeModal());
// run many days
await p.evaluate(()=>{let n=0;for(let i=0;i<300;i++){G.day++;G.t++;newDay();drain();closeModal();if(G.over)break}});await W(1500);await p.evaluate(()=>{drain();closeModal()});
await p.evaluate(()=>{let n=0;for(let i=0;i<80;i++){G.day++;G.t++;newDay();}});await W(2000);
console.log('days ok',await p.evaluate(()=>JSON.stringify({day:G.day,ev:G.evCount,side:G.sideDone,hands:hands().map(hn),over:G.over})));
console.log('ERRORS',JSON.stringify(errs));await b.close()})();
