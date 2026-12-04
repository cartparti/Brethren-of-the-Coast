const {GAME,THREEJS}=require('./_game');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:800}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message+' @ '+(e.stack||'').split('\n')[1]));
await p.goto(GAME);await p.waitForTimeout(800);
await p.click('[data-a="toCreate"]');await p.click('[data-a="crStep"][data-s="2"]');await p.click('[data-a="crGo"]');await p.waitForTimeout(1600);
const W=ms=>p.waitForTimeout(ms);const drain=()=>p.evaluate(()=>{let n=0;while(CUT&&n++<60)cutNext()});
await p.evaluate(()=>{cutEnd();closeModal();ACT.leavePort();closeModal();G.gold=30000});
// ---- fog
console.log('fog',await p.evaluate(()=>{fogEnsure();return 'pct '+Math.round(fogPct()*100)+' pois '+G.pois.length+' '+JSON.stringify(G.pois.reduce((a,p)=>(a[p.t]=(a[p.t]||0)+1,a),{}))}));
await p.evaluate(()=>{cam.z=Math.max(W/WW,H/WH)*1.05;cam.x=WW/2;cam.y=WH/2;S.follow=false});await W(600);await p.screenshot({path:'t_fog.png'});
// sail somewhere unknown: reveal and discoveries
console.log('reveal',await p.evaluate(()=>{const p0=G.pois.find(p=>p.t==='cove');G.x=p0.x+20;G.y=p0.y;FOG_LAST=null;S.wait=0;G.target={x:p0.x+21,y:p0.y};updateSailing(.016);G.target=null;return 'cove found '+p0.found+' survey '+G.survey}));
await p.evaluate(()=>{const p0=G.pois.find(p=>p.t==='cove');G.x=p0.x;G.y=p0.y;cam.x=p0.x;cam.y=p0.y;cam.z=1.5;hud()});await W(500);await p.screenshot({path:'t_cove.png'});
console.log('cove btn',await p.evaluate(()=>$('#ctx').textContent));
await p.evaluate(()=>{G.ship.hull=10;ACT.poiGo()});await W(300);await drain();console.log('hull after cove',await p.evaluate(()=>G.ship.hull));
// reef strike
console.log('reef',await p.evaluate(()=>{closeModal();const r=G.pois.find(p=>p.t==='reef'&&!p.found);const h0=G.ship.hull;G.x=r.x+5;G.y=r.y;reefCheck();return 'hull '+h0+'->'+G.ship.hull+' charted '+r.found+' modal '+S.modal}));
// ruins + lair fights
for(const t of ['ruins','lair']){const r=await p.evaluate(t=>{closeModal();const q=G.pois.find(p=>p.t===t);q.found=true;G.x=q.x;G.y=q.y;ACT.poiGo();return !!CUT},t);await drain();await W(100);await p.evaluate(()=>ACT.evc({i:'0'}));await W(400);
  const st=await p.evaluate(()=>S.screen+' foes '+(BD&&BD.foes.length));if(t==='lair')await p.screenshot({path:'t_lair.png'});
  await p.evaluate(()=>{for(const u of BD.foes.splice(0)){u.hp=0;BD.downed.push(u)}boardEnd(true,true)});await W(500);console.log(t,st,'->',await p.evaluate(()=>$('#mp').textContent.slice(0,90)))}
// chartmaker
await p.evaluate(()=>{closeModal();openPort(G.home)});await W(800);await drain();await p.evaluate(()=>{closeModal();openService('tavern')});await W(300);await p.screenshot({path:'t_chart.png'});
console.log('chart',await p.evaluate(()=>{const a=fogPct();ACT.chartLocal();ACT.chartFar();const b=fogPct();const g0=G.gold;G.survey=400;ACT.chartSell();const sold=G.gold-g0;ACT.chartHire();return Math.round(a*100)+'%->'+Math.round(b*100)+'% sold '+sold+' carto '+G.carto}));
// ---- 1715 fleet
await p.evaluate(()=>{closeModal();ACT.leavePort();closeModal();G.day=25;G.flags=G.flags||{};G.flags.fleet1715=false});await p.evaluate(()=>{newDay()});await W(1500);await p.keyboard.press('Space');await p.keyboard.press('Space');await p.keyboard.press('Space');await p.keyboard.press('Space');await W(1300);await p.screenshot({path:'t_fleet_cut.png'});await drain();
console.log('fleet',await p.evaluate(()=>JSON.stringify({sites:G.plate.sites.map(s=>[s.n,Math.round(s.x),Math.round(s.y),isLand(s.x,s.y)]),camp:[Math.round(G.plate.camp.x),Math.round(G.plate.camp.y)]})));
await p.evaluate(()=>{closeModal();const s=G.plate.sites[0];G.x=s.x;G.y=s.y;cam.x=s.x;cam.y=s.y;cam.z=1.6;S.follow=false;hud()});await W(500);await p.screenshot({path:'t_fleet_map.png'});
console.log('dive btn',await p.evaluate(()=>$('#ctx').textContent));
await p.evaluate(()=>ACT.fleetDive({i:'0'}));await W(1400);await p.keyboard.press('Space');await p.keyboard.press('Space');await W(1200);await p.screenshot({path:'t_dive.png'});await drain();
console.log('dive',await p.evaluate(()=>{const g0=G.gold;ACT.evc({i:'0'});return 'gold +'+(G.gold-g0)+' '+$('#mp').textContent.slice(0,120)}));
// camp raid
await p.evaluate(()=>{closeModal();const c=G.plate.camp;G.x=c.x;G.y=c.y;hud();ACT.fleetCamp()});await drain();await W(100);await p.evaluate(()=>ACT.evc({i:'0'}));await W(500);console.log('camp fight',await p.evaluate(()=>S.screen+' '+BD.foes.map(f=>f.name).join(',')));
await p.evaluate(()=>{for(const u of BD.foes.splice(0)){u.hp=0;BD.downed.push(u)}boardEnd(true,true)});await W(400);console.log('camp ->',await p.evaluate(()=>$('#mp').textContent.slice(0,80)+' raided '+G.plate.camp.raided));
// flota
console.log('flota',await p.evaluate(()=>{closeModal();G.flotaNext=G.day+1;G.day++;newDay();const fl=G.ships.filter(s=>s.flota);return fl.length+' ships, galleons '+fl.filter(s=>s.kind==='merchant').map(s=>s.name+':'+s.gold).join(',')}));
console.log('flota sails',await p.evaluate(()=>{const s=G.ships.find(s=>s.flota);const x0=s.x,y0=s.y;for(let i=0;i<400;i++)updateAI(.02);return 'moved '+Math.round(Math.hypot(s.x-x0,s.y-y0))+' wp '+s.wp}));
// ---- capture by boarding loss
console.log('capture',await p.evaluate(()=>{G.bounty=G.bounty||{};G.bounty.england=900;const s=spawnShip('navy','england');startBattle(s);B.over=true;startBoarding(false);boardEnd(false,true);return 'prison '+!!G.prison+' trial '+(G.prison&&G.prison.trial)+' port '+(G.prison&&G.prison.port)}));
await W(1500);await p.keyboard.press('Space');await p.keyboard.press('Space');await W(1300);await p.screenshot({path:'t_irons.png'});await drain();await W(800);
console.log('gaol',await p.evaluate(()=>S.screen+' '+S.scene.title+' acts '+S.scene.acts.map(a=>a.label).join(' | ')));await p.screenshot({path:'t_gaol.png'});
console.log('dig',await p.evaluate(()=>{G.prison.dig=0;for(let i=0;i<2;i++){Math.random=(()=>{const r=Math.random;return r})();prisonDay('dig');closeModal()}return 'dig '+Math.round(G.prison.dig)+' day '+G.day}));
// trial: go to verdict, force hanging path with no rescue -> check text; then do pardon in another run
await p.evaluate(()=>{G.prison.trial=G.day+1;G.prison.rescueTried=true;prisonDay('wait')});await W(1400);await p.keyboard.press('Space');await W(1200);await p.screenshot({path:'t_court.png'});await drain();await W(200);
console.log('defence',await p.evaluate(()=>[...document.querySelectorAll('[data-a="evc"]')].map(b=>b.textContent).join(' | ')));
await p.evaluate(()=>{const i=[...document.querySelectorAll('[data-a="evc"]')].findIndex(b=>b.textContent.includes('Pardon'));ACT.evc({i:String(i)})});await W(300);await drain();await W(300);
console.log('pardoned',await p.evaluate(()=>'prison '+!!G.prison+' bounty '+JSON.stringify(G.bounty)+' screen '+S.screen+' '+$('#mp').textContent.slice(0,60)));
// capture again, escape by bribe + fight win
console.log('capture2',await p.evaluate(()=>{closeModal();G.bounty.spain=800;G.gold=5000;const s=spawnShip('navy','spain');startBattle(s);B.over=true;startBoarding(false);boardEnd(false,true);return !!G.prison}));await drain();await W(600);
await p.evaluate(()=>{const r=Math.random;Math.random=()=>.1;prisonBribe();ACT.evc({i:'0'});Math.random=r});await W(300);await drain();await W(500);
console.log('escape fight',await p.evaluate(()=>S.screen+' foes '+(BD&&BD.foes.length)));await p.screenshot({path:'t_escape.png'});
await p.evaluate(()=>{for(const u of BD.foes.splice(0)){u.hp=0;BD.downed.push(u)}boardEnd(true,true)});await W(400);
console.log('free',await p.evaluate(()=>'prison '+!!G.prison+' ship '+G.ship.type+' crew '+G.ship.crew+' screen '+S.screen+' bounty spain '+G.bounty.spain));
// sinking capture via gameOver wrapper
console.log('sunk',await p.evaluate(()=>{closeModal();const s=spawnShip('navy','spain');startBattle(s);const r=Math.random;Math.random=()=>.1;gameOver('The Sea Wolf goes down with all hands. Somewhere below...');Math.random=r;return 'over '+G.over+' prison '+!!G.prison+' how '+(G.prison&&G.prison.how)}));await drain();await W(300);
// hanging path
console.log('hang',await p.evaluate(()=>{closeModal();G.prison.guilt=5;G.officers=[];G.rep.pirates=0;G.morale=10;const r=Math.random;Math.random=()=>.95;verdict('defy');Math.random=r;return 'cut '+!!CUT}));await drain();await W(400);console.log('hanged',await p.evaluate(()=>'over '+G.over+' '+$('#mp').textContent.slice(0,90)));
console.log('ERRORS',JSON.stringify(errs));await b.close()})();
