const {GAME,THREEJS}=require('./_game');
const {chromium}=require('playwright');
(async()=>{const use3d=process.argv[2]==='3d';const b=await chromium.launch(use3d?{args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']}:{});const ctx=await b.newContext({viewport:{width:1280,height:800}});
if(use3d)await ctx.route('**/three.min.js',r=>r.fulfill({path:THREEJS}));
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message+' @ '+(e.stack||'').split('\n')[1]));
await p.goto(GAME);await p.waitForTimeout(800);
await p.click('[data-a="toCreate"]');await p.click('[data-a="crStep"][data-s="2"]');await p.click('[data-a="crGo"]');await p.waitForTimeout(1600);
const W=ms=>p.waitForTimeout(ms);
await p.evaluate((u3)=>{cutEnd();closeModal();window.drain=()=>{let n=0;while(CUT&&n++<60)cutNext()};S.view3d=u3;G.gold=200000;for(const k in G.rep)G.rep[k]=60;G.rep.pirates=60;openPort(G.home)},use3d);await W(800);
await p.evaluate(()=>{drain();closeModal();G.biz=[];for(const t of Object.keys(BIZ)){G.biz.push({id:G.nextId++,type:t,port:G.home,name:BIZ[t].names[0],lvl:1,till:450,earned:0,stock:t==='warehouse'?{sugar:60,rum:40,food:30}:{},f:PS(G.home).faction,day:G.day})}});
const types=await p.evaluate(()=>Object.keys(BIZ));const res=[];
for(const t of types){for(const lv of (use3d?[2]:[1,4])){
  const r=await p.evaluate(([t,lv])=>{const b=G.biz.find(x=>x.type===t);b.lvl=lv;b.mgr=lv>2?'Master Kidd':null;closeModal();bizEnter(b);const s=S.scene;return `${t} L${lv}: ${s.kind} ${s.w}x${s.h} npcs ${s.npcs.length} objs ${s.objs.length+s.tall.length} stakes ${s.objs.filter(o=>o.k==='stake').length} 3d ${!!S.use3d}`},[t,lv]);
  await W(use3d?1800:1300);await p.screenshot({path:`bi_${t}_${lv}${use3d?'_3d':''}.png`});res.push(r)}}
console.log(res.join('\n'));
if(!use3d){
// build from a stake inside the tavern
const r2=await p.evaluate(()=>{const b=G.biz.find(x=>x.type==='tavern');b.lvl=1;bizEnter(b);const st=S.scene.acts.find(a=>a.label.startsWith('Build'));const g0=G.gold;st.fn();return 'stake '+st.label+' lvl now '+b.lvl+' paid '+(g0-G.gold)+' cut '+!!CUT});console.log(r2);
await W(1400);await p.keyboard.press('Space');await p.keyboard.press('Space');await W(1200);await p.screenshot({path:'bi_build.png'});await p.evaluate(()=>drain());await W(800);
console.log('after build',await p.evaluate(()=>S.scene.sub+' screen '+S.screen));
// manager talk options
console.log('boss',await p.evaluate(()=>{const n=S.scene.npcs.find(n=>n.opts&&n.role.includes('of '));talk(n);return $('#mp').textContent.slice(0,200)}));await p.screenshot({path:'bi_boss.png'});
await p.evaluate(()=>{ACT.topt({i:'0'})});console.log('collected, till',await p.evaluate(()=>Math.floor(G.biz.find(x=>x.type==='tavern').till)));
// racket + closed rendering
console.log('trouble',await p.evaluate(()=>{const b=G.biz.find(x=>x.type==='den');b.racket=true;b.closed=G.day+5;bizEnter(b);return S.scene.npcs.filter(n=>n.role==='Harbour Boys').length+' gang, label '+S.scene.objs.some(o=>o.text==='CLOSED BY ORDER')}));
// Go inside from the Property tab, then leave back to town
await p.evaluate(()=>{const b=G.biz.find(x=>x.type==='farm');b.closed=0;S.port=G.home;S.inPort=true;openService('biz')});await W(300);
console.log('go inside btn',await p.evaluate(()=>document.querySelectorAll('[data-a="bizIn"]').length));
await p.evaluate(()=>{const b=G.biz.find(x=>x.type==='farm');ACT.bizIn({b:String(b.id)})});await W(800);console.log('in farm',await p.evaluate(()=>S.scene.title+' hud '+$('#whud').textContent.slice(0,80)));
await p.evaluate(()=>ACT.bizBack());await W(800);console.log('back',await p.evaluate(()=>S.scene&&S.scene.kind));
// walk around a bit in a scene with workers
await p.evaluate(()=>{const b=G.biz.find(x=>x.type==='shipyard');b.lvl=4;bizEnter(b)});await W(3000);await p.screenshot({path:'bi_yard_live.png'});
}
console.log('ERRORS',JSON.stringify(errs));await b.close()})();
