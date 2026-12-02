# U132 — upstream 사건 큐·개인 관측 경로 탐색 연동

2026-12-02 KST. 기준 Draft PR #18 `f32429b5bc446be5ebc9f5d95d9d6b93b5f8bf6c` U131. 연구62/82/83/88/112/113 연결. #15 T02/T03/T04/T05/T07/T10, #9 R07, #17 CAT00, #2 R00. 싱글플레이 턴제·D26 회차 고정·D24/D25/U87/U21 유지. 제품/DB/기존 시험/의존성 변경 없음. 실제 도로/대피·재난 안전 예측 아님.

## 원본 및 실행 범위

- [tinyqueue 고정판](https://github.com/mourner/tinyqueue/tree/6f4349d466d79c6ccd3d243f26356efd65ac5b05), package 3.0.0, ISC. index.js/LICENSE 확인. constructor는 전달 배열을 제자리 heapify, push/pop/peek 제공.
- [ngraph.path 고정판](https://github.com/anvaka/ngraph.path/tree/3dba5d04ace3317b487bee1f6e0e614ae57cd4f5), package 1.6.1, MIT. 단방향 a-star 및 NodeHeap/defaultSettings/heuristics/makeSearchStatePool 원본 5개와 LICENSE 확인. NodeHeap의 tinyqueue 기반 ISC 고지도 별도 유지. ngraph.graph devDependency는 설치하지 않고 getNode/forEachLinkedNode 작성 adapter 사용. NBA/greedy/전체 bundle 미실행.
- 기존 U102/U130 원본과 upstream 코드·라이선스 8개 GitHub blob metadata 대조. 재현 코드는 SHA-1 Git blob 바이트 검수. 격리 JS에서는 metadata 대조 후 원본 모듈 본문 실행. 최초 모든 파일을 한 스코프로 합친 로더에서 NO_PATH 중복 선언 오류; 모듈마다 별도 스코프 및 명시 의존성을 연결해 수정. 이는 upstream 결함 아님. 제품 로더/보안 sandbox 아님. 외부 코드 복제/제품 패키지 설치 없음.
- [실험 코드](../experiments/u132-upstream-scheduler-routing-lab.mjs) · [결과](../experiments/u132-upstream-scheduler-routing-results.json). 고정 checkout 후 `node experiments/u132-upstream-scheduler-routing-lab.mjs /path/to/tinyqueue /path/to/ngraph.path`. 실제 Node CLI/npm/CI/성능/기기 검증 미실행.

## tinyqueue — 실제 U102 heap 교체

U102 예측·revision 무효화·동일 시각 순서·턴 중단·지역 인덱스/저장 코드를 유지하고 push/pop/head만 TinyQueue로 교체. comparator (at, threshold 우선, actor ID, seq) 유지. raw JSON queue는 constructor heapify 전 순서 검수, 이후 원래 미래 사건/seq/유효 예측 검사 유지. 전달 배열이 변경되므로 private snapshot 배열만 사용. 원본/변환 각각 13/13 및 전체 보고서 일치 여부 true; 추가 손상 queue 검수 포함 14/14. 120 비교 턴, 39 저장 경계, 최대 1000인물/2000자산/6000 외부 사건. 동일 보고서는 정확성 범위이며 CPU/RAM/속도 비교 아님.

## ngraph.path — 개인별 관측 그래프

공개 nodes/edges만 입력. closed/unknown 간선 사전 제외. 양의 안전 정수 비용, 방향 그래프, 병렬 간선은 최소 알려진 비용 및 동률 ID로 선택, 결정적 정렬. heuristic=0으로 비용 비교. upstream의 목적지→출발지 결과를 반전하고 양 끝/순환/실제 간선을 검수. no_known_route는 해당 개인의 정보로 경로를 못 찾음이지 실제 길이 없다는 사실 아님. 24개 생성 7노드 방향 그래프에서 1176 노드쌍을 독립 relaxation oracle과 비교. 고정 upstream blocked callback 단일 간선 결과는 P04에서 실제 관측; adapter는 차단 간선 사전 제거 및 양끝 검증. 특정 판본의 좁은 동작이며 모든 버전 일반화 아님.

## 실제 U130 registry 연결

원본과 좁은 경로 확장 각각 44/44, 44/44. 가상 4장소/6방향 간선, 1간선 1tick travel action을 기존 registry/transact/tick/restore에 추가. 실제 개방과 개인별 알려진 상태 분리. 공개 접수는 알려진 열린 간선/자기 위치, 실제 시도에서 위치·각성·권한·실제 개방 검수. 닫힘에 부딪힌 개인만 국소 관측, 다른 실패에서 폐쇄를 추정하지 않음. 이동 실패 비용(시간)과 원위치 유지, 개별 간선 완료, 다른 인물의 지식 불변, reopening 미인지, 보고 이후 재계획 및 동일 자산/시간/저장 계약. trusted roadReport는 이미 성립한 수신 사건; 실제 RF/청취·전언 아님. 실제 가중 거리 이동/운반·중간 위치·실제 GPS/LOD 및 U131 자동 NPC 정책, U102/U130 단일 제품 시계 통합은 아직 미실행.

## 결과 및 처분

U132 25/25 명명 검사, route replay 10 경계. 이전 회귀/노드쌍/저장 비교는 범위 구분. tinyqueue는 기존 heap 대체 우선 후보; ngraph.path는 검증된 projection/비용/차단 guard 전제의 조건부 우선 후보. 실제 패키지 설치/디바이스/라이선스/통합 전 최종 도입 보류. 다음 U133 V4: U122 조건부 방송·U131 개인 증거 및 U130/U132 명령 경로를 유한 장착 전원·채널·청취/전언과 연결. 새 mock 전수 복제 지양. T01~10/CAT/R00 미완료, CAT31/1119 및 기존 동결 유지.
