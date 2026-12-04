const {GAME,THREEJS}=require('./_game');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:800}});
const p=await ctx.newPage();await p.addInitScript(()=>{try{const s=JSON.parse(localStorage.getItem("brethren-settings")||"{}");s.cutscenes=false;localStorage.setItem("brethren-settings",JSON.stringify(s))}catch(e){}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' @ '+(e.stack||'').split('\n')[1]));
await p.goto(GAME);await p.waitForTimeout(800);
await p.click('[data-a="toCreate"]');await p.click('[data-a="crStep"][data-s="2"]');await p.click('[data-a="crGo"]');await p.waitForTimeout(1200);
await p.evaluate(()=>{closeModal();ACT.leavePort();G.day=5;G.t=5.2;newDay();G.rival.next=0;S.inPort=false;rivalTick()});
console.log('rival',await p.evaluate(()=>JSON.stringify({full:G.rival.full,ship:G.ships.find(s=>s.rival)&&G.ships.find(s=>s.rival).type,hostile:hostileShip(G.ships.find(s=>s.rival))})));
await p.evaluate(()=>{closeModal();encounter(G.ships.find(s=>s.rival))});await p.waitForTimeout(300);await p.screenshot({path:'f_rival_enc.png'});
// board him and call him out
await p.evaluate(()=>{closeModal();const s=G.ships.find(s=>s.rival);startBattle(s);B.over=true;startBoarding(false)});await p.waitForTimeout(800);
for(let i=0;i<10;i++){const ok=await p.evaluate(()=>!!document.querySelector('[data-a="bduel"]'));if(ok)break;await p.waitForTimeout(800)}
await p.click('[data-a="bduel"]');await p.waitForTimeout(1500);await p.screenshot({path:'f_duel.png'});
console.log('duel',await p.evaluate(()=>BD.duel+' '+BD.allies.length+' v '+BD.foes.length+' '+BD.foes[0].cls));
// force win -> rival escapes with a wound
await p.evaluate(()=>{BD.foes[0].hp=1;const u=BD.foes.splice(0,1)[0];u.hp=0;BD.downed.push(u);boardEnd(true,true)});await p.waitForTimeout(400);
await p.evaluate(()=>ACT.lend({m:'free'}));await p.waitForTimeout(400);await p.screenshot({path:'f_rival_escape.png'});
console.log('after1',await p.evaluate(()=>JSON.stringify({beat:G.rival.beat,lvl:G.rival.lvl,scars:G.rival.look.scars,onmap:G.ships.some(s=>s.rival)})));
// second and third defeats
await p.evaluate(()=>{closeModal();G.rival.next=0;rivalTick();const s=G.ships.find(s=>s.rival);s._sunk=true;finishShip(s)});await p.waitForTimeout(300);
await p.evaluate(()=>{closeModal();G.rival.next=0;rivalTick();const s=G.ships.find(s=>s.rival);finishShip(s)});await p.waitForTimeout(300);await p.screenshot({path:'f_rival_final.png'});
await p.click('[data-a="rivalFate"][data-m="recruit"]');await p.waitForTimeout(300);
console.log('fate',await p.evaluate(()=>JSON.stringify({alive:G.rival.alive,fate:G.rival.fate,patch:G.rival.look.patch,officers:G.officers.map(o=>o.name)})));
// articles
await p.evaluate(()=>{closeModal();ACT.openShip()});await p.waitForTimeout(200);await p.click('[data-a="setArt"][data-k="lion"]');await p.waitForTimeout(200);await p.screenshot({path:'f_articles.png'});
console.log('articles',await p.evaluate(()=>G.articles+' morale '+Math.round(G.morale)));
// mutiny: win
await p.evaluate(()=>{closeModal();G.morale=5;G.ship.crew=20;S.screen='map';mutinyEvent()});await p.waitForTimeout(300);await p.screenshot({path:'f_mutiny.png'});
await p.click('[data-a="mutFight"]');await p.waitForTimeout(1600);await p.screenshot({path:'f_mutiny_fight.png'});
await p.evaluate(()=>{for(const u of BD.foes.splice(0)){u.hp=0;BD.downed.push(u)}boardEnd(true,true)});await p.waitForTimeout(300);
console.log('mutiny win',await p.evaluate(()=>'morale '+G.morale+' crew '+G.ship.crew+' screen '+S.screen+' modal '+document.querySelector('#mp h2').textContent));
// mutiny: lose
await p.evaluate(()=>{closeModal();G.morale=5;mutinyEvent()});await p.click('[data-a="mutFight"]');await p.waitForTimeout(500);
await p.evaluate(()=>{for(const u of BD.allies.splice(0)){u.hp=0;BD.downed.push(u)}boardEnd(false,true)});await p.waitForTimeout(300);
console.log('mutiny lose',await p.evaluate(()=>JSON.stringify({ship:G.ship,gold:G.gold,day:G.day,h2:document.querySelector('#mp h2').textContent})));
// dice
await p.evaluate(()=>{closeModal();G.gold=500;openDice({name:'One-Eyed Gideon',look:Object.assign(randomLook('pirates','crew'),{patch:1}),bold:.4})});await p.waitForTimeout(200);
await p.click('[data-a="diceStake"][data-v="50"]');await p.waitForTimeout(1500);
for(let r=0;r<60;r++){const st=await p.evaluate(()=>DICE.phase+'|'+DICE.turn);if(st.startsWith('over'))break;if(st==='play|me'){await p.evaluate(()=>{const D=DICE;if(D.bid&&D.by==='ai'&&D.bid.q>countF(D.me,D.bid.f)+D.nAi/3+.5)ACT.diceCall();else{let f=2,bc=-1;for(let k=2;k<=6;k++){const c=countF(D.me,k);if(c>bc){bc=c;f=k}}if(D.bid){D.q=D.bid.q+(f>D.bid.f?0:1);D.f=f}else{D.q=Math.max(1,bc);D.f=f}ACT.diceBid()}});if(r===2)await p.screenshot({path:'f_dice.png'})}await p.waitForTimeout(1200)}
await p.screenshot({path:'f_dice_end.png'});
console.log('dice',await p.evaluate(()=>DICE.phase+' me '+DICE.nMe+' ai '+DICE.nAi+' gold '+G.gold+' | '+DICE.log.slice(-120)));
// tavern has the dice player
await p.evaluate(()=>{closeModal();enterTown(G.home)});await p.waitForTimeout(500);
console.log('rival pron',await p.evaluate(()=>{const r=mkRival();return r.full+' fem='+r.fem+' g='+r.look.g}));
console.log('ERRORS',JSON.stringify(errs));await b.close()})();
