# R10-7.2 — 조작 가능한 HTML 와이어프레임 v0.1

**실제 파일:** [index.html](index.html) — 다운로드하여 로컬 브라우저에서 엽니다. 인터넷, 빌드, 설치, API 키가 필요하지 않습니다. GitHub의 파일 보기는 소스이며 라이브 호스팅을 설정하지 않았습니다.

[연구 256](../../256-r10-component-semantic-review-and-html-wireframe-plan.md)의 8개 대표 상황 계획을 하나의 standalone HTML/CSS/JS 연구 파일로 작성했습니다. 기존 제품 코드/엔진/데이터/권리·U21 동결은 그대로입니다.

## 열어서 조작하기

1. 상단 연구 제어에서 WF01~WF08 및 A/B/C 비교 진입을 선택한 뒤 '선택 상황 열기 / 초기화'를 누릅니다.
2. 실제 게임 영역에서 메뉴·대상·초안을 선택하고 별도의 '확정 (데모 요청)'을 누릅니다. 조회/화면 이동/초안 취소는 작중 상태를 바꾸지 않습니다.
3. WF03: 물품 목록에서 빈 용기를 선택하고 가방의 빈 칸을 지정한 뒤 확정/취소를 비교합니다. 예약 전지는 실제 이동할 수 없습니다.
4. WF04: 지도에서 공동시설·북쪽 연결을 선택, 출발 초안→확정→다음 구간 실행. 중단된 실제 위치와 기지출을 확인하고 남쪽 연결로 새 계획을 확정합니다. 실제 도착 후에도 시설 이용/재고 지급 없음.
5. WF05: 통신에서 수동 청취 요청을 확정하고 전원·실제 수신 조각을 비교. WF06: 인물에서 교환 제안→수락과 별도 인계 요청. WF07: 종료 예시에서 새 회차. WF08: 배치 초안을 남긴 채 설정·복귀, 접수 거절 결과.
6. PC 창 너비를 줄이거나 확대하고 키보드 Tab/Enter로 격자 및 선택을 비교합니다. 지도 도식의 정보는 문자 목록으로도 제공됩니다.

A는 장소, B는 지도, C는 연구자가 지정한 L/M 비교 시작점입니다. 모두 같은 가상 상태·직접 접근·실제 결과를 사용합니다. 이는 C 최종 시작 정책이나 사용성 우월 확정이 아닙니다.

## 범위 / 실제 검증

- HTML 하나에 스타일/스크립트 포함. 합성 지리·고정 예시 시간/금액/질량·물품·작성형 응답. 실제 GPS, 네트워크, 외부 데이터, LLM, 저장 또는 제품 엔진 미연동.
- 준비·활성·종료 phase와 공통 설정 복귀; 선택/취소/결과 조회 무효과, 실제 작성 결과만 상태 변경. 구체 정책/제품 기능 승인 아님.
- 대표 시안이며 359개 요구사항 전체 위젯 구현 아님. 회수/수리·부분 작업물·전체 시설 서비스·세부 차량/돌봄 등은 정보/경계 예시 또는 미구현. A/B/C 비교는 기본 진입만, compact/specialized 상세 시안은 후속. 실제 음원 없음. 브라우저/사용자·보조기술 사용성 검증 별도.
- 생성 시 동일 JS 상태 모델의 18개 작성형 실행 검사 통과: all 8 fixture initializations; setup nav and editing do not mutate world; prepared placement cancel leaves draft assets; start accepted enters A/B/C target with independent assets; no terminal or prep navigation from active; inventory overlap and cancel preserve world; inventory valid transfer one asset; reserved asset cannot move; settings preserves draft and world; route select read-only; actual staged interruption and arrival; radio policy no cost; listen once and read no replay; proposal acceptance separate from handover, no duplicate; expired contact blocks handover; ended phase cannot open active; retry creates setup with no prior record in display; explicit forfeit vs settings and cancel; error sample no time or asset mutation; no network or real device APIs; unique setup/setting parameter vs focus key. 이 검사는 브라우저 DOM/렌더/터치/실제 기기/사람 검증이 아님.

실제 브라우저 검증 여부와 이후 수정은 별도 검증 기록으로 관리합니다.