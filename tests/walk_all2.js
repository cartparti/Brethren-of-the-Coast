const {GAME,THREEJS}=require('./_game');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>localStorage.setItem('brethren-settings',JSON.stringify({cutscenes:false,tutorial:false,view3d:false})));
await p.goto(GAME);await p.waitForTimeout(800);
await p.evaluate(()=>{ACT.toCreate();ACT.crStep({s:'2'});ACT.crGo()});await p.waitForTimeout(1200);
const r=await p.evaluate(()=>{closeModal();const out=[];
 const check=(s,label)=>{fixWalk(s);const W=s.w,H=s.h,seen=new Uint8Array(W*H),q=[];const sx=Math.floor(s.spawn.x),sy=Math.floor(s.spawn.y);if(isBlk(s,sx,sy))return label+' SPAWN BLOCKED';q.push([sx,sy]);seen[sy*W+sx]=1;
  while(q.length){const[x,y]=q.pop();for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=W||ny>=H||seen[ny*W+nx]||isBlk(s,nx,ny))continue;seen[ny*W+nx]=1;q.push([nx,ny])}}
  let floor=0,unr=0,ex=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const t=s.t[y*W+x];if(t!==T.WATER&&t!==T.VOID&&!isBlk(s,x,y)){floor++;if(!seen[y*W+x]){unr++;if(ex.length<4)ex.push(x+','+y)}}}
  const badActs=s.acts.filter(a=>{const x=Math.floor(a.x),y=Math.floor(a.y);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=x+dx,ny=y+dy;if(nx>=0&&ny>=0&&nx<W&&ny<H&&seen[ny*W+nx])return false}return true}).map(a=>a.label);
  const npcs=s.npcs.filter(n=>!seen[Math.floor(n.y)*W+Math.floor(n.x)]&&n.pose!=='down'&&!n.talkR).map(n=>n.role).slice(0,4);
  return {label,floor,unr,ex,badActs,npcs}};
 for(const P of PORTS){try{S.port=P.id;const s=genTown(P.id);S.towns[P.id]={day:G.day,ship:G.ship.type,scene:s,rooms:{}};out.push(check(s,'town '+P.id));
   for(const bd of s.blds){if(!bd.role||bd.kind==='fort')continue;let r;try{const ST=s.style,f=s.f;r=bd.role==='tavern'?genTavern(P.id,bd,ST,f):bd.role==='gov'?genGov(P.id,bd,ST,f):bd.role==='church'?genChurch(P.id,bd,ST,f):['outfit','tailor','yard'].includes(bd.role)?genShop(P.id,bd,ST,f,bd.role):genHouse(P.id,bd,ST,f)}catch(e){out.push({label:P.id+' '+bd.role+' ERR '+e.message});continue}out.push(check(r,P.id+' in:'+bd.role))}}catch(e){out.push({label:'town '+P.id+' ERR '+e.message})}}
 S.port='portroyal';for(const t of Object.keys(BIZ))for(const lv of[1,2,3]){try{const bz={id:999,type:t,port:'portroyal',name:'Test',lvl:lv,till:0,earned:0,stock:{},f:'england',day:1};G.biz=[bz];const sc=genBiz(bz);out.push(check(sc,`biz ${t} L${lv}`))}catch(e){out.push({label:`biz ${t} L${lv} ERR ${e.message}`})}}
 return out});
const bad=r.filter(x=>x.unr||x.badActs&&x.badActs.length||x.npcs&&x.npcs.length||/ERR|SPAWN/.test(x.label||x));
console.log('scenes',r.length,'problem scenes',bad.length);for(const x of bad)console.log(JSON.stringify(x));console.log('errors',errs);await b.close()})();
