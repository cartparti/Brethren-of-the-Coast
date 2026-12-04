const {GAME,THREEJS}=require('./_game');
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];
for(const [tag,opt] of [['desk',{viewport:{width:1280,height:800}}],['phone',{...devices['iPhone 13']}]]){
const c=await b.newContext(opt);const p=await c.newPage();p.on('pageerror',e=>errs.push(tag+': '+e.message+' '+(e.stack||'').split('\n')[1]));
await p.addInitScript(()=>localStorage.setItem('brethren-settings',JSON.stringify({cutscenes:false,tutorial:false,view3d:false})));
await p.goto(GAME);await p.waitForTimeout(800);
await p.evaluate(()=>{ACT.toCreate();});await p.waitForTimeout(200);await p.evaluate(()=>{ACT.crStep({s:'2'});});await p.waitForTimeout(200);await p.evaluate(()=>ACT.crGo());await p.waitForTimeout(1500);
await p.evaluate(()=>{closeModal&&closeModal();const gk=Object.keys(GOODS)[3];
 G.quests.push({id:G.nextId++,type:'deliver',title:`20 ${GOODS[gk].n} to Havana`,to:'havana',good:gk,qty:20,reward:640,deadline:G.day+2});
 G.quests.push({id:G.nextId++,type:'job',jt:'hunt',title:'Clear the Windward Passage',count:3,progress:1,deadline:G.day+20,desc:'Sink three pirate ships between Cuba and Hispaniola.',reward:1200});
 G.quests.push({id:G.nextId++,type:'side',title:'A Letter for Bridgetown',desc:'A sailor\'s widow asked you to carry a last letter to her son in Bridgetown.',to:'bridgetown',reward:'A favour'});
 G.quests.push({id:G.nextId++,type:'bounty',title:'Bounty: Black Bart Morgan',near:'havana',faction:'england',reward:900});
 G.quests.push({id:G.nextId++,type:'deliver',title:'10 Rum to Port Royal',to:'portroyal',good:gk,qty:10,reward:200,deadline:G.day+5,done:true});
});
await p.evaluate(()=>questLog('active'));await p.waitForTimeout(400);await p.screenshot({path:`ql_${tag}_log.png`});
await p.evaluate(()=>{const q=G.quests.find(q=>q.type==='side');ACT.qTrack({q:String(q.id)});});await p.waitForTimeout(200);
await p.evaluate(()=>questLog('done'));await p.waitForTimeout(300);await p.screenshot({path:`ql_${tag}_done.png`});
await p.evaluate(()=>{closeModal();ACT.leavePort()});await p.waitForTimeout(1000);await p.screenshot({path:`ql_${tag}_map.png`});
await p.evaluate(()=>{const q=G.quests.find(q=>q.type==='deliver'&&!q.done);G.trackQ=q.id;cam.z=3;});await p.waitForTimeout(500);await p.screenshot({path:`ql_${tag}_map2.png`});
await p.keyboard.press('j');await p.waitForTimeout(300);console.log(tag,'J opens',await p.evaluate(()=>!!document.querySelector('#mp .qlist')));
await p.evaluate(()=>{closeModal();enterShip(false)});await p.waitForTimeout(800);await p.screenshot({path:`ql_${tag}_walk.png`});
await c.close()}
console.log('errors',errs);await b.close()})();
