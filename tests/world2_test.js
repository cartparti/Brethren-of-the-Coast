const {GAME,THREEJS}=require('./_game');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:800}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message+' @ '+(e.stack||'').split('\n')[1]));
await p.addInitScript(()=>{try{const s=JSON.parse(localStorage.getItem("brethren-settings")||"{}");s.cutscenes=false;s.tutorial=false;localStorage.setItem("brethren-settings",JSON.stringify(s))}catch(e){}});
await p.goto(GAME);await p.waitForTimeout(800);
await p.click('[data-a="toCreate"]');await p.click('[data-a="crStep"][data-s="2"]');await p.click('[data-a="crGo"]');await p.waitForTimeout(1500);
const W=ms=>p.waitForTimeout(ms);
await p.evaluate(()=>{closeModal();ACT.leavePort();closeModal();G.fogS=null;FOG_G=null;for(let i=0;i<FOG?.length;i++);const pr=PORTMAP.portroyal;G.x=pr.x;G.y=pr.y+30;});
// reveal everything for map shots
await p.evaluate(()=>{fogEnsure();fogReveal(WW/2,WH/2,5000,true,true)});
for(const[nm,hr,wx,lon,lat,z]of[['noon',12,'clear',-76.5,18.6,1.1],['dusk',18.6,'cloudy',-76.5,18.6,1.1],['night',23,'clear',-76.5,18.6,1.1],['storm',14,'storm',-76.5,18.6,1.1],['main',12,'clear',-74,10.6,.9],['central',12,'clear',-87,15,.8],['antilles',12,'clear',-61.5,15,1.3]]){
  await p.evaluate(([hr,wx,lon,lat,z])=>{G.t=G.day+((hr-8+24)%24)/24;G.weather=wx;const[x,y]=P(lon,lat);cam.x=x;cam.y=y;cam.z=z;S.follow=false;hud()},[hr,wx,lon,lat,z]);await W(700);await p.screenshot({path:`w_map_${nm}.png`})}
console.log('clock',await p.evaluate(()=>document.querySelector('#hud .clk')&&document.querySelector('#hud .clk').textContent));
// street styles in cutscenes
for(const st of ['english','spanish','french','dutch','pirate','village']){for(const tod of ['day','night']){await p.evaluate(([st,tod])=>{playCut([{bg:'street',style:st,tropic:st!=='english',tod,chars:[CH(G.player.look,.5,{})],text:st+' '+tod}])},[st,tod]);await W(900);await p.screenshot({path:`w_st_${st}_${tod}.png`});await p.evaluate(()=>cutEnd())}}
// towns with landmarks
for(const pid of ['havana','portroyal','nassau','cartagena','willemstad','statia']){await p.evaluate(pid=>{closeModal();G.t=G.day+.2;G.weather='clear';PS(pid).faction=PS(pid).faction;for(const k in G.rep)G.rep[k]=50;G.rep.pirates=50;ACT.leavePort();closeModal();S.towns={};openPort(pid)},pid);await W(900);
  const info=await p.evaluate(()=>{closeModal();const s=S.scene;const lab=s.objs.filter(o=>o.k==='label').map(o=>o.text);const a=s.acts.filter(a=>a.label.startsWith('Look')||a.label.startsWith('Listen')).map(a=>a.label);return lab.join('/')+' | '+a.join('/')});console.log(pid,info);
  await p.evaluate(()=>{const s=S.scene;const a=s.acts.find(a=>a.label.startsWith('Look')||a.label.startsWith('Listen'));if(a){S.me.x=a.x;S.me.y=a.y-.5}});await W(800);await p.screenshot({path:`w_town_${pid}.png`})}
// night and rain in town
await p.evaluate(()=>{G.t=G.day+((23-8+24)%24)/24;G.weather='rain';closeModal()});await W(900);await p.screenshot({path:'w_town_night.png'});
await p.evaluate(()=>{G.t=G.day+((19-8+24)%24)/24;G.weather='clear'});await W(900);await p.screenshot({path:'w_town_dusk.png'});
// time passes in walk & wait menu
console.log('walk time',await p.evaluate(async()=>{const t0=G.t;await new Promise(r=>setTimeout(r,3000));return ((G.t-t0)*24*60).toFixed(1)+' game minutes in 3s'}));
console.log('wait',await p.evaluate(()=>{const d0=G.day;ACT.clockMenu();const ok=!!document.querySelector('[data-a="waitTo"]');ACT.waitTo({h:'7'});return ok+' '+clockStr(G.t)+' day '+d0+'->'+G.day+' screen '+S.screen}));
console.log('wclock',await p.evaluate(()=>!!document.querySelector('#whud .wclk')));
// interior at night
await p.evaluate(()=>{G.t=G.day+((22-8+24)%24)/24;const c=S.towns[S.port]||Object.values(S.towns)[0];const bd=c.scene.blds.find(x=>x.role==='tavern');enterInterior(S.port,bd)});await W(900);await p.screenshot({path:'w_tavern_night.png'});
console.log('ERRORS',JSON.stringify(errs));await b.close()})();
