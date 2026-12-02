# U106 — 다중 NPC·세계 시간·정보·관계 통합 연구

2026-12-02 KST. U100/U102~U105 후속, #15 T04/T01~03/T06/T08/T10. 싱글플레이 턴제, D26 회차 시작 지역 고정, D24/D25/U87/U21 동결 유지. 별도 제품 기능 추가 없음.

## 1. 통합 경계
[연구81](81-world-state-event-and-reservation-study.md), [83](83-turn-boundary-threshold-and-region-activation-study.md), [84](84-npc-policy-and-run-region-binding-study.md), [85](85-npc-social-memory-and-open-source-audit.md), [86](86-npc-upstream-module-feasibility-study.md)을 읽어 작은 단일 권위 상태·시간·개인 관측·자원 경합 계약을 연결한다. 기존 모듈을 그대로 import한 통합은 아니며, 동일 개념을 하나의 작동 모델에 축소 재작성한 독립 비교 실험이다. Yuka 선택적 후보 및 Ensemble 직접 통합 보류 권고 유지. 외부 패키지/LLM 필수 아님.

- 고정 회차 binding과 가변 작중 위치·시각·자산·사건을 분리. 현실 GPS/지도 갱신/reconnect는 회차를 변경하지 않음. 앱 시간/타이머 없음.
- 플레이어 명령은 이 실험에서 wait(duration)만 제공. 열람은 무비용, 행동 종료 또는 사건 중단까지만 게임 시간을 진행. 같은 시각 사건은 명시 우선순위와 seq로 순차 처리. 종료 사건은 이후 세계 실행을 정지시키고 진행 작업을 종료 처리. 일부 미래 사건은 기록상 대기 상태로 보존하나 다시 실행하지 않는다.
- NPC는 자기 소지·작중 위치·필요/가치·수신 증거·자신의 약속으로 선택. 권위 재고와 타인의 숨은 지식은 입력 아님. 유한 후보 seek/verify/deliver/idle와 점수, 의도 마진2. 수치는 합성 H. 의도 마진은 코드 후보로 존재하지만 이 모델은 수행 중 재평가를 하지 않고 완료 시 intent를 초기화하므로 U103의 의도 유지 효과를 통합 검증한 것은 아니다. 이동과 취득을 한 작업으로 묶고 완료 시 실제 재고 재확인. 교통/경로/공간/몸 상태 및 실제 동적 임계 예측은 U102 전체 모델과 아직 통합하지 않았다.
- 개인 수신 및 원천 중복 제거, 상반 근거 conflict, 명시 정정 수신/수용 범위만 변경. 이 사례에서 원천은 작성자가 식별한다. 첫 실행 trace에서 실제 관측 뒤에도 옛 보고가 current conflict에 남아 반복 확인하는 결함을 발견했다. 동일한 가변 재고 범위의 본인 직접 관측보다 앞선 발행시각의 보고는 그 인물의 현재 판단에서만 제외하되 원본 수신은 보존한다. 더 새로운 보고로 불확실성이 재개될 수 있다. 전달 받은 직접 관측은 수신자에게 직접 관측으로 승격하지 않는다. 일반적인 시간 구간/유효기간·보고 진위·출처별 신뢰 모델은 미구현. 실제 상태와 믿음의 분리가 중요.
- 요청/동의/철회는 작성 메시지와 명시 상태로 분리. 약속 자체는 재고 예약이나 물품 이전 아님. 실제 전달 완료 직전 동의·소지·목적지 확인. 성공한 전달만 수령자의 방향 관계 갱신, 외부 장애는 확인된 배신으로 판정하지 않음. 상대 인물의 동의와 NPC의 care에 따른 간단한 수락 조건; 일반 협상 모델 아님.
- 단일 자산 ID·원천·잔량 보존, 변경된 binding/중복 자산/진행 중 완료 사건 누락 거부. JSON 복원은 인메모리 연구이며 보안/서명/전체 저장 계약/디스크 내구성 아님.

## 2. 합성 시나리오
플레이어 P와 A/B/C/D, 세 장소(shelter/shop/other), 물품1개(charge2). A/B는 같은 물이 있다는 보고를 받은 상태로 시작한다. A는 시각1~3, B는 1~5에 획득 시도. C는 시각2에 A에게 요청하며, A의 작성 care와 명시 수락 조건으로 약속을 형성한다. A가 획득하면 다음 판단(4)에서 전달을 선택하고 7에 실제 인계. B는 5에 물품 부재를 직접 관측, 6에 이전 보고를 현재 판단에서 제외하고 반복 확인을 멈춘다. 6의 실제 전달을 받은 C는 상반 보고로 불확실하다가 7에 작성 정정을 수용하며, D의 정보는 유지된다. 가상 시간·점수·관계 변화는 밸런스 채택 아님.
 
| 변형 | 종료 | 최종 물품 위치 | 약속 상태 | 방향 관계 수 |
|---|---:|---|---|---:|
| normal | 12 | actor:C | delivered | 1 |
| hidden_empty | 12 | other | agreed | 0 |
| refuse | 12 | actor:A | refused | 0 |
| withdrawn | 12 | actor:A | withdrawn | 0 |
| blocked | 12 | actor:A | external_block | 0 |
| gameover | 4 | actor:A | agreed | 0 |

핵심 차이: 실제 초기 재고가 other에 있을 때도 A/B 초기 선택은 동일하나 실행 결과가 갈라진다. 외부 폐쇄는 5에 플레이어 턴을 중단, 7의 전달 완료 이벤트는 미래 큐에 남겨 이후 실패. 철회는 이미 시작한 작업의 완료 판정에서 확인. 조기 게임오버는 4에서 이후 사건 처리 정지. 12 성공은 작성된 실험 종료 사건이며 실제 생존 판정 정책 구현 아님. 종료 시 아직 이행되지 않은 약속은 당시 agreed 상태를 역사 기록으로 남기며, 종료 이후 배신/인계/관계 효과를 추정하지 않는다.

## 3. 실행 결과
[코드](../experiments/u106-integrated-npc-world-lab.mjs) · [결과/사건 trace](../experiments/u106-integrated-npc-world-results.json). 같은 함수 본문을 격리 JS 환경에서 실행. 재현 명령 `node experiments/u106-integrated-npc-world-lab.mjs`; 별도 Node CLI/CI는 이번 실행에서 사용하지 않음.
- 01_turn_boundary_read_only: pass
- 02_fixed_region_across_gps_and_map_refresh: pass
- 03_actual_npc_competition: pass
- 04_hidden_state_does_not_change_initial_policy: pass
- 05_promise_is_not_inventory_transfer: pass
- 06_delivery_is_single_authoritative_transfer: pass
- 07_refusal_not_implicit_consent: pass
- 08_withdrawal_at_execution: pass
- 09_interrupt_preserves_pending_events: pass
- 10_relay_cycle_deduplicates_origin: pass
- 11_individual_correction_and_stale_information: pass
- 12_no_knowledge_of_unreceived_actual_result: pass
- 13_direct_observation_ages_out_old_report: pass
- 14_terminal_stops_world: pass
- 15_save_restore_all_turn_boundaries: pass
- 16_repeat_and_turn_partition: pass
- 17_invalid_save_duplicate_asset_and_missing_completion: pass
- 18_all_variants_finite_identity: pass
- 19_newer_report_can_reopen_uncertainty: pass

19/19 명명 검사, 6개 합성 변형, 매분 12개 저장 경계 비교 및 동일 종료 상태의 턴 분할 대조. 실제 독립 알고리즘 실행 결과이며 기존 제품 Core 회귀/외부 라이브러리/사용자/실기기·CPU/RAM·전체 게임 규모에 대한 검증 아님. 첫 scope는 단일 자산, 인물5, 단순 의사결정이며 지역 생성·동적 임계·중첩 물품·부분 작업·복합 예약·다중 자산/권리·정신 상태·집단/기상 등은 기존 별도 연구 결과와 통합해야 한다. 정정 적용은 작성된 수용 사건이며 실제 진위 자동 판정 아님. 첫 18/18의 성공에도 normalTrace에서 반복 확인 결함이 노출되어 후속 커밋에서 범위별 직접 관측 가드와 회귀를 추가, 최종 19/19 재실행했다. 직접 관측이 오래된 동적 재고 보고에만 우선하도록 한 후보이며, 보고의 최신성만으로 진실을 확정하지 않는다.

## 4. 다음
T04의 독립 기준 정책과 사회/시간 연결 후보를 얻었다. 미완료 체크를 유지하되 동일한 작은 NPC 사례 반복보다 T05의 회차 초기 세계 생성·유한 실제 자산·시설/지역 프로필 및 D26 바인딩을 우선 연구한다. 기존 #9 실제 지도/데이터 권리 게이트와 연결. 대표 가상 지역에서 동일 초기 manifest/seed와 장소 ID, 실제 구성·시나리오 필수 기능/대체/결측을 검증하고 재진입 시 재추첨하지 않도록 한다. T01~10/CAT00/R00 및 실제 UX/제작/범위 미완료. 제품 동결 유지.
