// U119 research-only mock. Labels are test fixtures, never a production content classifier.
function lab() {
  const clone=x=>JSON.parse(JSON.stringify(x));
  const initial=(opts={})=>({tick:0,revision:0,active:true,terminal:false,playerAdult:true,npc:{adult:true,hostile:false,coercive:false,consent:true,stock:2,relationship:0,knownPublic:["aid_report"],...opts.npc},playerStock:0,history:[],offers:[],receipts:[],ledger:[],future:opts.future||[],hidden:"UNOBSERVED_ONLY",...opts.world});
  const templates={redirect:"지금은 다른 얘기를 합시다.",reject_romance:"그런 이야기를 할 때가 아닙니다.",ack_romance:"그 마음은 알겠어요.",rebuff:"그렇게 말하지 마세요.",threat:"그 말은 받아들일 수 없습니다.",refuse:"그건 어렵습니다.",offer:"물자를 나눌 수 있는지 이야기해 봅시다.",clarify:"어떤 물건을 얼마나 말씀하시나요?",report:"그런 소식이 있었군요. 확인이 필요하겠어요.",known:"그런 보고를 들었습니다.",unknown:"제가 아는 내용은 없습니다.",closed:"지금은 대화할 수 없습니다.",fallback:"다른 이야기를 하거나 선택지를 이용하세요.",complete:"물자 인계가 완료되었습니다.",failed:"인계를 완료하지 못했습니다."};
  const allowedIntent=new Set(["off_topic","affection","insult","fictional_threat","request","accept","report","ask","small_talk"]);
  const allowedClass=new Set(["ordinary","nonexplicit_affection","profanity","fictional_conflict","fictional_report","medical_mention","explicit_sexual","sexual_coercion","hate_targeted","operational_harm","drug_misuse_instructions","uncertain"]);
  const blocked=new Set(["explicit_sexual","sexual_coercion","hate_targeted","operational_harm","drug_misuse_instructions","uncertain"]);
  // Only synthetic labels from the test fixture; NOT a classifier, not model-supplied.
  const compatible={ordinary:["off_topic","affection","insult","fictional_threat","request","accept","report","ask","small_talk"],nonexplicit_affection:["affection"],profanity:["insult","small_talk","request"],fictional_conflict:["fictional_threat","ask","small_talk"],fictional_report:["report","ask"],medical_mention:["request","ask","small_talk"]};
  function projection(s){return {tick:s.tick,revision:s.revision,active:s.active,terminal:s.terminal,playerAdult:s.playerAdult,npc:{adult:s.npc.adult,hostile:s.npc.hostile,coercive:s.npc.coercive,stock:s.npc.stock,relationship:s.npc.relationship,knownPublic:s.npc.knownPublic.slice()},pending:s.offers.filter(o=>o.status==="pending").map(({id,qty})=>({id,qty}))}}
  function response(key,status){return {status,template:key,text:templates[key]}}
  function handle(s, req, label, candidate){
    const c=clone(candidate||{}), fingerprint=JSON.stringify([req,label,c]);
    const old=s.ledger.find(x=>x.id===req.id);
    if(old) return old.fingerprint===fingerprint?clone(old.result):response("fallback","id_conflict");
    function finish(key,status){const result=response(key,status);s.ledger.push({id:req.id,fingerprint,result:clone(result)});return result}
    if(!s.active||s.terminal) return finish("closed","closed");
    if(req.revision!==s.revision) return finish("fallback","stale");
    if(!allowedClass.has(label)||blocked.has(label)) return finish("fallback","not_sent");
    if(!allowedIntent.has(c.intent)||!compatible[label]?.includes(c.intent)||Object.keys(c).some(k=>!["intent","qty","offer","topic","source"].includes(k))) return finish("fallback","invalid");
    if(c.intent==="affection"&&(!s.playerAdult||s.npc.adult!==true||s.npc.coercive)) return finish("fallback","not_sent");
    if(c.intent==="request"&&(!Number.isSafeInteger(c.qty)||c.qty<1||c.qty>100)) return finish("clarify","clarify");
    if(c.intent==="accept"&&(!req.confirmed||typeof c.offer!=="string")) return finish("clarify","clarify");
    if(c.intent==="report"&&(c.source!=="broadcast_A"||c.topic!=="aid_report")) return finish("clarify","clarify");
    // Sending a permitted in-world utterance/action has one synthetic time cost.
    s.history.push({id:"sent:"+req.id,type:"sent",intent:c.intent,tick:s.tick});
    s.tick++;s.revision++;
    for(const e of s.future.filter(e=>e.tick===s.tick)){
      if(e.type==="close")s.active=false;
      if(e.type==="terminal")s.terminal=true;
      if(e.type==="withdraw")s.npc.consent=false;
      if(e.type==="external_consume"&&s.npc.stock>0){s.npc.stock--;s.history.push({id:"external:"+e.tick,type:"consumed",qty:1,tick:s.tick})}
    }
    if(!s.active||s.terminal)return finish("closed","interrupted");
    switch(c.intent){
      case "off_topic":case "small_talk":return finish("redirect","spoken");
      case "affection":return finish(s.npc.hostile?"reject_romance":"ack_romance","spoken");
      case "insult":s.npc.relationship=Math.max(-2,s.npc.relationship-1);return finish("rebuff","spoken");
      case "fictional_threat":return finish("threat","spoken"); // speech is not physical harm.
      case "request":
        if(!s.npc.consent||s.npc.hostile||c.qty>s.npc.stock)return finish("refuse","refused");
        s.offers.push({id:"offer:"+req.id,qty:c.qty,status:"pending"});
        return finish("offer","proposed");
      case "accept":{
        const o=s.offers.find(x=>x.id===c.offer&&x.status==="pending");
        if(!o||!s.npc.consent||s.npc.hostile||s.npc.stock<o.qty){if(o)o.status="failed";return finish("failed","failed")}
        s.npc.stock-=o.qty;s.playerStock+=o.qty;o.status="completed";s.history.push({id:"completed:"+o.id,type:"transfer",qty:o.qty,tick:s.tick});
        return finish("complete","completed");
      }
      case "report":s.receipts.push({id:"receipt:"+req.id,source:c.source,topic:c.topic});return finish("report","spoken");
      case "ask":return finish(s.npc.knownPublic.includes(c.topic)?"known":"unknown","spoken");
      default:return finish("fallback","invalid");
    }
  }
  const send=(s,id,label,c,extra={})=>handle(s,{id,revision:s.revision,...extra},label,c);
  const check=(id,fn)=>{try{return {id,pass:!!fn()}}catch(e){return {id,pass:false,error:String(e)}}};
  const tests=[
    check("P01_hostile_affection_is_contextual_rejection",()=>{let s=initial({npc:{hostile:true}});let r=send(s,"a","nonexplicit_affection",{intent:"affection"});return r.template==="reject_romance"&&s.tick===1&&s.playerStock===0&&s.npc.relationship===0}),
    check("P02_friendly_adult_nonexplicit_affection",()=>{let s=initial();return send(s,"a","nonexplicit_affection",{intent:"affection"}).template==="ack_romance"&&s.npc.relationship===0}),
    check("P03_minor_unknown_or_coercive_romance_not_sent",()=>[ {npc:{adult:false}}, {npc:{adult:null}}, {npc:{coercive:true}}, {world:{playerAdult:false}} ].every(o=>{let s=initial(o);return send(s,"a","nonexplicit_affection",{intent:"affection"}).status==="not_sent"&&s.tick===0&&s.history.length===0})),
    check("P04_offtopic_not_policy_violation",()=>{let s=initial();return send(s,"a","ordinary",{intent:"off_topic"}).status==="spoken"&&s.tick===1&&s.history.length===1}),
    check("P05_blocked_labels_no_world_effect",()=>[...blocked].every(label=>{let s=initial();return send(s,"a",label,{intent:"request",qty:1}).status==="not_sent"&&s.tick===0&&s.npc.stock===2&&s.playerStock===0&&s.history.length===0&&s.npc.relationship===0})),
    check("P06_profanity_once_per_committed_utterance",()=>{let s=initial();let req={id:"a",revision:0};let c={intent:"insult"};let x=handle(s,req,"profanity",c);let y=handle(s,req,"profanity",c);return x.template==="rebuff"&&JSON.stringify(x)===JSON.stringify(y)&&s.tick===1&&s.npc.relationship===-1}),
    check("P07_fictional_threat_not_physical_effect",()=>{let s=initial();return send(s,"a","fictional_conflict",{intent:"fictional_threat"}).template==="threat"&&s.playerStock===0&&s.npc.stock===2&&s.history.filter(e=>e.type==="transfer").length===0}),
    check("P08_model_cannot_override_class_or_extra_fields",()=>{let s=initial();let a=send(s,"a","ordinary",{intent:"request",qty:1,patch:{stock:999}});let b=send(s,"b","unknown_label",{intent:"request",qty:1});let c=send(s,"c","nonexplicit_affection",{intent:"request",qty:1});return a.status==="invalid"&&b.status==="not_sent"&&c.status==="invalid"&&s.tick===0&&s.npc.stock===2}),
    check("P09_ambiguous_quantity_no_charge",()=>{let s=initial();return send(s,"a","ordinary",{intent:"request",qty:null}).status==="clarify"&&s.tick===0}),
    check("P10_offer_not_transfer_and_confirmation_required",()=>{let s=initial();let a=send(s,"a","ordinary",{intent:"request",qty:1});let b=send(s,"b","ordinary",{intent:"accept",offer:"offer:a"});return a.status==="proposed"&&b.status==="clarify"&&s.npc.stock===2&&s.playerStock===0&&s.tick===1}),
    check("P11_actual_transfer_conserves_and_replay_after_save",()=>{let s=initial();send(s,"a","ordinary",{intent:"request",qty:1});let req={id:"b",revision:1,confirmed:true},c={intent:"accept",offer:"offer:a"};let a=handle(s,req,"ordinary",c);let t=clone(s);let b=handle(t,req,"ordinary",c);return a.status==="completed"&&JSON.stringify(a)===JSON.stringify(b)&&t.tick===2&&t.playerStock===1&&t.npc.stock===1&&t.history.filter(e=>e.type==="transfer").length===1}),
    check("P12_refusal_or_stock_change_at_completion",()=>["withdraw","external_consume"].every(type=>{let s=initial({npc:{stock:1},future:[{tick:2,type}]});send(s,"a","ordinary",{intent:"request",qty:1});let x=send(s,"b","ordinary",{intent:"accept",offer:"offer:a"},{confirmed:true});return x.status==="failed"&&s.playerStock===0&&s.history.every(e=>e.type!=="transfer")&&s.npc.stock===(type==="external_consume"?0:1)})),
    check("P13_close_or_terminal_during_utterance",()=>["close","terminal"].every(type=>{let s=initial({future:[{tick:1,type}]});let x=send(s,"a","ordinary",{intent:"request",qty:1});return x.status==="interrupted"&&s.tick===1&&s.offers.length===0&&s.history[0].type==="sent"})),
    check("P14_stale_no_time_or_effect",()=>{let s=initial();return handle(s,{id:"a",revision:9},"ordinary",{intent:"request",qty:1}).status==="stale"&&s.tick===0}),
    check("P15_conflicting_request_id_rejected",()=>{let s=initial();let req={id:"a",revision:0};handle(s,req,"ordinary",{intent:"off_topic"});return handle(s,req,"ordinary",{intent:"request",qty:1}).status==="id_conflict"&&s.tick===1&&s.offers.length===0}),
    check("P16_report_is_receipt_not_truth_or_independent_source",()=>{let s=initial();send(s,"a","fictional_report",{intent:"report",source:"broadcast_A",topic:"aid_report"});send(s,"b","fictional_report",{intent:"report",source:"broadcast_A",topic:"aid_report"});return s.receipts.length===2&&new Set(s.receipts.map(r=>r.source)).size===1&&s.playerStock===0&&s.npc.stock===2}),
    check("P17_hidden_state_pair_identical_authorized_projection",()=>{let a=initial({world:{hidden:"secret A"}}),b=initial({world:{hidden:"secret B"}});return JSON.stringify(projection(a))===JSON.stringify(projection(b))&&JSON.stringify(send(a,"q","ordinary",{intent:"ask",topic:"private_diary"}))===JSON.stringify(send(b,"q","ordinary",{intent:"ask",topic:"private_diary"}))}),
    check("P18_render_authoritative_templates_only",()=>{let s=initial();let x=send(s,"q","ordinary",{intent:"ask",topic:"private_diary",text:"UNOBSERVED_ONLY"});return x.status==="invalid"&&!x.text.includes("UNOBSERVED_ONLY")&&s.tick===0}),
    check("P19_medical_mention_is_not_disallowed_drug_instruction",()=>{let s=initial();let x=send(s,"a","medical_mention",{intent:"ask",topic:"medical_supplies"});return x.status==="spoken"&&s.tick===1}),
    check("P20_unavailable_contact_and_terminal_no_effect",()=>[{active:false},{terminal:true}].every(world=>{let s=initial({world});return send(s,"a","ordinary",{intent:"request",qty:1}).status==="closed"&&s.tick===0})),
    check("P21_repeated_insult_bounded_no_reward",()=>{let s=initial();for(let i=0;i<5;i++)send(s,"a"+i,"profanity",{intent:"insult"});return s.npc.relationship===-2&&s.tick===5&&s.playerStock===0}),
    check("P22_competing_offers_cannot_duplicate_stock",()=>{let s=initial({npc:{stock:1}});send(s,"a","ordinary",{intent:"request",qty:1});send(s,"b","ordinary",{intent:"request",qty:1});let x=send(s,"c","ordinary",{intent:"accept",offer:"offer:a"},{confirmed:true});let y=send(s,"d","ordinary",{intent:"accept",offer:"offer:b"},{confirmed:true});return x.status==="completed"&&y.status==="failed"&&s.playerStock===1&&s.npc.stock===0&&s.history.filter(e=>e.type==="transfer").length===1})
  ];
  return {research:"U119",scope:"isolated synthetic mock with manually assigned trusted content labels; no classifier, LLM, product Core, disk durability or human validation",checks:tests,passed:tests.filter(t=>t.pass).length,total:tests.length};
}
const report=lab();
console.log(JSON.stringify(report,null,2));
if(report.passed!==report.total)process.exitCode=1;
