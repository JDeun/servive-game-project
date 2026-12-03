# U196 — 고정 기상 후보의 외부 기간 검증 계획 및 실행 준비

2026-12-03 KST · 기준 main `b20d8b32bc46d37a72d20ddf3adb8c0874861e0f`. [U195 결과186](186-weather-spell-block-comparison-results-and-selection-boundary.md) 후속. P2-A~E 선행/P3 보류. **일반 현실 기후의 통계적 참조 검증이며 특수 세계관의 실제 수치·물리적 재난/위험·군사 피해·건강 모델이 아니다.**

## 1. 평가 전 고정한 프로토콜

[계약](research-data/weather-external-period-validation-contract-v0.1-2026-12-03.json)에 후보/지표/판정 규칙을 실제 평가 전에 고정한다. 이전과 동일한 6개의 NASA POWER 일별 재분석 격자와 5개 변수, UTC. 2011–2020 학습 3653일, 이전 비교에 사용하지 않은 2021–2024 평가1461일. 같은 공급자/격자의 외부 기간이지 독립 관측소 자료는 아니다. U195가 보존한 2011–2020 normalized SHA256을 각 지점에 비교하여 **동일 학습값일 때만** 평가에 포함. 원천 데이터가 달라졌으면 후보 재보정/대체 없이 제외 및 사유 기록. [POWER 출처/CC BY4.0](https://registry.opendata.aws/nasa-power/) 기존 권리 근거 유지, 실제 배포 승인 별도. 원자료 job 임시 파일만, hash와 집계/판정 보존.

| 항목 | 고정값 |
|---|---|
| 후보 | block_7, block_14, block_28, conditional_knn |
| seed | 0, 1, 2, 3 |
| 강수 비교 기준 | >0, ≥0.2, ≥1 mm/day; primary 1mm |
| 최대 평가 | 6격자 × 4후보 × 4seed = 96계열, 140256일 |
| primary 지표 | 강수/건조 run 평균, 최장 건조 run, 기온 anomaly lag1/7, 월별 기온 중점 MAE, 강수 p95 |
| 비교 | seed 평균의 site 동일가중 MAE, 정의된 분모 보존; 모든 지표 정의된 경우에만 Pareto dominance, 가중합/임의 winner 없음 |

평가 결과로 기준/후보를 다시 조절하지 않는다. 모든 6개 정확한 학습 hash 및 유효성·복원/분모 조건이 충족되면 이 범위의 외부 기간 비교 완료. 기존 14일 후보가 지배되지 않으면 잠정 연구 기준 유지, 지배되면 해당 후보를 검토 기록하되 제품 자동 변경 없음. 기후 통계의 강수 threshold는 실제 현상/건강/게임 효과 임계값이 아니다.

## 2. 기존 코드 재사용

[입력](../experiments/u196-external-period-input.py)은 U194/U190 고정 원천 및 QC 함수를 직접 재사용, 요청 기간만 2011–2024로 변경. [평가](../experiments/u196-external-period-validation.mjs)는 U195의 비교 함수 본문 및 U183 generator에서 고정 평가기간·후보4개·count·분할 길이만 엄격한 marker로 변경. 14/28일 및 기존 kNN, 계절 start window/난수 규칙 등 변경 없음. 2021 이후를 학습에 넣지 않는다. 731일에서 partition restore. U195에서 저장된 training digest를 먼저 검사. 독립적으로 정의한 실제 시계열의 시험이 아닌 합성 adapter 점검: 7/7, 16계열/23376일, 의도적으로 다른 digest의 입력 제외 확인(격리 JS에서 비암호학적 fixture digest 사용; 실제 runner는 SHA256). Native 실제 자료 결과는 아직 미확인. [CI](../.github/workflows/p2-weather-external-period-validation.yml) 준비.

## 3. 남은 연구

이번 평가로 실제 일반 기후 후보 비교의 범위를 닫을 수 있는지 판단. 독립 관측소, 실제 KST/시간별 및 데이터 권리, 국내 공식 GIS 원본과 결합물, 명시 창작 프로필과 P2-E 최종 확인은 별도 필수. 특수 세계관 활성화 또는 재난의 기후 효과를 수치로 추론하지 않는다. P3 보류, 제품 코드/브랜치/PR/이슈/제품 의존성 없음. [장부 v0.39](research-data/p1-research-closure-register-v0.39-2026-12-03.json).

**U196 실제 결과:** [연구188](188-weather-external-period-results-and-reference-selection.md) · [결과](research-data/weather-external-period-validation-results-v0.1-2026-12-03.json). 6/6 normalized training SHA256 일치, 2021–2024 외부기간 96계열/140,256일, 7/7 native, Pareto dominance 0. 사전 규칙대로 14일 잠정 기준, 해당 범위 후보 비교 종료. 독립 관측/권리 및 특수 기후 설정·P2 완료/P3 보류.
