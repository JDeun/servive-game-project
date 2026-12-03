# U192 결과 — 국내 제공 경로 접근 및 공개 경계 실제 품질 검증

2026-12-03 KST · 기준 main `c76e4700a50c57e78cf04be2f3e2e57fe713068d`. [준비 연구179](179-geographic-source-selection-and-rights-admission-study.md)의 실제 실행 결과. [Native CI #47054787909](https://github.com/JDeun/servive-game-project/actions/runs/47054787909), job 144075338237, Shapely 2.1.2/GEOS 3.13.1, fixture selftest 통과. [집계 증거](research-data/p2-geographic-source-admission-results-v0.1-2026-12-03.json). 사용자 P2-A~E 선행 및 P3 보류. 일반 민간 공간정보의 구조/이용권리 감사이며 실제 시설·경로·위험/피해 모델 아님. 원본/좌표/개별 속성은 공개하거나 보존하지 않았다.

## 1. 공식 페이지 취득

| 원천 | HTTP | 페이지 bytes | 명시 동일 origin archive href | 실제 원본 |
|---|---:|---:|---:|---|
| KR-BUILDINGS | 200 | 167503 | 0 | 미취득 |
| KR-REGISTER | 200 | 170905 | 0 | 미취득 |
| KR-BUSINESS | 200 | 168800 | 0 | 미취득 |
| KR-SGIS | 200 | 169484 | 0 | 미취득 |
| KR-DEM | 200 | 169442 | 0 | 미취득 |

이전 U152의 직접 HTTP503은 해당 시점의 결과였고 이번 hosted 경로는 5/5 페이지 실제 접근에 성공. 그러나 검사기는 literal href의 동일 origin archive suffix만 검사했다. 동적 다운로드 버튼, 별도 기관 링크, 인증 요구 또는 실제 다운로드가 존재하지 않는다는 증거가 아니다. 스크립트/폼 실행, 인증 우회, 임의 URL 추측을 하지 않았다. 원본 파일은 아직 0. 페이지 hash/버전은 원본 파일 hash나 데이터 시점이 아니다. 공식 파일 취득·파일 권리 및 actual CRS/schema 별도.

## 2. 공개 역사 경계 품질

| 원천 | metadata 개수 | 실제 응답 bytes | 결과 |
|---|---:|---:|---|
| ADM1 (2021) | 17 | 208230 | 17/17 GEOS valid, Polygon 10/MultiPolygon 7, empty/duplicate/missing ID 0 |
| ADM2 (2020) | 229 | 1205179 | 원본 수신 후 feature count 불일치로 거절 |

고정 snapshot URL 및 현 metadata의 ID/연도/license/개수 일치 확인. ADM1 실제 SHA256 `1054a8cbec7ec0827e73ad4f05591a54d08f8b68354785f71574c73fae0aff2b`, ADM2 `97f9064d72bc6a047d61eab951ba80036e22850b53dc6fc817ee21cff0f52a4f`. ADM2 검사기에서 actual count를 출력하기 전에 중단했으므로 정확한 개수를 추측하지 않는다. 원문 재취득 시 같은 hash인지 확인, feature 수와 ID 중복/정의 차이를 분리해 조사. ADM1은 coarse 역사 자료 구조의 통과일 뿐, 최신 공식 경계·공간 정확도·권리·법적 행정경계·overlap/gap·L1/L2 package 승인 아님. ADM2의 upstream 조건 또한 미해결. 승인 없이 대체하지 않는다.

## 3. 지형
공개 Copernicus GLO90 object listing HTTP200. 응답의 10개 object 중 TIFF7(합계 13220669 bytes), `IsTruncated=true`. 부분 목록의 수치이며 전체 객체나 파일/표고값 취득이 아니다. GLO90 DSM/원천 라이선스 및 국내 DEM 필요 검수 유지. 별도 동의·원본 raster 취득/분석 없음.

## 4. 진행 상태 및 다음
실제 접근/구조 증거로 P2-B 부분 진전, 권리 원천 검토로 P2-C 부분 진전. **두 단계의 실제 완료 gate는 여전히 blocked.** 국내 공식 파일과 실제 동일 범위/시점/CRS/정답 결합·최종 권리 미완료. 사용자 제공 공식 archive 후보: [GIS건물통합정보](https://www.data.go.kr/data/15083092/fileData.do), [상가정보](https://www.data.go.kr/data/15083033/fileData.do), [표제부](https://www.data.go.kr/data/15044720/fileData.do), [SGIS 통계 및 경계](https://www.data.go.kr/data/15129688/fileData.do), [NGII DEM](https://www.data.go.kr/data/15059920/fileData.do). 실제 선택 지역 범위 및 판본/원본 권리 기록 필요. 파일/계정/키를 공개 저장소에 업로드하도록 요구하지 않음. 실제 geographic region package 0. P2-A/D/E 미완료 및 P1 R6/P3 보류. 연구 CI 전용 라이브러리 외 제품 의존성/코드 변경 없음. [장부 v0.32](research-data/p1-research-closure-register-v0.32-2026-12-03.json).

**U193 후속:** [연구181](181-official-geodata-intake-and-adm2-count-audit.md) · [수신 계약](research-data/p2-geographic-intake-contract-v0.1-2026-12-03.json). 공식 원본 경로·부속권리 및 safe ZIP preflight, ADM2 같은 hash의 count 진단 준비. 실제 공식 원본 및 게이트/P3 미결.
