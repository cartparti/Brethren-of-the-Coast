// 1.40: conversations run inside the game - topics, typed words, people who write first, townsfolk
const {GAME}=require('./_game');
const {chromium,devices}=require('playwright');
const start=async(p)=>{await p.addInitScript(()=>localStorage.setItem('brethren-settings',JSON.stringify({cutscenes:false,tutorial:false,view3d:false})));
  await p.goto(GAME);await p.waitForTimeout(800);await p.evaluate(()=>{ACT.toCreate();});await p.waitForTimeout(200);await p.evaluate(()=>{ACT.crStep({s:'2'});});await p.waitForTimeout(200);await p.evaluate(()=>ACT.crGo());await p.waitForTimeout(1500);
  await p.evaluate(()=>{closeModal();G.gold=20000;const pid=PORTS.find(x=>PS(x.id).faction!=='pirates'&&welcome(PS(x.id).faction)).id;G.x=PORTMAP[pid].x;G.y=PORTMAP[pid].y;openPort(pid);S.tab='ppl';renderPort()});await p.waitForTimeout(500)};
(async()=>{const b=await chromium.launch();const errs=[];const r={};let fetched=0;
const c=await b.newContext({viewport:{width:1280,height:800}});await c.route(/anthropic|claude\.ai/,rt=>{fetched++;rt.abort()});
const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>{if(m.type()==='error')errs.push('console '+m.text().slice(0,200))});
await start(p);
// open from the People tab and click topics
r.btn=await p.evaluate(()=>{const bt=document.querySelector('[data-a="chat"][data-r^="gov:"]');if(!bt)return false;bt.click();return !!document.querySelector('#chattx')&&document.querySelectorAll('[data-a="chatTopic"]').length});
r.gov=await p.evaluate(()=>{const P=chatP(S.chatRef);const click=t=>{const el=document.querySelector(`[data-a="chatTopic"][data-t="${t}"]`);if(!el)return 'missing '+t;el.click();const L=G.chats[P.key].log;return L[L.length-1].t};
  const out={};for(const t of ['greet','howare','weather','joke','compliment','self','likes','opinion','news','trade','politics','crown'])out[t]=click(t);out.again=click('howare');out.log=G.chats[P.key].log.length;out.aff=P.o.aff;out.sum=P.o.chatSum;return out});
r.people=await p.evaluate(()=>{if(!G.rival)G.rival=mkRival();rivExt();ACT.chatTopic({t:'people'});const opts=[...document.querySelectorAll('[data-a="chatAns"]')].map(x=>x.textContent);document.querySelector('[data-a="chatAns"][data-i="0"]').click();const P=chatP(S.chatRef),L=G.chats[P.key].log;return {opts,ans:L[L.length-1].t}});
await p.screenshot({path:'chat_gov.png'});
// typed words go through the intent matcher
r.typed=await p.evaluate(()=>{const P=chatP(S.chatRef);const say=t=>{document.querySelector('#chattx').value=t;ACT.chatSend();const L=G.chats[P.key].log;return L[L.length-1].t};return {news:say('Any rumours lately?'),odd:say('Purple elephants dance at noon'),ins:say('You are a worthless fool'),sum:P.o.chatSum}});
// threats end the conversation for the day
r.threat=await p.evaluate(()=>{const P=chatP(S.chatRef);P.o.pers='fair';ACT.chatTopic({t:'threaten'});return {left:P.o.chatLeft===G.day,input:!!document.querySelector('#chattx')}});
// every kind of person, every topic they offer, without errors
r.all=await p.evaluate(()=>{const pid=S.port;const st=suitorFor(pid);st.a=70;st.trust=30;const m=mates()[0];G.cargo.rum=20;const out={};
  for(const ref of ['suit:'+pid,'mate:'+m.id,'rival']){S.chatBack=null;openChat(ref);const P=chatP(ref);P.o.chatLeft=null;let n=0;for(const t of CT){if(!topicOk(P,t)||t.id==='threaten'||t.id==='bye')continue;ACT.chatTopic({t:t.id});n++;if(P.o.chatPend)ACT.chatAns({i:0})}out[ref.split(':')[0]]={topics:n,log:G.chats[P.key].log.length}}
  return out});
// the life story comes out a piece at a time as trust grows
r.bio=await p.evaluate(()=>{const m=mates()[1]||mates()[0];const ref='mate:'+m.id;m.bond=60;openChat(ref);const P=chatP(ref);const got=[];for(let i=0;i<6;i++){P.o.chatT={};ACT.chatTopic({t:'self'});const L=G.chats[P.key].log;got.push(L[L.length-1].t.slice(0,40))}return {got,n:P.o.bio.n,secretMem:(P.o.mem||[]).some(x=>/secret/.test(x.t))}});
// spouse, promises
r.sp=await p.evaluate(()=>{const pid=S.port;const st=suitorFor(pid);st.a=110;st.trust=60;st.hurt=null;st.status='';courtDo(pid,'propose');closeModal();const sp=spouse();if(!sp)return null;openChat('sp');ACT.chatTopic({t:'promise'});const pr=sp.promise;const a0=sp.aff;
  ACT.leavePort();closeModal();for(let i=0;i<31;i++){G.cargo.food=999;G.cargo.water=999;G.morale=80;G.t=G.day+1;G.day++;newDay()}for(let z=0;z<30&&EVQ.length;z++){closeModal();evFlush()}closeModal();return {over:!!G.over,pr:!!pr,broken:!sp.promise,drop:a0-sp.aff,mem:sp.mem.some(m=>/broke your promise/.test(m.t))}});
// people write first: run days at sea and count messages
r.inbox=await p.evaluate(()=>{let n=0;for(let i=0;i<40;i++){G.cargo.food=999;G.cargo.water=999;G.morale=80;G.t=G.day+1;G.day++;newDay();for(let z=0;z<30&&EVQ.length;z++){closeModal();evFlush()}closeModal()}let u=0;for(const k in G.chats)u+=chatUnread(k);const bEl=document.querySelector('#side [data-a="people"]'),badge=bEl&&{dataset:{n:bEl.dataset.n}};
  ACT.people();ACT.pplTab({t:'talk'});const cards=document.querySelectorAll('#mp .rcard').length;const nb=document.querySelector('#mp [data-a="chat"].pri');let opened=false,u2=u;if(nb){nb.click();opened=!!document.querySelector('#chatlog');u2=0;for(const k in G.chats)u2+=chatUnread(k)}return {u,badge:badge&&badge.dataset.n,cards,opened,u2}});
await p.screenshot({path:'chat_reply.png'});
// townsfolk in walk mode get a Chat option and become people you can return to
r.folk=await p.evaluate(()=>{closeModal();const pid=PORTS.find(x=>PS(x.id).faction!=='pirates'&&welcome(PS(x.id).faction)).id;const s=genTavern(pid,{name:'The Anchor'},{inFloor:0,inWall:'#ccc'},PS(pid).faction);const n=s.npcs.find(x=>x.short==='the barkeep');const opts=n.opts().map(o=>o.l);S.port=pid;S.inPort=true;
  n.opts().find(o=>o.l==='Chat').f();ACT.chatTopic({t:'town'});ACT.chatTopic({t:'buydrink'});const P=chatP(S.chatRef);return {opts,ref:S.chatRef,aff:P.o.aff,log:G.chats[P.key].log.length,portrait:!!document.querySelector('#mp canvas[data-look^="folk:"]')}});
r.nokey=await p.evaluate(()=>!/sample|anthropic/.test(String(window.chatAsk||''))&&typeof chatKeyCall==='undefined'&&typeof chatSampler==='undefined');
// phone
const c2=await b.newContext({...devices['Pixel 5']});const p2=await c2.newPage();p2.on('pageerror',e=>errs.push('phone '+e.message));
await start(p2);await p2.evaluate(()=>{const st=suitorFor(S.port);st.a=40;openChat('suit:'+S.port);ACT.chatTopic({t:'greet'});ACT.chatTopic({t:'flirt'});ACT.chatTopic({t:'poem'})});await p2.waitForTimeout(300);
r.phone=await p2.evaluate(()=>({w:document.documentElement.scrollWidth<=innerWidth+1,box:!!document.querySelector('#chattx')}));
await p2.screenshot({path:'chat_phone.png'});
console.log(JSON.stringify(r,null,0));
const ok=r.btn>10&&!Object.values(r.gov).some(v=>typeof v==='string'&&v.startsWith('missing'))&&/asked me that|said before/.test(r.gov.again)&&r.gov.sum<=6&&r.people.opts.length>=2&&r.people.ans.length>5
  &&r.typed.sum>=-6&&r.threat.left&&!r.threat.input&&r.all.suit.topics>=12&&r.all.mate.topics>=12&&r.all.rival.topics>=5&&r.bio.n>=5&&r.bio.secretMem&&r.sp&&r.sp.pr&&r.sp.broken&&r.sp.mem
  &&r.inbox.u>=3&&r.inbox.badge==String(r.inbox.u)&&r.inbox.cards>=3&&r.inbox.opened&&r.inbox.u2<r.inbox.u&&r.folk.opts.includes('Chat')&&r.folk.ref.startsWith('folk:')&&r.folk.aff>0&&r.folk.portrait&&r.nokey&&fetched===0&&r.phone.w&&r.phone.box;
if(!ok)errs.push('assertions failed');
console.log('ERRORS',errs);await b.close();process.exit(errs.length?1:0)})();
