// Independent research-only comparator. Run: node docs/research-data/item-abstraction-audit.mjs
import { readFileSync } from "node:fs";
const catalogue=JSON.parse(readFileSync(new URL("./item-catalogue-candidates-2026-12-01.json",import.meta.url),"utf8"));
function audit(catalogue) {
 const checks=[];const check=(ok,id)=>{if(!ok)throw new Error(id);checks.push(id)};
 const cats=catalogue.categories, families=cats.flatMap(x=>x.families), variants=families.flatMap(x=>x.variants);
 check(new Set(cats.map(x=>x.id)).size===cats.length,"unique category IDs");
 check(new Set(families.map(x=>x.id)).size===families.length,"unique family IDs");
 check(new Set(variants.map(x=>x.id)).size===variants.length,"unique explicit variant IDs");
 check(families.every(f=>f.reason&&f.representation&&f.variants.length>0&&f.variants.every(v=>v.id.startsWith(f.id+"."))),"family rationale, representation and variant reference");
 check(variants.every(v=>["probe","later"].includes(v.scope)),"explicit scope for every variant; no Cartesian expansion");
 const specs=[{ml:200,tareG:12,shape:[1,1]},{ml:500,tareG:20,shape:[1,2]},{ml:1000,tareG:30,shape:[2,2]},{ml:2000,tareG:45,shape:[2,3]}];
 const goods=specs.flatMap(s=>["label-A","label-B","label-C","label-D"].map(label=>({...s,label,liquid:"generic-potable-water",container:"rigid-plastic-model"})));
 const physicalKey=o=>JSON.stringify([o.liquid,o.container,o.ml,o.tareG,o.shape]);
 const keys=[...new Set(goods.map(physicalKey))];
 check(goods.length===16&&keys.length===4,"four cosmetic labels x four capacities collapse only cosmetic differences");
 check(new Set(goods.filter(g=>g.ml===500).map(physicalKey)).size===1,"same authored physical profile across labels");
 const glass={...goods.find(x=>x.ml===500),container:"glass-model",tareG:250};
 check(!keys.includes(physicalKey(glass)),"same volume but different packaging is not equivalent");
 const waterItem=(spec,remaining)=>({capacity:spec.ml,remaining,tareG:spec.tareG,shape:spec.shape});
 const weight=x=>x.tareG+x.remaining;
 const one=waterItem(specs[2],1000),small=waterItem(specs[1],500);
 const partial={...one,remaining:650},empty={...one,remaining:0};
 check(weight(one)===1030&&weight(partial)===680&&weight(empty)===30,"content consumption reduces mass but retains container");
 check(JSON.stringify(one.shape)===JSON.stringify(partial.shape)&&JSON.stringify(one.shape)===JSON.stringify(empty.shape),"rigid container footprint unchanged by drinking");
 check(weight(small)*2===1040&&weight(one)===1030,"same total liquid different package mass and number");
 function transfer(from,to,n){if(!Number.isInteger(n)||n<0||n>from.remaining||to.remaining+n>to.capacity)throw Error("ineligible transfer");return [{...from,remaining:from.remaining-n},{...to,remaining:to.remaining+n}]}
 const from={...one},to=waterItem(specs[1],100),moved=transfer(from,to,350);
 check(moved[0].remaining===650&&moved[1].remaining===450&&moved.reduce((s,x)=>s+weight(x),0)===weight(from)+weight(to),"explicit transfer preserves total contents and container mass");
 let rejected=false;try{transfer(from,to,401)}catch(e){rejected=true}
 check(rejected&&from.remaining===1000&&to.remaining===100,"overflow rejected without mutation");
 const shirts=[{id:"plain",style:"ordinary",physical:"light-top",color:"navy"},{id:"color",style:"ordinary",physical:"light-top",color:"white"},{id:"formal",style:"formal",physical:"light-top",color:"navy"},{id:"warm",style:"ordinary",physical:"warm-top",color:"navy"}];
 function outcomes(item){return {thermalProfile:item.physical,ordinarySetting:"admit",authoredFormalSetting:item.style==="formal"?"dress-expectation-met":"request-clarification"}}
 const sig=x=>JSON.stringify(outcomes(x));
 check(sig(shirts[0])===sig(shirts[1]),"color alone does not change authored rule outcomes");
 check(sig(shirts[0])!==sig(shirts[2]),"same physical profile but distinct context tag can matter");
 check(sig(shirts[0])!==sig(shirts[3]),"same appearance label but different physical profile can matter");
 const instances=[{id:"L1",variant:"ready-food.can",known:"unopened; date not checked",hiddenHistory:"lot-history-A"},{id:"L2",variant:"ready-food.can",known:"unopened; date not checked",hiddenHistory:"lot-history-B"}];
 function visibleGroups(xs){const m=new Map();for(const x of xs){const key=JSON.stringify([x.variant,x.known]);m.set(key,(m.get(key)||0)+1)}return [...m].map(([key,count])=>({key:JSON.parse(key),count}))}
 const visible=visibleGroups(instances),changed=visibleGroups(instances.map(x=>({...x,hiddenHistory:"other-hidden"})));
 check(JSON.stringify(visible)===JSON.stringify(changed),"visual grouping does not reveal hidden storage history");
 check(visible.length===1&&visible[0].count===2&&new Set(instances.map(x=>x.id)).size===2,"display grouping is not destructive instance merge");
 const scoped=variants.filter(v=>v.scope==="probe");
 check(scoped.length>0&&scoped.length<variants.length,"probe and later lists kept separate");
 const currentKeys=["water","food","blanket","radio","light","gloves","mat","aid"];
 const mapping={water:["bottled-water.500ml"],food:["ready-food.can","ready-food.pouch","cook-food.dry","perishable-food.chilled"],blanket:["bedding.blanket"],radio:["receiver.radio"],light:["light.flashlight"],gloves:["accessory.gloves"],mat:["bedding.mat"],aid:["care-supply.m","aid-kit.basic"]};
 check(currentKeys.every(k=>mapping[k]?.every(id=>variants.some(v=>v.id===id))),"all eight historical keys have candidate conceptual links, not migration rules");
 return {version:"U46-abstraction-audit-v0.1",limits:"Fictional exact profiles and hand-authored outcome functions only; not measured products, balance, universal equivalence, actual game behavior or player observations.",checks,counts:{categories:cats.length,families:families.length,variants:variants.length,probe:scoped.length,later:variants.length-scoped.length},byCategory:cats.map(c=>({id:c.id,name:c.name,families:c.families.length,variants:c.families.reduce((n,f)=>n+f.variants.length,0),probe:c.families.flatMap(f=>f.variants).filter(v=>v.scope==="probe").length})),water:{profiles:specs,rawCosmeticRows:goods.length,uniquePhysicalProfiles:keys.length,fullMassG:weight(one),partialMassG:weight(partial),emptyMassG:weight(empty),twoHalfLitreMassG:weight(small)*2,transfer:{before:[from,to],after:moved}},clothing:shirts.map(x=>({...x,outcomes:outcomes(x)})),grouping:visible,conceptualLinks:mapping};
}
console.log(JSON.stringify(audit(catalogue),null,2));
