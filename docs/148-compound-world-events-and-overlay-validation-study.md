# U161 — 복합 재난 관계 및 확률적 세계 사건의 제한 검증

2026-12-03 KST · 기준 main `54585e015e67fc092a268f8b36fb855a2b264698` · [U160 연구147](147-stochastic-macro-world-events-study.md) 후속. 사용자 요청: 계속 연구하되 추가 조사의 필요성을 판단한다. 기존 개념/기술 조사 전면 재개 대신 P1의 남은 공백에 한정한다. D27 보완 H, D26/D24/D25/U21 유지. 제품 개발 재개/실제 전쟁 예측·군사 사건 계수/장소·공격 모델을 확정하지 않는다.

## 1. 집중 조사 근거 (F → H)

- S01 [UNDRR/ISC Hazard Information Profiles 2025](https://www.undrr.org/publication/documents-and-publications/hazard-information-profiles-hips-2025-version), [개정 설명](https://www.undrr.org/event/heatwaves-cyber-threats-understanding-todays-hazards), [Hazard terminology](https://www.undrr.org/terminology/hazard). 공개 HTML 확인: 281개 위험/8유형 및 결합·유발·증폭 관계, 동시·연쇄·누적 발생을 고려하는 multi-hazard 개념. 전체 281개를 게임에 구현하거나 현실 확률로 사용하지 않음. 보고서 PDF 전문 검토 없음.
- S02 [ICRC Urban services during protracted armed conflict](https://www.icrc.org/en/document/urban-services-protracted-conflict-report) (2015-10-05 게시 소개) 및 [publication](https://www.icrc.org/en/publication/4249-urban-services-during-protracted-armed-conflict) (2017-10-02). 공개 HTML 소개: 직접 피해 외에 필수 생활 서비스의 장기적이고 누적적인 약화와 인도적 지원 필요. 게임의 시설 기능·소모/회복·관측 이력 분리를 뒷받침하는 정성적 근거. 실제 기반시설 취약성 분석, 피해 전파 예측, PDF 전문 분석 없음.
- S03 [FEMA IS-2901 Community Lifelines](https://training.fema.gov/programs/independent-study/courseoverview.aspx?code=IS-2901&lang=en), 과정 날짜 2025-08-05. 공개 과정 설명의 8개 lifeline 및 반복적 상태 재평가. 실제 운영/시설 의존망이나 대응 절차를 이식하지 않고 생활 기능별 상태 표현에 참고.
- S04 [SimPy Time and Scheduling](https://simpy.readthedocs.io/en/latest/topical_guides/time_and_scheduling.html). heap과 동일 시각 안정 이벤트 ID 처리. [연구81](81-world-state-event-and-reservation-study.md) 재사용; 그 순차 처리 자체로 동시 합성/공유 자원 정합성이 보장되지는 않음.
- S05 [Random123](https://random123.com/). key/counter 기반 무상태 난수 접근 개념. [연구92](92-deterministic-world-generation-and-run-persistence-survey.md) 재사용; 새 라이브러리 설치/원 논문 전문/품질 실험 없음.

공개 자료 확인일 2026-12-03. 사실과 게임 설계 가설을 구별한다. 위 자료는 실제 공격/무기 사용의 확률이나 군사적 표적·피해 지도의 근거가 아니다.

## 2. 복합 관계와 상태 축 (H)

Independent(별개), triggering(유발), amplifying(기존 상태에 따라 영향 변화), compound(복합), cumulative(누적), mitigating(완화), exclusive(상호배타). 마지막 3개 등은 구현을 위해 확장한 게임 분류이며 모든 명칭이 UNDRR의 정식 분류라는 의미 아님. 이벤트는 발생 사실과 그에 따른 가변 상태/개인 경험을 구별한다. 독립 사건이 같은 시각에 발생 가능. 공유 원인과 겹치는 영향은 origin/episode/effect key로 중복 적용하지 않는다. 일부 episode 종료가 남아 있는 독립 episode의 효과를 지우지 않는다.

세계 상태 후보: 행정/치안/인구/경제/에너지/통신/생활/의료/복구. 이 분류는 창작 설계이며 FEMA 8개 분류 그대로가 아니다. 구호·지원/정정·부분 복구 및 조용한 기간도 사건 또는 상태로 표현한다. 정부 전면 붕괴·전국 정전·약탈 등은 자동 필수 이정표가 아니다. 고정 연표는 명시된 시작/전개/종결만 보장하며 구체 시기·종결 사실은 P1-A에서 창작 확정. 계획, 실제 운영, 물자 지급 및 인물 수신을 구별한다.

## 3. 알고리즘 선정 H

| 후보 | 적용 | 판단 |
|---|---|---|
| 고정 작중 시간창 + keyed 조건부 추첨 | 외생 환경/생활 이벤트의 최소 참조 | 첫 검증 우선. 슬롯 경계 정밀도·성능·분포 보정 필요 |
| 시간 기반 hazard / 다음 발생 예약 | 긴 무사 기간의 효율적 처리 | 비교 후 채택. 상태/기간 변화와 예약 무효화 검증 필요 |
| 조건부 상태 전이 + 이벤트 큐 | 파생 사건·지속·회복·실제 지역 영향 | 기존 연구81/94/120/130 재사용 |
| 제약 검수 | 동시/배타/종결 경계 | 고정 사실 우선, 안정 정렬, 전역 제약을 개별 지역 생성과 분리 |

UI 턴당 주사위 금지. 초기 전역 계획 생성 또는 동등한 지연 생성 비교. 고정 연표, 외생 계획, 실제 이벤트 효과, 파생 결과, 개인 관측을 각각 관리한다. 조건부 상태/인과 관계가 플레이어 행동에 영향을 받으면 그 파생 사건은 외생 계획이 아니다. 신규 엔진 또는 라이브러리 도입은 보류.

## 4. 제한된 독립 실행

[실험 코드](../experiments/u161-world-event-overlay-study.mjs) · [결과](../experiments/u161-world-event-overlay-results.json). 실행은 연결 도구의 격리 JS 환경에서 함수 본문을 수행했다. Node CLI, 제품 테스트, CI는 별도 미실행. 재현 후보: `node experiments/u161-world-event-overlay-study.mjs`. 가상 영역 A/B, 가상 달력 warm/cold, 추상 시각 0~16의 고정 앵커와 1~15의 8개 슬롯, 정전/비/공급 지연만 사용한다. 무기/전쟁 발생 시간, 실제 지도/계절별 실제 위험 계수 없음. 단순 키 mixer/정수 문턱은 합성 실험 입력이며 통계적 품질·현실 확률·최종 밸런스가 아니다.

- 17/17 이름 붙인 단언 통과. 256 seed × 2 달력 = 512개 계획 비교.
- 합성 계획 사건수 최소 0, 최대 11; 무발생 8개. 별도 강제 무발생 fixture도 유효.
- 단발 전역 제약, 반복, 같은 시각, 중첩, 일부 종료 후 남은 장애, 종결 후 잔류 episode를 fixture로 검증.
- 512개에서 열거 순서 반전, 시간 분할, 저장/복원, 단발 전역 제약, 지역 projection 비교. 단, 영역 계획은 전역에서 생성 후 투영하는 기준안만 비교했으며 실제 지연 생성 알고리즘은 미구현.
- warm/cold 분포 차이는 인위적인 입력 문턱에 따른 실험값이며 기후/지역 현실의 근거가 아니다. 고정 앵커는 단순 상수 계약 확인이며 완성된 전쟁 연표의 해시 검증 아님.
- 정본 event effect transaction, 실제 시설/재고 변화, 연쇄 원인 중복, revision 기반 복구 예약, exclusive 통제 상태, 개인 관측, 대규모 성능, 교차 플랫폼 저장/재생은 검증하지 않았다. U160 M01~14 전체 완료 처리 금지.

## 5. 추가 연구 종료 판단 및 다음 작업

기존 U153 역사 근거, U156 민간 생존, U155 계절, U51 CBRN, U100/U111/U113/U114, U138 통합 계약 및 이번 5개 근거 묶음으로 개념적 토대는 충분하다. 문헌/OSS 조사 전면 확대보다 P1-A 단일 창작 역사 작성이 다음이다. 고정 앵커의 구체 사실·시각·종결 및 의존 관계를 명시하고, P1-B에서 발생/지속/회복/중첩 등 데이터 계약을 확장한 후 P1-C 통합 검증한다. 아직 확인되지 않은 계수와 역사 사실/한국의 구체 생활 변화는 해당 결정을 내릴 때 집중 확인. 제품·카탈로그·기존 연구 원본 유지. 신규 브랜치/PR/이슈 없음.

**후속 U162:** [P1-A1 단일 전쟁 논리 역사149](149-single-war-logical-history-study.md). 6개 고정 앵커, 시간축·기간은 미정. P1-A 전체 완료 아님.

**국지 사건 상세 설계(미승인):** [152 §6](152-world-event-generation-and-research-closure-study.md#6-국지-민간-사건-상세-규칙-작성안-2026-12-08) · [51 사건 규칙/게임 가중치/지속/잔류·복구 장부](research-data/detailed-civilian-event-rules-v0.1-2026-12-08.json). 8 슬롯, 2 민간 그룹/12 primary 유형, 60/30/10 심도, 명시 none·지원 없는 대상의 질량 보존, 6 환경 파생/8 context/8 실제 actor 결과 및 조건 전이. 실제 군사 위험 모델 아님. 8 복합 계약, 조건부 유한 구호 계획. 실제 fictional target/recipe/권리·승인 및 전체 실행 전. 기존 U21/P2-E/P3 유지.
