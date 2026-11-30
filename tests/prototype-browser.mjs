import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const port=4178,url='http://127.0.0.1:'+port+'/';
const server=spawn(process.execPath,[fileURLToPath(new URL('../prototype/server.mjs',import.meta.url))],{env:{...process.env,PORT:String(port)},stdio:['ignore','pipe','pipe']});
let browser;
const checks=[];
const check=(condition,name)=>{assert.ok(condition,name);checks.push(name)};
try {
  let ready=false;
  for(let i=0;i<100;i++){
    try{ready=(await fetch(url)).ok;if(ready)break}catch{}
    await new Promise(resolve=>setTimeout(resolve,100));
  }
  assert.ok(ready,'local prototype server');
  browser=await chromium.launch({headless:true});
  const page=await browser.newPage({viewport:{width:390,height:844}});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));page.on('dialog',dialog=>dialog.accept());
  const click=async name=>page.getByRole('button',{name}).click();
  const text=async value=>{await page.getByText(value,{exact:false}).first().waitFor()};
  const setTime=async n=>page.getByRole('spinbutton',{name:'대기·휴식 시간(분)'}).fill(String(n));
  const stay=async n=>{await setTime(n);await click('대기 · '+n+'분 예상')};
  await page.goto(url);await click('예시 가방 불러오기');await text('구매 100 / 100P');
  check(await page.getByRole('button',{name:'이 구성으로 시작'}).isEnabled(),'browser preset satisfies packing');
  await click('이 구성으로 시작');await text('집 · D1 18:00');
  check(await page.getByRole('button',{name:'담기',exact:true}).count()===0,'no purchase after start');
  await click('지도');await page.getByRole('img',{name:'알려진 장소와 연결의 개념 지도'}).waitFor();
  await click('정보');await text('역 앞 집결 예정');await text('집 · D1 18:00');
  check(true,'map and reports do not advance the clock');
  await click('장소·행동');await click(/^관리실 방향으로 이동/);await text('관리실 · D1 18:15');
  await stay(60);await click(/^물자 탐색/);await text('단열 매트 1개');
  await click('단열 매트 수납 검토');
  check(await page.getByRole('button',{name:'배치 확정 · 5분'}).isDisabled(),'unplaced new item cannot commit');
  const row=id=>page.locator('.item-row').filter({hasText:' · '+id+' · '});
  for(let i=1;i<=8;i++)await row('p-'+i).getByRole('button',{name:'들어두기'}).click();
  const positions=[[2,0],[3,0],[0,3],[1,3],[0,0],[0,2],[2,2],[3,2]];
  for(let i=0;i<positions.length;i++){
    await row('p-'+(i+1)).getByRole('button',{name:/^선택/}).click();
    const [x,y]=positions[i];await page.getByRole('button',{name:new RegExp('^'+(x+1)+'열 '+(y+1)+'행 ')}).click();
  }
  await page.locator('.item-row').filter({hasText:'단열 매트'}).getByRole('button',{name:/^선택/}).click();
  await page.getByRole('button',{name:/^5열 1행 /}).click();
  check(await page.getByRole('button',{name:'배치 확정 · 5분'}).isEnabled(),'manual rearrangement permits mat');
  await click('배치 확정 · 5분');await text('4.30 kg');await text('관리실 · D1 19:30');
  check(true,'committed field acquisition advances five minutes and adds weight');
  await page.reload();await click('저장된 회차 이어하기');await text('관리실 · D1 19:30');await text('4.30 kg');
  check(true,'browser reload restores committed run');
  await click(/^지원 체육관 방향으로 이동/);await text('지원 체육관 · D1 20:51');
  await stay(9);await click('대피 절차 선택 · 10분 예상');await text('대피를 마쳤습니다');
  check(true,'optional evacuation through actual browser controls');
  await click('새 회차 준비');await click('지원의 불확실성');await click('예시 가방 불러오기');await click('이 구성으로 시작');
  await click(/^관리실 방향으로 이동/);await stay(60);await click(/^지원 체육관 방향으로 이동/);await text('이동 중 · D1 19:40');
  check(await page.getByRole('button',{name:/^지나온 경로로 돌아가기/}).isVisible(),'mid-route interruption exposes retreat');
  await page.reload();await click('지원의 불확실성');await click('저장된 회차 이어하기');await click(/^지나온 경로로 돌아가기/);await text('관리실 · D1 20:05');
  check(true,'interrupted run restored and retreat costs time');
  await click('회차 포기');await text('회차를 종료했습니다');
  check(errors.length===0,'no uncaught browser errors');
  check(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'mobile viewport without horizontal overflow');
  console.log(JSON.stringify({version:'prototype-browser-v0.1',checkCount:checks.length,checks},null,2));
}finally{if(browser)await browser.close();server.kill()}
