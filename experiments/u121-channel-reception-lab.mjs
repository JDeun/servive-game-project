// U121 supplement: synthetic broadcast segments; not a physical radio simulation.
function lab(){
 const cp=x=>JSON.parse(JSON.stringify(x)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),must=(x,m)=>{if(!x)throw Error(m)};
 const names=["P","N","B"];
 const segment=(at,transmission,channel,index,claim,source="radio bulletin A")=>({at,transmission,channel,index,claim,source});
 function base(){
  return {now:0,terminal:false,actors:{P:{room:"hub",awake:true,attentive:true,receipts:[]},N:{room:"hub",awake:true,attentive:true,receipts:[]},B:{room:"far",awake:true,attentive:true,receipts:[]}},
   devices:{r1:{owner:"P",room:"hub",on:true,channel:"A",power:10,output:"speaker",quality:"clear"}},
   broadcasts:[
    segment(1,"m1","A",0,"구호품 지원 예정"),
    segment(2,"m1","A",1,"일정은 미확정"),
    segment(3,"m1","A",2,"추후 안내 예정"),
    segment(5,"m1-repeat","A",0,"구호품 지원 예정"),
    segment(6,"m1-repeat","A",1,"일정은 미확정"),
    segment(7,"m1-repeat","A",2,"추후 안내 예정"),
    segment(8,"m2","A",0,"앞서 안내한 지원 일정 변경"),
    segment(2,"other","B",0,"지역 안내 방송","radio bulletin B")
   ],
   changes:[],transmitter:{A:true,B:true},deliveryHistory:[],applied:[],nextChange:0,energyUsed:0};
 }
 function initial(options={}){
  const s=base();if(options.actor)Object.assign(s.actors[options.actor.id],options.actor.patch);
  if(options.radio)Object.assign(s.devices.r1,options.radio);
  if(options.noRadio)delete s.devices.r1;
  if(options.transmitter)Object.assign(s.transmitter,options.transmitter);
  return validate(s);
 }
 function validate(s){
  must(Number.isSafeInteger(s.now)&&s.now>=0,"time");
  must(new Set(s.applied).size===s.applied.length,"duplicate event");
  must(Number.isSafeInteger(s.energyUsed)&&s.energyUsed>=0,"energy ledger");
  for(const a of names){const v=s.actors[a];must(v&&typeof v.awake==="boolean"&&typeof v.attentive==="boolean","actor");must(new Set(v.receipts.map(r=>r.id)).size===v.receipts.length,"duplicate receipt");}
  for(const [id,d] of Object.entries(s.devices)){must(d.owner===null||names.includes(d.owner),"owner");must(Number.isSafeInteger(d.power)&&d.power>=0,"power");must(["A","B"].includes(d.channel)&&["speaker","headphones"].includes(d.output)&&["clear","partial","none"].includes(d.quality),"device");must(typeof d.on==="boolean","switch");}
  must(new Set(s.changes.map(c=>c.id)).size===s.changes.length,"event id");
  return s;
 }
 function schedule(state,at,kind,target,patch){
  const s=cp(state);must(Number.isSafeInteger(at)&&at>s.now,"event time");s.changes.push({id:"change:"+ ++s.nextChange,at,kind,target,patch:cp(patch)});return validate(s);
 }
 function apply(s,e){
  if(s.applied.includes(e.id))return;
  if(e.kind==="actor"){Object.assign(s.actors[e.target],e.patch)}
  else if(e.kind==="radio"){Object.assign(s.devices[e.target],e.patch)}
  else if(e.kind==="transmitter"){Object.assign(s.transmitter,e.patch)}
  else if(e.kind==="terminal"){s.terminal=true}
  else throw Error("unsupported change");
  s.applied.push(e.id)
 }
 function deviceRoom(s,d){return d.owner===null?d.room:s.actors[d.owner].room}
 function receive(s,t){
  const powered=Object.entries(s.devices).filter(([id,d])=>d.on&&d.power>0);
  // Each powered device pays once per simulated interval, irrespective of number of listeners.
  for(const [id,d] of powered){d.power--;s.energyUsed++;}
  for(const seg of s.broadcasts.filter(b=>b.at===t&&s.transmitter[b.channel])){
   const heard=new Set();
   for(const [id,d] of powered){
    if(d.channel!==seg.channel||d.quality==="none"||(d.quality==="partial"&&seg.index%2!==0))continue;
    for(const a of names){
     const p=s.actors[a];
     if(!p.awake||!p.attentive||p.room!==deviceRoom(s,d)||(d.output==="headphones"&&d.owner!==a))continue;
     heard.add(a);
    }
   }
   for(const a of heard){
    const id="receipt:"+a+":"+seg.transmission+":"+seg.index;
    if(s.actors[a].receipts.some(r=>r.id===id))continue;
    // Internal IDs are NOT exposed by public view. Source label is an explicitly heard marker in this fixture.
    s.actors[a].receipts.push({id,mode:"heard_broadcast",at:t,claim:seg.claim,source:seg.source});
    s.deliveryHistory.push({actor:a,transmission:seg.transmission,index:seg.index,at:t});
   }
  }
 }
 function advance(state,to){
  const s=cp(state);must(Number.isSafeInteger(to)&&to>=s.now,"target");
  while(s.now<to&&!s.terminal){
   s.now++;
   for(const e of s.changes.filter(c=>c.at===s.now))apply(s,e);
   if(!s.terminal)receive(s,s.now);
   validate(s);
  }
  return s;
 }
 function view(s,a){
  const p=s.actors[a];return {now:s.now,terminal:s.terminal,room:p.room,awake:p.awake,attentive:p.attentive,
    ownDevices:Object.entries(s.devices).filter(([id,d])=>d.owner===a).map(([id,d])=>({id,on:d.on,channel:d.channel,power:d.power,output:d.output})),
    receipts:p.receipts.map(({mode,at,claim,source,via})=>({mode,at,claim,source,...(via?{via}:{})}))};
 }
 function relay(state,from,to,receiptId,requestId){
  const s=cp(state);if(s.terminal||!names.includes(from)||!names.includes(to)||from===to)return s;
  const a=s.actors[from],b=s.actors[to];if(a.room!==b.room||!a.awake||!b.awake||!b.attentive)return s;
  const x=a.receipts.find(r=>r.id===receiptId);
  if(!x)return s;
  const id="relay:"+from+":"+to+":"+requestId;
  if(b.receipts.some(r=>r.id===id))return s;
  b.receipts.push({id,mode:"relay",at:s.now,claim:x.claim,source:x.source,via:from});return validate(s)
 }
 const save=s=>JSON.stringify(validate(s)),restore=x=>validate(JSON.parse(x));
 const claims=(s,a="P")=>s.actors[a].receipts.map(r=>r.claim);
 const count=(s,a="P")=>claims(s,a).length;
 const tests=[];const test=(id,fn)=>{try{tests.push({id,pass:!!fn()})}catch(e){tests.push({id,pass:false,error:String(e)})}};
 test("R01_no_device_no_reception",()=>count(advance(initial({noRadio:true}),3))===0);
 test("R02_empty_power_no_reception_or_negative_energy",()=>{let s=advance(initial({radio:{power:0}}),3);return count(s)===0&&s.devices.r1.power===0&&s.energyUsed===0});
 test("R03_off_radio_no_power_cost_or_receipts",()=>{let s=advance(initial({radio:{on:false}}),3);return count(s)===0&&s.devices.r1.power===10});
 test("R04_wrong_channel_hears_only_its_own_program",()=>{let s=advance(initial({radio:{channel:"B"}}),3);return same(claims(s),["지역 안내 방송"])&&s.energyUsed===3});
 test("R05_correct_channel_three_fragments",()=>count(advance(initial(),3))===3);
 test("R06_sleep_through_broadcast_power_still_consumed",()=>{let s=advance(initial({actor:{id:"P",patch:{awake:false}}}),3);return count(s)===0&&count(s,"N")===3&&s.energyUsed===3});
 test("R07_not_attentive_no_personal_receipt",()=>count(advance(initial({actor:{id:"P",patch:{attentive:false}}}),3))===0);
 test("R08_late_turn_on_no_retroactive_first_fragment",()=>{let s=schedule(initial({radio:{on:false}}),2,"radio","r1",{on:true});s=advance(s,3);return same(claims(s),["일정은 미확정","추후 안내 예정"])&&s.energyUsed===2});
 test("R09_change_channel_mid_program",()=>{let s=schedule(initial(),2,"radio","r1",{channel:"B"});s=advance(s,3);return same(claims(s),["구호품 지원 예정","지역 안내 방송"])});
 test("R10_battery_exhaustion_mid_program",()=>{let s=advance(initial({radio:{power:2}}),3);return count(s)===2&&s.energyUsed===2&&s.devices.r1.power===0});
 test("R11_shared_speaker_no_personal_receiver_needed",()=>{let s=advance(initial(),3);return count(s,"P")===3&&count(s,"N")===3&&count(s,"B")===0&&s.energyUsed===3&&view(s,"N").ownDevices.length===0});
 test("R12_headphone_only_owner",()=>{let s=advance(initial({radio:{output:"headphones"}}),3);return count(s,"P")===3&&count(s,"N")===0});
 test("R13_leave_room_mid_program",()=>{let s=schedule(initial(),2,"actor","N",{room:"far"});s=advance(s,3);return count(s,"N")===1&&count(s,"P")===3});
 test("R14_signal_loss_not_content_truth",()=>{let s=advance(initial({radio:{quality:"none"}}),3);return count(s)===0&&s.energyUsed===3});
 test("R15_partial_signal_only_received_segments",()=>{let s=advance(initial({radio:{quality:"partial"}}),3);return same(claims(s),["구호품 지원 예정","추후 안내 예정"])});
 test("R16_transmitter_down_despite_power",()=>{let s=advance(initial({transmitter:{A:false}}),3);return count(s)===0&&s.energyUsed===3});
 test("R17_rebroadcast_requires_listening_again",()=>{let s=initial({radio:{on:false}});s=schedule(s,5,"radio","r1",{on:true});s=advance(s,7);return count(s)===3&&s.actors.P.receipts.every(x=>x.at>=5)});
 test("R18_correction_only_received_by_current_listeners",()=>{let s=schedule(initial(),8,"actor","N",{awake:false});s=advance(s,8);return count(s)===7&&count(s,"N")===6&&claims(s).at(-1)==="앞서 안내한 지원 일정 변경"&&!claims(s,"N").includes("앞서 안내한 지원 일정 변경")});
 test("R19_rebroadcast_not_new_source_marker",()=>{let s=advance(initial(),7);return count(s)===6&&new Set(s.actors.P.receipts.map(x=>x.source)).size===1});
 test("R20_relay_only_content_held_and_no_direct_upgrade",()=>{let s=schedule(initial(),2,"actor","P",{awake:false});s=advance(s,3);s=relay(s,"N","P","receipt:N:m1:1","x"); // P was sleeping, no delivery
 if(count(s)!==1)return false;
 s=schedule(s,4,"actor","P",{awake:true});s=advance(s,4);
 s=relay(s,"N","P","receipt:N:m1:1","x");s=relay(s,"N","P","receipt:N:m1:1","x");
 return count(s)===2&&s.actors.P.receipts.at(-1).mode==="relay"&&s.actors.P.receipts.at(-1).claim==="일정은 미확정"&&s.actors.P.receipts.at(-1).via==="N"});
 test("R21_no_relay_of_unheard_content",()=>{let s=advance(initial({radio:{power:1}}),3);return same(s,relay(s,"N","P","receipt:N:m1:2","x"))});
 test("R22_no_hidden_broadcast_catalog_in_view",()=>{let a=initial({radio:{on:false}}),b=cp(a);b.broadcasts=[];b.transmitter.A=false;return same(view(advance(a,3),"P"),view(advance(b,3),"P"))});
 test("R23_read_old_receipts_free_no_new_information",()=>{let s=advance(initial(),3),old=save(s);view(s,"P");view(s,"P");return save(s)===old});
 test("R24_save_restore_mid_broadcast_and_split_turn",()=>{let a=advance(initial(),8),b=advance(restore(save(advance(initial(),2))),8);return same(a,b)});
 test("R25_terminal_stops_reception_and_power_use",()=>{let s=schedule(initial(),2,"terminal",null,{});s=advance(s,8);return s.now===2&&count(s)===1&&s.energyUsed===1&&same(s,advance(s,10))});
 test("R26_two_radios_same_fragment_no_duplicate_personal_receipt",()=>{let s=initial();s.devices.r2={...s.devices.r1,owner:"N"};s=advance(s,3);return count(s)===3&&count(s,"N")===3&&s.energyUsed===6});
 let combinations=0;
 test("R27_cross_product_awake_attention_power_channel_switch",()=>{
  for(const awake of [true,false])for(const attentive of [true,false])for(const power of [0,1,3])for(const channel of ["A","B"])for(const on of [true,false]){
   let s=initial({radio:{on,power,channel},actor:{id:"P",patch:{awake,attentive}}});s=advance(s,3);combinations++;
   const expected=awake&&attentive&&on?(channel==="A"?Math.min(power,3):power>=2?1:0):0;
   if(count(s)!==expected||s.energyUsed!==(on?Math.min(power,3):0)||s.devices.r1.power<0)return false;
  }return true;
 });
 return {research:"U121-reception-supplement",scope:"isolated synthetic fixed-tick broadcast fixture; no RF propagation, language model, product Core, actual device, hearing model, real disk or CI",checks:tests,passed:tests.filter(t=>t.pass).length,total:tests.length,combinations};
}
const report=lab();
console.log(JSON.stringify(report,null,2));
if(report.passed!==report.total)process.exitCode=1;
