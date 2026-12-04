const {GAME,THREEJS}=require('./_game');
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:860}});await p.addInitScript(()=>{try{const s=JSON.parse(localStorage.getItem("brethren-settings")||"{}");s.cutscenes=false;localStorage.setItem("brethren-settings",JSON.stringify(s))}catch(e){}});
 const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('ERR_'))errs.push('CON '+m.text())});
 await p.goto(GAME);await p.waitForTimeout(1200);
 await p.screenshot({path:'t_title.png'});
 await p.click('[data-a="toCreate"]');await p.click('[data-a="crStep"][data-s="2"]');await p.waitForTimeout(300);
 await p.screenshot({path:'t_create.png'});
 for(const t of['face','hair','tattoos','body']){await p.click(`[data-a="etab"][data-t="${t}"]`);await p.waitForTimeout(60)}
 
 await p.screenshot({path:'t_create2.png'});
 await p.click('[data-a="lkv"]');await p.waitForTimeout(100);await p.screenshot({path:'t_back.png',clip:{x:0,y:0,width:700,height:600}});
 // gallery of random looks
 await p.evaluate(()=>{const d=document.createElement('div');d.id='gal';d.style.cssText='position:fixed;inset:0;z-index:99;background:#140605;display:flex;flex-wrap:wrap;gap:6px;padding:10px';
   const roles=[['pirates','crew'],['pirates','captain'],['england','marine'],['england','officer'],['spain','marine'],['spain','officer'],['france','officer'],['dutch','officer']];
   for(let i=0;i<32;i++){const[f,r]=roles[i%8];const c=document.createElement('canvas');c.width=104;c.height=144;c.style.cssText='width:104px;image-rendering:pixelated';d.appendChild(c);putSprite(c,randomLook(f,r),'f',['cutlass','rapier','axe','sabre'][i%4],false)}
   document.body.appendChild(d)});
 await p.waitForTimeout(200);await p.screenshot({path:'t_gallery.png'});
 await p.evaluate(()=>document.getElementById('gal').remove());
 await p.click('[data-a="crGo"]');await p.waitForTimeout(400);await p.evaluate(()=>openService('market'));
 await p.click('[data-t="tailor"]');await p.waitForTimeout(100);
 await p.click('[data-a="etab"][data-t="hair"]');await p.click('[data-a="lk"][data-k="h"][data-d="1"]');
 await p.click('[data-a="tlrKeep"]');
 await p.screenshot({path:'t_tailor.png'});
 await p.click('[data-t="tavern"]');await p.waitForTimeout(100);await p.screenshot({path:'t_tavern.png'});
 await p.click('#mp [data-a="leavePort"]');await p.waitForTimeout(400);
 await p.screenshot({path:'t_map.png'});
 await p.evaluate(()=>ACT.openCaptain());await p.waitForTimeout(100);await p.screenshot({path:'t_cap.png'});await p.evaluate(()=>closeModal());
 await p.evaluate(()=>{const s=G.ships.find(x=>x.kind==='navy')||G.ships[0];encounter(s)});await p.waitForTimeout(100);await p.screenshot({path:'t_enc.png'});
 await p.click('[data-a="encAttack"]');await p.waitForTimeout(800);
 await p.evaluate(()=>{B.over=true;startBoarding(false)});await p.waitForTimeout(500);
 await p.screenshot({path:'t_board.png'});
 for(let i=0;i<40;i++){const st=await p.evaluate(()=>S.screen==='board'&&BD&&!BD.over?(BD.cur&&BD.cur.side==='a'?'me':'wait'):'done');if(st==='done')break;if(st==='wait'){await p.waitForTimeout(400);continue}
   await p.evaluate(()=>{const u=BD.cur;const ks=u.skills.filter(k=>usable(u,k)&&k!=='brace');const k=ks[0]||'brace';ACT.bskill({k});if(BD.sel){const sk=SKILLS[BD.sel];const pool=sk.ally?BD.allies:BD.foes.filter(f=>sk.to.includes(rankOf(f)));ACT.btgt({id:pool[0].id})}});await p.waitForTimeout(800)}
 await p.setViewportSize({width:390,height:844});await p.evaluate(()=>{closeModal();openPort('nassau');S.tab='tailor';S.tlr=null;renderPort()});await p.waitForTimeout(200);await p.screenshot({path:'t_phone.png'});
 console.log('ERRORS',JSON.stringify(errs,null,1));await b.close();})();
