# Game-Anything — 개발·검증 하네스 선별 재사용 검토

2026-12-07 KST · 우리 기준 4768806c9aa55bdabeae592c0e6e11ba15c38a00 · upstream [고정 commit 69a6e4d](https://github.com/HKUDS/Game-Anything/commit/69a6e4d3eda59c7b604e62cb0ceb0c1b4d340f82). 사용자 요청은 검토 결과의 문서화 및 결정 정렬이다. 설치·실제 채택·엔진 선정·제품 개발 재개 승인으로 확대하지 않는다.

## 1. 확인 범위

[README](https://github.com/HKUDS/Game-Anything/blob/69a6e4d3eda59c7b604e62cb0ceb0c1b4d340f82/README.md) News: 2026-12-06 최초 공개, 16 launch games. [package.json](https://github.com/HKUDS/Game-Anything/blob/69a6e4d3eda59c7b604e62cb0ceb0c1b4d340f82/package.json) v0.1.1, Node >=20.10.0, ESM, Playwright/Sharp/glTF 관련 의존. [LICENSE](https://github.com/HKUDS/Game-Anything/blob/69a6e4d3eda59c7b604e62cb0ceb0c1b4d340f82/LICENSE) MIT 고지 유지, [THIRD_PARTY_NOTICES](https://github.com/HKUDS/Game-Anything/blob/69a6e4d3eda59c7b604e62cb0ceb0c1b4d340f82/THIRD_PARTY_NOTICES.md) 및 개별 차용 파일/자산/서비스 별도 권리 검수. 모든 에셋·서비스를 MIT로 간주하지 않는다.

[harness 계약](https://github.com/HKUDS/Game-Anything/blob/69a6e4d3eda59c7b604e62cb0ceb0c1b4d340f82/harness/README.md)은 AI coding assistant용 browser game 제작·검증 skills/CLI/kits/agent API와 GameHub를 제공. ga pack은 store media 생성이지 native installer/전체 용량 검증 아님. Windows native harness 설치 미검증, WSL 안내. Godot/Unity는 browser export·JS rules bridge 중심. 초기 프로젝트이므로 고정 판본·최소 의존 검토.

## 2. 후보 정렬 (H, 실제 채택 전)

| ID | 기능·고정 근거 | 현행 처분 | 기존 책임 |
|---|---|---|---|
| GA01 | [asset import·변환·검수](https://github.com/HKUDS/Game-Anything/blob/69a6e4d3eda59c7b604e62cb0ceb0c1b4d340f82/harness/cli/lib/asset-import.mjs) | 부분 재사용 우선 후보 | 295/296/297 · #13/#14 |
| GA02 | [manifest·출처·alpha 검사](https://github.com/HKUDS/Game-Anything/blob/69a6e4d3eda59c7b604e62cb0ceb0c1b4d340f82/harness/cli/lib/assets.mjs) | 부분 차용 후보 | 297 · #13/#14 |
| GA03 | [generateAsset](https://github.com/HKUDS/Game-Anything/blob/69a6e4d3eda59c7b604e62cb0ceb0c1b4d340f82/harness/cli/lib/assets.mjs) | 현재 구현 그대로 채택하지 않음 | 297 · #13/#14 |
| GA04 | [domain rule·ground truth](https://github.com/HKUDS/Game-Anything/blob/69a6e4d3eda59c7b604e62cb0ceb0c1b4d340f82/harness/skills/ga-domain/SKILL.md) | 검증 원리 차용 후보 | 213~217/120/257 · #15/#12 |
| GA05 | [agent environment·replay](https://github.com/HKUDS/Game-Anything/blob/69a6e4d3eda59c7b604e62cb0ceb0c1b4d340f82/harness/cli/lib/replay.mjs) | 자체 권위 엔진 adapter 후보 | 120 X01~13 · #15 |
| GA06 | [coverage·정책 비교](https://github.com/HKUDS/Game-Anything/blob/69a6e4d3eda59c7b604e62cb0ceb0c1b4d340f82/harness/cli/lib/coverage.mjs) | 격리된 테스트 도구 후보 | 290 · #15/#12 |
| GA07 | [요구·build evidence·blind play](https://github.com/HKUDS/Game-Anything/blob/69a6e4d3eda59c7b604e62cb0ceb0c1b4d340f82/harness/README.md) | 기존 UX/QA와 연결 | 269/292 V24~29 · #12/#13 |
| GA08 | [Frost Relay survival template](https://github.com/HKUDS/Game-Anything/blob/69a6e4d3eda59c7b604e62cb0ceb0c1b4d340f82/harness/kits/genre-templates/survival-crafting/env-card.md) | 참고만, 제품 규칙 이식 제외 | 290 · #15 |
| GA09 | [Godot/Unity browser export](https://github.com/HKUDS/Game-Anything/blob/69a6e4d3eda59c7b604e62cb0ceb0c1b4d340f82/harness/kits/engine-templates/README.md) | 참고만, 엔진/스캐폴드 채택 제외 권고 | #14/#15 |
| GA10 | [GameHub/공개 catalogue](https://github.com/HKUDS/Game-Anything/blob/69a6e4d3eda59c7b604e62cb0ceb0c1b4d340f82/README.md) | 현재 출시 범위 제외 권고 | #14 |

GA-ID는 비교 행, 새 D-ID/요구사항/이슈 아님.

## 3. 에셋 계약

[import recipes](https://github.com/HKUDS/Game-Anything/blob/69a6e4d3eda59c7b604e62cb0ceb0c1b4d340f82/harness/skills/ga-assets/references/import-recipes.md) 및 asset-import 소스에서 PNG/WebP·audio import, trim/pivot, 원본/recipe/output digest, immutable bundle/repeat 검증, loop/crossfade/음량/true peak, bundle budget, 64 MiB source guard·provenance 확인. decodedTextureBytes는 base texel×4이고 mip/renderer allocation 제외. 296 전체 package/peak RAM·GPU 검증 대체 불가. glTF/meshopt/draco 등 3D 의존 일괄 도입 금지.

assets.mjs manifest/출처/alpha·checkerboard 검사는 후보. generateAsset은 OpenAI API key·유료 --yes, hero prompt 연결, 동일 경로 overwrite 및 provider terms 기록 방식이다. identity/권리/immutable 승인·비용 상한을 보장하지 않는다. 295 frame/identity/mask/visibility/semantic과 297 master/export·사람 품질/권리 승인·비용 제어 우선. upstream manifest는 파생 교환/검사 증거 후보이지 정본 AssetManifest나 world AssetInstance를 대체하지 않는다. 자동 유료 호출/외부 업로드 금지.

## 4. 권위 엔진·검증 연결

[game API](https://github.com/HKUDS/Game-Anything/blob/69a6e4d3eda59c7b604e62cb0ceb0c1b4d340f82/harness/kits/schemas/game-api.md), [replay](https://github.com/HKUDS/Game-Anything/blob/69a6e4d3eda59c7b604e62cb0ceb0c1b4d340f82/harness/cli/lib/replay.mjs), [coverage](https://github.com/HKUDS/Game-Anything/blob/69a6e4d3eda59c7b604e62cb0ceb0c1b4d340f82/harness/cli/lib/coverage.mjs), [eval](https://github.com/HKUDS/Game-Anything/blob/69a6e4d3eda59c7b604e62cb0ceb0c1b4d340f82/eval/README.md) 참고. reset=seed+RunBinding, step=기존 typed request/receipt, legalActions/observe=허용 actorView, snapshot/hash=검증 권한 한정. 동기 step/단일 idle/reward를 맞추기 위해 hybrid clock·job/중단/예약·거시 역사·종료 변경 또는 새 규칙 엔진 금지. 내부 snapshot/hash/미래 시드·숨은 세계가 agent policy/플레이어에 누출되면 제외. 동일 판본/seed/행동·receipt의 browser/headless parity; 선택 LLM은 기록된 정규화 proposal/response 또는 fixture로 재현.

groundTruth exact/simplified/fictionalised·근거/조건/예외 및 결과 검증은 213~217 생존 지식·복기와 연결. K:follow/violate가 모든 상황의 정답을 의미하지 않음. rule ablation은 격리 연구만, 권위·안전 invariant를 제품에서 제거 금지. coverage의 완료 episode·held-out seed 참고, 실패·중단·희귀 사건도 집계. dominance 50%, mastery 64 seeds, p95 100ms, phone/world surface 조건을 제품 기준으로 일괄 채택하지 않는다. 생존·자원·관계/피해·종료·정보 경계의 복수 지표와 paired 비교. AI playtest는 사람의 재미·정서·학습/접근성 증거를 대체하지 않는다. local policy trust의 subprocess는 로컬 권한으로 실행될 수 있어 코드/의존 검토·격리 전 실행 금지.

## 5. 한정 도입 검증 (V, 미실행)

| 대상 | 기존 인수에서 필요한 최소 비교 | 선정 조건 |
|---|---|---|
| GA01/02 | 승인 S3 PNG 1개+trim/anchor·loop 1개, 오류/권리/repeat import, 295/296 지표 | 기존 기능·권리 보존, 실제 공수 감소, 최소 의존/OS·codec 호환 |
| GA04/05/06 | 승인된 기존 Core 회귀 묶음의 browser/headless, X02/X08 hidden, X03/X06/X12 종료/실패/저장 | 단일 권위·동일 관측·회귀 보존, 비용 감소 |
| GA07 | 269/292 승인 과제 일부와 요구 ID/build/feedback | 새 시안 의무 없이 기존 UX 인수에 기여 |
| 전 후보 | 고정 파일/라이선스/의존 취약점/실행·유지비, 기존 방식 대비 | 필요한 부분만 direct reuse/부분 차용/미사용 결정 |

새 필수 연구/이슈/P단계 없음. #13/#14 S2/S3, #15 T01~10, #12 UX에서 필요 시 검증. 문서/소스 읽기 수준; npm 설치·실행·API/모델 호출·코드 차용·에셋 제작·권리 승인 0. 최종 채택 미정, U21 유지.

> **Q9 B 확정(2026-12-11): GA01/02(에셋 import·manifest 검수)만 부분 재사용 검증한다.** GA04/05/06 원리 차용 및 전면 도입은 채택하지 않는다. 검증은 미실행 상태이다.
