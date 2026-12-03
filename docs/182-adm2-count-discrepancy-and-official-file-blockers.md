# U193 결과 — ADM2 개수 불일치 확인 및 공식 원본 확보의 외부 의존성

2026-12-03 KST · 기준 main `625d4d9e7e5945e2b746ec2a700be8dc37572b14`. [준비 연구181](181-official-geodata-intake-and-adm2-count-audit.md) 후속. [실제 결과](research-data/p2-geographic-intake-results-v0.1-2026-12-03.json) · [Native CI #47056292343](https://github.com/JDeun/servive-game-project/actions/runs/47056292343), job 144080379804. P2-A~E 선행 및 P3 보류. 민간 데이터의 구조/원천/권리 검증이며 실제 시설·재고/인구·위험/공격/피해 모델 아님.

## 1. 실제 ADM2 재취득

이전 U192 원문과 SHA-256 `97f9064d72bc6a047d61eab951ba80036e22850b53dc6fc817ee21cff0f52a4f` 완전 일치, HTTP200, 1205179 bytes. GEOS 3.13.1 / Shapely 2.1.2. 변경 파일의 비교나 새로운 지도 원천 아님.

| 항목 | 결과 |
|---|---:|
| Metadata 명시 개수 | 229 |
| 실제 feature | 228 |
| 유효·비어있지 않은 양의 planar area 도형 | 228 |
| Polygon / MultiPolygon | 207 / 21 |
| 고유 shapeID | 228 |
| 누락/중복 shapeID | 0 / 0 |
| 정규화 도형 바이트의 중복 초과 수 | 0 |
| 정규화 명칭 중복 초과 수 | 18 |

명칭은 다른 지역에서도 같을 수 있으므로 병합의 근거가 아니다. 이전 byte hash와 동일하며 파일의 실제 개수 차이를 확인했다. 손상/누락/집계 차이의 원인은 독립 공식 경계/원천 제공기관 근거 없이 확정하지 않는다. 현재 공식 시군구 경계의 개수를 주장하지 않으며 229에 맞추기 위해 도형을 자동 생성하거나 이름을 병합하지 않는다. 2020 역사 원천이며 최신 공식 경계 동등성·upstream 권리 미해결, admission blocked. 개별 좌표·명칭·원시 도형 출력/보존 없음.

## 2. 제공 경로 및 수신 검사

| 항목 | 결과 |
|---|---|
| VWorld dsId18 landing | HTTP502 |
| HUB active title ledger landing | HTTP200, 표제부/다운로드 안내 확인 |
| 국내 공식 원본 파일 | 0 |
| 원본 archive preflight | 합성 4/4 Native 통과 |

첫 [CI 47056131830](https://github.com/JDeun/servive-game-project/actions/runs/47056131830)에서 provider RemoteDisconnected를 누락해 probe aggregate 출력 전에 중단했음. 해당 network exception 처리 및 fixture 보강 후 재실행 성공. Provider 접근 실패는 영구 장애/인증 필수의 근거 아님. 폼 제출·약관 수락·키/로그인 실행 없음. Archive 검사기는 해시와 중앙 디렉토리/sidecar 후보 검사이며 CRC, 실제 GIS, 권리 승인 아님.

## 3. 연구 진행 결정

공식 파일의 확보가 현재 구체적 외부 의존성. [공식 원본 수신 계약](research-data/p2-geographic-intake-contract-v0.1-2026-12-03.json)의 경로 및 필요한 archive/codebook/조건을 기준으로 제공기관의 정상 다운로드 또는 사용자 제공 원본을 받는다. 우선 동일한 연구 범위로 건물도형·상가·SGIS 경계의 원본을 검수하고, 표제부 및 DEM/관측 원본과 권리도 선행 완료 조건 유지. 실제 범위 및 판본은 미승인, 특정 지역으로 임의 확정하지 않는다. 동일 페이지 접속 검사 반복만으로 완료 처리 금지. HUB 상업 및 재배포에 관한 서면 확인 및 실제 결합물 이용권리 게이트 유지. **원본을 확보하지 못한 동안에는 P2-D의 실제 극한 기후 유사 자료 시계열 및 별도 창작 설정 연구를 병행**하는 것을 다음 작업으로 기록한다. 특수 기후 설정/수치의 최종 승인이나 기후 재난 물리 예측이 아니다. P2-A/B/C/D/E 및 P1 R6 미결, P3 보류. 신규 제품 코드·브랜치·PR·이슈 없음. [장부 v0.34](research-data/p1-research-closure-register-v0.34-2026-12-03.json).

**U194 P2-D:** [연구183](183-climate-analogue-series-and-generator-comparison-study.md), [계약](research-data/special-climate-empirical-contract-v0.1-2026-12-03.json). 6개 실제 기후 격자 비교 준비, P2-A/B/C 원본 및 D/E 미결, P3 보류.
