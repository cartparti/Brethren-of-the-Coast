const {GAME,THREEJS}=require('./_game');
const {chromium}=require('playwright');
const FILE=process.argv[2]||GAME;
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>localStorage.setItem('brethren-settings',JSON.stringify({cutscenes:false,tutorial:false,view3d:false})));
await p.goto(FILE);await p.waitForTimeout(800);
await p.evaluate(()=>{ACT.toCreate();ACT.crStep({s:'2'});ACT.crGo()});await p.waitForTimeout(1200);
const r=await p.evaluate(()=>{closeModal();const out=[];const MODS=['battery','hold','quarters','galley','sickbay','magazine','armory','carpenter','canvas','planking'];
 const check=(s,label)=>{const W=s.w,H=s.h,seen=new Uint8Array(W*H),q=[];const sx=Math.floor(s.spawn.x),sy=Math.floor(s.spawn.y);if(isBlk(s,sx,sy))return label+' SPAWN BLOCKED';q.push([sx,sy]);seen[sy*W+sx]=1;
  while(q.length){const[x,y]=q.pop();for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=W||ny>=H||seen[ny*W+nx]||isBlk(s,nx,ny))continue;seen[ny*W+nx]=1;q.push([nx,ny])}}
  let floor=0,unr=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const t=s.t[y*W+x];if((t===T.DECK||t===T.DARK)&&!isBlk(s,x,y)){floor++;if(!seen[y*W+x])unr++}}
  const badActs=s.acts.filter(a=>{const x=Math.floor(a.x),y=Math.floor(a.y);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=x+dx,ny=y+dy;if(nx>=0&&ny>=0&&nx<W&&ny<H&&seen[ny*W+nx])return false}return true}).map(a=>a.label);
  // narrow spots: rows where the reachable width is 1
  let pinch=0;for(let y=0;y<H;y++){let run=0,best=0;for(let x=0;x<W;x++){if(seen[y*W+x]){run++;best=Math.max(best,run)}else run=0}if(best===1)pinch++}
  const npcBlk=s.npcs.filter(n=>n.pose!=='down'&&isBlk(s,n.x,n.y)).length;
  return `${label}: floor ${floor} unreachable ${unr} pinch-rows ${pinch} badActs [${badActs}] npcOnBlocked ${npcBlk}`};
 for(const ty of Object.keys(WDIM)){for(const n of [3,6]){G.ship.type=ty;G.ship.modules=MODS.slice(0,n);G.ship.crew=60;G.ship.sick=3;
   for(let k=0;k<3;k++){out.push(check(genBelow(false),`${ty} m${n} below#${k}`))}
   out.push(check(genDeck(false),`${ty} deck`));out.push(check(genDeck(true),`${ty} deck docked`))}}
 return out});
console.log(r.filter(l=>!/unreachable 0 pinch-rows 0 badActs \[\] npcOnBlocked 0/.test(l)).join('\n')||'all clean');console.log('lines',r.length,'errors',errs);await b.close()})();
