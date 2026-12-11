import {createEngine} from '../src/simulation/core.mjs';
import * as api from './model.mjs';
function mountPrototype(root, scenarios, createEngine, api, storage) {
  const {publicScenario,packingStatus,placeDraft,nextAcquisitionId,createSession,actionOptions,gameClock}=api;
  let selectedScenario=0,spec,session,rows=[],selected=null,editing=null,mode='prepare',tab='place',minutes=60,notice='',last='',serial=1;
  const itemName=k=>spec.items[k]?.name??k, placeName=id=>spec.places[id]?.name??(id==='TRANSIT'?'이동 중':id);
  const kg=g=>(g/1000).toFixed(2)+' kg';
  const labels={inspect:'주변 확인',wait:'대기',rest:'휴식',setup:'보온 설치',search:'물자 탐색',radio:'방송 확인',consume:'물품 사용',aid:'처치품 사용',move:'이동',inspectEdge:'경로 확인',retreat:'후퇴',acquire:'수납',repack:'가방 정리',evacuate:'대피',abandon:'회차 포기'};
  const results={COMPLETED:'완료',FAILED:'실패',INTERRUPTED:'중단',INCOMPLETE:'미완료'};
  const reasons={FACILITY_UNAVAILABLE:'시설 이용 불가',ROUTE_BLOCKED:'경로 차단',DEAD:'생존 실패',HORIZON:'평가 시점 도달'};
  const endings={SURVIVED:['첫 고비를 넘겼습니다','아직 모든 것이 돌아온 것은 아닙니다. 남은 물품과 선택을 기록합니다.'],SURVIVED_IN_TRANSIT:['이동 중 첫 고비를 넘겼습니다','목적지에 도착한 것은 아닙니다.'],EVACUATED:['대피를 마쳤습니다','남은 사람들과 돌아갈 곳에 대한 불확실성은 여전합니다.'],DEAD:['더 이상 이어갈 수 없습니다','이번 회차의 상태와 판단 기록을 확인할 수 있습니다.'],ABANDONED:['회차를 종료했습니다','사망 결과와는 구분됩니다.']};
  function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined&&text!==null)n.textContent=String(text);if(cls)n.className=cls;return n}
  function add(parent,...children){for(const child of children)if(child)parent.append(child);return parent}
  function button(text,fn,disabled=false,cls=''){const b=el('button',text,cls);b.type='button';b.disabled=disabled;b.addEventListener('click',fn);return b}
  function card(title){const s=el('section',null,'card');s.append(el('h2',title));return s}
  function storageKey(){return 'survive-prototype-v1:'+spec.id}
  function stored(){try{return storage?.getItem(storageKey())??null}catch{return null}}
  function persist(){try{if(!storage)throw Error();storage.setItem(storageKey(),session.serialize());notice='이 기기에 저장했습니다.'}catch{notice='기기 저장에 실패했습니다. 현재 회차는 계속할 수 있지만 새로고침하면 잃을 수 있습니다.'}}
  function reset(index){selectedScenario=index;const cfg=scenarios[index].config;spec=publicScenario(cfg);session=createSession(createEngine(cfg));rows=[];selected=null;editing=null;mode='prepare';tab='place';notice='';last='';serial=1;render()}
  function preset(){rows=[['water',0,0],['water',1,2],['food',1,0],['food',4,3],['blanket',2,1],['radio',4,0],['light',5,1],['gloves',3,3]].map(([kind,x,y],i)=>({id:'p-'+(i+1),kind,x,y,charges:spec.items[kind].charges}));serial=9;selected=null;render()}
  function act(command,label){if(editing)return;try{const before=session.view(),r=session.apply(command),v=r.view;last=label+' — '+(results[r.result]??r.result)+' · '+(v.t-before.t)+'분'+(r.reason?' · '+(reasons[r.reason]??r.reason):'')+' · 건강 '+((v.body.H-before.body.H)/60).toFixed(2)+' / 온열 '+((v.body.T-before.body.T)/60).toFixed(2);persist();render();}catch(error){last='행동을 실행하지 못했습니다. 알려진 조건과 가방을 다시 확인하세요. ('+error.message+')';render()}}
  function beginEdit(kind=null){const v=session.view();editing={kind,rows:v.bag.map(x=>({...x}))};selected=null;if(kind){const id=nextAcquisitionId(v);editing.rows.push({id,kind,x:null,y:null,charges:spec.items[kind].charges});selected=id}tab='bag';render()}
  function confirmEdit(){const draft=editing;if(!draft||!packingStatus(spec,draft.rows).ok)return;const positions=draft.rows.map(({id,x,y})=>({id,x,y}));editing=null;selected=null;act(draft.kind?{type:'acquire',kinds:[draft.kind],positions}:{type:'repack',positions},draft.kind?itemName(draft.kind)+' 수납':'가방 정리')}
  function grid(parent,list,canEdit,preparation=false){
    const status=packingStatus(spec,list,preparation),g=el('div',null,'grid');g.style.gridTemplateColumns='repeat('+spec.bag.w+', minmax(0,1fr))';g.setAttribute('aria-label','가방 '+spec.bag.w+'열 '+spec.bag.h+'행');
    for(let y=0;y<spec.bag.h;y++)for(let x=0;x<spec.bag.w;x++){
      const id=status.cells.get(x+','+y),row=list.find(r=>r.id===id);
      const cell=button(row?itemName(row.kind):'·',()=>{
        if(selected){const next=placeDraft(spec,list,selected,x,y);if(next){if(preparation)rows=next;else editing.rows=next;selected=null;notice='배치했습니다.'}else notice='이 위치에는 배치할 수 없습니다.'}
        else if(row)selected=row.id;
        render();
      },!canEdit,'cell '+(row?'occupied '+row.kind:'')+(id&&id===selected?' selected':''));
      cell.setAttribute('aria-label',(x+1)+'열 '+(y+1)+'행 '+(row?itemName(row.kind):'빈칸'));g.append(cell)
    }
    add(parent,el('p',(preparation?'구매 '+status.cost+' / '+spec.budget+'P · ':'')+kg(status.grams)+' / '+kg(spec.bag.maxG)+' · '+status.area+' / '+(spec.bag.w*spec.bag.h)+'칸','meta'),g);
    if(canEdit)add(parent,el('p','물품을 선택한 다음 놓을 칸을 누르세요. 필요하면 편집 중 잠시 들어둘 수 있지만 중량과 구매액은 그대로입니다.','muted'));
    const listEl=el('div',null,'items');
    for(const r of list){const line=el('div',null,'item-row');const d=spec.items[r.kind];add(line,el('span',d.name+' · '+r.id+' · '+d.w+'×'+d.h+' · '+kg(d.g)+(d.charges?' · '+r.charges+'회':'')+(r.x===null?' · 배치 대기':'')));
      if(canEdit){add(line,button(selected===r.id?'선택됨':'선택',()=>{selected=r.id;render()},false,selected===r.id?'active':''),button('들어두기',()=>{const updated=list.map(v=>v.id===r.id?{...v,x:null,y:null}:v);if(preparation)rows=updated;else editing.rows=updated;selected=r.id;render()}));if(preparation)add(line,button('빼기',()=>{rows=rows.filter(v=>v.id!==r.id);if(selected===r.id)selected=null;render()}))}
      listEl.append(line)
    }
    parent.append(listEl);
    if(canEdit&&!status.ok)add(parent,el('p',status.errors.join(' · '),'warning'));
    return status
  }
  function renderPrep(){
    const s=card('불이 꺼진 동네 — 시작 준비');
    add(s,el('p','익숙한 동네의 전력이 끊겼습니다. 당신은 미리 준비한 물품으로 첫 하루를 넘길 방법을 정해야 합니다.'));
    const choices=el('div',null,'toolbar');scenarios.forEach((x,i)=>add(choices,button(x.title,()=>reset(i),false,i===selectedScenario?'active':'')));add(s,choices,el('p',scenarios[selectedScenario].brief,'muted'));
    if(stored())add(s,button('저장된 회차 이어하기',()=>{try{session.restore(stored());mode='play';tab='place';notice='저장한 상태를 복원했습니다.';render()}catch(e){notice='저장을 복원할 수 없습니다. 기존 데이터는 유지했습니다. '+e.message;render()}},false,'primary'));
    add(s,button('예시 가방 불러오기',preset),button('가방 비우기',()=>{rows=[];selected=null;render()}));
    root.append(s);
    const shop=card('준비 물품');const catalog=el('div',null,'catalog');
    for(const [kind,d] of Object.entries(spec.items)){const item=el('article',null,'product');add(item,el('strong',d.name),el('small',d.p+'P · '+kg(d.g)+' · '+d.w+'×'+d.h),el('small',d.description),button('담기',()=>{const id='p-'+serial++;rows.push({id,kind,x:null,y:null,charges:d.charges});selected=id;render()}));catalog.append(item)}shop.append(catalog);root.append(shop);
    const bag=card('생존가방'),status=grid(bag,rows,true,true);
    add(bag,button('이 구성으로 시작',()=>{if(stored()&&!window.confirm('저장된 회차를 새 회차로 교체하시겠습니까?'))return;try{session.start(rows);mode='play';tab='place';selected=null;last='준비를 확정했습니다. 이후 구매는 할 수 없습니다.';persist();render()}catch(e){notice='시작할 수 없습니다. '+e.message;render()}},!status.ok,'primary'));root.append(bag)
  }
  function renderStats(v){
    const s=el('section',null,'status');add(s,el('h2',placeName(v.location)+' · '+gameClock(v.t)),el('p',kg(v.weightG)+' · '+v.occupied+'칸 · '+(v.phase==='TERMINAL'?'회차 종료':(v.termination.deadline-v.t)+'분 뒤 평가'),'meta'));
    const bars=el('div',null,'stats');for(const [key,label] of [['H','건강'],['W','수분'],['N','영양'],['S','스태미나'],['T','온열']]){const wrap=el('div',null,'stat');const value=v.body[key]/60;add(wrap,el('span',label+' '+value.toFixed(1)));const bar=el('progress');bar.max=100;bar.value=value;bar.setAttribute('aria-label',label);wrap.append(bar);bars.append(wrap)}add(s,bars,el('p','가상 부상 단계 '+v.body.I+' · 온열은 실제 체온이 아닙니다.','muted'));root.append(s)
  }
  function showObservation(parent,v,node){
    const obs=node?.observation;
    if(!obs){add(parent,el('p','아직 현장 상태를 확인하지 않았습니다.','muted'));return}
    add(parent,el('p','마지막 상태 확인 '+gameClock(obs.at)+' · '+(obs.open?'운영 가능':'운영 중단')+' · '+(obs.access?'접근 가능':'접근 제한')+(obs.heat===null?'':obs.heat?' · 난방 작동':' · 난방 중단'),'meta'));
    if(obs.stock){const stock=Object.entries(obs.stock).filter(([,n])=>n>0).map(([k,n])=>itemName(k)+' '+n+'개').join(' · ');add(parent,el('p','재고 관측 '+gameClock(obs.stockAt)+' · '+(stock||'확인한 물품 없음')+' (현재 상태 보장 아님)','muted'))}
  }
  function renderPlace(v){
    const s=card('현재 상황');
    const scene=el('div',null,'scene');add(scene,el('span','가상 생활권 / 겨울','eyebrow'),el('h3',placeName(v.location)),el('p',v.transit?'진행하던 경로에서 멈췄습니다. 경과 시간은 돌아오지 않습니다.':'당신이 확인한 정보로 다음 행동을 결정합니다.'));s.append(scene);
    if(v.transit)add(s,el('p',placeName(v.transit.from)+' → '+placeName(v.transit.to)+' · '+v.transit.elapsed+' / '+v.transit.duration+'분 진행','warning'));else showObservation(s,v,v.geo.find(n=>n.id===v.location));
    const t=v.termination;if(t.kind==='evacuation')add(s,el('p','공개된 대피 기회: '+placeName(t.destination)+' · '+gameClock(t.opensAt)+'~'+gameClock(t.closesAt)+' · 놓쳐도 기간 생존 가능','meta'));
    const row=el('label','대기·휴식 시간 '),input=el('input'),durationButtons=[];
    input.type='number';input.min='1';input.max='720';input.step='1';input.value=minutes;input.setAttribute('aria-label','대기·휴식 시간(분)');
    input.addEventListener('input',()=>{const n=Number(input.value),valid=Number.isInteger(n)&&n>=1&&n<=720;if(valid)minutes=n;for(const {b,a} of durationButtons){b.disabled=!valid||Boolean(editing);b.textContent=a.label+' · '+(valid?n+'분 예상':'1~720분을 입력하세요')}});
    row.append(input);row.append(' 분');s.append(row);
    const actions=el('div',null,'actions');for(const a of actionOptions(spec,v,minutes)){
      const timed=['wait','rest'].includes(a.command.type);
      const b=button(a.label+' · '+a.estimate+'분 예상',()=>act(timed?{...a.command,minutes}:a.command,a.label),Boolean(editing),a.command.type==='evacuate'?'primary':'');
      if(timed)durationButtons.push({b,a});add(actions,b);
    }
    add(s,actions,el('p','예상 시간은 보유 정보와 현재 상태 기준입니다. 실제 차단·폐쇄·중단은 행동 결과에서 알 수 있습니다.','muted'));
    const obs=v.geo.find(n=>n.id===v.location)?.observation;
    if(!v.transit&&obs?.open!==false&&obs?.access!==false&&obs?.stock){const picks=el('div',null,'toolbar');for(const [k,n] of Object.entries(obs.stock))if(n>0&&spec.items[k])add(picks,button(itemName(k)+' 수납 검토',()=>beginEdit(k),Boolean(editing)));if(picks.childNodes.length)add(s,el('h3','마지막으로 관측한 물품'),picks)}
    root.append(s)
  }
  function renderMap(v){const s=card('알고 있는 지역');add(s,el('p','가상 연결 그래프입니다. 현실 GPS 또는 실제 시설 안전 정보가 아닙니다.','muted'));
    const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
    svg.setAttribute('viewBox','0 0 450 310');svg.setAttribute('role','img');svg.setAttribute('aria-label','알려진 장소와 연결의 개념 지도');svg.classList.add('schematic');
    const coords={H:[65,150],C:[165,60],M:[280,100],R:[160,250],G:[385,205]};
    const positions=new Map(v.geo.map((n,i)=>[n.id,coords[n.id]??[70+(i%4)*105,50+Math.floor(i/4)*70]]));
    function shape(tag,attributes,content){const node=document.createElementNS(ns,tag);for(const [k,value] of Object.entries(attributes))node.setAttribute(k,value);if(content!==undefined)node.textContent=content;return node}
    for(const edge of v.edges){const a=positions.get(edge.a),b=positions.get(edge.b);if(!a||!b)continue;const line=shape('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],class:edge.observation?.blocked?'edge-blocked':'edge-known'});svg.append(line)}
    for(const node of v.geo){const [x,y]=positions.get(node.id);svg.append(shape('circle',{cx:x,cy:y,r:20,class:node.id===v.location?'node-current':'node-known'}));svg.append(shape('text',{x,y:y+37,'text-anchor':'middle',class:'node-label'},placeName(node.id)))}
    s.append(svg);
    for(const n of v.geo){const node=el('article',null,'map-node');add(node,el('strong',placeName(n.id)+(n.id===v.location?' · 현재 위치':'')));showObservation(node,v,n);s.append(node)}
    const list=el('div',null,'items');for(const e of v.edges){const line=el('p',placeName(e.a)+' ↔ '+placeName(e.b)+' · 기준 '+e.minutes+'분 · '+(e.observation?(e.observation.blocked?'차단':'통과 가능')+' ('+gameClock(e.observation.at)+')':'현재 상태 미확인'));list.append(line)}add(s,el('h3','알려진 연결'),list);root.append(s)}
  function renderReports(v){const s=card('정보 기록');for(const r of v.reports){const a=el('article',null,'report');add(a,el('p',r.text??r.id),el('small','출처 '+(r.source??'미상')+' · 보고 '+gameClock(r.at)+' · 입수 '+gameClock(r.receivedAt??0)+(r.channel?' · 전달 '+(r.channel==='radio'?'방송':placeName(r.channel)):'')));s.append(a)}add(s,el('p','다시 읽는 데 게임 시간은 들지 않습니다. 보고는 현재 상태를 보장하지 않습니다.','muted'));root.append(s)}
  function renderBag(v){const s=card(editing?(editing.kind?'새 물품 수납 검토':'가방 재정리'):'현재 가방');const status=grid(s,editing?editing.rows:v.bag,Boolean(editing));
    if(editing){add(s,el('p','현재 실제 휴대 '+kg(v.weightG)+' / 배치 확정 후 예상 '+kg(status.grams)+' · 확정 5분','meta'),button('배치 확정 · 5분',confirmEdit,!status.ok,'primary'),button('편집 취소',()=>{editing=null;selected=null;render()}))}
    else if(!v.transit&&v.phase==='ACTIVE')add(s,button('가방 재정리',()=>beginEdit()));
    root.append(s)
  }
  function renderHistory(v){const s=card('행동 기록');if(!v.history.length)add(s,el('p','아직 실행한 행동이 없습니다.','muted'));for(const h of [...v.history].reverse()){add(s,el('p',gameClock(h.start)+' → '+gameClock(h.end)+' · '+(labels[h.type]??h.type)+' · '+(results[h.result]??h.result)+(h.reason?' · '+(reasons[h.reason]??h.reason):''),'history-row'))}root.append(s)}
  function renderPlay(){const v=session.view();renderStats(v);if(last)add(root,el('p',last,'notice'));
    if(v.phase==='TERMINAL'){const s=card(endings[v.outcome]?.[0]??'회차 종료');add(s,el('p',endings[v.outcome]?.[1]??''),el('p','경과 '+v.t+'분 · '+placeName(v.location)+' · 남은 물품 '+v.bag.length+'개','meta'),button('새 회차 준비',()=>reset(selectedScenario),false,'primary'));root.append(s);renderBag(v);renderReports(v);renderHistory(v);return}
    const nav=el('nav',null,'tabs');for(const [id,name] of [['place','장소·행동'],['map','지도'],['bag','가방'],['reports','정보'],['history','기록']])add(nav,button(name,()=>{tab=id;render()},Boolean(editing)&&id!=='bag',tab===id?'active':''));root.append(nav);
    if(tab==='place')renderPlace(v);if(tab==='map')renderMap(v);if(tab==='bag')renderBag(v);if(tab==='reports')renderReports(v);if(tab==='history')renderHistory(v);
    if(!editing)add(root,button('회차 포기',()=>{if(window.confirm('현재 회차를 포기하시겠습니까?'))act({type:'abandon'},'회차 포기')},false,'quiet'))
  }
  function render(){root.replaceChildren();const header=el('header');add(header,el('p',"'Til When?' 시뮬레이션 / v0.1",'eyebrow'),el('h1','불이 꺼진 동네'),el('p','가상 시나리오 · 턴제 규칙 시제품 · 실제 재난 안내가 아닙니다.','muted'));root.append(header);if(notice){const n=el('p',notice,'notice');n.setAttribute('role','status');root.append(n)}if(mode==='prepare')renderPrep();else renderPlay()}
  reset(0)
}
const root=document.querySelector('#app');
try {
  const load=async path=>{const response=await fetch(path);if(!response.ok)throw Error('시나리오를 읽지 못했습니다.');return response.json()};
  const scenarios=[{title:'첫 하루',brief:'겨울 정전. 선택적 대피와 24시간 생존을 비교합니다.',config:await load('../scenarios/winter-evacuation-demo.json')},{title:'지원의 불확실성',brief:'교통·지원·환경이 달라질 수 있습니다. 현장 확인 후 계획을 수정하세요.',config:await load('../scenarios/winter-disruption-demo.json')}];
  let storage;try{storage=window.localStorage}catch{storage=null}
  mountPrototype(root,scenarios,createEngine,api,storage);
} catch(error){root.textContent='시제품을 실행할 수 없습니다. '+error.message;}
