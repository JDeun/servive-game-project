// U129 independent synthetic reference experiment. No product integration or physical procedures.
function study(){
  const copy=x=>JSON.parse(JSON.stringify(x)), eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b), check=(c,m)=>{if(!c)throw Error(m)};
  const profiles={book:{material:"paper",n:4,slots:3,roles:["weight"],read:true,consume:true},box:{material:"paper",n:6,slots:4,roles:["cover"],container:true},cloth:{material:"textile",n:4,slots:2,roles:["cover"]},note:{material:null,n:0,slots:1,roles:[],read:true},unknown:{material:null,n:0,slots:1,roles:[]},abstract:{material:null,n:0,slots:1,roles:[]},paperFragment:{material:"paper",n:0,slots:1,roles:[]},textileFragment:{material:"textile",n:0,slots:1,roles:["cover"]}};
  const manifest={B:["book","room"],C:["box","room"],T:["cloth","room"],N:["note","C"],U:["unknown","room"],E:["abstract","room"]};
  const zones={room:14,yard:6};
  function initial(){let s={t:0,assets:{},tokens:{},jobs:{},people:{P:{access:["room","yard"],tool:true,knowledge:[]},Q:{access:["room","yard"],tool:true,knowledge:[]}},closed:false,log:[]};for(const [id,[p,loc]] of Object.entries(manifest)){const d=profiles[p];s.assets[id]={profile:p,kind:"whole",loc,slots:d.slots,role:null,rev:0};for(let i=0;i<d.n;i++)s.tokens[id+":"+i]={root:id,material:d.material,holder:id,status:"held"};}return s;}
  const children=(s,id)=>Object.keys(s.assets).filter(k=>s.assets[k].loc===id);
  const tokens=(s,id)=>Object.keys(s.tokens).filter(k=>s.tokens[k].holder===id&&s.tokens[k].status==="held");
  const zone=(s,id)=>{let a=s.assets[id];return a&&Object.hasOwn(zones,a.loc)?a.loc:a&&s.assets[a.loc]&&Object.hasOwn(zones,s.assets[a.loc].loc)?s.assets[a.loc].loc:null};
  const occupied=(s,z)=>Object.values(s.assets).filter(a=>a.loc===z).reduce((n,a)=>n+a.slots,0);
  const space=(s,z,p)=>zones[z]-occupied(s,z)>=(p==="pass"?2:p==="sleep"?6:4);
  const touch=a=>a.rev++;
  function validate(s){
    check(Number.isInteger(s.t)&&s.t>=0,"clock");let expected=initial().tokens;
    check(eq(Object.keys(s.tokens).sort(),Object.keys(expected).sort()),"token universe");
    for(const [k,t] of Object.entries(s.tokens)){check(t.root===expected[k].root&&t.material===expected[k].material,"root/material");check(["held","spent","lost"].includes(t.status),"token status");if(t.status==="held"){let a=s.assets[t.holder];check(a&&["whole","partial","fragment"].includes(a.kind)&&profiles[a.profile]?.material===t.material,"holder");}else check(t.holder===null,"terminal holder");}
    for(const [id,a] of Object.entries(s.assets)){
      check(["whole","partial","fragment","residue","spent"].includes(a.kind)&&profiles[a.profile]&&Number.isInteger(a.rev)&&a.rev>=0,"asset state");
      if(a.kind==="spent"){check(a.loc===null&&a.slots===0&&!a.role&&!children(s,id).length&&!tokens(s,id).length,"spent asset");continue;}
      check(zone(s,id)!==null&&Number.isInteger(a.slots)&&a.slots>0,"location");
      if(s.assets[a.loc])check(a.loc!==id&&s.assets[a.loc].kind==="whole"&&profiles[s.assets[a.loc].profile].container&&Object.hasOwn(zones,s.assets[a.loc].loc),"containment");
      if(a.role)check(["whole","fragment"].includes(a.kind)&&profiles[a.profile].roles.includes(a.role),"role");
      if(a.kind==="residue")check(!tokens(s,id).length&&!children(s,id).length&&!a.role,"residue");
      if(a.kind==="fragment"||a.kind==="partial")check(tokens(s,id).length>0,"physical material");
    }
    for(const z of Object.keys(zones))check(occupied(s,z)<=zones[z],"capacity");
    const active=Object.values(s.jobs).filter(j=>["active","paused"].includes(j.status));check(new Set(active.map(j=>j.target)).size===active.length,"target reservation");check(new Set(active.map(j=>j.actor)).size===active.length,"actor reservation");
    for(const j of Object.values(s.jobs)){check(j.stage>=0&&j.stage<=j.steps&&j.effects.length===j.stage,"stage");if(j.status==="done")check(j.stage===j.steps,"completion");if(["active","paused"].includes(j.status))check(s.assets[j.target]?.kind!=="spent","spent target reservation");if(j.status==="exhausted")check(j.action==="salvage"&&j.stage<j.steps&&s.assets[j.target]?.kind==="spent","exhausted");}
    return s;
  }
  const allowed=["read","role","release","consume","salvage","destroy","relocate"];
  function start(s,c){const a=s.assets[c.target];if(!a||a.kind==="spent"||!s.people[c.actor]||!allowed.includes(c.action)||s.jobs[c.job]||s.closed)return false;if(Object.values(s.jobs).some(j=>["active","paused"].includes(j.status)&&(j.actor===c.actor||j.target===c.target||children(s,j.target).includes(c.target)||children(s,c.target).includes(j.target))))return false;let steps=c.action==="salvage"?c.steps:1,units=c.action==="salvage"?(c.units??2):1;if(!Number.isInteger(steps)||steps<1||steps>3||!Number.isInteger(units)||units<1||units>2)return false;s.jobs[c.job]={actor:c.actor,target:c.target,action:c.action,dest:c.dest??null,role:c.role??null,stage:0,steps,units,rev:a.rev,status:"active",effects:[]};return true;}
  function execute(s,id){
    const j=s.jobs[id],a=s.assets[j.target],p=profiles[a.profile],person=s.people[j.actor],at=zone(s,j.target);
    check(a.rev===j.rev&&person.access.includes(at),"current target/access");
    const move=(dest,slots)=>check(Object.hasOwn(zones,dest)&&person.access.includes(dest)&&occupied(s,dest)+slots<=zones[dest],"destination");
    const noContents=()=>check(!children(s,j.target).length,"contents present");
    const unassigned=()=>check(!a.role,"active role");
    const terminal=(status)=>{for(const k of tokens(s,j.target)){s.tokens[k].status=status;s.tokens[k].holder=null;}};
    let effect={action:j.action,target:j.target};
    switch(j.action){
      case "read":check(a.kind==="whole"&&p.read&&!a.role,"unreadable");if(!person.knowledge.includes(j.target))person.knowledge.push(j.target);break;
      case "role":check(["whole","fragment"].includes(a.kind)&&p.roles.includes(j.role)&&!a.role,"role unsupported");a.role=j.role;touch(a);break;
      case "release":check(a.role,"no role");a.role=null;touch(a);break;
      case "consume":check(["whole","fragment"].includes(a.kind)&&(p.consume||a.kind==="fragment")&&tokens(s,j.target).length,"no consume contract");unassigned();noContents();terminal("spent");a.kind="spent";a.loc=null;a.slots=0;touch(a);break;
      case "salvage":{
        check(["whole","partial","fragment"].includes(a.kind)&&p.material&&person.tool,"salvage unsupported");unassigned();noContents();
        const keys=tokens(s,j.target);check(keys.length>=j.units,"insufficient source");move(j.dest,1);
        const out=id+"."+j.stage;check(!s.assets[out],"duplicate output");
        s.assets[out]={profile:p.material==="paper"?"paperFragment":"textileFragment",kind:"fragment",loc:j.dest,slots:1,role:null,rev:0};
        for(const k of keys.slice(0,j.units))s.tokens[k].holder=out;
        if(keys.length===j.units){a.kind="spent";a.loc=null;a.slots=0;}else if(a.kind!=="fragment")a.kind="partial";touch(a);effect.output=out;effect.tokens=keys.slice(0,j.units);break;
      }
      case "destroy":check(["whole","partial","fragment"].includes(a.kind)&&p.material&&tokens(s,j.target).length,"destroy unsupported");unassigned();noContents();terminal("lost");a.kind="residue";a.slots=Math.min(a.slots,2);touch(a);break;
      case "relocate":unassigned();check(a.loc!==j.dest,"same location");move(j.dest,a.slots);a.loc=j.dest;touch(a);break;
    }
    j.rev=a.rev;j.stage++;j.effects.push(effect);if(j.stage===j.steps)j.status="done";else if(a.kind==="spent")j.status="exhausted";return validate(s);
  }
  function apply(s,c){if(s.closed)return false;switch(c.op){
    case "start":return start(s,c);
    case "tick":{
      s.t++;for(const id of Object.keys(s.jobs)){if(s.jobs[id].status!=="active")continue;let draft=copy(s);try{execute(draft,id);Object.assign(s,draft);}catch(e){s.jobs[id].status="paused";s.jobs[id].block=e.message;}}return true;}
    case "pause":case "resume":case "abandon":{let j=s.jobs[c.job];if(!j||j.actor!==c.actor)return false;if(c.op==="pause"&&j.status==="active"){j.status="paused";return true;}if(c.op==="resume"&&j.status==="paused"){j.status="active";return true;}if(c.op==="abandon"&&["paused","active"].includes(j.status)){j.status="abandoned";return true;}return false;}
    case "env":{let p=s.people[c.actor];if(!p)return false;if(c.field==="tool"&&typeof c.value==="boolean"){p.tool=c.value;return true;}if(c.field==="access"&&Array.isArray(c.value)&&c.value.every(z=>Object.hasOwn(zones,z))){p.access=copy(c.value);return true;}return false;}
    case "close":s.closed=true;for(const j of Object.values(s.jobs))if(["active","paused"].includes(j.status))j.status="abandoned";return true;
    default:return false;
  }}
  function dispatch(s,c){check(typeof c.id==="string"&&c.id.length,"request id");let prev=s.log.find(x=>x.cmd.id===c.id);if(prev){check(eq(prev.cmd,c),"request conflict");return prev.ok;}let d=copy(s),ok=apply(d,c);d.log.push({cmd:copy(c),ok});validate(d);Object.assign(s,d);return ok;}
  function restore(raw){let v=JSON.parse(raw);validate(v);let r=initial();for(const e of v.log){check(!r.log.some(x=>x.cmd.id===e.cmd.id),"duplicate journal id");check(dispatch(r,e.cmd)===e.ok,"journal result");}check(eq(r,v),"replay mismatch");return r;}
  let rows=[],boundaries=0,combos=0;
  function test(name,fn){try{fn();rows.push({name,pass:true});}catch(e){rows.push({name,pass:false,error:String(e.message)});}}
  function fixture(){let s=initial(),n=0;const cmd=(c)=>dispatch(s,{id:"r"+(++n),...c}),start=(job,target,action,extra={})=>cmd({op:"start",job,target,action,actor:"P",...extra}),tick=()=>cmd({op:"tick"}),job=(job,target,action,extra={})=>{check(start(job,target,action,extra),"start");tick();return s.jobs[job];},pause=(job,op="pause",actor="P")=>cmd({op,job,actor}),env=(field,value,actor="P")=>cmd({op:"env",actor,field,value});return{s,cmd,start,tick,job,pause,env};}
  const assert=(v)=>check(v,"expectation"), rejects=f=>{let fail=false;try{f();}catch{fail=true;}assert(fail);};
  test("A01 shared role preserves identity/material",()=>{let f=fixture();assert(f.job("a","C","role",{role:"cover"}).status==="done");assert(f.s.assets.C.role==="cover"&&tokens(f.s,"C").length===6&&children(f.s,"C")[0]==="N");});
  test("A02 role release same identity",()=>{let f=fixture();f.job("a","C","role",{role:"cover"});f.job("b","C","release");assert(f.s.assets.C.role===null&&tokens(f.s,"C").length===6);});
  test("A03 incompatible role blocks destructive action",()=>{let f=fixture();f.job("a","B","role",{role:"weight"});assert(f.job("b","B","consume").status==="paused");assert(tokens(f.s,"B").length===4);});
  test("A04 unsupported role no magic output",()=>{let f=fixture();assert(f.job("a","U","role",{role:"cover"}).status==="paused");assert(f.s.assets.U.role===null);});
  test("A05 learned knowledge persists after source spent",()=>{let f=fixture();f.job("a","B","read");f.job("b","B","consume");assert(f.s.people.P.knowledge.includes("B")&&!f.s.people.Q.knowledge.includes("B")&&f.s.assets.B.kind==="spent");});
  test("A06 consume unread does not grant knowledge",()=>{let f=fixture();f.job("a","B","consume");assert(!f.s.people.P.knowledge.length);});
  test("A07 no read after partial salvage",()=>{let f=fixture();f.job("a","B","salvage",{steps:1,dest:"yard"});assert(f.job("b","B","read").status==="paused");});
  test("A08 same material engine paper",()=>{let f=fixture();f.job("a","B","salvage",{steps:1,dest:"yard"});assert(tokens(f.s,"a.0").length===2&&tokens(f.s,"B").length===2&&f.s.assets.B.kind==="partial");});
  test("A09 same material engine textile",()=>{let f=fixture();f.job("a","T","salvage",{steps:1,dest:"yard"});assert(tokens(f.s,"a.0").every(k=>f.s.tokens[k].material==="textile")&&tokens(f.s,"T").length===2);});
  test("A10 contents protect source",()=>{let f=fixture();assert(f.job("a","C","salvage",{steps:1,dest:"yard"}).status==="paused");assert(f.s.assets.N.loc==="C"&&tokens(f.s,"C").length===6);});
  test("A11 unload then salvage",()=>{let f=fixture();f.job("a","N","relocate",{dest:"yard"});f.job("b","C","salvage",{steps:1,dest:"yard"});assert(f.s.assets.N.loc==="yard"&&tokens(f.s,"b.0").length===2);});
  test("A12 move filled container keeps child",()=>{let f=fixture();f.job("a","C","relocate",{dest:"yard"});assert(f.s.assets.N.loc==="C"&&zone(f.s,"N")==="yard"&&occupied(f.s,"yard")===4);});
  test("A13 unknown material no output",()=>{let f=fixture();assert(f.job("a","U","salvage",{steps:1,dest:"yard"}).status==="paused"&&!f.s.assets["a.0"]);});
  test("A14 abstract component no output",()=>{let f=fixture();assert(f.job("a","E","salvage",{steps:1,dest:"yard"}).status==="paused"&&!f.s.assets["a.0"]);});
  test("A15 pause before any work",()=>{let f=fixture();f.start("a","B","salvage",{steps:2,dest:"yard"});f.pause("a");f.tick();assert(tokens(f.s,"B").length===4&&!f.s.assets["a.0"]);});
  test("A16 partial pause and resume",()=>{let f=fixture();f.job("a","B","salvage",{steps:2,dest:"yard"});f.pause("a");f.tick();assert(tokens(f.s,"B").length===2&&!f.s.assets["a.1"]);f.pause("a","resume");f.tick();assert(f.s.assets.B.kind==="spent"&&tokens(f.s,"a.0").length===2&&tokens(f.s,"a.1").length===2);});
  test("A17 tool removed after first output",()=>{let f=fixture();f.job("a","B","salvage",{steps:2,dest:"yard"});f.env("tool",false);f.tick();assert(f.s.jobs.a.status==="paused"&&tokens(f.s,"B").length===2&&!f.s.assets["a.1"]);f.env("tool",true);f.pause("a","resume");f.tick();assert(f.s.jobs.a.status==="done");});
  test("A18 destination access lost",()=>{let f=fixture();f.job("a","B","salvage",{steps:2,dest:"yard"});f.env("access",["room"]);f.tick();assert(f.s.jobs.a.status==="paused"&&tokens(f.s,"B").length===2);});
  test("A19 destination competition blocks later output",()=>{let f=fixture();f.job("a","B","salvage",{steps:2,dest:"yard"});f.start("b","C","relocate",{actor:"Q",dest:"yard"});f.tick();assert(f.s.jobs.b.status==="done"&&occupied(f.s,"yard")===6);f.start("c","T","salvage",{steps:1,dest:"yard"});f.tick();assert(f.s.jobs.c.status==="paused"&&tokens(f.s,"T").length===4);});
  test("A20 same target contention",()=>{let f=fixture();assert(f.start("a","B","salvage",{steps:2,dest:"yard"}));assert(!f.start("b","B","consume",{actor:"Q"}));});
  test("A21 parent child contention",()=>{let f=fixture();assert(f.start("a","C","relocate",{dest:"yard"}));assert(!f.start("b","N","relocate",{actor:"Q",dest:"yard"}));});
  test("A22 abandon keeps partial output, new work remaining only",()=>{let f=fixture();f.job("a","B","salvage",{steps:2,dest:"yard"});f.pause("a","abandon");f.job("b","B","salvage",{steps:1,dest:"yard"});assert(tokens(f.s,"a.0").length===2&&tokens(f.s,"b.0").length===2&&f.s.assets.B.kind==="spent");});
  test("A23 over-request cannot overproduce",()=>{let f=fixture();f.job("a","B","salvage",{steps:3,dest:"yard"});f.tick();f.tick();assert(f.s.jobs.a.status==="exhausted"&&f.s.jobs.a.stage===2&&!f.s.assets["a.2"]);});
  test("A24 destroy blocked by contents",()=>{let f=fixture();assert(f.job("a","C","destroy").status==="paused"&&f.s.assets.N.loc==="C");});
  test("A25 destruction not material output",()=>{let f=fixture();f.job("a","N","relocate",{dest:"yard"});f.job("b","C","destroy");assert(f.s.assets.C.kind==="residue"&&f.s.assets.C.loc==="room"&&Object.keys(f.s.assets).length===6&&Object.values(f.s.tokens).filter(t=>t.root==="C").every(t=>t.status==="lost"));});
  test("A26 passage versus sleep and residue move",()=>{let f=fixture();assert(space(f.s,"room","pass")&&!space(f.s,"room","sleep"));f.job("a","N","relocate",{dest:"yard"});f.job("b","C","destroy");assert(!space(f.s,"room","sleep"));f.job("c","C","relocate",{dest:"yard"});assert(space(f.s,"room","sleep"));});
  test("A27 full destination blocks residue cleanup",()=>{let f=fixture();f.job("a","N","relocate",{dest:"yard"});f.job("b","C","destroy");f.job("c","B","relocate",{dest:"yard"});f.job("d","T","relocate",{dest:"yard"});assert(f.job("e","C","relocate",{dest:"yard"}).status==="paused"&&f.s.assets.C.loc==="room");});
  test("A28 fragment subdivision preserves original source",()=>{let f=fixture();f.job("a","T","salvage",{steps:1,dest:"yard"});f.job("b","a.0","salvage",{steps:1,units:1,dest:"room"});assert(tokens(f.s,"b.0").length===1&&tokens(f.s,"a.0").length===1&&tokens(f.s,"b.0").every(k=>f.s.tokens[k].root==="T")&&f.s.assets["a.0"].kind==="fragment");});
  test("A29 duplicate request id exact retry",()=>{let f=fixture();let c={id:"duplicate",op:"tick"};dispatch(f.s,c);dispatch(f.s,c);assert(f.s.t===1);rejects(()=>dispatch(f.s,{...c,op:"close"}));});
  test("A30 save restoration every command boundary",()=>{let f=fixture();const commands=[{op:"start",job:"a",target:"B",action:"salvage",actor:"P",steps:2,dest:"yard"},{op:"tick"},{op:"pause",actor:"P",job:"a"},{op:"env",actor:"P",field:"tool",value:false},{op:"resume",actor:"P",job:"a"},{op:"tick"},{op:"env",actor:"P",field:"tool",value:true},{op:"resume",actor:"P",job:"a"},{op:"tick"},{op:"start",job:"b",actor:"P",target:"a.0",action:"consume"},{op:"tick"},{op:"close"}];assert(eq(restore(JSON.stringify(f.s)),f.s));boundaries++;for(const c of commands){f.cmd(c);assert(eq(restore(JSON.stringify(f.s)),f.s));boundaries++;}});
  test("A31 reject source material/holder tamper",()=>{let f=fixture();f.job("a","B","salvage",{steps:1,dest:"yard"});let v=copy(f.s);v.tokens["B:0"].material="textile";rejects(()=>restore(JSON.stringify(v)));v=copy(f.s);v.tokens["B:0"].holder="B";rejects(()=>restore(JSON.stringify(v)));});
  test("A32 reject spent resurrection despite balanced quantity",()=>{let f=fixture();f.job("a","B","consume");let v=copy(f.s);v.assets.B=copy(initial().assets.B);for(let k of Object.keys(v.tokens).filter(k=>k.startsWith("B:")))v.tokens[k]=copy(initial().tokens[k]);rejects(()=>restore(JSON.stringify(v)));});
  test("A33 role/knowledge tamper rejected",()=>{let f=fixture();f.job("a","B","read");let v=copy(f.s);v.people.Q.knowledge.push("B");rejects(()=>restore(JSON.stringify(v)));});
  test("A34 close preserves residual/output and blocks tick",()=>{let f=fixture();f.job("a","B","salvage",{steps:2,dest:"yard"});f.cmd({op:"close"});let t=f.s.t;assert(!f.cmd({op:"tick"})&&f.s.t===t&&f.s.jobs.a.status==="abandoned"&&tokens(f.s,"B").length===2&&tokens(f.s,"a.0").length===2);});
  test("A35 combinations tools/access/contents/actor",()=>{for(const tool of [false,true])for(const access of [false,true])for(const empty of [false,true])for(const actor of ["P","Q"]){let f=fixture();if(empty)f.job("unload","N","relocate",{dest:"yard"});f.env("tool",tool,actor);f.env("access",access?["room","yard"]:["room"],actor);let j=f.job("a","C","salvage",{steps:1,dest:"yard",actor});assert((j.status==="done")===(tool&&access&&empty));assert(tokens(f.s,"C").length===(tool&&access&&empty?4:6));combos++;}});
  test("A36 paused reservation blocks new actor until abandon",()=>{let f=fixture();f.job("a","B","salvage",{steps:2,dest:"yard"});f.pause("a");assert(!f.start("b","B","consume",{actor:"Q"}));f.pause("a","abandon");assert(f.start("b","B","salvage",{actor:"Q",steps:1,dest:"yard"}));f.tick();assert(f.s.jobs.b.status==="done");});
  test("A37 fragment cannot inherit whole book role",()=>{let f=fixture();f.job("a","B","salvage",{steps:1,dest:"yard"});assert(f.job("b","a.0","role",{role:"weight"}).status==="paused");});
  test("A38 recovered textile role release preserves actual material",()=>{let f=fixture();f.job("a","T","salvage",{steps:1,dest:"yard"});f.job("b","a.0","role",{role:"cover"});assert(f.s.assets["a.0"].role==="cover");f.job("c","a.0","release");assert(f.s.assets["a.0"].role===null&&tokens(f.s,"a.0").length===2);});
  return{study:"U129",execution:"isolated JavaScript",named:rows.length,passed:rows.filter(x=>x.pass).length,failed:rows.filter(x=>!x.pass).length,save_boundaries:boundaries,condition_combinations:combos,results:rows};
}
const result=study();
console.log(JSON.stringify(result,null,2));
if(result.failed)process.exitCode=1;
