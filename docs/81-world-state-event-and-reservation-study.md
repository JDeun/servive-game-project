# U100 — 권위 월드 상태·이벤트 시간·예약/부분 실행 연구

2026-12-02 KST. U99 연구80 이후 기술 장부 #15 T01~03/T06/T10의 독립 실험. CAT00 #17, R00 #2에 연결. 제품 기능 동결 U21 유지.

## 기존 Core 접점
기준 커밋 `991aec629e266fe4e3a8689225360a22a7985aaf`의 [Core](../src/simulation/core.mjs), [save-contract](../tests/save-contract.mjs), [연구13](13-simulation-core.md)을 읽었다. Core 16~17행의 정해진 사건 정렬, 127~146행 세계 효과, 186~196행 분 단위 advance 및 중단, 350~379행 취득의 완료 시 수량 재검사 및 새 인스턴스 생성, 401~419행 투영/저장 계약은 보존한다. 기존 장소별 종류 재고·가방 식별과 달리 NPC가 경쟁하는 전역 실제 개체, 자산 예약 및 진행 중 작업의 저장은 별도 계약이 필요하다. 기존 216항목의 과거 기록은 재실행하지 않았다.

## 비교 근거
- [SimPy time and scheduling](https://simpy.readthedocs.io/en/latest/topical_guides/time_and_scheduling.html): 동시 시각의 순차 처리 및 정렬 키에 증가하는 이벤트 ID를 추가하는 결정론적 스케줄링.
- [SimPy events](https://simpy.readthedocs.io/en/latest/topical_guides/events.html): 이벤트가 예약되고 처리되는 생명주기.
- [SQLite isolation](https://www.sqlite.org/isolation.html): 쓰기 직렬화 및 커밋 단위의 가시성; 제품 저장소 채택 아님.
- [SQLite transactional](https://www.sqlite.org/transactional.html): 원자적 트랜잭션의 완전 적용/미적용 기준; 이 실험의 메모리 복사만으로 디스크 ACID를 주장하지 않음.
- [Microsoft Event Sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing): 스냅샷과 이벤트 재생의 비용·충돌 구분; 완전한 이벤트 소싱 채택 아님.
제품 언어·라이브러리·DB를 선택하지 않는다. 단일 플레이어 UI의 턴/행동 선택과 내부 월드 시간은 분리할 H 후보다. 이벤트/분 tick을 혼합할 수 있고 장시간 생리 상태의 적분/위험 경계 및 성능은 미검증.

## 연구 모델
- 하나의 권위 상태: 개체 ID/단일 위치/상태/잔량/소모/개별 revision, 인물 위치, 시설 상태, 행동 및 큐·예약·관측. 정의와 개체, 보고와 실제를 구별한다. U99의 복합 재료 구간과 포함/부착 그래프는 이 최소 모델에 구현하지 않는다.
- 한 인물에 하나의 진행 중 작업. 외부 입력은 현재 시각보다 미래 정수 시각에만 등록, 이벤트 단위 커밋. 동시 시각은 외부 사건/취소 우선, 진행 단계, 시작, 관측 순서이며 동급은 단조 증가 seq. 이는 가상의 실험 정책이며 물리 법칙/최종 게임 정책 아님. 동급 seq의 등록 순서 편향은 남는다. 동일 시각의 플레이어 고정 우선순위 없음. 같은 tick에 신규 입력 끼워넣기, batch/fairness/교착 대기, preemption은 후속.
- recheck(완료 시 검증) 대 reserve(실제 현장 작업 시작 시 자산 전체 예약): 원거리 이동 계획에는 물품 예약 없음. 예약은 현재 협조적 행동의 충돌 규칙이며 물리적 무적 보호가 아니다. 외부 이동/시설 폐쇄 가능. 두 정책 모두 실제 실행 시 위치·revision·예약·시설과 입력 재확인. 자원 예약은 전부 확보 가능할 때만 설정. 실제 작업 시작 시의 actor/site 조건과 완료 시점의 조건을 별도로 검사한다.
- 개별 단계의 원자적 적용: 상태 복사 → 큐 이벤트 적용 → 불변식 검증 → 새 상태 반환. 완료 전 전체 작업 롤백이 아니라 이미 완료한 단계와 소모/시간은 보존. 일부 수리 2단계의 수치/시간은 합성. 취소 뒤 남은 예약을 풀고 대기 중 완료 이벤트는 stale로 무효화. 새 수리 요청은 현재 상태를 사용하며, 중단된 동일 작업의 남은 단계 자동 재개는 아직 구현하지 않는다.
- 권위 스냅샷은 큐·seq·진행 및 예약 포함. 각 이벤트 경계에서 복원과 동일 결과 비교. 이벤트 로그는 결과 추적용이며 전체 입력 재생/분산 합의/디스크 내구성·신뢰하지 않는 파일의 완전 검증이 아니다. RNG 없음. 원래 세이브와 별도 포맷으로 마이그레이션·실제 save 파일 변경 없음.
- 관측은 관측 시각의 현장 개체 ID와 운영 상태를 저장, 다른 인물의 실제 이전이 기존 보고를 갱신하지 않는다. 숨은 정보 UI 투영 API, 접근 정책, 동의·소유권, 실제 수용량/중첩, 일반 임무 표현은 미구현.

## 실행 비교
[실험 모델](../experiments/u100-world-state-lab.mjs) · [검증 suite](../experiments/u100-world-state-suite.mjs) · [결과](../experiments/u100-world-state-results.json).
`node experiments/u100-world-state-suite.mjs` 로 독립 재실행 가능. 이번에는 커넥터 격리 JS 환경에서 같은 함수 본문을 실행했고 Node CLI와 CI를 별도 실행하지 않았다.
| 정책 | 최종 물병 위치 | 플레이어 상태/종료시각 | NPC 상태/종료시각 |
|---|---|---|---|
| recheck | actor:N | failed/6 | completed/3 |
| reserve | actor:P | completed/6 | failed/2 |
플레이어 1시각 시작/6완료, NPC 2시각 시작/3완료 후보. recheck는 NPC가 먼저 확보해 플레이어가 실패, reserve는 NPC 시작이 거부되고 플레이어가 획득한다. 둘 다 자산 동일성·잔량 보존; 두 정책의 재미나 공정성·최종 선택은 미검증. 모든 아이템 일괄 예약은 긴 작업의 비현실적인 선점 문제 가능. 이동 중 원격 예약 금지, 현장 협력/명시적 점유 등에 한정하는 방안 및 강제 사건/취소 정책을 다음 비교 대상으로 둔다.

## 검증 결과
명명된 20개 검사 20개 통과. 저장 경계 11개 동일성 비교, 예약/재확인 두 정책×시작/소요 조합 72개에서 단일 획득자·동일 개체·예약 해제를 비교했다.
- 01_completion_recheck_npc_wins: pass
- 02_reservation_blocks_competing_task: pass
- 03_same_tick_sequence_not_player_priority: pass
- 04_hazard_before_completion: pass
- 05_reserved_asset_displaced: pass
- 06_cancel_releases_reservation: pass
- 07_cancel_before_first_stage_no_spend: pass
- 08_partial_committed_no_refund: pass
- 09_restart_uses_current_state: pass
- 10_partial_failure_after_closure: pass
- 11_actor_busy_rejected: pass
- 12_travel_no_remote_reservation: pass
- 13_observation_stale_until_refreshed: pass
- 14_prepublication_failure_keeps_input: pass
- 15_corrupt_snapshot_duplicate_asset: pass
- 16_corrupt_snapshot_missing_continuation: pass
- 17_corrupt_snapshot_resource_budget: pass
- 18_deterministic_repeat: pass
- 19_save_resume_every_event_boundary: pass
- 20_race_grid_single_owner: pass
이는 합성 월드의 실제 연구 함수 실행 결과다. 기존 제품 테스트, 실시간 성능·실제 물리/현실 수율, 사람 관찰, 디스크 crash recovery, 대규모 NPC, 게임 채택의 증거가 아니다. 단순 배열 정렬·전체 복사는 작은 참조 모델에서만 사용했으며 처리량 비교는 하지 않았다.

## 다음
T01/T02/T03/T06의 최소 실행 후보를 얻었지만 체크를 완료 처리하지 않는다. 다음 기술 연구는 배열 정렬/heap 큐, 분 tick/사건 혼합, 활성 지역과 비활성 지역의 정합성 및 실제 시간·메모리 비용 비교(T02/T07) 또는 Core 접점에서 위치·포함·용량/소유·관측 불변식의 보강이다. 우선 같은 모델에서 정렬 큐 대 heap 및 tick 비용을 분리해 비교하고, 대표 대규모 월드 입력과 결정론적 결과 대조를 실시한다. 기존 원본 미정31/1,119·정의·DB·제품 코드/시험·U21/D24/D25/U87 유지. 새 D-ID 없음.
