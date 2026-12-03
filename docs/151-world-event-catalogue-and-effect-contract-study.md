# U164 — P1-B1: 세계 사건 카탈로그 및 권위 효과 계약

2026-12-03 KST · 기준 main `53826cb3b3d7fa0836556eb546f412a5808eab84` · [U160 연구147](147-stochastic-macro-world-events-study.md), [U161 연구148](148-compound-world-events-and-overlay-validation-study.md), [U163 연구150](150-reigns-decision-density-and-world-time-study.md). P1-B의 1차 추상화·데이터·제한 검증. 기존 단일 고정 역사/56일 시간축은 검토용 초안이며 확정하지 않는다. D26/D24/D25/D18/U21 유지. 실제 전쟁 계획·무기 모델·실재 시설 위험 지도/계수/배치가 아닌 민간 생존 게임용 모델.

## 1. 근거와 카탈로그 분류

2026-12-03 공개 HTML 재확인:
- [UNDRR/ISC 2025 기술보고서 소개](https://www.undrr.org/publication/documents-and-publications/hazard-definition-and-classification-review-technical-report) 및 [HIPs 2025 소개](https://www.undrr.org/publication/documents-and-publications/hazard-information-profiles-hips-2025-version): 281종 위험/8유형, 위험 군집에 신규 위험 추가 및 multi-hazard 맥락.
- [UNDRR Hazard 용어](https://www.undrr.org/terminology/hazard): 여러 위험의 동시·연쇄·누적 발생 및 상호 영향 고려.
- [ICRC 장기 도시 분쟁 서비스 연구 소개](https://www.icrc.org/en/document/urban-services-protracted-conflict-report), 2015-10-05: 직접 피해에 더하여 필수 생활 서비스의 점진적·누적적 악화.
공개 소개 및 정의만 확인. 연결 PDF 전문 분석·실제 위험률/공격 통계/시설 지도 추출 없음. 아래 8개 분류는 우연히 같은 개수인 **우리 게임용 창작 분류**로 UNDRR 8유형과 일대일 대응하지 않는다.

| 분류 | 정의 수 | 후보 |
|---|---:|---|
| CON 군사 관련 창작 사건 | 7 | 항공폭격 관련 가상 사건·포격 관련 가상 사건·지상군 출현 관련 가상 사건·핵 관련 가상 재난·생물학 관련 가상 위기·화학 관련 가상 위기·EMP 관련 가상 장애 |
| ENV 자연·기상 | 7 | 강우·호우·강설·폭설·고온·폭염·저온·한파·강풍·태풍성 기상·건조 지속·지진 관련 가상 자연 사건 |
| PHY 물리적 사건 | 6 | 화재·침수·구조 손상·붕괴·통행 장애·차량 손상·물자 품질 악화·사용 불가 |
| SVC 기반시설·서비스 | 8 | 전력 서비스 중단·제한·급수 서비스 중단·제한·통신 서비스 중단·제한·운송 서비스 중단·제한·냉난방 기능 중단·제한·위생 서비스 중단·제한·생활물자 공급 지연·중단·의료 서비스 중단·제한 |
| SOC 사회·인구 | 7 | 지역 이탈·피란·지역 유입·피란민 도착·주민 협력·공동 대응·협박·약탈 관련 손실·집단 갈등·가구·동행자 분리·가구·동행자 재회 |
| HLT 보건·환경 평가 | 5 | 환경 위험 평가 변경·환경·위생상 이용 보류·지역 보건·돌봄 수요 증가·질환 관련 가상 보건 사건·생활 위생 상태 악화 |
| GOV 행정·통제 | 4 | 가상 지역 통제 상태 변경·지역·시설 이용 제한·지역 행정 기능 변화·대피·거처 이용 조건 변경 |
| REC 지원·복구 | 7 | 구호·지원 계획 등록·구호 물자 실제 도착·구호 물자 실제 배분·시설·서비스 일부 복구·접근·이용 제한 해제·보류 대상 별도 평가·해제·지원 계획 지연·취소 |

총 51종, 19개 재사용 효과 계약. [기계판독 카탈로그](research-data/world-event-catalogue-v0.1-2026-12-03.json). 사건별 정의와 실제 episode, 실제 효과, 개인 관측, 표현 카드를 분리. 새 아이템·시설 카탈로그 정의를 만들거나 기존 미정 규칙을 완료 처리하지 않는다.

## 2. 발생 원인의 책임

| origin | 후보 수 | 규칙 |
|---|---:|---|
| authored_context | 7 | 전쟁 관련 가상의 배경 사건. 직접 상태 쓰기 없음. 군사 사건은 작성한 가상 세계 사실로만 존재하고 실재 지역/날씨 기반의 공격 확률, 전력/전술/무기/영향 계산 없음 |
| environment_schedule | 7 | 세계 seed와 가상 달력·환경 입력에 의해 결정될 후보. 일반 환경 사건의 계수·분포는 후속; 실제 지진/기상 예측 아님 |
| state_transition | 29 | 별도 명시 사건이나 현재 권위 상태에 의해 발생하는 전이. 이미 발생한 원인에 재차 독립 추첨 금지 |
| actor_result | 8 | 실제 NPC/플레이어 행동의 결과. 외생 계획에서 미리 확정하거나 해당 행위를 반복 클릭하게 강제하지 않음 |

고정 W01~W06은 이 가변 카탈로그 밖에 둔다. 새로운 조직적 전쟁의 시작/종결은 overlay가 수정하지 못한다. 군사 관련 7개 label은 직접 타격/손실/피해 확률·작동을 정의하지 않고, 실제 민간 상태의 변경은 명시된 별도 권위 효과 계약이 처리한다. 가상 군사 맥락의 반복/지속/빈도/배치 및 복합 사건 구성은 작성 검수 대상이며 미정(null). 모든 독립 환경 후보 역시 미정(null). 상태 전이 및 행동 결과의 확률 null은 독립 추첨 대상 아님을 rateStatus로 구별한다. 숫자 0으로 변환하거나 임의 fallback 사용 금지.

## 3. 사건·영향·표현의 상태 계약

EventDefinition: 안정 ID/판본, 분류, origin, scope(가상 권역/지역/장소/서비스/자산/집단), phase, lifecycle, guard, 효과 계약, rateStatus·반복/발생/지속 정책, 실행 상태.
EventInstance: instanceId, definitionVersion, authorizedOccurrenceId, scopeId, rootId/causeRefs, start/end/현재 status, effectRefs, planRef, revision.
EffectReceipt: source/원인 ID, effectRef, targetRef, target revision, 실제 확정 여부 및 장부/저널 참조. 동일 요청 키의 다른 payload는 충돌로 거절해야 함(이번 toy에서는 key 중복 무효과만 검증, fingerprint는 P1-C).
Report/Receipt: 발행, 송신, 개인 수신, 정정. 공식/비공식 주장과 실제 세계 사실은 다름. [연구103](103-conditional-channel-reception-and-personal-knowledge-study.md) 및 Reigns [연구150](150-reigns-decision-density-and-world-time-study.md)의 개인별 관측에서 카드 후보를 도출. 카드 재열람·누락·쿨다운으로 실제 사건을 생성/취소하지 않는다.

| 효과 계약 | 주요 경계 |
|---|---|
| context_only | 창작 배경 기록만, 직접 상태 쓰기 없음. 별도 명시 승인된 민간 상태 전이 필요. |
| weather_episode | 가상 기상 episode 등록/종료; 민간 결과는 노출·기능·환경 규칙이 판정. |
| hazard_episode | 가상 환경 episode 등록; 건강/자산에 자동 피해 적용 금지. |
| asset_condition | 현재 revision 및 기존 U148 자산/품질/원천 계약을 통한 명시 상태 전이. |
| access_constraint | 스코프와 원인별 접근 조건; 다른 원인에 의한 제한을 지우지 않음. |
| service_constraint | 가상 기능별 원인·수용량 및 실제 가용 모드 재평가; 전역 가동률 아님. |
| population_transfer | 원래 위치/이동 중/도착 사이 동일 ID 또는 cohort 예산 이전; 인구 자동 생성 금지. |
| social_episode | 실제 참여자·관계·동의·관측 및 상호작용 이력. |
| asset_transfer | 권위 원천·소유·위치·실제 손실/이전; 약탈 서사만으로 자동 지급/삭제 금지. |
| assessment | 평가 사실/보고/이용 결정 분리; 평가 자체가 건강 상태를 초기화하지 않음. |
| use_hold | 특정 대상의 사용 보류와 실제 잔량 분리; 해제는 재고 증가 아님. |
| health_burden | 작성된 보건/돌봄 수요·개인 상태/의료 서비스 분리; 실제 전염률/의학 계수 없음. |
| exclusive_control | 같은 가상 영역과 상태 축에 한 권위 값; 동시 충돌은 명시 resolver 미정 시 보류. |
| admin_mode | 국지 행정 기능 변경; 거시 고정 국가 사실은 불변. |
| support_plan | 계획/예정 장부만 등록; 실제 자원 생성 없음. |
| stock_transfer | 명시 유한 source에서 목적지/수령자로 이동. 원천 차감과 인수 원자적. |
| repair | 대상 revision/원천/활성 원인 및 완료 확인; 실제 기능 재평가, 과거 손실 유지. |
| release | 정확한 제한/보류 episode 및 현재 조건에 따른 부분 해제. |
| plan_update | 지원 계획 변경·취소. 이미 전달된 자산·이미 받은 보고에 소급 효과 없음. |

scope의 가상 권역은 공격/위험 지도가 아니다. 실제 지리 자료는 지역 생활 기능 및 배경 형상 입력만. 자연·환경의 지역/계절 가변 조건은 P2에서 별도 정의하고, 민간 서비스·재고·노출의 현재 상태에 연결한다. 유한 원천·자산/서비스·사람·관측 권위는 [연구120](120-canonical-world-interface-and-transition-contract.md), [연구130](130-incident-loss-recovery-and-lineage-study.md), [연구54](54-cbrn-environmental-hazards-and-outbreak-response-study.md) 등을 재사용한다.

## 4. 중첩, 지속, 회복과 정보

- 0회·단발·반복·동시·중첩을 허용하는 계약을 유지. 서로 양립하는 사건은 별도 episode. 같은 대상에 여러 제한이 있으면 각 원인 종료를 구분한다. 발생 사실의 종료가 기존 물리 손상·재고 손실을 복원하지 않는다.
- 같은 시각 효과는 정본 snapshot/의존성/검증 순서에 의해 적용. 동일 효과 키의 반복을 차감하지 않음. 다른 원인이 같은 대상을 변경한 경우 효과 중복 여부는 실제 원천·대상 revision과 장부 검수에서 확인.
- 배타 상태는 한 영역/한 상태 축에 단일 값. 동시 상충 제안은 명시 resolver 없이 단순 덮어쓰기 하지 않는다. 순서/공정성 및 batch 검증은 P1-C.
- 구호 예정/운송/실제 인수/분배의 유한 원천·권리·현재 상태를 확인. 계획 취소는 이미 인도된 물건을 삭제하지 않음. 부분 복구·재중단은 현재 revision으로 재검증.
- 환경/건강 위험의 실제 확인·공식 평가·이용 제한/해제·개인별 증상을 별도로 보존. 오염/질환 확산·무기 영향의 실제 계산 없음. 종결 이후에도 잔류 상태·일반 사건/회복은 존재한다.

## 5. 실행 및 범위

[검증 함수](../experiments/u164-world-event-catalogue-audit.mjs) · [결과](../experiments/u164-world-event-catalogue-results.json). 연결 도구 격리 JS에서 실제 함수 본문 수행, 30/30 이름 붙인 단언 통과. 51개 정의/19개 효과 참조 및 분류·origin·미정 상태 대조. 가상의 서비스 원인 2개/손상 토큰/지원 토큰 5개/정보 1건을 통해 중첩 종료, 동일 효과 중복, 잔류 손상, stale 복구, 실제 인수/분배 및 취소, 개인 수신, 고정 사실 쓰기 거절 등을 작은 참조 함수로 검증. 실제 시설·NPC·군사·기상·인체·제품 런타임이 아님. 배타 상태 순차 단일 값만 확인했으며 동시 충돌 resolver 미구현. 복구 토큰 소모/예약, 실제 episode 시간 스케줄러, 권위 동일 payload 확인, 파생 사건 DAG/지연, 관측 송신·정정, 성능/교차 플랫폼/CLI/CI/실제 사람 플레이 미검증. U160 M01~14와 T00 전부 완료 처리하지 않는다.

## 6. 후속 연구

P1-B1 사건 카탈로그와 효과 계약의 후보를 작성했다. P1-B2에서 생성 정책 데이터와 실제 상태/조건 표의 범위를 좁히고, 무발생과 미작성/불가능·동시/배타·원인 이력·지속/회복을 통합하는 가상 일반 환경/생활 사건의 제한 실행을 설계한다. 군사 맥락은 작성형 가상 상태로만 취급. P1-C에서는 기존 WAR-KR-01 고정 역사, U161 overlay, U138 권위 계약과 개인 관측을 결합하여 재현/중복/회복/종결 경계를 검증한다. 실제 발생률/지속/밸런스·정본 판본/제품 승인 미확정. D27 원본 및 기존 카탈로그/제품/이슈·브랜치 보존.

**후속 U165:** [생성 정책 및 종료 게이트152](152-world-event-generation-and-research-closure-study.md). 51종 route 연결, 6종 합성 환경 생성·receipt 검증. P1-C/R6 미완료.
