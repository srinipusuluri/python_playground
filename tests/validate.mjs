// Runs every lesson cell, every challenge starter (must fail) and solution (must pass) in real Pyodide.
import fs from 'fs'; import path from 'path'; import {fileURLToPath} from 'url';
import {createRequire} from 'module';
const here=path.dirname(fileURLToPath(import.meta.url));
const root=path.resolve(process.argv[2]||path.join(here,'..'));
const req=createRequire(path.join(root,'package.json'));
const {loadPyodide}=await import(req.resolve('pyodide/pyodide.mjs'));
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const prelude=html.match(/'use strict';\nconst R = String\.raw;[\s\S]*?\n(?=\/\* LESSONS:BEGIN)/)[0];
const block=html.split('/* LESSONS:BEGIN */')[1].split('/* LESSONS:END */')[0];
const api=new Function(prelude.replace("'use strict';",'')+block+'\nreturn {Lessons,ERRORS,CHEAT,GLOSSARY,CATS};')();
const py=await loadPyodide();
let buf=[]; py.globals.set('_emit',(k,t)=>buf.push(t));
py.runPython(fs.readFileSync(path.join(root,'runner.py'),'utf8'));
const run=py.globals.get('run_code');
const go=(code,stdin='',check)=>{buf=[];return JSON.parse(run(code,stdin,false,check));};
let bad=0,n=0; const fail=m=>{bad++;console.log('FAIL',m);};
for(const l of api.Lessons.list){
  for(const k of ['idea','analogy','steps','remember','cells','use','good','watch','quiz','challenge'])if(!l[k])fail(l.id+' missing '+k);
  if(!api.CATS[l.cat])fail(l.id+' bad cat');
  for(const q of l.quiz||[]){ if(!(q[2]>=0&&q[2]<q[1].length))fail(l.id+' quiz answer index'); }
  (l.cells||[]).forEach((c,i)=>{n++;const r=go(c.code,c.stdin||'');if(!r.ok)fail(`${l.id} cell ${i}: ${r.error.type}: ${r.error.msg}`);
    if(/import turtle/.test(c.code)&&!r.draw)fail(`${l.id} cell ${i}: no drawing`); if(/import chart/.test(c.code)&&!r.charts.length)fail(`${l.id} cell ${i}: no chart`);});
  const ch=l.challenge; if(!ch)continue; n+=2;
  let r=go(ch.starter,ch.stdin||'',ch.check);
  if(r.ok&&r.check&&r.check.passed)fail(l.id+' starter already passes the check');
  r=go(ch.solution,ch.stdin||'',ch.check);
  if(!r.ok)fail(`${l.id} solution error: ${r.error.type}: ${r.error.msg}`); else if(!r.check.passed)fail(`${l.id} solution fails check: ${r.check.msg}`);
}
api.ERRORS.forEach(([name,code])=>{n++;const r=go(code);if(r.ok||!r.error.hint&&!/Syntax|Indentation/.test(r.error.type))fail('error example should fail with hint: '+name+' '+JSON.stringify(r.error&&r.error.type));});
api.CHEAT.forEach(([t,code])=>{n++;const r=go(code);if(!r.ok)fail('cheat '+t+': '+r.error.msg);});
console.log(`${api.Lessons.list.length} lessons, ${n} runs, ${bad} problems`);
process.exit(bad?1:0);
