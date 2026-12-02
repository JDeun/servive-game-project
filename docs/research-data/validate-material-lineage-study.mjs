// U99 research-only. Checks authored synthetic partitions, not game state transitions.
import {readFileSync} from 'node:fs';
function validateFixture(f){
 const roots=new Map(f.roots.map(r=>[r.id,r])),allowed=new Set(["available","installed","wip","spent","lost"]),terminal=new Set(["spent","lost"]);
 if(roots.size!==f.roots.length||f.roots.some(r=>!Number.isSafeInteger(r.budget)||r.budget<=0))return "invalid_root";
 let prev=null;
 for(const stage of f.stages){
  for(const x of stage){const r=roots.get(x.root_id);if(!r)return "unknown_root";if(x.material!==r.material||x.unit!==r.unit)return "material_or_unit_mismatch";if(!allowed.has(x.status)||!x.holder)return "invalid_state";if(!Number.isSafeInteger(x.lo)||!Number.isSafeInteger(x.hi)||x.lo<0||x.hi<=x.lo||x.hi>r.budget)return "range";}
  for(const r of f.roots){let cursor=0;for(const x of stage.filter(x=>x.root_id===r.id).sort((a,b)=>a.lo-b.lo)){if(x.lo<cursor)return "overlap";if(x.lo>cursor)return "gap";cursor=x.hi;}if(cursor!==r.budget)return "gap";}
  if(prev)for(const x of prev.filter(x=>terminal.has(x.status)))for(const y of stage.filter(y=>y.root_id===x.root_id&&y.lo<x.hi&&y.hi>x.lo))if(y.status!==x.status||y.holder!==x.holder)return "terminal_resurrection";
  prev=stage;
 }
 return "pass";
}
const load=n=>JSON.parse(readFileSync(new URL(n,import.meta.url),'utf8'));
const data=load('./material-component-resource-lineage-v0.1-2026-12-02.json');
const original=load('./action-unresolved-register-v0.1-2026-12-02.json');
const prior=load('./repurposing-materials-and-processes-v0.1-2026-12-02.json');
const rules=original.rules.filter(r=>['consume_input','salvage','repurpose','release_recover'].includes(r.action_id));
const all=rules.flatMap(r=>r.targets.map(t=>t.target_kind+'|'+t.target_id));
if(rules.length!==23||all.length!==661||new Set(all).size!==225)throw Error('source counts');
if(data.rule_refs.length!==rules.length||new Set(data.rule_refs.map(r=>r.rule_id)).size!==rules.length||!data.rule_refs.every(x=>rules.some(r=>r.rule_id===x.rule_id&&r.action_id===x.action_id&&r.targets.length===x.count)&&x.status==='unresolved'))throw Error('rule refs');
if(!data.proposals.every(p=>rules.some(r=>r.rule_id===p.source_rule_id&&r.action_id===p.action_id&&r.targets.some(t=>t.target_id===p.target_id))&&p.status==='unresolved'&&!p.adopted))throw Error('candidate refs');
if(data.materials.filter(m=>m.output).length!==2||!data.materials.filter(m=>m.output).every(m=>prior.candidateDefinitions.some(d=>d.id===m.output)))throw Error('definition refs');
const results=data.fixtures.map(f=>({id:f.id,expected:f.expected,actual:validateFixture(f)}));
if(results.some(r=>r.actual!==r.expected))throw Error(JSON.stringify(results));
console.log(JSON.stringify({source_rules:rules.length,source_cells:all.length,distinct_targets:new Set(all).size,results},null,2));
