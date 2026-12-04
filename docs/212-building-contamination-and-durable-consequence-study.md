# U219 — 건물·시설 피해, 화생방·환경 오염 및 지속 결과 권위

2026-12-04 KST · 기준 U218 `67027760513025c361a015a77a8ec2832ca642c9`. 사용자 추가 요구: 건물/시설의 화재·붕괴·파괴 및 핵·생물·화학 사건 이후 식수원/지역 오염. 생존 선택을 바꾸는 결과만 추상화한다. [연구 데이터](research-data/u219-building-and-contamination-consequence-contract-v0.1-2026-12-04.json) · [재현 runner](../experiments/u219-building-contamination-consequence-lab.mjs). 기존 U51/U158/U164/U214/U216/U218 및 D24~27/U21/P1 R6/P2-E 마지막/P3 보류 유지. U218 P2/시제품 CI 성공 확인. 원본 사건51/효과19·정본443·미정31/1119·미등록16 변경 없음.

## 1. 근거와 한계
- S1 [행정안전부 국민안전24](https://www.safekorea.go.kr/safekorea-kor/acts/nacts/action-guide.do?category=stateOfEmergency&menuSn=4) · 비상시 대피·화생방 구분, 구조물 피해 및 공지 · 2026-12-04 공개 HTML 확인.
- S2 [CDC](https://www.cdc.gov/infection-control/hcp/reopen-health-facilities/water-wind-damage.html) · 구조 안전, 오염, 설비 및 운영 재개 구분 · 2026-12-04 공개 HTML 확인.
- S3 [CDC](https://www.cdc.gov/radiation-emergencies/safety/food-drinking-water-medicine-safety.html) · 밀봉 내용물/외부 오염 구분, 식수 검사, 끓이기는 방사성 물질 제거 아님 · 2026-12-04 공개 HTML 확인.
- S4 [CDC](https://www.cdc.gov/drinking-water/causes/chemicals-that-can-contaminate-tap-water.html) · 화학적 식수 오염과 끓이기 한계 · 2026-12-04 공개 HTML 확인.
- S5 [CDC](https://www.cdc.gov/global-water-sanitation-hygiene/about/about-household-water-treatment.html) · 원천 상태 및 처리 방법의 적용 범위 · 2026-12-04 공개 HTML 확인.
실제 위험/피해량·시간·발생률·물질/전파 모델·장비 효능·실재 시설/수원 위험 지도·정수/제염 절차를 도출하지 않는다. 게임의 허구 consequence만 작성한다. 고정 세계 역사와 지역을 보존한다.

## 2. 상태 축 및 범위
| 층 | 최소 계약 |
| --- | --- |
| 공간 | 실제 지도는 위치/생활 기능 배경, 게임 내부는 추상 구획/연결. 기존 건물18/구역17 참조 |
| 구조 | 정상/손상/붕괴/파괴, 별도 평가 상태. 화재/침수 활성 원인 및 접근 제한 별개 |
| 물자 | 유한 수량·출처·내용물·외부 표면·밀봉·품질·사용 제한·개인 관측 구분 |
| 시설 | 공간 상태, 독립 공급 제한, 필요 서비스, 개별 기능 고장 별개 |
| 환경 | 방사성/생물학적/화학적/일반 환경 제한의 작성된 독립 원인. 지역/구획·수원·물 lot·식품 lot·물체 표면에 명시 적용 |
| 인물 | 실제 위치, 선택 가능한 이동/고립, 작성된 건강 결과와 과거 관측 구분 |
불이 꺼져도 구조/접근/물품 품질 자동 복구 없음. 붕괴/파괴는 평가만으로 일반 이용 불가. 인물 자동 사망/이동, 폐허에서 자동 생성 loot 없음. 접근 불가와 실제 소실은 다르다. 화염/연기 확산·건축 구조역학·정밀 재건 제외. 작은 복구/대피/실제 피해 결과는 P2-F 선정 및 P4/P5 인수.

## 3. 오염과 물자
기존 U51의 C/B/R/N 구별 및 U158 원천/보관 이력 원칙을 재사용. 가상 하천·저수지·우물·빗물·상수도 등은 원천 정의와 실제 자원, 시설 공급 및 lot으로 분리한다. 이미 보관한 밀봉 lot의 내용물과 용기 표면, 원천의 현재 제한을 구분하며 오염 확정/미평가/과거 확인·현재 평가를 혼동하지 않는다. 오염 여부/종류/제한은 명시된 가상 결과이며 원천 상태를 모든 다른 lot에 자동 전파하지 않는다. 독립 원인이 여러 개면 하나 해제해도 나머지 유지, 별도 평가가 완료되어야 선택 후보가 돌아온다. generic treatment는 상태 해제 권한 없음. 감염·피폭·외부 오염·건강 결과 분리. 직접 섭취/노출·질병·보호구 효과/정화·물질 전파 구현은 이번 범위 아님. 오염 실제 판정이나 안전 지침이 아닌 게임 내 합성 gate. 사용 불가 상태에서 위험 감수 선택 허용 여부와 결과는 별도 작성/승인 후 선정.

## 4. G04 지속 결과
정렬 canonical JSON fingerprint와 expected revision, 동일 ID/payload receipt 재사용, 다른 payload 충돌/신규 stale 거부. 합성 T04 두 source-region 각각 10g; 부분 작업 완료 후 화재로 중단, 원천 정보 불완전/출력 유지, 다른 인물 인계 후에도 재회수 금지. 명시적 접근/복구/재개, 공급 복원과 고장 수리 분리. 저장 재생은 고정 snapshot과 순서 있는 명령 log를 전부 비교; 인증/트랜잭션/동시성·실제 자원 비용 및 시간/권리 미검증. 출입 예시는 안전한 현실 대피 경로를 제공하지 않는 합성 graph.

## 5. 검증
실제 connector JS build/validate 41/41, 기존 사건 18개 typed lineage 및 source pin 8개. 화재/침수 중첩, 구조 손상과 평가, 고립/이동, 물자/인물 분리, EMP 원인별 복구, 오염/내용물/표면/식수원/정보, 중단 및 부분 output ID, replay/변조/중복/지역 binding. 원래 군사 맥락 context_only/deferred_content 유지. native CI는 작성 당시 미확인. G04 제한 연구 진전으로만 기록; 실제 P4/P5 권위/스키마·지역·의료·사람 검증 미완료. 다음 U220 G05 지원 범위/명시 보류, G06 지리와 권리, G07 환경·시나리오, R6 승인 별도. P2-E 마지막.
