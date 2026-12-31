import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const source=fs.readFileSync(path.join(root,'www/apps/mobility/data.js'),'utf8');
const ctx={window:{}};vm.createContext(ctx);vm.runInContext(source,ctx);
const rows=ctx.window.MOBILITY_EXERCISES, fail=[];
const categories=['Face Stretches','Upper Body','Posture','Lower Body'];
if(!Array.isArray(rows)||rows.length!==36)fail.push('expected exactly 36 exercises');
if(new Set((rows||[]).map(x=>x.id)).size!==36)fail.push('exercise IDs must be unique');
for(const c of categories)if(rows.filter(x=>x.category===c).length!==9)fail.push(c+' must contain exactly 9 exercises');
for(const x of rows||[]){if(!x.name||!x.category||!x.target||!x.sets||!x.reps||!Number.isFinite(x.duration)||x.duration<=0||typeof x.side!=='boolean'||!Array.isArray(x.steps)||x.steps.length<4||!Array.isArray(x.benefits)||x.benefits.length<2)fail.push('incomplete record '+x.id+' '+x.name)}
if(fail.length){console.error(fail.join('\n'));process.exit(1)}
console.log('36 exercises, 9 per category; all records include sets, reps/time, steps, benefits, side and timer duration.');
