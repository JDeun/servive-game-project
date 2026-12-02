// U100 research-only; no product imports or dependencies.
export function createLab(){
 const clone=v=>JSON.parse(JSON.stringify(v));
 const need=(v,m)=>{if(!v)throw Error(m)};
 const int=(v,min=0)=>Number.isSafeInteger(v)&&v>=min;
 const find=(rows,id)=>rows.find(x=>x.id===id);
 const priorities={close:0,displace:0,cancel:0,stage:1,start:2,observe:3};
 const compare=(a,b)=>a.at-b.at||priorities[a.kind]-priorities[b.kind]||a.seq-b.seq;
 const active=a=>a.status==="running";
 const holder=actor=>"actor:"+actor;
 const idsUnique=rows=>new Set(rows.map(x=>x.id)).size===rows.length;
 function validate(s){
  need(s.schema==="u100-lab-1"&&int(s.now)&&int(s.nextSeq,1),"schema/clock");
  need([s.actors,s.sites,s.assets,s.actions,s.queue,s.log,s.observations].every(Array.isArray),"collections");
  need([s.actors,s.sites,s.assets,s.actions].every(idsUnique),"duplicate identity");
  for(const a of s.actors)need(find(s.sites,a.site),"actor site");
  for(const x of s.assets){
   need(find(s.sites,x.location)||s.actors.some(a=>holder(a.id)===x.location),"asset location");
   need(int(x.revision)&&int(x.condition)&&x.condition<=10&&int(x.charge),"asset state");
   need(int(x.remaining)&&int(x.spent)&&int(x.initial)&&x.remaining+x.spent===x.initial,"resource conservation");
   if(x.lock!==null){const a=find(s.actions,x.lock);need(a&&active(a)&&a.policy==="reserve"&&a.resources.includes(x.id),"orphan reservation");}
  }
  need(new Set(s.queue.map(e=>e.seq)).size===s.queue.length,"duplicate pending event");
  for(const e of s.queue)need(Object.hasOwn(priorities,e.kind)&&int(e.at)&&e.at>=s.now&&int(e.seq,1)&&e.seq<s.nextSeq,"queue event");
  for(const a of s.actions){
   need(find(s.actors,a.actor)&&["running","completed","failed","cancelled"].includes(a.status)&&int(a.done)&&int(a.total,1)&&a.done<=a.total,"action state");
   if(active(a)){
    need(s.actions.filter(b=>active(b)&&b.actor===a.actor).length===1,"actor double booked");
    need(s.queue.filter(e=>e.kind==="stage"&&e.action===a.id&&e.stage===a.done+1).length===1,"missing/duplicate continuation");
    if(a.policy==="reserve")need(a.resources.every(id=>find(s.assets,id)?.lock===a.id),"reservation missing");
   }else need(!s.assets.some(x=>x.lock===a.id),"closed action still reserved");
  }
  return true;
 }
 function init(){
  const s={schema:"u100-lab-1",now:0,nextSeq:1,sites:[{id:"home",open:true},{id:"shop",open:true},{id:"other",open:true}],actors:[{id:"P",site:"shop"},{id:"N",site:"shop"},{id:"M",site:"home"}],assets:[
   {id:"bottle",location:"shop",revision:0,condition:7,charge:2,initial:0,remaining:0,spent:0,lock:null},
   {id:"tool",location:"actor:P",revision:0,condition:2,charge:1,initial:0,remaining:0,spent:0,lock:null},
   {id:"input",location:"actor:P",revision:0,condition:10,charge:0,initial:3,remaining:3,spent:0,lock:null}],actions:[],queue:[],log:[],observations:[]};
  validate(s);return s;
 }
 function add(s,e,internal=false){
  need(Object.hasOwn(priorities,e.kind)&&int(e.at)&&e.at>s.now,"future event required");
  need(internal?e.kind==="stage":e.kind!=="stage","stage is internal");
  s.queue.push({...clone(e),seq:s.nextSeq++});
 }
 function enqueue(s,events){validate(s);const n=clone(s);for(const e of events)add(n,e);validate(n);return n;}
 function finish(s,a,status,reason){a.status=status;a.reason=reason;a.end=s.now;for(const x of s.assets)if(x.lock===a.id)x.lock=null;}
 function scheduleStage(s,a){add(s,{kind:"stage",at:s.now+a.duration,action:a.id,stage:a.done+1},true);}
 function blocked(s,a){
  const actor=find(s.actors,a.actor);if(!actor||actor.site!==a.site)return "actor_location_changed";
  if(!find(s.sites,a.site)?.open)return "site_closed";
  if(a.type==="move"){if(!find(s.sites,a.destination)?.open)return "destination_closed";return null;}
  for(const expected of a.expected){
   const x=find(s.assets,expected.id);
   if(!x||x.location!==expected.location||x.revision!==expected.revision)return "asset_changed";
   if(x.lock!==null&&x.lock!==a.id)return "reserved_by_other";
  }
  if(a.type==="repair"&&find(s.assets,a.resources[1]).remaining<1)return "input_exhausted";
  return null;
 }
 function start(s,e){
  need(typeof e.id==="string"&&e.id.length>0&&["pickup","repair","move"].includes(e.type)&&["reserve","recheck"].includes(e.policy)&&int(e.duration,1),"invalid request");
  need(!find(s.actions,e.id),"duplicate action id");
  const actor=find(s.actors,e.actor);need(actor,"unknown actor");
  const a={id:e.id,actor:e.actor,type:e.type,policy:e.policy,site:actor.site,destination:e.destination??null,duration:e.duration,total:e.type==="repair"?2:1,done:0,status:"running",reason:null,start:s.now,end:null,resources:[],expected:[]};
  s.actions.push(a);
  if(s.actions.some(b=>b.id!==a.id&&b.actor===a.actor&&active(b))){finish(s,a,"failed","actor_busy");return "actor_busy";}
  if(a.type==="pickup")a.resources=[e.asset];
  if(a.type==="repair")a.resources=[e.asset,e.input];
  if(a.type==="move")need(find(s.sites,a.destination),"unknown destination");
  const xs=a.resources.map(id=>find(s.assets,id));
  if(!xs.every(Boolean)||new Set(a.resources).size!==a.resources.length){finish(s,a,"failed","invalid_assets");return "invalid_assets";}
  if(a.type==="pickup"&&xs[0].location!==a.site){finish(s,a,"failed","not_at_source");return "not_at_source";}
  if(a.type==="repair"&&(xs.some(x=>x.location!==holder(a.actor))||xs[0].id!=="tool"||xs[1].id!=="input")){finish(s,a,"failed","repair_inputs_unavailable");return "repair_inputs_unavailable";}
  a.expected=xs.map(x=>({id:x.id,location:x.location,revision:x.revision}));
  const reason=blocked(s,a);if(reason){finish(s,a,"failed",reason);return reason;}
  if(a.policy==="reserve")for(const x of xs)x.lock=a.id;
  scheduleStage(s,a);return "started";
 }
 function stage(s,e){
  const a=find(s.actions,e.action);
  need(a,"unknown action");
  if(!active(a))return "stale_stage_ignored";
  need(e.stage===a.done+1,"unexpected stage");
  const reason=blocked(s,a);if(reason){finish(s,a,"failed",reason);return reason;}
  if(a.type==="pickup"){const x=find(s.assets,a.resources[0]);x.location=holder(a.actor);x.revision++;}
  if(a.type==="move")find(s.actors,a.actor).site=a.destination;
  if(a.type==="repair"){
   const x=find(s.assets,a.resources[0]),input=find(s.assets,a.resources[1]);
   input.remaining--;input.spent++;input.revision++;
   x.condition=Math.min(10,x.condition+1);x.revision++;
   a.expected=a.resources.map(id=>{const r=find(s.assets,id);return {id,location:r.location,revision:r.revision};});
  }
  a.done++;
  if(a.done===a.total){finish(s,a,"completed",null);return "completed";}
  scheduleStage(s,a);return "partial_committed";
 }
 function apply(s,e){
  if(e.kind==="start")return start(s,e);
  if(e.kind==="stage")return stage(s,e);
  if(e.kind==="cancel"){
   const a=find(s.actions,e.action);if(!a||!active(a))return "cancel_noop";
   finish(s,a,"cancelled","interrupted");return "cancelled";
  }
  if(e.kind==="close"){const x=find(s.sites,e.site);need(x,"unknown site");x.open=false;return "site_closed";}
  if(e.kind==="displace"){const x=find(s.assets,e.asset);need(x&&find(s.sites,e.to),"invalid displacement");x.location=e.to;x.revision++;return "asset_displaced";}
  if(e.kind==="observe"){
   const a=find(s.actors,e.actor);need(a,"unknown observer");
   s.observations.push({actor:a.id,at:s.now,site:a.site,assets:s.assets.filter(x=>x.location===a.site).map(x=>x.id),open:find(s.sites,a.site).open});
   return "observed";
  }
  throw Error("unsupported event");
 }
 function step(s,injectFailure=false){
  validate(s);if(!s.queue.length)return clone(s);
  const n=clone(s);n.queue.sort(compare);
  const e=n.queue.shift();n.now=e.at;
  const result=apply(n,e);
  n.log.push({at:n.now,seq:e.seq,kind:e.kind,action:e.action??e.id??null,result});
  if(injectFailure)throw Error("injected pre-publication failure");
  validate(n);return n;
 }
 function drain(s,limit=Infinity){let n=clone(s);while(n.queue.length&&Math.min(...n.queue.map(e=>e.at))<=limit)n=step(n);return n;}
 function save(s){validate(s);return JSON.stringify(s);}
 function restore(raw){const s=JSON.parse(raw);validate(s);return s;}
 return {init,enqueue,step,drain,save,restore,validate};
}
