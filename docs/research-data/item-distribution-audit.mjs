// U47 independent research-only audit. No clinical or production game rules.
import {readFileSync} from "node:fs";
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),"utf8"));
function audit(oldCat,cat,profiles){
 const checks=[];const check=(ok,label)=>{if(!ok)throw Error(label);checks.push(label)};
 const flat=c=>c.categories.flatMap(g=>g.families.flatMap(f=>f.variants));
 const old=flat(oldCat), all=flat(cat), byId=new Map(all.map(v=>[v.id,v]));
 const oldIds=new Set(old.map(v=>v.id)), extra=all.filter(v=>!oldIds.has(v.id));
 const fs=cat.categories.flatMap(g=>g.families), familyIds=new Set(fs.map(f=>f.id));
 check(old.length===89&&old.every(v=>JSON.stringify(v)===JSON.stringify(byId.get(v.id))),"all historical 89 variants unchanged");
 check(oldCat.categories.every(c=>c.families.every(f=>{const n=fs.find(x=>x.id===f.id);return n&&n.name===f.name&&n.representation===f.representation&&n.reason===f.reason})),"all historical family semantics unchanged");
 check(byId.size===all.length&&familyIds.size===fs.length,"unique family/variant IDs");
 check(all.filter(v=>v.scope==="probe").length===20&&extra.every(v=>v.scope==="later"),"20 baseline probe preserved; all additions deferred");
 check(cat.medicalComparisonCandidates.every(id=>byId.get(id)?.scope==="later"),"separate medical study slice references valid deferred IDs");
 check(profiles.profiles.every(p=>p.families.every(id=>familyIds.has(id))),"facility possibility sets refer to valid families");
 check(cat.refinementPolicy.every(p=>p.legacy.every(id=>byId.has(id))),"legacy refinement references resolve");

 // Keyed deterministic illustrative generation for unrelated toy goods, independent of traversal order.
 function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),16777619)}return h>>>0}
 const rules={A:{"bottled-water.500ml":3,"ready-food.can":2},B:{"ready-food.can":4,"hygiene.soap":2},C:{"bottled-water.1l":2}};
 function init(seed,order){
  const rows={};
  for(const place of order){
   if(rows[place])continue;
   rows[place]=Object.fromEntries(Object.entries(rules[place]).map(([id,max])=>[id,hash(`${seed}|rules-v1|${place}|${id}`)%(max+1)]));
  }
  return Object.fromEntries(Object.keys(rows).sort().map(k=>[k,rows[k]]));
 }
 const a=init("toy-2026",["A","B","C"]),b=init("toy-2026",["C","A","B","A"]);
 check(JSON.stringify(a)===JSON.stringify(b),"initial generation invariant to traversal order/repeated enumeration");
 check(Object.entries(a).every(([place,items])=>Object.entries(items).every(([id,n])=>Number.isInteger(n)&&n>=0&&n<=rules[place][id]&&byId.has(id))),"toy generation stays within declared bounds and valid IDs");

 // Fixed, finite abstract resource ledger; reservation and reports are not stock.
 const initial={source:9,shop:3,shelter:2,npc:0,transit:0,consumed:0,lost:0,unavailable:0};
 let s={...initial},reserved=0,history=[],usedEvents=new Set();
 const total=x=>Object.values(x).reduce((n,v)=>n+v,0);
 const record=(id,fn)=>{
  if(usedEvents.has(id))return false;
  const draft={...s},r={reserved};
  if(!fn(draft,r))return false;
  if(Object.values(draft).some(n=>!Number.isInteger(n)||n<0)||total(draft)!==total(initial)||r.reserved<0||r.reserved>draft.source)throw Error("ledger invariant");
  s=draft;reserved=r.reserved;usedEvents.add(id);history.push({id,state:{...s},reserved});return true;
 };
 const move=(x,from,to,n)=>{if(!Number.isInteger(n)||n<0||x[from]<n)return false;x[from]-=n;x[to]+=n;return true};
 check(record("reserve",(_,r)=>{r.reserved=2;return true})&&s.source===9&&s.transit===0&&reserved===2,"reservation does not transfer inventory");
 const beforeCancel=JSON.stringify(s);
 check(record("cancel",(_,r)=>{r.reserved=0;return true})&&JSON.stringify(s)===beforeCancel,"cancel releases reservation without creating goods");
 check(record("reserve2",(_,r)=>{r.reserved=2;return true}),"second explicit reservation");
 check(record("dispatch",(x,r)=>{if(r.reserved!==2||!move(x,"source","transit",2))return false;r.reserved=0;return true})&&s.source===7&&s.transit===2&&s.shop===3,"dispatch moves finite source stock only into transit");
 check(record("npc-sale",x=>move(x,"shop","npc",2))&&s.shop===1&&s.npc===2,"NPC purchase reduces shared stock");
 const beforeReport=JSON.stringify(s);
 check(record("arrival-announcement",()=>true)&&JSON.stringify(s)===beforeReport,"arrival announcement creates no stock");
 check(record("transport-loss",x=>move(x,"transit","lost",1))&&s.transit===1,"explicit loss stays in ledger");
 check(record("arrival",x=>move(x,"transit","shop",1))&&s.transit===0&&s.shop===2,"only delivered quantity becomes available at shop");
 const afterArrival=JSON.stringify(s);
 check(!record("arrival",x=>move(x,"transit","shop",1))&&JSON.stringify(s)===afterArrival,"duplicate event cannot mint goods");
 const beforeReject=JSON.stringify(s);
 check(!record("oversell",x=>move(x,"shop","npc",3))&&JSON.stringify(s)===beforeReject,"insufficient stock rejection has no side effect");
 check(record("handover",x=>move(x,"shop","shelter",1))&&s.shelter===3&&s.shop===1,"physical handover precedes possession");
 check(record("consume",x=>move(x,"shelter","consumed",2))&&s.shelter===1,"actual consumption recorded");
 check(record("unavailable",x=>move(x,"shop","unavailable",1))&&s.shop===0&&s.unavailable===1,"quality-related unusable stock separated from consumption/loss");
 check(history.every(h=>total(h.state)===14)&&total(s)===14,"resource conservation at each accepted event");
 const visit=(x)=>({quantity:x.shop});const snap=JSON.stringify(s);
 check(JSON.stringify(visit(s))===JSON.stringify(visit(s))&&JSON.stringify(s)===snap,"visiting/re-reading stock does not regenerate it");

 // fictional medical compatibility and availability: no real medication matching rules.
 const lots=[{id:"X1",profile:"fictional-care-A",units:2,eligible:true,known:"label not checked"},
 {id:"X2",profile:"fictional-care-B",units:3,eligible:true,known:"label not checked"},
 {id:"X3",profile:"fictional-care-A",units:1,eligible:false,known:"label not checked"}];
 const matches=(xs,profile,access=true)=>access?xs.filter(x=>x.profile===profile&&x.eligible).reduce((n,x)=>n+x.units,0):0;
 const observed=xs=>({packages:xs.length,units:xs.reduce((n,x)=>n+x.units,0),labels:"not checked"});
 check(lots.reduce((n,x)=>n+x.units,0)===6&&matches(lots,"fictional-care-A")===2,"physical quantity distinct from compatible eligible fictional stock");
 check(matches(lots,"fictional-care-C")===0&&matches(lots,"fictional-care-A",false)===0,"no automatic substitution or access");
 check(JSON.stringify(observed(lots))===JSON.stringify(observed(lots.map(x=>({...x,eligible:!x.eligible,profile:"other-hidden"})))),"uninspected public observation does not expose hidden compatibility/condition");
 return {version:"U47-distribution-audit-v0.1",limits:"Authored fictional bounds, units and deterministic ledger only; no calibrated loot rates, real medicine decisions, actual product engine, save, participant or real-world data validation.",checks,counts:{categories:cat.categories.length,families:fs.length,variants:all.length,added:extra.length,probe:all.filter(v=>v.scope==="probe").length,later:all.filter(v=>v.scope==="later").length,careBefore:oldCat.categories.find(x=>x.id==="care").families.flatMap(x=>x.variants).length,careAfter:cat.categories.find(x=>x.id==="care").families.flatMap(x=>x.variants).length},categories:cat.categories.map(g=>({id:g.id,name:g.name,before:oldCat.categories.find(x=>x.id===g.id).families.flatMap(x=>x.variants).length,after:g.families.flatMap(x=>x.variants).length})),initialization:{seed:"toy-2026",rules,generated:a,reverse:b},ledger:{initial,history,final:s},medical:{lots,fictionalMatchA:matches(lots,"fictional-care-A"),observed:observed(lots)}};
}
console.log(JSON.stringify(audit(read("./item-catalogue-candidates-2026-12-01.json"),read("./item-catalogue-candidates-v0.2-2026-12-01.json"),read("./facility-distribution-candidates-2026-12-01.json")),null,2));
