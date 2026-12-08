// 1.38: relationships - governors, mayors, sweethearts, spouse, nemesis and crewmates
const {GAME}=require('./_game');
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];
const c=await b.newContext({viewport:{width:1280,height:800}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await p.addInitScript(()=>localStorage.setItem('brethren-settings',JSON.stringify({cutscenes:false,tutorial:false,view3d:false})));
await p.goto(GAME);await p.waitForTimeout(800);
await p.evaluate(()=>{ACT.toCreate();});await p.waitForTimeout(200);await p.evaluate(()=>{ACT.crStep({s:'2'});});await p.waitForTimeout(200);await p.evaluate(()=>ACT.crGo());await p.waitForTimeout(1500);
const day=n=>p.evaluate(n=>{for(let i=0;i<n;i++){G.t=G.day+1;G.day++;newDay()}},n);
const r={};const T0=Date.now();const mark=k=>console.log('at',k,((Date.now()-T0)/1000).toFixed(1));
// --- governor
await p.evaluate(()=>{closeModal();G.gold=20000;const pid=PORTS.find(x=>PS(x.id).faction!=='pirates'&&welcome(PS(x.id).faction)).id;G.x=PORTMAP[pid].x;G.y=PORTMAP[pid].y;openPort(pid);S.tab='ppl';renderPort()});await p.waitForTimeout(600);
await p.screenshot({path:'rel_port.png'});
mark('gov');r.gov=await p.evaluate(()=>{const g=govOf(S.port);const a0=g.aff;document.querySelector('[data-a="rel"][data-who="gov"][data-k="respect"]').click();const a1=g.aff;return {name:g.name,pers:g.pers,a0,a1,met:!!g.met,same:govOf(S.port)===g}});
for(let i=0;i<4;i++){await day(1);await p.evaluate(()=>govAct(govOf(S.port),'respect'))}
r.gov2=await p.evaluate(()=>{const g=govOf(S.port);govAct(g,'gift');const k=g.known;return {aff:g.aff,known:k,mem:g.mem.length}});
r.errand=await p.evaluate(()=>{const g=govOf(S.port);g.aff=Math.max(g.aff,30);g.errNext=0;govAct(g,'errand');const e=g.errand;govAct(g,'accept');
  let ok=false;if(e.k==='goods'){G.cargo[e.g]=(G.cargo[e.g]||0)+e.n}else if(e.k==='hunt'){for(let i=0;i<2;i++)relShip({faction:e.tf,kind:'merchant'})}else{const to=e.to;S.port=to;letterDo(g,'open');letterDo(g,'deliver');S.port=g.port;return {k:e.k,done:!g.errand,secret:g.secret}}
  ok=errandReady(g);const g0=G.gold;govAct(g,'handin');return {k:e.k,ready:ok,paid:G.gold>g0,done:!g.errand}});
r.fav=await p.evaluate(()=>{const g=govOf(S.port);g.aff=80;const ks=Object.keys(FAVOURS).filter(k=>FAVOURS[k].ok(g));const out={};for(const k of ks){const a=g.aff;govAct(g,'fav',k);out[k]=g.aff-a}return {ks,out,loan:!!g.loan}});
r.pardon=await p.evaluate(()=>{const g=govOf(S.port);g.aff=50;const m1=govMul(g.fac);g.aff=-50;const m2=govMul(g.fac);return [m1,m2]});
// --- sweetheart and marriage
mark('court');r.court=await p.evaluate(()=>{const pid=S.port;const st=suitorFor(pid);st.a=0;return {name:st.name,pers:st.pers,likes:st.likes}});
for(let i=0;i<9;i++){await day(1);await p.evaluate(()=>{const pid=S.port;courtDo(pid,'walk');courtDo(pid,'gift');courtDo(pid,'dance')})}
r.court2=await p.evaluate(()=>{const st=suitorFor(S.port);courtDo(S.port,'confide');return {a:st.a,trust:st.trust,known:st.known,req:st.req&&st.req.k,mem:st.mem.length}});
await p.evaluate(()=>{S.tab='ppl';renderPort()});await p.waitForTimeout(300);await p.screenshot({path:'rel_court.png'});
// a second sweetheart elsewhere, then marry the first
mark('wed');r.wed=await p.evaluate(()=>{const other=PORTS.find(x=>x.id!==S.port&&PS(x.id).faction!=='pirates').id;const o=suitorFor(other);o.a=70;o.seen=G.day;const st=suitorFor(S.port);st.a=110;st.trust=60;st.hurt=null;st.status='';courtDo(S.port,'propose');
  const sp=G.family&&G.family.spouse;closeModal();return {married:!!sp,pers:sp&&sp.pers,aff:sp&&sp.aff,jilted:o.status,st:st.status}});
// affair discovered -> spouse hurt -> swear
r.affair=await p.evaluate(()=>{const other=PORTS.find(x=>x.id!==S.port&&PS(x.id).faction!=='pirates').id;const o=suitorFor(other);o.status='';o.a=80;const sp=spouseExt(spouse());let n=0;while(!sp.hurt&&n<3000){relDay();n++}const hurt=!!sp.hurt;const t0=sp.trust;spouseDo('swear');return {hurt,days:n,after:sp.hurt,trust:[t0,sp.trust],ended:o.status}});
r.letter=await p.evaluate(()=>{const sp=spouse();sp.lastLetter=-99;const a=sp.aff;spouseDo('letter');return sp.aff-a});
// --- nemesis
mark('rival');r.rival=await p.evaluate(()=>{if(!G.rival)G.rival=mkRival();const R0=rivExt();R0.beat=0;R0.resp=50;R0.hate=50;rivalBeaten(false);rivalBeaten(false);return {beat:R0.beat,resp:R0.resp,hate:R0.hate,q:EVQ.length,asked:!!R0.truceAsked}});
r.truce=await p.evaluate(()=>{ACT.leavePort();closeModal();evFlush();const h=document.querySelector('#mp h2');const t=h&&h.textContent;ACT.evc({i:0});closeModal();return {title:t,truce:!!G.rival.truce}});
r.kidnap=await p.evaluate(()=>{const R0=G.rival;R0.truce=null;R0.hate=90;R0.next2=0;let n=0;while(!R0.kidnap&&n<200){R0.next2=0;rivalScheme();n++}const k=!!R0.kidnap;for(let z=0;z<30&&EVQ.length;z++){closeModal();evFlush()}closeModal();const sp=spouse();const a=sp.aff;rivalBeaten(false);for(let z=0;z<30&&EVQ.length;z++){closeModal();evFlush()}closeModal();return {k,freed:!R0.kidnap,gain:sp.aff-a}});
// --- crew stories
mark('crew');r.crew=await p.evaluate(()=>{const M=mates();const m=M.find(x=>x._k==='hand');m.bond=0;m.arc.step=0;m.arc.k='debt';const steps=[];for(let i=0;i<40&&m.arc.step<2;i++){m.talkDay=-1;mateTalk(m,i%2?'drink':'talk');G.cargo.rum=50;steps.push(m.arc.step)}
  m.arc.port=PORTS.find(x=>PS(x.id).faction!=='pirates'&&welcome(PS(x.id).faction)).id;G.x=PORTMAP[m.arc.port].x;G.y=PORTMAP[m.arc.port].y;openPort(m.arc.port);const acts=mateActs(m).map(a=>a.k);mateDo(m,'pay');
  const ml=mutLeader();m.loy=1;const ml2=mutLeader();return {step:m.arc.step,sworn:!!m.sworn,acts,bond:m.bond,mutineerIsHim:ml2&&S.mutHand===m.id,mates:M.length}});
r.brother=await p.evaluate(()=>{const m=mates().find(x=>!x.sworn&&x._k==='hand');m.arc={k:'brother',step:2,fac:'spain',who:'Pedro',asked:G.day};const n0=hands().length;let tries=0;while(!m.sworn&&tries<30){relShip({faction:'spain',kind:'navy'});tries++}for(let z=0;z<30&&EVQ.length;z++){closeModal();evFlush()}closeModal();return {sworn:!!m.sworn,added:hands().length-n0}});
await p.evaluate(()=>{S.tab='ppl';renderPort()});await p.waitForTimeout(300);await p.screenshot({path:'rel_port2.png'});
// --- the people screen
for(const t of ['heart','crew','powers','foes']){await p.evaluate(t=>{closeModal();ACT.pplTab({t})},t);await p.waitForTimeout(300);await p.screenshot({path:`rel_ppl_${t}.png`})}
r.mem=await p.evaluate(()=>{ACT.pplTab({t:'powers'});const b=document.querySelector('[data-a="pplMem"]');b&&b.click();return !!document.querySelector('#mp .memo')});
await p.screenshot({path:'rel_ppl_mem.png'});
// --- the town falls: the governor is dragged out
r.raid=await p.evaluate(()=>{closeModal();const pid=PORTS.find(x=>PS(x.id).faction!=='pirates'&&x.id!==S.port).id;const g=govOf(pid);g.met=1;govCaptured(g,pid);const t=document.querySelector('#mp h2').textContent;ACT.evc({i:2});closeModal();const g2=govOf(pid);return {t,dead:!!g.dead,newGov:g2!==g,newAff:g2.aff}});
// --- mayor of a held town
r.mayor=await p.evaluate(()=>{const pid=PORTS.find(x=>PS(x.id).faction!=='pirates').id;PS(pid).owner='player';const m=mayorOf(pid);m.talk=-1;mayorAct(m,'talk');const pet=m.pet;const a=m.aff;mayorAct(m,'petYes');return {name:m.name,pet,gain:m.aff-a,gov:govOf(pid)}});
// --- a long life: 500 days of letters, absences, schemes
mark('long');r.long=await p.evaluate(()=>{ACT.leavePort();closeModal();let ev=0;for(let i=0;i<500;i++){G.t=G.day+1;G.day++;G.ship.crew=Math.max(G.ship.crew,30);G.cargo.food=300;G.cargo.water=300;G.morale=Math.max(G.morale,40);newDay();for(let z=0;z<30&&EVQ.length;z++){closeModal();evFlush();ev++}closeModal();if(G.over)break}
  const sp=G.family&&G.family.spouse;return {over:G.over,ev,spouse:sp?Math.round(sp.aff):'left',ex:!!(G.family&&G.family.ex),logs:G.logs.slice(-3).map(l=>l.m.slice(0,80))}});
// --- walk the town: the governor NPC is the same person
mark('walk');r.walk=await p.evaluate(async()=>{G.over=false;closeModal();const pid=PORTS.find(x=>PS(x.id).faction!=='pirates'&&welcome(PS(x.id).faction)&&PS(x.id).owner!=='player').id;G.x=PORTMAP[pid].x;G.y=PORTMAP[pid].y;openPort(pid);const g=govOf(pid);const B=(S.visit&&S.visit.town)?null:null;
  const res=genGov(pid,{name:'Residence'},{inFloor:0,inWall:'#ccc'},PS(pid).faction);const n=res.npcs.find(x=>x.short==='the governor');return {gov:g.name,npc:n&&n.name,opts:n&&n.opts().map(o=>o.l)}});
// --- phone layout of the people screen
const c2=await b.newContext({...devices['Pixel 5']});const p2=await c2.newPage();p2.on('pageerror',e=>errs.push('phone '+e.message));
await p2.addInitScript(()=>localStorage.setItem('brethren-settings',JSON.stringify({cutscenes:false,tutorial:false,view3d:false})));await p2.goto(GAME);await p2.waitForTimeout(800);
await p2.evaluate(()=>{ACT.toCreate();});await p2.waitForTimeout(200);await p2.evaluate(()=>{ACT.crStep({s:'2'});});await p2.waitForTimeout(200);await p2.evaluate(()=>ACT.crGo());await p2.waitForTimeout(1500);
await p2.evaluate(()=>{closeModal();const pid=PORTS.find(x=>PS(x.id).faction!=='pirates'&&welcome(PS(x.id).faction)).id;openPort(pid);govAct(govOf(pid),'respect');S.tab='ppl';renderPort()});await p2.waitForTimeout(500);await p2.screenshot({path:'rel_phone_port.png'});
await p2.evaluate(()=>{closeModal();ACT.pplTab({t:'crew'})});await p2.waitForTimeout(400);await p2.screenshot({path:'rel_phone_crew.png'});
console.log(JSON.stringify(r,null,0));
const ok=r.gov.a1>r.gov.a0&&r.gov.same&&r.gov2.known.pers&&r.errand.done&&r.fav.ks.length>0&&r.pardon[0]<1&&r.pardon[1]>1&&r.wed.married&&r.wed.jilted==='jilted'&&r.affair.hurt&&!r.affair.after&&r.rival.asked&&r.truce.truce&&r.kidnap.k&&r.kidnap.freed&&r.kidnap.gain>0
 &&r.crew.sworn&&r.crew.acts.includes('pay')&&!r.crew.mutineerIsHim&&r.brother.sworn&&r.brother.added===1&&r.mem&&r.raid.dead&&r.raid.newGov&&r.raid.newAff<0&&r.mayor.gain>0&&r.mayor.gov===null&&r.walk.gov===r.walk.npc;
if(!ok)errs.push('assertions failed');
console.log('ERRORS',errs);await b.close();process.exit(errs.length?1:0)})();
