# U217 — 통합 카탈로그 검토 패키지와 논리 스키마 감사

2026-12-04 KST · 기준 main `d5ad43eea14181b434afdc06127869f904e009c5`. U210 v0.3 및 U212~216 보충 자료 연결. U21 제품 동결, D24/D25/D26/D27, P1 R6, P2-E 마지막/P3 보류 유지. 정본 추가/실제 세계/제품 DDL/실행/승인 없음.

## 1. 통합 패키지

[검토 패키지 v0.4](research-data/p2-catalogue-review-package-v0.4-2026-12-04.json) · [적재 및 재현 코드](../experiments/u217-catalogue-review-integration.mjs). 불변 부모 v0.3, 5개 보충 layer, 논리 사전을 한 versioned manifest로 연결. key+JSON pointer의 typed index 279개(185/39/55), 별도 서비스16/미등록 설비10, 과제12. 기존 443정본/43표1605행/22맥락/393 상세필드 변경 없음. `node experiments/u217-catalogue-review-integration.mjs --check`는 원본 bytes의 Git blob·기존 SHA256/길이 및 manifest 재현, `--materialize`는 부모/보충 전체 값·사전·index를 포함한 JSON 출력용. 여러 파일을 묶는 논리적 연구 패키지이며 독립 단일 파일·물리 DB·승인된 runtime 입력 아님.

## 2. 검증

| 검증 | 결과 |
| --- | ---: |
| Git tree 직접/종속 pin metadata | 34/34 |
| 기존 row 및 원본 JSON 값 | 1605/1605 |
| 맥락 값 | 22/22 |
| 상세 필드 존재/값 | 393/393 |
| 상세 보충 값 | 12/12 |
| typed index | 279/279 |
| 서비스/설비 별도 index | 26/26 |
| U212 독립 산술 | 12/12 |
| 누락/중복/승인/원본시간/단위/EMP/legacy 변조 거부 | 7/7 |

312 nonnull/47 explicit null/34 absent 유지. absent 중 실제 키 누락12, 상위 draft 전체 null22를 분리. 최초 object-key 검사에서 후자22가 불일치하여 ancestor-null 의미를 명시했다. 원본은 그대로. 별도로 T06 커버20g이 구조화 massG 없이 prose에만 있는 점을 확인했다. 실제 원본 row/context/field/overlay 비교와 tree metadata 확인은 connector JS에서 수행; native byte 재해시와 SQLite reopen 미실행. U213~216의 32/39/42/35는 기대값/기록 일치만 확인, 이번 재실행 수에 합산하지 않음. U212 12만 독립 재계산. 전용 연구 재현 workflow로 U213~217 native CLI와 전체 materialization 검증을 실행하도록 작성. 실제 실행 성공은 별도 확인. 제품/실기/사람/권리 검증 아님.

## 3. 잔여 공백 7개

| ID | 확인 사항 | 조치 |
| --- | --- | --- |
| G01 | T03 30g tab과 T06 20g cover가 같은 parts.specific; cover massG 미구조화 | 원래250g 포장과 분리, 정확한 구성 ID·단위·호환·원천 |
| G02 | 휴대 전원 30 subunit vs 차량 typed integer | resourceKind·unit·scale·version, 무단 변환 금지 |
| G03 | 키트·좌석·화물·휴식 pool의 실제 공간/점유 | 선택 layout/부품/slot·입구·예약, 실제 배치 P3 |
| G04 | 부분 출력과 사건/복구의 지속 권위 | source region·receipt fingerprint·원인 이력; P4/P5 인수 |
| G05 | 지원 범위 및 남은 정적 선택 | 조건부·2 HEV·3 care·조리/냉각/전원/수리·미등록16 선택/보류 |
| G06 | 지리 원본·상업 이용 및 재배포 | P2-B/C, pin 일치와 권리 승인 구분 |
| G07 | 최소 환경 및 시나리오 승인 | P2-A/D, P1 R6 별도, E 마지막 |

연구 fixture를 실제 제품 구현 결함으로 해석하지 않음. 원본 시간 null36·legacy31규칙1119칸·정본443·미등록16 보존. CON.emp_context는 기존 deferred context이며 U216 가상 결과 후보 미활성. 실제 EMP 물리/공격 모델 없음.

33객체289필드 사전 보존, 7개 별도 확장 후보(quantity/scale, vehicle layout/payload, exact compatibility, runtime asset configuration/occupancy, service cause/space, event fingerprint, partial source region). DDL/API/물리 DB 확정 아님. 원본 값과 상태를 임의 덮어쓰지 않음.

## 4. 다음

G01~03 명시 구성·단위·공간 후보 구체화 또는 보류. G05 지원 범위 결정표 작성. native workflow 확인 및 결함 수정. P2-B/C 실제 지리/권리, A/D 최소 배경, P1 R6 승인 별도. P2-F/G 선정/동결 및 P2-E 감사 전 P3/제품 개발 보류.
