// Reproduce the isolated U188 boundary probe from exact prior sources, no actual climate simulation.
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
const d=JSON.parse(readFileSync(new URL("../docs/research-data/special-climate-analogue-register-v0.1-2026-12-03.json",import.meta.url),"utf8"));
function read(p){const b=readFileSync(new URL("../"+p.path,import.meta.url));if(createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex")!==p.blob)throw Error("pin mismatch "+p.path);return b.toString("utf8");}
const c=JSON.parse(read(d.sourcePins.rolling)),s=read(d.sourcePins.runner);
const raw=Object.fromEntries(Object.entries(c.pins).map(([k,p])=>[k,read(p)]));
const ex=s.slice(s.indexOf("\nfunction extract(")+1,s.indexOf("\nfunction study(")),st=s.slice(s.indexOf("\nfunction study(")+1,s.indexOf('\n const ls=["metro-core"'));
const x=(0,eval)("("+ex+")")(raw),a=(0,eval)("("+st+"\nreturn {begin,advanceTo,restore,calendarRead,authorityInput};\n})")(c,x);
const l=x.lc.layouts.find(l=>l.id==="metro-core"),l2=x.lc.layouts.find(l=>l.id==="metro-core-office"),q={...x.local.input(l,"2030-07-15",null,27),dayOffset:0};
const p=a.begin(q,l,"block_7","L0-climate-A"),p2=a.begin({...x.local.input(l2,"2030-07-15",null,31),dayOffset:0},l2,"block_7","L0-climate-A"),v=a.advanceTo(p,p.initial,1440),v2=a.advanceTo(p2,p2.initial,1440);
const collision=v.append[0].id===v2.append[0].id&&v.append[0].scope===v2.append[0].scope&&!x.ad.eq(p.binding,p2.binding);
let special=true;for(const id of ["END-LONG-COLD","END-DARK-WINTER","END-LONG-HEAT"]){const s=a.begin({...q,modeId:"endless",scenarioId:null,worldviewId:id},l,"block_7","L0-climate-A"),o=a.authorityInput(s,s.initial);special&&=o.effectiveWeather===null&&o.overlayValues===null&&o.effectiveWeatherStatus==="unapproved_special_profile"&&o.season==="summer"&&!o.playable;}
let rejected=false;try{a.begin(q,l,"block_7","CL-YAK");}catch{rejected=true;}
const checks={different_reference_bindings_share_local_receipt_key:collision,all_three_special_profiles_still_fail_closed:special,analogue_id_not_accepted_as_generator_source:rejected,ordinary_world_no_implicit_actual_weather:a.authorityInput(p,v.state).effectiveWeather===null};
const result={checks,passed:Object.values(checks).filter(Boolean).length,total:Object.keys(checks).length,receipt:{id:v.append[0].id,scope:v.append[0].scope,distinctBindings:!x.ad.eq(p.binding,p2.binding)},pins:Object.keys(c.pins).length};
for(const k of Object.keys(result))assert.deepStrictEqual(result[k],d.audit.directProbe[k]);
console.log(JSON.stringify(result,null,2));
