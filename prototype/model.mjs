export function publicScenario(config) {
  const ids = [...new Set([config.start, ...config.known])];
  const names = {H:'집',C:'편의점',M:'관리실',G:'지원 체육관',R:'역 앞'};
  const itemNames = {water:'물',food:'식량',blanket:'보온담요',radio:'라디오',light:'손전등',gloves:'작업장갑',mat:'단열 매트',aid:'처치품'};
  // 단위 관례 (docs/10 §3): 내부값 0..6000, 표시값 = 내부값/60. 아래 설명문의
  // '+30/+28/+6/+4'는 표시 단위다. 물 W+1800(내부) = +30(표시), 식량 N+1680(내부) = +28(표시).
  // 장갑은 보온 앙상블 구성원(손 슬롯)이며 단독 보너스가 없다 — 설치 장비가 아니므로
  // thermal 필드를 갖지 않는다. 처치품(aid)은 역학 실험용으로, RC2에서는 held(aid-kit.basic)다.
  const descriptions = {water:'수분 +30',food:'영양 +28',blanket:'보온 설치 시 +6/시간',radio:'방송 확인 2회',light:'어두운 장소 탐색 2회',gloves:'보온 앙상블 구성(손 슬롯)·단독 보너스 없음',mat:'보온 설치 시 +4/시간',aid:'가상 경상 해소(역학 실험용·RC2 held)'};
  return {id:config.id,budget:config.budget,bag:{...config.bag},items:Object.fromEntries(Object.entries(config.items).map(([id,d])=>[id,{name:itemNames[id]??id,description:descriptions[id]??'',p:d.p,g:d.g,w:d.w,h:d.h,tool:d.tool??null,charges:d.charges??0,consumable:Boolean(d.effect),thermal:Boolean(d.thermal),ensemble:Boolean(d.ensemble),treat:d.treat??0}])),
    places:Object.fromEntries(ids.map(id=>{const p=config.places[id];return [id,{name:names[id]??id,rest:p.rest===true,restWhenOpen:p.restWhenOpen===true,setup:p.setup===true,dark:p.dark===true,distribution:p.distribution===true}]}))};
}

export function packingStatus(spec, rows, preparation=false) {
  let cost=0,grams=spec.bag.g,area=0,held=0;const cells=new Map(),ids=new Set(),errors=[];
  for(const row of rows){
    const d=spec.items[row.kind];if(!d||ids.has(row.id)){errors.push('물품 식별 오류');continue}
    ids.add(row.id);cost+=d.p;grams+=d.g;area+=d.w*d.h;
    if(row.x===null&&row.y===null){held++;continue}
    if(!Number.isInteger(row.x)||!Number.isInteger(row.y)||row.x<0||row.y<0||row.x+d.w>spec.bag.w||row.y+d.h>spec.bag.h){errors.push('가방 경계 초과');continue}
    for(let y=row.y;y<row.y+d.h;y++)for(let x=row.x;x<row.x+d.w;x++){const key=x+','+y;if(cells.has(key))errors.push('물품 겹침');cells.set(key,row.id)}
  }
  const geometryOK=errors.length===0;
  if(held)errors.push('아직 놓지 않은 물품 '+held+'개');
  if(grams>spec.bag.maxG)errors.push('최대 중량 초과');
  if(preparation&&cost>spec.budget)errors.push('준비 예산 초과');
  return {ok:errors.length===0,geometryOK,errors:[...new Set(errors)],cost,grams,area,held,cells};
}

export function placeDraft(spec,rows,id,x,y){
  if(!rows.some(r=>r.id===id))return null;
  const next=rows.map(r=>r.id===id?{...r,x,y}:r);
  return packingStatus(spec,next).geometryOK?next:null;
}

export function nextAcquisitionId(view){
  let n=0;const ids=new Set(view.bag.map(x=>x.id));
  let id='acq:'+view.history.length+':'+n;
  while(ids.has(id))id='acq:'+view.history.length+':'+ ++n;
  return id;
}

export function moveEstimate(view,edge){
  return Math.max(1,Math.ceil(edge.minutes*(100000+12*view.weightG)*(view.body.S<1500?125:100)*(100+15*view.body.I)/(142000*10000)));
}

export function createSession(engine){
  let state=null;
  return Object.freeze({
    start(rows){if(state)throw Error('이미 시작된 회차입니다.');state=engine.prepare(rows.map(r=>[r.id,r.kind,r.x,r.y]));return engine.view(state)},
    restore(raw){if(state)throw Error('이미 시작된 회차입니다.');const restored=engine.restore(raw);state=restored;return engine.view(state)},
    view(){return state?engine.view(state):null},
    apply(command){if(!state)throw Error('먼저 준비를 확정하세요.');const result=engine.dispatch(state,command);state=result.state;return {result:result.result,reason:result.reason??null,view:engine.view(state)}},
    serialize(){if(!state)throw Error('저장할 회차가 없습니다.');return engine.save(state)}
  });
}

export function actionOptions(spec,view,minutes=60){
  if(view.phase!=='ACTIVE')return [];
  const out=[];const add=(label,command,estimate)=>out.push({label,command,estimate});
  if(view.transit){if(view.transit.interrupted&&!view.transit.returning)add('지나온 경로로 돌아가기',{type:'retreat'},view.transit.elapsed);return out}
  const p=spec.places[view.location]??{},obs=view.geo.find(n=>n.id===view.location)?.observation;
  const available=obs?.open!==false&&obs?.access!==false;
  add('주변과 안내 확인',{type:'inspect'},10);
  add('대기',{type:'wait',minutes},minutes);
  if(available&&(p.rest||p.restWhenOpen&&obs?.open===true))add('휴식',{type:'rest',minutes},minutes);
  if(available&&p.setup&&view.bag.some(x=>spec.items[x.kind].thermal))add('보온 장비 설치',{type:'setup'},30);
  const light=view.bag.find(x=>spec.items[x.kind].tool==='light'&&x.charges>0);
  if(available&&(!p.dark||light))add('물자 탐색',{type:'search',...(p.dark?{id:light.id}:{})},10);
  for(const item of view.bag){
    const d=spec.items[item.kind];
    if(d.tool==='radio'&&item.charges>0)add('방송 확인 ('+item.id+')',{type:'radio',id:item.id},10);
    if(d.consumable)add(d.name+' 사용 ('+item.id+')',{type:'consume',ids:[item.id]},5);
    if(d.treat===1&&view.body.I===1)add('처치품 사용',{type:'aid',id:item.id},10);
  }
  for(const edge of view.edges.filter(e=>e.a===view.location||e.b===view.location)){
    const to=edge.a===view.location?edge.b:edge.a,name=spec.places[to]?.name??to;
    if(!edge.observation?.blocked)add(name+' 방향으로 이동',{type:'move',edge:edge.id},moveEstimate(view,edge));
    add(name+' 방향 경로 확인',{type:'inspectEdge',edge:edge.id},5);
  }
  const t=view.termination;
  if(t?.kind==='evacuation'&&view.location===t.destination&&available&&view.t>=t.opensAt&&view.t+t.actionMinutes<=t.closesAt)add('대피 절차 선택',{type:'evacuate'},t.actionMinutes);
  return out;
}

export function gameClock(t){
  const total=1080+t,day=Math.floor(total/1440)+1,m=total%1440;
  return 'D'+day+' '+String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
}
