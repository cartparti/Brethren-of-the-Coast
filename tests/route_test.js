const {GAME,THREEJS}=require('./_game');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:800}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message+' @ '+(e.stack||'').split('\n')[1]));
await p.addInitScript(()=>{try{const s=JSON.parse(localStorage.getItem("brethren-settings")||"{}");s.cutscenes=false;s.tutorial=false;localStorage.setItem("brethren-settings",JSON.stringify(s))}catch(e){}});
await p.goto(GAME);await p.waitForTimeout(800);
await p.click('[data-a="toCreate"]');await p.click('[data-a="crStep"][data-s="2"]');await p.click('[data-a="crGo"]');await p.waitForTimeout(1500);
await p.evaluate(()=>{closeModal();ACT.leavePort();closeModal();fogEnsure();fogReveal(WW/2,WH/2,5000,true,true)});
const routes=[['S of Cuba -> Nassau',-76.8,19.6,-77.35,25.0],['Port Royal -> N coast of Cuba',-76.8,17.8,-79.5,23.4],['Gulf of Honduras -> Caribbean east',-88.4,16.1,-82.5,15.0],['Havana -> Veracruz around Yucatan',-82.4,23.3,-96.0,19.4],['Santo Domingo S -> Tortuga N',-70.0,18.2,-72.8,20.2],['Maracaibo lake -> Curaçao',-71.6,10.6,-69.0,12.3]];
for(const[nm,a,b2,c,d]of routes){const r=await p.evaluate(([a,b2,c,d])=>{let[x0,y0]=P(a,b2);[x0,y0]=findWater(x0,y0);let[x1,y1]=P(c,d);[x1,y1]=findWater(x1,y1);G.x=x0;G.y=y0;G.target=null;G.route=null;
  const t0=performance.now();const path=navPath(x0,y0,x1,y1);const ms=(performance.now()-t0).toFixed(1);
  setCourse(x1,y1);let steps=0,landHits=0;for(;steps<40000&&G.target;steps++){movePlayer(.004);if(isLand(G.x,G.y))landHits++}
  const dist=Math.hypot(G.x-x1,G.y-y1);return `path ${path?path.length:'none'} wps in ${ms}ms, arrived ${!G.target&&dist<8} in ${steps} steps (${(steps*.004).toFixed(1)} days), land hits ${landHits}`},[a,b2,c,d]);console.log(nm+':',r)}
// route line screenshot
await p.evaluate(()=>{let[x0,y0]=P(-76.8,19.6);[x0,y0]=findWater(x0,y0);let[x1,y1]=P(-77.35,25.0);[x1,y1]=findWater(x1,y1);G.x=x0;G.y=y0;setCourse(x1,y1);movePlayer(.001);cam.x=(x0+x1)/2;cam.y=(y0+y1)/2;cam.z=.9;S.follow=false});await p.waitForTimeout(500);await p.screenshot({path:'r_route.png'});
await p.evaluate(()=>{G.target=null;G.route=null});
// quests: delivery hand-in
const from='portroyal';
console.log('deliver',await p.evaluate(()=>{const to=PORTS.find(x=>x.id==='kingston'||x.id==='havana');G.rep.spain=40;G.quests.push({id:G.nextId++,type:'deliver',title:'10 Sugar to Havana',to:'havana',good:'sugar',qty:10,reward:300,deadline:G.day+20});G.quests.push({id:G.nextId++,type:'job',jt:'supply',title:'Supply 40 shot to Havana',port:'havana',good:'shot',qty:40,reward:200,f:'spain',desc:'x'});
  G.quests.push({id:G.nextId++,type:'bounty',title:'Take the pirate Vane',near:'havana',faction:'spain',reward:900,done:true});return G.quests.length}));
await p.evaluate(()=>{G.cargo.shot=5;S.towns={};openPort('havana')});await p.waitForTimeout(1200);await p.evaluate(()=>{if(S.modal&&!document.querySelector('[data-a="handIn"]'))closeModal()});await p.waitForTimeout(1500);await p.screenshot({path:'r_handin.png'});
console.log('panel',await p.evaluate(()=>[...document.querySelectorAll('[data-a="handIn"]')].map(b=>b.closest('.card').querySelector('b').textContent+(b.disabled?'(disabled)':'')).join(' | ')));
console.log('complete',await p.evaluate(()=>{const g0=G.gold;const i=[...document.querySelectorAll('[data-a="handIn"]')].findIndex(b=>!b.disabled);ACT.handIn({i:String(i)});return 'gold +'+(G.gold-g0)}));await p.waitForTimeout(600);
console.log('panel2',await p.evaluate(()=>[...document.querySelectorAll('[data-a="handIn"]')].length+' all btn '+!!document.querySelector('[data-a="handInAll"]')));
await p.evaluate(()=>closeModal());await p.waitForTimeout(400);console.log('whud btn',await p.evaluate(()=>{renderWHud();const b=document.querySelector('[data-a="handInHere"]');return b?b.textContent:'none'}));
await p.evaluate(()=>{G.cargo.shot=60;ACT.handInHere()});await p.waitForTimeout(300);console.log('all',await p.evaluate(()=>{const g0=G.gold;ACT.handInAll();return 'gold +'+(G.gold-g0)+' left '+questsHere('havana').length}));
// side quest letter hand-in and log buttons
console.log('side',await p.evaluate(()=>{closeModal();const q=sideAdd(OFFERS.letter('havana').q);q.to='havana';return q.title}));await p.evaluate(()=>{ACT.openQuests()});await p.waitForTimeout(300);await p.screenshot({path:'r_log.png'});
console.log('log btns',await p.evaluate(()=>[...document.querySelectorAll('[data-a="logHandIn"],[data-a="logGo"]')].map(b=>b.textContent).join(' | ')));
await p.evaluate(()=>{const b=document.querySelector('[data-a="logHandIn"]');ACT.logHandIn({q:b.dataset.q})});await p.waitForTimeout(500);console.log('side done',await p.evaluate(()=>{let n=0;while(CUT&&n++<40)cutNext();return G.quests.filter(q=>q.type==='side').map(q=>q.done).join(',')}));
// set course from log
console.log('go',await p.evaluate(()=>{closeModal();G.quests.push({id:G.nextId++,type:'deliver',title:'Cloth to Nassau',to:'nassau',good:'cloth',qty:5,reward:100,deadline:G.day+20});ACT.openQuests();const b=[...document.querySelectorAll('[data-a="logGo"]')].find(b=>b.textContent.includes('Nassau'));ACT.logGo({q:b.dataset.q});movePlayer(.001);return 'screen '+S.screen+' target '+!!G.target+' route '+(G.route&&G.route.length)}));
console.log('ERRORS',JSON.stringify(errs));await b.close()})();
