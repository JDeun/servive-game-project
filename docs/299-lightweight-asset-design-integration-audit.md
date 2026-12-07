# 경량 에셋 설계 통합 감사 및 이관

2026-12-07 KST · 기준 4768806c9aa55bdabeae592c0e6e11ba15c38a00. [현행 DS01 §17](292-current-design-system.md#17-경량-에셋-설계-현행-결정표-및-이관-2026-12-07)이 단일 결정표 소유자. [구조화 장부](research-data/lightweight-asset-integration-audit-v0.1-2026-12-07.json)와 [298 Game-Anything](298-game-anything-development-harness-adoption-study.md)은 연구 근거. 실제 제작·채택·제품 개발 없음.

## 1. 중복 제거 및 우선 참조

| 주제 | 우선 참조 | 처분 |
|---|---|---|
| 기획/기술/데이터/UI | 00/03/290/291/257 | 단일 소유권 유지 |
| 제작 브리프·현행 결정 | 292 §9~11·17 | §8.3 표본 우선은 §9.7로 대체. 29 V-ID 유지, 18 표본 분류는 수량 아님 |
| 120 제작 후보 | current-asset-production-plan JSON | reuse/composition/package/pipeline은 같은 planningId의 보조 facet, 120×5 요구/에셋 아님 |
| 정본 443 | 291/U225/U232 | 294 표현 검토군, 신규 카탈로그/제작 수량 아님 |
| 재사용/추상화 | 293/294 | 역할·primitive·원본·의미·권리 보존, 절감률 실측 아님 |
| 합성/geometry | 295 | G01~12를 297 QA에서 참조, 중복 gate 추가 금지 |
| 패키징/byte/수명 | 296 | codec/atlas/cache/budget 단일 연구 근거, 실제 선택 미정 |
| 제작/검수/승인 | 297 | 기존 AssetManifest 확장, 별도 제품 DB 금지 |
| 하네스 | 298 | 297/290 선택적 재사용 후보, 별도 필수 연구 아님 |
| 시험/인수 | 293 RE01~06, 295 G01~12, V01~29, T01~10/X01~13 | 측정/검수/판단·회귀 책임 구분, 중복 표본/보고서 신설 금지 |

293~297의 원래 문서/JSON·고정 pin·실험 증거 보존. 중복 제거는 작업 queue와 권위 소유권의 정리이며 물리 삭제 아님. 현재 범위 문헌·설계 탐색 종료, 실제 선택/인수 이관. 추가 도구 조사 의무화 금지.

## 2. 전수 대조

120 unique planningId·16 family·11 mode, 5개 원본/보조 장부 ID/family/mode/reuse route/composition gate/package profile 일치. 443 정본·13 direct/15 context·430 미할당 및 U225 처분, 359 PRD(268 display/54 guard/37 held)·63 component/14 책임·525 표현 연결, 12 gate, 비활성/미제작·미측정 budget 보존. 29 V-ID 분담 유지. 이번 정적 검사 14/14, 과거 가상 사례를 재실행하거나 합산하지 않았다. 첫 audit predicate의 존재하지 않는 필드 plan.catalogueCoverage.canonicalUnassigned를 실제 counts.canonicalUnassigned 및 catalogueCoverage.remainingCount, 직접 미할당 행 수로 대조하여 정정했다.

추가 문서 오류: 290의 X01~X13 undefined 표시를 원래 120 regression[].scope로 복원. expected/status/원본 변경 없음. 회귀 실행 아님.

## 3. 기존 선택·검수 분담

- 명세 방향: V01, V02, V03, V04, V07, V08, V18.
- 시각 자산: V09, V10, V11, V12, V13, V14, V15, V16, V17, V26.
- UI·텍스트: V05, V06, V22.
- 음향·동작: V19, V20, V21, V23.
- 검증·생산: V24, V25, V27, V28, V29.

§9.7 S0 UI/ART·표현 선택, S1 MVP/지원 구성·slot, S2 실제 필요한 원본/recipe/도구·권리/엔진·OS/최소 사양/비용·byte 계획, S3 별도 승인된 필요한 소수 표본·검수, S4 통합/인수 및 U21 별도 결정. 기존 자료로 결정 가능한 것은 재제작하지 않음. Game-Anything은 S2/기술 인수에서 필요할 때만 비교.

다음 GDD/PRD/데이터의 실제 MVP 포함·제외 및 지원 구성·slot과 UI/ART 방향 선정. 경량화 연구 반복 중단. 실제 OSM/권리, 카탈로그, 기술/모델·사용자 검증은 독립 유지. #13/#14/#15/#12/#2 open, U21 유지. 새 코드/에셋/설치·빌드·권리·실기기/사용자 실측 0.
