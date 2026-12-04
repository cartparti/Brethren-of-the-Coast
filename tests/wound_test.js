const {GAME,THREEJS}=require('./_game');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:800}});
const p=await ctx.newPage();await p.addInitScript(()=>{try{const s=JSON.parse(localStorage.getItem("brethren-settings")||"{}");s.cutscenes=false;localStorage.setItem("brethren-settings",JSON.stringify(s))}catch(e){}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' @ '+(e.stack||'').split('\n')[1]));
await p.goto(GAME);await p.waitForTimeout(800);
await p.click('[data-a="toCreate"]');
for(let i=0;i<4;i++)await p.click('[data-a="crAge"][data-d="1"]');
console.log('CR.age',await p.evaluate(()=>CR.age));
await p.click('[data-a="crStep"][data-s="2"]');await p.waitForTimeout(300);
console.log('face opts',await p.evaluate(()=>EDIT.face.map(o=>o[1]).join(',')+' | body '+EDIT.body.map(o=>o[1]).join(',')));
// cycling marks never lands on scars/eyepatch
console.log('marks cycle',await p.evaluate(()=>{const seen=new Set();for(let i=0;i<20;i++){ACT.lk({k:'mk',d:1});seen.add(S.draft.mk)}return [...seen].join(',')}));
await p.click('[data-a="crGo"]');await p.waitForTimeout(1200);
console.log('start',await p.evaluate(()=>JSON.stringify({age:G.player.age,ag:G.player.look.ag,patch:G.player.look.patch,scars:G.player.look.scars,inj:G.player.look.inj})));
const r=await p.evaluate(()=>{G.player.hp=G.player.maxhp;const msgs=[];for(let i=0;i<40;i++){const m=woundRoll('player','downed');if(m)msgs.push(m)}
  return {msgs:msgs.slice(0,8),look:{patch:G.player.look.patch,inj:G.player.look.inj,er:G.player.look.er,scars:G.player.look.scars},st:G.player.st,maxhp:G.player.maxhp}});
console.log(JSON.stringify(r,null,1));
// age 40 years
console.log('aged',await p.evaluate(()=>{for(let i=0;i<150*40;i++)ageTick();return JSON.stringify({age:G.player.age,ag:G.player.look.ag,hc:G.player.look.hc,maxhp:G.player.maxhp,lead:G.player.st.lead})}));
await p.evaluate(()=>{closeModal&&closeModal();ACT.openCaptain()});await p.waitForTimeout(300);await p.screenshot({path:'w_cap.png'});
// big portrait sheet
await p.evaluate(()=>{const c=document.createElement('canvas');c.width=600;c.height=300;c.id='sheet';c.style.cssText='position:fixed;left:0;top:0;z-index:9999;background:#456;image-rendering:pixelated';document.body.appendChild(c);const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  const L=G.player.look;const sp=spriteFor(L,'f','cutlass','idle',0,'angry',0);g.drawImage(sp,10,10,sp.width*4,sp.height*4);const t=document.createElement('canvas');t.width=96;t.height=96;putPortrait(t,L,'neutral');g.drawImage(t,330,20,240,240)});
await p.locator('#sheet').screenshot({path:'w_sheet.png'});
// boarding: player downed path
await p.evaluate(()=>{closeModal();ACT.leavePort&&ACT.leavePort();const sh=G.ships[0];startBattle(sh);B.over=true;startBoarding(false)});await p.waitForTimeout(400);
console.log('board',await p.evaluate(()=>{const pu=BD.allies.find(u=>u.ref==='player');pu.hp=0;BD.allies.splice(BD.allies.indexOf(pu),1);BD.downed.push(pu);boardEnd(false,true);return S.woundText+' || modal: '+document.querySelector('#modal .mb p').textContent.slice(0,60)}));
await p.waitForTimeout(300);await p.screenshot({path:'w_over.png'});
console.log('ERRORS',JSON.stringify(errs));await b.close()})();
