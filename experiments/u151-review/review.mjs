const byId=id=>document.getElementById(id);
const image=byId('scene-image'),audio=byId('signal');
const soundToggle=byId('sound-enabled'),play=byId('play-sound'),stop=byId('stop-sound');
const audioStatus=byId('audio-status');
let scene;
function setAudioStopped(message=soundToggle.checked?'소리 사용 · 재생 대기':'소리 꺼짐'){
 audio.pause();audio.currentTime=0;stop.disabled=true;audioStatus.textContent=message;
}
soundToggle.addEventListener('change',()=>{play.disabled=!soundToggle.checked;setAudioStopped();});
play.addEventListener('click',async()=>{
 if(!soundToggle.checked)return;
 setAudioStopped();
 try{await audio.play();audioStatus.textContent='확인음 재생 중 · 상태 변화 없음';stop.disabled=false;}
 catch{audioStatus.textContent='소리를 재생할 수 없습니다. 표시된 글은 그대로 읽을 수 있습니다.';stop.disabled=true;}
});
stop.addEventListener('click',()=>setAudioStopped());
audio.addEventListener('ended',()=>setAudioStopped('재생 완료 · 상태 변화 없음'));
byId('volume').addEventListener('input',event=>{
 audio.volume=Number(event.target.value);byId('volume-value').value=Math.round(audio.volume*100)+'%';
});
audio.volume=.25;
document.addEventListener('visibilitychange',()=>{if(document.hidden)setAudioStopped();});
const orders=['abc','bca','cab','acb','cba','bac'];
const requestedOrder=new URL(location.href).searchParams.get('order')?.toLowerCase();
const order=orders.includes(requestedOrder)?requestedOrder:'abc';
const error=message=>{byId('load-error').hidden=false;byId('load-error').textContent=message;};
function choose(id){
 const variant=scene.variants.find(v=>v.id===id);
 if(!variant)return;
 setAudioStopped();
 for(const button of byId('variant-controls').children)button.setAttribute('aria-pressed',String(button.dataset.variant===id));
 image.src='./'+variant.file;
 image.alt=scene.participant.imageAlt;
 byId('variant-label').textContent='시안 '+id.toUpperCase();
 byId('scene').dataset.variant=id;
 byId('scene').setAttribute('aria-busy','true');
}
image.addEventListener('load',()=>byId('scene').setAttribute('aria-busy','false'));
image.addEventListener('error',()=>{byId('scene').setAttribute('aria-busy','false');error('장면 이미지를 불러오지 못했습니다. 진행 전에 이미지 파일과 실행 경로를 확인해 주세요.');});
try{
 const response=await fetch('./scene.json');
 if(!response.ok)throw Error('scene response '+response.status);
 scene=await response.json();
 if(scene.scene.id!=='ART02-ENV01-S1-u151-v1'||scene.variants.map(v=>v.id).join('')!=='abc')throw Error('unexpected scene version');
 const participant=scene.participant;
 for(const [id,value] of Object.entries({location:participant.locationLabel,clock:participant.clockLabel,thought:participant.subjective.text,'scene-title':participant.title,'report-text':participant.report.text,'report-status':participant.report.currentStatus,'reading-note':participant.readingNote,'sound-caption':participant.soundCaption}))byId(id).textContent=value;
 for(const fact of participant.facts){
  const li=document.createElement('li'),p=document.createElement('p'),source=document.createElement('div'),label=document.createElement('span'),time=document.createElement('time');
  li.dataset.fact=fact.id;p.textContent=fact.text;source.className='fact-source';label.textContent=fact.source;time.textContent=fact.observedAt;time.dateTime=fact.observedAt;source.append(label,time);li.append(p,source);byId('fact-list').append(li);
 }
 const report=participant.report;
 for(const [label,value] of [['전달자',report.source],['원문 출처',report.attributedOriginalSource],['전해진 원문 시각',report.claimedOriginalTime],['내가 들은 시각',report.receivedAt]]){
  const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=value;byId('source-times').append(dt,dd);
 }
 for(const id of order){
  const button=document.createElement('button');button.className='variant-button';button.dataset.variant=id;button.textContent='시안 '+id.toUpperCase();button.setAttribute('aria-pressed','false');button.addEventListener('click',()=>choose(id));byId('variant-controls').append(button);
 }
 byId('order-display').textContent='이번 화면의 시안 순서: '+order.toUpperCase().split('').join(' → ')+'. 처음 보는 시안의 이해 과제는 한 번만 진행합니다.';
 byId('style-key').textContent=scene.variants.map(v=>v.label).join(' / ')+'. 스타일 이름은 최초 응답 후 확인합니다.';
 choose(order[0]);
}catch(e){byId('scene').setAttribute('aria-busy','false');error('비교 자료를 불러오지 못했습니다. 안내된 로컬 서버로 실행해 주세요.');console.error(e);}
