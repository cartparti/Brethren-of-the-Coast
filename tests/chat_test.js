// 1.39: talk to people in your own words - scripted fallback, Claude (sample capability), own API key
const {GAME}=require('./_game');
const {chromium,devices}=require('playwright');
const start=async(p)=>{await p.addInitScript(()=>localStorage.setItem('brethren-settings',JSON.stringify({cutscenes:false,tutorial:false,view3d:false})));
  await p.goto(GAME);await p.waitForTimeout(800);await p.evaluate(()=>{ACT.toCreate();});await p.waitForTimeout(200);await p.evaluate(()=>{ACT.crStep({s:'2'});});await p.waitForTimeout(200);await p.evaluate(()=>ACT.crGo());await p.waitForTimeout(1500);
  await p.evaluate(()=>{closeModal();G.gold=20000;const pid=PORTS.find(x=>PS(x.id).faction!=='pirates'&&welcome(PS(x.id).faction)).id;G.x=PORTMAP[pid].x;G.y=PORTMAP[pid].y;openPort(pid);S.tab='ppl';renderPort()});await p.waitForTimeout(500)};
const say=async(p,t)=>{await p.fill('#chattx',t);await p.click('#chatgo');await p.waitForFunction(()=>!CHATENG.busy&&!document.querySelector('.cb.typing'),null,{timeout:8000})};
(async()=>{const b=await chromium.launch();const errs=[];const r={};
// --- 1. scripted replies (no Claude, no key)
const c=await b.newContext({viewport:{width:1280,height:800}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));
await start(p);
r.btn=await p.evaluate(()=>{const bt=document.querySelector('[data-a="chat"][data-r^="gov:"]');if(!bt)return false;bt.click();return !!document.querySelector('#chattx')});
r.eng=await p.evaluate(()=>chatEngineName());
await say(p,'Good morning, governor!');
r.script=await p.evaluate(()=>{const P=chatP(S.chatRef),L=G.chats[P.key].log;return {n:L.length,last:L[L.length-1].t,who:L.map(m=>m.r).join('')}});
r.cap=await p.evaluate(()=>{const P=chatP(S.chatRef),g=P.o;const a0=g.aff;return a0});
for(let i=0;i<5;i++)await say(p,'You are a worthless fool.');
r.cap=await p.evaluate(a0=>{const g=chatP(S.chatRef).o;return {a0,a1:g.aff,sum:g.chatSum}},r.cap);
await p.screenshot({path:'chat_script.png'});
// every kind of person can be reached
r.refs=await p.evaluate(async()=>{const pid=S.port;const st=suitorFor(pid);st.a=40;if(!G.rival)G.rival=mkRival();const m=mates()[0];const out={};
  for(const ref of ['gov:'+pid,'suit:'+pid,'mate:'+m.id,'rival']){S.chatBack=null;openChat(ref);await chatSend('Hello there, how are you?');const P=chatP(ref);out[ref.split(':')[0]]=P&&G.chats[P.key]&&G.chats[P.key].log.length}
  return out});
r.back=await p.evaluate(()=>{ACT.people();ACT.pplTab({t:'heart'});const bt=document.querySelector('#mp [data-a="chat"]');if(!bt)return 'nobtn';bt.click();const inChat=!!document.querySelector('#chattx');ACT.chatBack();return {inChat,backTo:!!document.querySelector('#mp [data-a="pplTab"]')}});
r.nokey=await p.evaluate(()=>!JSON.stringify(G).includes('sk-ant'));
// --- 2. own API key: the request goes straight to Anthropic with the browser-access header
let seen=null;await p.route('https://api.anthropic.com/v1/messages',async rt=>{const q=rt.request();seen={h:q.headers(),body:JSON.parse(q.postData())};
  await rt.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({type:'message',role:'assistant',stop_reason:'end_turn',content:[{type:'text',text:'{"reply":"Your key works, Captain.","mood":"amused","aff":2,"memory":"You told me a fine joke.","leave":false}'}]})})});
await p.evaluate(()=>{chatLS.set('bc_chat_key','sk-ant-test-123');chatLS.set('bc_chat_model','claude-sonnet-5-5');closeModal();openPort(S.port||PORTS.find(x=>PS(x.id).faction!=='pirates').id);openChat('mate:'+mates()[0].id)});
await say(p,'Did you hear the one about the parrot?');
r.key=await p.evaluate(()=>{const P=chatP(S.chatRef),L=G.chats[P.key].log;return {eng:chatEngineName(),last:L[L.length-1].t,v:L[L.length-1].v,mem:(P.o.mem||[]).some(m=>/fine joke/.test(m.t))}});
r.keyReq=seen&&{key:seen.h['x-api-key'],dba:seen.h['anthropic-dangerous-direct-browser-access'],ver:seen.h['anthropic-version'],model:seen.body.model,fb:seen.body.fallbacks,prompt:/You are playing/.test(seen.body.messages[0].content)};
await p.evaluate(()=>{ACT.chatSet()});await p.waitForTimeout(200);await p.screenshot({path:'chat_settings.png'});
r.keyMasked=await p.evaluate(()=>document.querySelector('#chatkey').value!=='sk-ant-test-123');
await p.evaluate(()=>{ACT.chatSetDel()});r.keyGone=await p.evaluate(()=>chatEngineName());
// --- 3. inside Claude: the sample capability writes the replies
const c3=await b.newContext({viewport:{width:1280,height:800}});const p3=await c3.newPage();p3.on('pageerror',e=>errs.push('claude '+e.message));
await p3.addInitScript(()=>{window.__prompts=[];window.__mode='ok';const smp=async()=>({text:''});smp.json=async(prompt)=>{window.__prompts.push(prompt);await new Promise(r=>setTimeout(r,50));
  if(window.__mode==='rate')throw {code:'rate_limited',message:'busy'};if(window.__mode==='leave')return {reply:'Get out of my sight.',mood:'furious',aff:-3,memory:'',leave:true};
  return {reply:'How kind of you to call, Captain.',mood:'pleased',aff:3,memory:'You called on me on a fine morning.',leave:false}};window.claude={use:async n=>n==='sample'?smp:null}});
await start(p3);
await p3.evaluate(()=>{const g=govOf(S.port);g.aff=10;remember(g,'You paid your respects.',2);openChat('gov:'+S.port)});await p3.waitForTimeout(200);
r.cEng=await p3.evaluate(()=>chatEngineName());
for(let i=0;i<3;i++)await say(p3,'A fine day to you, sir.');
r.claude=await p3.evaluate(()=>{const P=chatP(S.chatRef),g=P.o,L=G.chats[P.key].log,pr=window.__prompts[window.__prompts.length-1];
  return {aff:g.aff,sum:g.chatSum,vs:L.filter(m=>m.r==='a').map(m=>m.v),mems:g.mem.filter(m=>/fine morning/.test(m.t)).length,
    prompt:{name:pr.includes(g.name),pers:pr.includes(PERS[g.pers].n),mem:pr.includes('You paid your respects.'),hist:(pr.match(/Captain: A fine day/g)||[]).length,json:/Reply with only a JSON object/.test(pr)}}});
await p3.screenshot({path:'chat_claude.png'});
await p3.evaluate(()=>{window.__mode='rate'});await p3.fill('#chattx','Are you there?');await p3.click('#chatgo');await p3.waitForFunction(()=>!CHATENG.busy);
r.rate=await p3.evaluate(()=>{const P=chatP(S.chatRef),L=G.chats[P.key].log;return {kept:document.querySelector('#chattx').value,lastIsUser:L[L.length-1].r==='u'&&L[L.length-1].t==='Are you there?'}});
await p3.evaluate(()=>{window.__mode='leave';document.querySelector('#chattx').value=''});await say(p3,'Your wig is crooked.');
r.leave=await p3.evaluate(()=>{const P=chatP(S.chatRef);return {left:P.o.chatLeft===G.day,input:!!document.querySelector('#chattx')}});
await p3.evaluate(()=>{G.t=G.day+1;G.day++;newDay();openChat(S.chatRef)});r.nextDay=await p3.evaluate(()=>!!document.querySelector('#chattx'));
// --- 4. phone layout
const c2=await b.newContext({...devices['Pixel 5']});const p2=await c2.newPage();p2.on('pageerror',e=>errs.push('phone '+e.message));
await start(p2);await p2.evaluate(()=>{const st=suitorFor(S.port);st.a=40;openChat('suit:'+S.port)});await say(p2,'I missed you terribly.');await say(p2,'Tell me about yourself.');
r.phone=await p2.evaluate(()=>({w:document.documentElement.scrollWidth<=innerWidth+1,box:!!document.querySelector('#chattx')}));
await p2.screenshot({path:'chat_phone.png'});
console.log(JSON.stringify(r,null,0));
const ok=r.btn&&r.eng==='script'&&r.script.who==='ua'&&r.cap.a0-r.cap.a1<=6&&r.cap.sum>=-6&&Object.values(r.refs).every(n=>n>=2)&&r.back.inChat&&r.back.backTo&&r.nokey
  &&r.key.eng==='key'&&r.key.last==='Your key works, Captain.'&&r.key.v===2&&r.key.mem&&r.keyReq.key==='sk-ant-test-123'&&r.keyReq.dba==='true'&&r.keyReq.model==='claude-sonnet-5-5'&&r.keyReq.fb==='default'&&r.keyReq.prompt&&r.keyMasked&&r.keyGone==='script'
  &&r.cEng==='claude'&&r.claude.aff===16&&r.claude.vs.join()==='3,3,0'&&r.claude.mems===2&&r.claude.prompt.name&&r.claude.prompt.pers&&r.claude.prompt.mem&&r.claude.prompt.hist===3&&r.claude.prompt.json
  &&r.rate.kept==='Are you there?'&&!r.rate.lastIsUser&&r.leave.left&&!r.leave.input&&r.nextDay&&r.phone.w&&r.phone.box;
if(!ok)errs.push('assertions failed');
console.log('ERRORS',errs);await b.close();process.exit(errs.length?1:0)})();
