const {GAME,THREEJS}=require('./_game');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:800}});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message+' @ '+(e.stack||'').split('\n')[1]));
await p.goto(GAME);await p.waitForTimeout(800);
await p.click('[data-a="toCreate"]');await p.click('[data-a="crStep"][data-s="2"]');await p.click('[data-a="crGo"]');await p.waitForTimeout(1600);
const W=ms=>p.waitForTimeout(ms);
await p.evaluate(()=>{cutEnd();closeModal();window.drain=()=>{let n=0;while(CUT&&n++<60)cutNext()};G.gold=90000;for(const k in G.rep)G.rep[k]=60;G.rep.pirates=60;openPort(G.home)});await W(800);
await p.evaluate(()=>{drain();closeModal();openService('biz')});await W(400);await p.screenshot({path:'b_tab.png'});
console.log('tab',await p.evaluate(()=>({tab:!!document.querySelector('.tab[data-t="biz"].on'),offers:document.querySelectorAll('[data-a="bizBuy"]').length})));
// buy first offer and screenshot opening cutscene
await p.click('[data-a="bizBuy"]');await W(1400);await p.keyboard.press('Space');await p.keyboard.press('Space');await W(1300);await p.screenshot({path:'b_open.png'});
await p.keyboard.press('Space');await p.keyboard.press('Space');await W(1300);await p.screenshot({path:'b_open2.png'});await p.evaluate(()=>drain());await W(300);
// buy everything type-wise across ports
const got=await p.evaluate(()=>{const want=new Set(Object.keys(BIZ));for(const b of G.biz)want.delete(b.type);
  for(const P of PORTS){if(!want.size||G.biz.length>=BIZ_LIM)break;S.port=P.id;G.bizOffer=G.bizOffer||{};G.bizOffer[P.id]=Object.keys(BIZ).filter(t=>bizOK(t,P.id));for(const t of [...want]){if(G.biz.length>=BIZ_LIM)break;if(!bizOK(t,P.id)||bizOf(P.id,t))continue;ACT.bizBuy({t});drain();want.delete(t)}}
  return G.biz.map(b=>b.type+'@'+b.port).join(', ')});console.log('owned',got);
// warehouse in same port as farm/distillery?
await p.evaluate(()=>{const f=G.biz.find(b=>b.type==='farm'||b.type==='distillery');if(f&&!bizOf(f.port,'warehouse')){const w=G.biz.find(b=>b.type==='warehouse');if(w)w.port=f.port}});
await p.evaluate(()=>{closeModal();ACT.leavePort();for(let i=0;i<60;i++){G.day++;G.t++;G.cargo.food=500;G.cargo.water=500;newDay();drain();closeModal()}});await W(300);
console.log('after 60 days',await p.evaluate(()=>JSON.stringify(G.biz.map(b=>({t:b.type,lvl:b.lvl,till:Math.round(b.till),earned:Math.round(b.earned),stock:b.stock,racket:!!b.racket,closed:b.closed||0})))));
console.log('news',await p.evaluate(()=>(G.news||[]).slice(0,6).map(n=>n.t).join(' | ')));
// go to a port with property and use controls
const id=await p.evaluate(()=>{const b=G.biz.find(b=>b.type==='tavern')||G.biz[0];G.ms={land:G.day};G.portEv={};G.portEv[b.port]=G.day;openPort(b.port);return b.port});await W(1000);await p.evaluate(()=>{drain();closeModal();openService('biz')});await W(400);await p.screenshot({path:'b_tab2.png'});
const r=await p.evaluate(()=>{const out=[];const own=bizAt(S.port);const b=own.find(x=>x.type!=='warehouse');const g0=G.gold;ACT.bizCollect({b:b.id});out.push('collected '+(G.gold-g0));ACT.bizUp({b:b.id});out.push('lvl '+b.lvl);ACT.bizMgr({b:b.id});out.push('mgr '+b.mgr);
  b.racket=true;renderPort();out.push('racket btn '+!!document.querySelector('[data-a="bizRacket"]'));return out.join('; ')});console.log(r);
await p.evaluate(()=>{const b=bizAt(S.port).find(x=>x.racket);ACT.bizRacket({b:b.id})});await W(1400);await p.screenshot({path:'b_racket.png'});await p.evaluate(()=>drain());await W(100);await p.evaluate(()=>ACT.evc({i:'1'}));await W(100);console.log('racket ->',await p.evaluate(()=>$('#mp').textContent.slice(0,120)));
await p.evaluate(()=>{closeModal();const b=G.biz.find(b=>b.type==='brothel');ACT.bizVisit({b:b.id})});await W(1400);await p.keyboard.press('Space');await p.keyboard.press('Space');await W(1300);await p.screenshot({path:'b_visit.png'});await p.evaluate(()=>drain());await W(300);
await p.evaluate(()=>{closeModal();const b=G.biz.find(b=>b.type==='farm');if(b)ACT.bizVisit({b:b.id})});await W(1500);await p.screenshot({path:'b_farm.png'});await p.evaluate(()=>drain());await W(300);
// warehouse ops
console.log('wh',await p.evaluate(()=>{const w=G.biz.find(b=>b.type==='warehouse');closeModal();S.port=w.port;G.cargo.sugar=40;ACT.whIn();const a=whUsed(w);ACT.whOut();return 'stored '+a+' after out '+whUsed(w)+' cargo sugar '+G.cargo.sugar}));
// shipyard discount
console.log('yard',await p.evaluate(()=>{const y=G.biz.find(b=>b.type==='shipyard');return y?yardDisc(y.port):'none'}));
// steward and seizure and sell
console.log('steward',await p.evaluate(()=>{ACT.bizSteward();const g0=G.gold;for(const b of G.biz)b.till=1000;G.day++;bizDay();const gain=G.gold-g0;const b=G.biz[0];PS(b.port).faction=PS(b.port).faction==='spain'?'england':'spain';G.rep[PS(b.port).faction]=-50;let n0=G.biz.length;for(let i=0;i<6;i++){G.day++;bizDay()}return 'gain '+gain+' biz '+n0+'->'+G.biz.length}));
console.log('sell',await p.evaluate(()=>{const b=G.biz[0];S.port=b.port;ACT.bizSell({b:b.id});ACT.evc({i:'0'});return G.biz.length}));
await p.evaluate(()=>{closeModal();ACT.leavePort&&ACT.leavePort();closeModal();const b=G.biz[0];const P=PORTMAP[b.port];cam.x=P.x;cam.y=P.y;cam.z=1.6;S.follow=false});await W(600);await p.screenshot({path:'b_map.png'});
console.log('ach',await p.evaluate(()=>Object.keys(ACHS||{}).filter(k=>['tycoon','landlord'].includes(k)).join(',')));
console.log('ERRORS',JSON.stringify(errs));await b.close()})();
