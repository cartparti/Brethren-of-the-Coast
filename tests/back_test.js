const {GAME,THREEJS}=require('./_game');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];
const run=async(cfg,tag)=>{const p=await (await b.newContext({viewport:{width:1280,height:800}})).newPage();p.on('pageerror',e=>errs.push(tag+': '+e.message+' @ '+(e.stack||'').split('\n')[1]));
  await p.goto(GAME);await p.waitForTimeout(700);await p.click('[data-a="toCreate"]');await p.waitForTimeout(200);
  await p.evaluate(c=>{Object.assign(CR,c)},cfg);await p.click('[data-a="crStep"][data-s="2"]');await p.click('[data-a="crGo"]');await p.waitForTimeout(1000);
  const info=await p.evaluate(()=>CUT.shots.map(s=>s.title||(s.text||'').slice(0,60)).join(' || '));
  const shots=[];for(let i=0;i<9;i++){await p.evaluate(()=>{const s=CUT.shots[CUT.i];CUT.typed=(s.text||'').length;$('#cut .cuttext').textContent=s.text||''});await p.waitForTimeout(i>=4&&i<=8?1300:50);if(i>=5&&i<=8)await p.screenshot({path:`bs_${tag}_${i}.png`});await p.evaluate(()=>cutNext())}
  await p.evaluate(()=>{while(CUT)cutNext()});await p.waitForTimeout(300);
  const cap=await p.evaluate(()=>{closeModal();ACT.openCaptain();return !!document.querySelector('[data-a="replayStory"]')});await p.evaluate(()=>{ACT.replayStory()});const rp=await p.evaluate(()=>!!CUT&&CUT.shots.length);
  console.log(tag,'|',info.slice(0,700),'| captain btn',cap,'replay',rp)};
await run({birth:'seville',heritage:'spanish',faith:'catholic',bg:'duelist',age:22,path:'privateer',pathF:'spain'},'a');
await run({birth:'bluemountains',heritage:'akan',faith:'ancestral',bg:'navigator',age:44,path:'pirate'},'b');
await run({birth:'amsterdam',heritage:'dutch',faith:'reformed',bg:'merchant',age:30,path:'merchant',pathF:'dutch'},'c');
await run({birth:'sea',heritage:'creole',faith:'freethinker',bg:'surgeon',age:28,path:'free'},'d');
console.log('ERRORS',JSON.stringify(errs));await b.close()})();
