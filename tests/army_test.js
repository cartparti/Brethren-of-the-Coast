const {GAME,THREEJS}=require('./_game');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:800}});
const p=await ctx.newPage();await p.addInitScript(()=>{try{const s=JSON.parse(localStorage.getItem("brethren-settings")||"{}");s.cutscenes=false;localStorage.setItem("brethren-settings",JSON.stringify(s))}catch(e){}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' @ '+(e.stack||'').split('\n')[1]));
await p.goto(GAME);await p.waitForTimeout(800);
await p.click('[data-a="toCreate"]');await p.click('[data-a="crSet"][data-k="path"][data-v="army"]');await p.click('[data-a="crSet"][data-k="pathF"][data-v="england"]');await p.click('[data-a="crStep"][data-s="2"]');await p.click('[data-a="crGo"]');await p.waitForTimeout(1000);
console.log('start',await p.evaluate(()=>JSON.stringify({line:allegianceLine(),gun:G.player.gear.gun,coat:LK.coat[G.player.look.ct],camp:G.quests.filter(q=>q.jt==='muster').map(q=>q.title+' @'+q.to)})));
await p.evaluate(()=>{closeModal();openService('gov')});await p.waitForTimeout(300);await p.screenshot({path:'a_gov.png'});
// go to muster port and march
await p.evaluate(()=>{const q=G.quests.find(q=>q.jt==='muster');closeModal();S.port=q.to;const pp=PORTMAP[q.to];G.x=pp.x;G.y=pp.y;musterModal(q)});await p.waitForTimeout(300);await p.screenshot({path:'a_muster.png'});
await p.click('[data-a="march"]');await p.waitForTimeout(1500);
for(let i=0;i<25;i++){await p.keyboard.down('d');await p.waitForTimeout(120);await p.keyboard.up('d');await p.keyboard.press('f');await p.keyboard.press(' ')}
await p.waitForTimeout(500);await p.screenshot({path:'a_battle.png'});
console.log('mid',await p.evaluate(()=>JSON.stringify({kind:R.campaign.kind,me:{x:Math.round(R.me.x),hp:Math.round(R.me.hp)},kills:R.kills,mine:R.units.filter(u=>u.side===R.meSide).length,them:R.units.filter(u=>u.side!==R.meSide).length})));
// fight on: keep striking toward enemies
for(let i=0;i<60;i++){const done=await p.evaluate(()=>{if(R.over)return true;const f=nearFoe(R.me,400);if(f&&R.me.hp>0){R.mt={x:f.x,y:f.y}}fieldStrike();fieldFire();return false});if(done)break;await p.waitForTimeout(300)}
await p.screenshot({path:'a_battle2.png'});
// fast forward
await p.evaluate(()=>{for(let i=0;i<20000&&!R.over;i++)updateRaid(.05)});await p.waitForTimeout(2200);await p.screenshot({path:'a_end.png'});
console.log('end',await p.evaluate(()=>JSON.stringify({h2:document.querySelector('#mp h2')&&document.querySelector('#mp h2').textContent,kills:R.kills,merit:G.cMerit,rank:G.cRank,target:R.campaign.target,owner:PS(R.campaign.target).faction,hp:G.player.hp})));
await p.evaluate(()=>ACT.fieldDone());await p.waitForTimeout(300);
console.log('next campaign',await p.evaluate(()=>{G.campT=0;careerTick();return G.quests.filter(q=>q.jt==='muster'&&!q.done).map(q=>q.title).join(' | ')}));
// defend battle and flee
await p.evaluate(()=>{closeModal();const q=newCampaign();q.kind='defend';q.target=q.to;q.enemy='pirates';startFieldBattle(q)});await p.waitForTimeout(1200);await p.screenshot({path:'a_defend.png'});
await p.evaluate(()=>ACT.fFlee());await p.waitForTimeout(2000);console.log('flee',await p.evaluate(()=>document.querySelector('#mp h2').textContent+' merit '+G.cMerit));
console.log('ERRORS',JSON.stringify(errs));await b.close()})();
