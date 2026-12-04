const {GAME,THREEJS}=require('./_game');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:900}});await p.addInitScript(()=>{try{const s=JSON.parse(localStorage.getItem("brethren-settings")||"{}");s.cutscenes=false;localStorage.setItem("brethren-settings",JSON.stringify(s))}catch(e){}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(GAME);await p.waitForTimeout(700);
await p.click('[data-a="toCreate"]');await p.waitForTimeout(200);
await p.click('[data-a="crSet"][data-k="birth"][data-v="havana"]');await p.click('[data-a="crSet"][data-k="heritage"][data-v="akan"]');await p.click('[data-a="crSet"][data-k="faith"][data-v="ancestral"]');await p.click('[data-a="crSet"][data-k="bg"][data-v="maroon"]');await p.click('[data-a="crRandName"]');
await p.screenshot({path:'s_create.png',fullPage:false});
await p.click('[data-a="crStep"][data-s="2"]');await p.click('[data-a="crGo"]');await p.waitForTimeout(400);
const r=await p.evaluate(()=>{const out={};out.port=S.port;out.alleg=G.allegiance;out.rep=JSON.stringify(G.rep);out.origin=originLine();
  // governor tab
  S.tab='gov';renderPort();out.jobs=S.visit.jobs.map(j=>j.jt).join(',');
  // take a despatch and complete it
  const di=S.visit.jobs.findIndex(j=>j.jt==='despatch');if(di>=0){ACT.takeJob({i:di});const q=G.quests.find(q=>q.type==='job'&&q.jt==='despatch');closeModal();openPort(q.to);out.desp=q.done;}
  out.merit=JSON.stringify(G.merit);
  // hunt progress
  const f='spain';G.rep[f]=30;G.merit[f]=Math.max(G.merit[f]||0,10);
  S.port='havana';S.tab='gov';S.visit=genVisit('havana');renderPort();out.canJoin=canJoin('spain');ACT.join({f:'spain'});out.alleg2=G.allegiance+' '+allegianceLine();
  const eng=G.ships.find(s=>s.faction==='england'&&s.kind==='navy')||spawnShip('navy','england');out.engHostile=hostileShip(eng);
  const sp=G.ships.find(s=>s.faction==='spain')||spawnShip('navy','spain');out.spHostile=hostileShip(sp);
  addMerit('spain',120);out.rank=allegianceLine();G.t=G.payAt+1;const g0=G.gold;ACT.stipend();out.pay=G.gold-g0;
  // defect to the Brethren
  G.rep.pirates=30;G.merit.pirates=12;ACT.join({f:'pirates'});out.defect=G.allegiance+' spainRep='+G.rep.spain;
  // fire on a pirate ship while in the Brethren
  attackRep('pirates','pirate');out.expelled=String(G.allegiance);
  closeModal();ACT.openCaptain();out.cap=document.querySelector('#mp .mh .lbl').textContent;closeModal();
  ACT.openQuests();out.log=document.querySelectorAll('#mp .card').length;closeModal();
  return out});
console.log(JSON.stringify(r,null,1));
await p.evaluate(()=>{S.port='portroyal';S.visit=genVisit('portroyal');S.tab='gov';G.rep.england=20;renderPort()});await p.waitForTimeout(200);await p.screenshot({path:'s_gov.png'});
console.log('ERRORS',JSON.stringify(errs));await b.close()})();
