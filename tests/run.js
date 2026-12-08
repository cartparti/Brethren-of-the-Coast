// Runs the browser test suite. Usage: node tests/run.js [--quick] [--jobs N] [name ...]
// Each test is a Playwright script that drives the real game; screenshots land in tests/out/.
// A test fails if it exits non-zero, throws, times out, or prints a non-empty ERRORS / errors list.
const {spawn}=require('child_process'),fs=require('fs'),path=require('path');
const ALL=['smoke2','menu_test','start_test','route_test','world2_test','tut_test','back_test','trio_test','haven_test','bizin_test','biz_test','life_test','iron_test','five_test','world_test','flag_test','army_test','career_test','gore_test2','story_test','w3_test','wound_test','feat_test','feat2_test','hurr_test','liv_test','crew_test','gaz_test','isle_test','ql_test','walk_check','walk_all2','p0_test','rel_test','chat_test'];
const QUICK=['smoke2','menu_test','start_test','route_test','hurr_test','liv_test','crew_test','gaz_test','isle_test','ql_test','p0_test','rel_test','chat_test'];
const a=process.argv.slice(2);let jobs=2;const names=[];for(let i=0;i<a.length;i++){if(a[i]==='--jobs')jobs=+a[++i];else if(a[i]==='--quick')names.push(...QUICK);else names.push(a[i].replace(/\.js$/,''))}
const list=names.length?names:ALL;const out=path.join(__dirname,'out');fs.mkdirSync(out,{recursive:true});
function run(t){return new Promise(res=>{const t0=Date.now();let log='';const p=spawn(process.execPath,[path.join(__dirname,t+'.js')],{cwd:out});
  p.stdout.on('data',d=>log+=d);p.stderr.on('data',d=>log+=d);const kill=setTimeout(()=>{log+='\nTIMEOUT';p.kill('SIGKILL')},300000);
  p.on('close',code=>{clearTimeout(kill);const bad=log.split('\n').filter(l=>/^(ERRORS2?|errors|ERR)\b/.test(l.trim())&&!/(\[\]|\(none\))\s*$/.test(l.trim())||/lines \d+ errors \[.+\]/.test(l));
    const ok=code===0&&!/TIMEOUT|Error:|triggerUncaughtException/.test(log)&&!bad.length;res({t,ok,s:((Date.now()-t0)/1000).toFixed(0),tail:log.trim().split('\n').slice(-3).join(' | ').slice(0,220)})})})}
(async()=>{const q=list.slice(),res=[];await Promise.all(Array.from({length:jobs},async()=>{while(q.length){const t=q.shift();const r=await run(t);res.push(r);console.log(`${r.ok?'PASS':'FAIL'} ${t} (${r.s}s)${r.ok?'':'\n     '+r.tail}`)}}));
  const f=res.filter(r=>!r.ok);console.log(`\n${res.length-f.length}/${res.length} passed`);process.exit(f.length?1:0)})();
