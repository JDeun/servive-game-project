# U150 — 실제 native 연구 재현 및 전수 GIS 증거

2026-12-02 KST. 기준 main `66fb85973c28eaadbbf35587d0911c5a1d99d2cd`(U149). [U149 재감사](131-technical-research-convergence-and-handoff-audit.md)의 G04 후속이다. [통합 runner](../experiments/u150-reproduce-native-research.mjs) · [실제 실행 결과](../experiments/u150-native-reproduction-results.json) · [환경·초기 실패·원본 보존 감사](research-data/u150-native-reproduction-audit-2026-12-02.json). #2/#9/#15/#17. D01/D18/D24/D25/D26/U87/U21 유지.

## 1. 판정

**13개 역사적 보고서 중 12개를 실제 native CLI로 재현했다. U143 한 건은 당시 입력이 보존되지 않아 blocked이며, 실행한 역사적 결과의 실패·내용 불일치는 0이다.** U140의 기존 5-suite runner도 원본 그대로 실행했다. U144는 역사적 19개 표본을 정확히 복원·재현한 뒤, 같은 고정 원본의 377개 전수 실행을 별도 새 증거로 추가했다.

최종 환경은 Node **22.16.0**, CPython **3.12.16**, Linux x64다. 단순 함수 추출·격리 평가가 아니라 파일에 있는 기존 CLI 진입점을 child process로 실행했다. U146에는 실제 고정 scenario 파일을 전달했고, 외부 자료·라이브러리는 원래 commit/blob을 확보했다.

| 연구 | 실제 결과 | 기존 보고서와 비교 | 검사 |
|---|---|---|---:|
| U119 — 접촉 정책 mock | 재현 | 바이트 및 전체 JSON 일치 | 22/22 |
| U126 — 자산 repository·Core replay | 재현 | 사전 선언된 기대 보고서 metadata 3개만 제외 후 전체 JSON 일치 | 26/26 |
| U131 — Yuka NPC 정책 | 재현 | 바이트 및 전체 JSON 일치 | 24/24 |
| U136 — 인구 LOD·집계 | 재현 | 바이트 및 전체 JSON 일치 | 25/25 |
| U139 — 시나리오·카탈로그 manifest | 재현 | 바이트 및 전체 JSON 일치 | 20/20 |
| U141 — 역사 OSM 품질 | 재현 | 바이트 및 전체 JSON 일치 | 12/12 |
| U142 — 건물 자료 후보 결합 | 재현 | 바이트 및 전체 JSON 일치 | 16/16 |
| U143 — 사업체 주소 후보 | **blocked / 미실행** | 당시 수기 관측 23행 snapshot 미보존 | 역사 기록 14/14, 이번 검사 아님 |
| U144 — 역사 GIS 표본 19개 | 재현 | 버전·게이트를 포함해 바이트 및 전체 JSON 일치 | 19/19 합성 검사 + 실제 표본 집계 |
| U145 — 지역 역할·유한 용량 | 재현 | 바이트 및 전체 JSON 일치 | 24/24 |
| U146 — 복합 배정·격자 MILP | 재현 | 바이트 및 전체 JSON 일치 | 11/11 |
| U147 — 동적 용량·과부하 | 재현 | 바이트 및 전체 JSON 일치 | 40/40 |
| U148 — 손실·회복·계보 | 재현 | 바이트 및 전체 JSON 일치 | 39/39 |

U140의 5개는 위 표 첫 5개와 같은 연구다. 중첩 suite나 명명 검사 수를 더해서 연구 완성률·제품 coverage로 환산하지 않는다. U144의 추가 377개 실행도 역사적 보고서 재현 건수에 한 번 더 넣지 않는다.

U145의 oracle/permutation 512건과 seed128, U146 oracle/permutation96건, U147 조건·행동 matrix80건, U148 matrix32건·accepted history3개/28 events까지 보고서 전체 값이 일치했다. 이는 작성된 연구 fixture에 관한 결과다. 실제 제품의 단일 자산 원장, 영속 저장, 동시성, 사람 관찰·기기 성능을 검증한 것은 아니다.

## 2. 비교·출처 기준

새 runner는 원래 U140 register와 runner, 그 local pins26개, U141~148의 runner/report16개, OSS 원본·라이선스16개, 외부 지리 파일4개의 **서로 다른 파일 pin64개**를 실제 바이트로 검증한다. U140의 OSS checkout HEAD도 네 개 모두 정확한 commit인지 확인한다. 각 child process의 명령, UTC 시작 시각, exit code, stdout/stderr 바이트 수·SHA-256과 전체 canonical JSON SHA-256을 남긴다.

비교에서 객체 key 순서는 의미 없는 것으로 취급하지만 배열 순서, 모든 필드·값·자료형은 보존한다. 수치 tolerance, 배열 정렬, 광범위 metadata 제거를 쓰지 않는다. U126의 `sourceCommit`, `sourceBlobs`, `execution`은 [U140 register](research-data/research-reproduction-and-release-gates-v0.1-2026-12-02.json)에 이미 명시된 **기대 보고서에만 있는 필드**다. 실제 출력의 필드를 제거하지 않는다. 이 예외를 다른 연구로 확장하지 않았다.

11개는 실제 stdout 바이트도 역사적 JSON 파일과 같았다. U126은 그 metadata 때문에 바이트가 다르지만 사전 계약대로 비교한 전체 내용은 같다. **U141/U142/U145/U147/U148 및 일부 선행 보고서에 하드코딩된 “isolated JS/native 미실행” 문자열은 역사 기록 그대로 남겨 두었다.** 이번 native 실행 사실은 U150 outer provenance에 기록하며, 그 문자열을 수정해 재현했다고 주장하지 않는다.

비교기 자체의 9개 검증은 key 순서, 배열 순서, 같은 통과 수를 가진 내용 변조, 필드 누락·추가, 숫자/boolean 구별, 한정된 metadata 예외, 실제 metadata 추가 거부, top-level count와 checks 배열의 공존을 다룬다. 원래 연구 runner의 검사를 바꾸지 않았다.

## 3. U144: 정확한 표본 복원과 새 전수 실행

### 역사 표본

고정 `vworld_daechang.json`을 원래 U144의 `source_rings()`와 `select_sample()`에 입력했다. 원래 선택 규칙과 ASCII compact JSON, 마지막 개행으로 직렬화한 19개 표본이 [U144 문서](126-native-gis-and-region-package-gate-study.md)에 남은 fingerprint와 일치했다.

- 개행 전 8,225바이트, FNV-1a `f0c52b47`.
- 개행 포함 8,226바이트, SHA-256 `f0b334589215232ef541de4a23f5d35a409151f58d08312cb9fae81c535656cb`.
- 원래 `--sample` CLI 출력 2,809바이트가 역사적 결과와 동일. SHA-256 `727fe6bcd321e8a75d37c31339c890994ee7eeed4c3eabedbd1a310fdeec444e`.

따라서 U144의 원래 임시 표본 파일 자체가 사라졌다는 이유만으로 재현을 blocked로 남기지 않는다. 이번 복원은 보존된 암호학적 fingerprint에 의해 확인됐다. 원시 좌표 sample은 임시 파일로만 생성하고 제거하며 저장소에 추가하지 않는다.

### 전체 고정 원본 377개

원래 `--source` 진입점은 모든 원본 도형을 검사하면서 같은 역사 표본도 다시 검사한다. 출력에서 과거와 달라진 경로는 정확히 `/mode`, `/full_native_audit` 두 개다. 나머지 표본·버전·합성 검사·실제 증거 게이트는 전부 일치했다. 이 두 차이는 지워서 “과거 결과 완전 동일”로 표시하지 않고 **추가 전수 실행 증거**로 기록했다.

| 항목 | 전수 결과 |
|---|---:|
| 도형 | 377 |
| 좌표점, 폐합 포함 | 3,204 |
| 원 좌표 geometry valid | 377 |
| 투영 후 연구 검사 통과 | 377 |
| 격리 대상 | 0 |
| 원 좌표 bbox 후보 쌍 | 473 |
| 투영 bbox 후보 쌍 | 468 |
| 투영 STRtree와 brute force 일치 | true |
| 후보 중 disjoint / touch | 460 / 8 |
| equal / positive_area / other_zero_area | 0 / 0 / 0 |
| 대표점이 자기 도형 내부 | 377 |
| 왕복 최대 절대 수치 오차 | 2.842170943040401e-14 degree |
| 실제 동일 물리 개체 확정 | 0 |

원 좌표 bbox473과 투영 bbox468은 서로 다른 좌표계의 외접 사각형에서 나온 값이다. 투영 좌표계 안의 STRtree와 brute force 결과는 같다. 왕복 오차는 수치 변환 검사이며 현장 측량 정확도가 아니다. source CRS도 원응답 metadata가 아닌 publisher request code에서 온 조건이다.

출력은 3,489바이트, SHA-256 `362f470426668feb1cdd20d2deef36d50a9fba1fef0f15f714c911d062c5a6bc`. 전체 aggregate는 U150 결과의 `runs` 중 `kind=additional_full_source_evidence`에 보존했다. **L1/L2는 여전히 blocked**다. 실제 도형 전수 검증으로 공식 기원, 배포 권리, 자료의 공통 시점·범위, 사업체 입력, 물리 개체 정답 또는 실제 RegionPackage가 생기지 않는다.

## 4. 재현 환경과 실행 절차

### 고정 외부 입력

| 용도 | 저장소 | commit |
|---|---|---|
| Yuka | [Mugen87/yuka](https://github.com/Mugen87/yuka/tree/10591304811222d6856020d5de129b39ef43b58d) | `10591304811222d6856020d5de129b39ef43b58d` |
| tinyqueue | [mourner/tinyqueue](https://github.com/mourner/tinyqueue/tree/6f4349d466d79c6ccd3d243f26356efd65ac5b05) | `6f4349d466d79c6ccd3d243f26356efd65ac5b05` |
| ngraph.path | [anvaka/ngraph.path](https://github.com/anvaka/ngraph.path/tree/3dba5d04ace3317b487bee1f6e0e614ae57cd4f5) | `3dba5d04ace3317b487bee1f6e0e614ae57cd4f5` |
| graphlib | [dagrejs/graphlib](https://github.com/dagrejs/graphlib/tree/b68a0f9131f35ce08b59a66f37b90e7d2de792e6) | `b68a0f9131f35ce08b59a66f37b90e7d2de792e6` |
| 역사 OSM | [ahmedshingaly/T-Design](https://github.com/ahmedshingaly/T-Design/tree/7e878c19ba0243c46e874bef7ac25e01592fb3f9) | `7e878c19ba0243c46e874bef7ac25e01592fb3f9` |
| 건물 캐시 | [urbantraverse/map3d-korea](https://github.com/urbantraverse/map3d-korea/tree/6b82055b831847c22ef0f35bb23dbede78659a0b) | `6b82055b831847c22ef0f35bb23dbede78659a0b` |

OSM은 © OpenStreetMap contributors, ODbL의 역사적 제3자 snapshot이다. raw OSM, 개별 건물 주소·좌표·ID, 사업체 행을 새로 커밋하지 않았다. map3d 원본·자료 권리의 기존 미확인 판정도 유지한다. 외부 checkout은 `yuka/tiny/path/graph` 이름으로 동일 부모 디렉터리에 두고 각 고정 commit을 사용한다.

최종 Python 버전은 **NumPy2.3.5/SciPy1.17.0**, **Shapely2.1.2/GEOS3.13.1**, **pyproj3.7.2/PROJ9.5.1**로 역사적 보고서와 같다. MILP는 SciPy/HiGHS이며 CP-SAT를 새로 실행한 것이 아니다. 기본 환경에는 GIS 패키지가 없어 scratch venv에 고정 버전을 설치했다. 제품 `package.json`·lockfile·CI 의존성은 변경하지 않았다. Python assertions가 꺼지지 않도록 runner는 `PYTHONOPTIMIZE=0`을 지정한다.

Node는 [공식 v22.16.0 archive](https://nodejs.org/dist/v22.16.0/node-v22.16.0-linux-x64.tar.xz)의 SHA-256 `f4cb75bb036f0d0eddf6b79d9596df1aaab9ddccd6a20bf489be5abe9467e84e`를 같은 배포의 SHASUMS256.txt와 대조했다. 이는 재현에 사용한 판본이며 최신 판본 추천이 아니다.

저장소 root에서 아래 경로를 준비한 실제 경로로 바꾸어 실행한다. U150 runner는 다운로드·설치·원본 변경·과거 결과 덮어쓰기를 수행하지 않는다.

```sh
# Node 22.16.0 및 위 표의 고정 checkout을 준비한다.
# Python 3.12 환경의 예: 연구용 venv에만 설치한다.
python -m venv /tmp/u150-python
/tmp/u150-python/bin/python -m pip install \
  numpy==2.3.5 scipy==1.17.0 shapely==2.1.2 pyproj==3.7.2

node experiments/u150-reproduce-native-research.mjs \
  --upstream-root /path/to/pinned-checkouts \
  --osm /path/to/T-Design/openstreetmap.osm \
  --map3d /path/to/map3d-korea \
  --python /tmp/u150-python/bin/python \
  --gis-python /tmp/u150-python/bin/python \
  > /tmp/u150-native-results.json
```

최종 전체 실행은 각 실제 연구 CLI exit0, stderr0이며, **wrapper exit2**다. exit2는 U143의 blocked를 성공과 구별하기 위한 의도된 부분 완료 코드다. exit1은 실행·내용 비교 실패, exit0은 미해결 blocked까지 없는 완전 재현용으로 예약했다. 입력 경로를 생략하면 해당 외부 연구를 blocked로 기록하고 다른 가능한 실험은 실행한다. 잘못된 pin이나 Node major는 실행 전 거부한다.

### 초기 시도와 검사기 수정 기록

기본 Node24에서 기존 U140 runner는 원래 Node22 조건 때문에 종료했다. 조건을 지우지 않고 고정 Node22로 다시 실행해 통과했다. U145/U147/U148과 U141/U142의 Node24 선행 실행도 전체 내용이 일치했지만 최종 통합 결과는 Node22로 통일했다.

새 U150 wrapper 첫 실행에서는 U119/U126의 `checks`가 배열이라는 차이를 처리하지 못해 통과 수를 잘못 읽었다. 그때도 실제 child exit0과 전체 JSON 비교는 이미 일치했고, 새 wrapper의 count 판정만 잘못됐다. top-level `passed/total`을 우선하도록 수정하고 해당 회귀 검증을 추가했다. 고정된 G04 문구도 실제 실행 summary에서 계산하도록 바꿨다. [감사 JSON](research-data/u150-native-reproduction-audit-2026-12-02.json)에 최초 시도의 요약·hash·수정 이유와 최종 결과를 보존했다. 과거 연구의 실패를 고치거나 과거 결과를 재작성한 것이 아니다.

## 5. 원본 보존, 남은 조건과 다음 순서

U143은 관측 입력 자체의 checksum도 미보존돼 있다. 기존 CLI는 registry/geometry 두 캐시의 hash만 검증하고 관측 배열은 형식·집계만 검증하므로, 집계 일치로 당시 입력의 동일성을 확인할 수 없다.

기준의 보호 제품 경로21개, U137이 지정한 과거 결과19개, U141~148 runner/report16개를 실제 Git blob 바이트로 다시 확인했다. 기존 추적 파일 변경은 README 인덱스뿐이다. 제품·시나리오·DB·기존 실험·역사 결과·워크플로는 그대로다. 기존 제품 CI의 npm/browser 검사는 연구 suite와 구분하며 이번 연구 실행을 CI가 자동 수행했다고 표시하지 않는다.

| 항목 | U150 이후 판정 |
|---|---|
| G04 — native 재현 | **12개 재현 근거 확보, U143만 입력 부재로 blocked.** 전체 게이트 종료는 하지 않음 |
| U143 복원 조건 | 원래 23행 snapshot과 신뢰할 수 있는 원출처 연결 필요. 보고서 집계에 맞춘 역구성이나 현재 페이지 재취득을 과거 재현으로 사용하지 않음 |
| U143 복원이 불가능할 때 | 역사 결과는 한계와 함께 보존. 별도 판본에서 승인된 새 관측 입력·취득 시점·원본 hash를 보존해 새로운 실험으로 수행 |
| G02 — 실제 지역 자료 | native 전수 geometry 근거 추가. 권리·공식 기원·공통 범위/시점·실제 정답은 미해결, L1/L2 blocked |
| G03 / CAT00 | 원본31규칙/1119 distinct cell 및 첫 범위 후보 유지. 선택 행동 계약·범위 승인 아님 |
| G05 / T01~10 실제 통합 | 실제 제품 Core·영속성·기기 측정은 해당 구현 단계에서 수행 |
| G06 / G07 | 실제 사용자 관찰 및 소수 표현/음향/무음 시안·권리·제작량 검수 필요 |
| G08 / G09 / G10 | 첫 범위·플랫폼 결정, 선택형 LLM 평가, U21/R00 개발·출시 승인은 각각 별도 |

U150으로 광범위 알고리즘 탐색이나 새 독립 상태 모델을 추가할 이유는 생기지 않았다. 다음 우선순위는 #12의 기존 시제품 실제 관찰, #13의 소수 표현 시안·권리/제작량, #14의 첫 범위·플랫폼 판단이다. 실제 지역이 필요하면 #9의 원본·권리 조건을 병행한다. 승인 이후 구현 순서는 [U138](120-canonical-world-interface-and-transition-contract.md)/[U149](131-technical-research-convergence-and-handoff-audit.md)의 V0~V6와 X01~X13을 따른다. **#2/#9/#12/#13/#14/#15/#17, T01~10/CAT/R00 및 U21 상태를 임의로 닫거나 해제하지 않는다.**

