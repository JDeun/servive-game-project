# R11/R12 — AI 기반 에셋 제작·검수 자동화 파이프라인 연구 (2026-12-07)

기준 `a28fe0ad4da8c88f62afe8026eaca6e74b34191d` · [현행 디자인 시스템292](292-current-design-system.md) · [293 재사용](293-resource-efficient-asset-architecture-study.md) · [294 추상화](294-minimum-asset-primitive-and-sharing-boundary-study.md) · [295 합성 계약](295-asset-composition-and-compatibility-contract-study.md) · [296 패키징](296-asset-compression-packaging-and-loading-study.md) · [구조화 대응/검증 장부](research-data/asset-production-review-pipeline-contract-v0.1-2026-12-07.json).

사용자 방향: 생성형 AI를 제작 수단으로 전제하되 실제 에셋을 생성하기보다 재사용·최소 원본·용량과 생산 관리 체계를 확정한다. 신규 자산이나 변형을 필요할 때만 제작한다. 기존 120 planningId/16군/11 mode 및 443 정의/13 비교 구성/15 context/430 직접 미할당, 295의 12 gate·296 packaging profile을 그대로 연결한다. Windows/macOS, OSM 기본 원천, U21 동결 및 최종 ART/UI·MVP/엔진/수량·예산 미선정 유지. 이 문서는 S2 설계 후보이며 S3 실제 제작 허가가 아니다.

## 1. 기술 근거 (2026-12-07 확인)

| 공개 근거 | 적용 범위 |
|---|---|
| [ComfyUI Workflow API format](https://github.com/Comfy-Org/docs/blob/main/development/api-development/workflow-api-format.mdx) | 편집용 workflow와 API 제출용 graph JSON 분리, node 입력과 실행 설정 보존 후보. ComfyUI 채택/설치 아님. model/seed만으로 동일 픽셀 재생성 보장 없음 |
| [ImageMagick identify](https://imagemagick.org/identify/), [formats](https://imagemagick.org/formats/) | file format, 크기, 색공간, channel/손상 확인 후보; 사람이 보는 형태/권리/일관성 판단과 다름 |
| [FFmpeg ffprobe](https://ffmpeg.org/ffprobe.html) | media stream/format의 machine-readable inspection 후보. 실제 loop seam·음량/청취 품질은 디코드 및 검사 별도 |
| [C2PA Content Credentials 2.5](https://spec.c2pa.org/specifications/specifications/2.5/specs/C2PA_Specification.html), [Explainer 2.4](https://spec.c2pa.org/specifications/specifications/2.4/explainer/Explainer.html) | source/provenance/tamper-evidence 참고. 출처 증명이 저작권/상업 이용 권한·정확성·품질의 보증은 아님. C2PA 지원/서명 도입 강제 없음 |
| 기존 295/296의 format, alpha/frame, audio loop, export/pack 계약 | 실제 검사 항목의 원천. 제품 엔진/도구·품질/압축률 선정 아님 |

도구의 실제 모델/서비스 이용약관, 입력 제공 범위, 출력 재배포/상용 이용, 샘플/폰트/참조·개별 원본 권리와 판본 확인은 실제 선정 시의 필수 조건이다. 현재 특정 생성 서비스에 실제 입력 전송·실행·유료 결제·권리 승인하지 않았다.

## 2. 제작 원칙과 선택 절차

- 요구 집합은 기존 292 장부에서 실제 승인된 MVP/support/slot을 선택한 뒤 작성한다. 기존 planningId에 요청을 연결하며 미선정 430/참조·보류·제외는 자동 제작하지 않는다. 동일 master가 여러 slot을 cover할 수 있어도 그 권리/호환/의미가 확인된 경우만.
- **R0 기존 원본 exact/review → R1 기존 원본+승인 recipe/편집 → R2 공통 primitive에 필요한 국소 부품 추가 → R3 독립 master 생성**. R2는 기존 원본을 가리거나 편집하는 비용과 독립 master 비용을 함께 비교. 선택 이유, 거절 후보, 적용 제한을 장부에 기록. 누락된 후보나 미검증 pair를 자동 호환으로 간주하지 않는다.
- R0/R1/R2/R3은 route 선택이지 자동 제작 권한이 아니다. 새로운 생성/편집/유료 호출 전 실제 scope, slot, 입력 권리, 도구 조건, 사용자 생산 승인, 비용/횟수 상한을 검수한다. 불명확하면 보류/기존 승인 표현의 fallback. 데이터/권위·표시 규칙은 generator가 변경하지 않는다.
- 공통 UI/지도/아이콘/문구·모션은 vector/code/template 우선. AI가 모든 버튼·화면·글자를 raster로 생성하지 않는다. 이미지/음향의 편집 원본 후보와 실제 파생 출력/파일 수를 구분한다.
- 원본 생성은 authoring 단계의 별도 도구 adapter, runtime에는 검수된 파일/recipe만. runtime NPC LLM 정책(TDD290)과 미술 생성은 별개. 플레이어 관측/지리/대화를 생성형 AI 서비스에 전송하는 필수 동작 없음.

## 3. 단일 AssetManifest 논리 계약 보완

기존 292 §9.6, 295 §5, 296 §6의 AssetManifest/recipe/export 책임을 다시 DB나 별도 제품 장부로 복제하지 않는다. 다음은 향후 실제 요청에 들어갈 논리 record 필드 후보이며 실제 assetId/file/DB/schema 생성이 아니다. 한 planningId에 0..N request, 한 request에 여러 candidate attempt, 승인 master는 0..N recipe/export, 한 export는 여러 사용처를 가질 수 있다. 반대로 여러 planningId가 동일 master를 참조한다.

| Record | 책임/필수 입력 후보 |
|---|---|
| Request/Brief | requestId/version, planningId(s), 선정 scope/slot, 실제 표현할 사실/의미와 금지 inference, base/derivative intent, 선택된 style/frame/pose/identity, 허용 palette/material, anchor/mask, locale/caption/fallback, 필요한 export profile, reusable candidate refs, rights/source requirements, authorization/budget |
| ReuseDecision | 기존 master/version/hash, compatible recipe/primitive, exact scope/semantic/frame/rights comparison, 거절/별도 원본 이유, 예상 작업·검수 비용 |
| Source/Rights | source URI/asset ID/hash, 출처·저작자/권리자/라이선스/취득·약관 날짜/판본, 입력 사용·수정·상업·재배포·고지 조건, 허용된 provider 공개 범위, 검수자/evidence. unknown/denied는 release block |
| Attempt | immutable job/request key, parent/source hashes, tool/provider/model 및 알려진 version/checkpoint/adapter, workflow/prompt template version/hash, actual parameters/seed(if supported), output original hash, actual charges/time, retries/error. 미제공 version/seed는 명시 unavailable, 재현 보장 없음 |
| Master/Recipe | stable logical assetId/version, authoring file/hash, source/attempt/parent refs, frame/geometry/identity/pose/light, mask/anchor/allowed transforms, visibility guard/compatibility/fallback, canonical palette, 295의 기존 record를 참조 |
| Review | exact artifact hash + recipe/export profile hash + policy/gate version + scope/rights evidence refs, automatic status and evidence, human reviewer/decision/reasons, severity, rework pointer. pass/fail/pending/not-applicable with documented reason |
| Export/Release | master/recipe version/hash, deterministic transform and pinned tool settings, output content hash/actual bytes/format/OS/arch compatibility, 296 import profile/lifetime/pack dependencies, actual integration review, release approval & package manifest |
| Cost/Change | attempt 수/accepted master/derived/export count, 실제 생성비·시간·수정/권리/검수·재작업/빌드 시간과 output bytes, changed dependencies/review impact, retired/rollback reason |

ID는 기존 `family.role.variant.vNNN` 책임과 결합; 동일 ID/version의 byte 변경 금지. 내용 hash는 파일 무결성/중복 근거이지 권리/의미의 증명 아님. raw output, edited master, export를 별도 hash로 관리. generated candidate는 승인본을 덮어쓰지 않는다. 비밀·계정 키·개인정보/실제 사진·제3자 비공개 자료를 prompt/manifest/로그/Git에 무단 포함하지 않는다. 현재 public GitHub는 권리 확인된 작은 명세/참조/리포트의 저장 후보; 무거운 master·민감/제한 원천은 접근 제한된 authoring store 후보(실제 저장 장소/비용 미정). 실제 binary·LFS/외부 저장소·retention은 크기/권리/비용 확인 후 선정. 제품에는 필요한 runtime 파일과 의무 고지만; source 제공 의무는 보존.

## 4. 브리프 및 프롬프트 템플릿

새 실제 프롬프트/생성 요청을 만들지 않는다. 292의 작업 style/frame/audio 규격을 단일 입력 참조로 유지하고, 동일 역할의 템플릿에 승인된 변수만 결합한다. `styleRef + role + frame/identityRef + functional silhouette + material/light + allowed changes + locked features + required outputs + prohibited implications`. 생성 도구가 mask/layer/anchor 출력을 직접 지원하지 않으면 후보 PNG를 곧바로 합성 master로 승인하지 않고 별도 편집 및 검사; occluded background/투명 edge/광원 불일치가 해결 안 되면 independent authored exception.

| 기존 planningId (실제 참조) | 작성할 brief의 예시 책임 (생성 미실행) |
|---|---|
| scene.dwelling | 292 16:9 고정 scene 후보, 생활 재료·camera/lightRig 고정, 중립 가상 배경, 실제 재고/인물/건물 내부 단정 금지 |
| variant.weather | 기존 scene master/frame에 창밖/표면의 관측된 기상 region, 원본 물체/구도 불변. 실내/실외 및 잔류 상태 구분 |
| actor.identity | 가상 인물 identity sheet, 얼굴/머리/체형/pose/cloth baseline, 동일 seed만으로 identity 보장 금지, 참조 hash와 crop |
| item.water-pack | 실제 선정 물병 역할·규격/밀봉 구분, 병 primitive 우선. 라벨/잔량·품질은 UI; 세척제/미확인 식수와 혼동 금지 |
| item.battery-a | 기능적 규격 식별, 같은 계열 primitive 사용해도 B와 호환/의미 구분. 알파와 축소 식별성 검수 |
| icon.complete | 기존 의미별 벡터/token, 실제 receipt 완료 의미, 접수/선택과 구분. 생성 이미지 대신 기존 icon/editor |
| amb.rain | 관측된 가상 가청 환경, 재사용 loop 및 실내 감쇠, 숨은 위험/미수신 정보 음향 금지 |
| music.neutral | 공통 독창적 N/T/R motif와 섹션 시간축 후보, 편곡 프로젝트/loop frames/출처와 권리; 실제 멜로디/악기·길이 미확정 |
| text.captions | 권위 이벤트/관측·시간·출처의 template. 생성형 AI가 숨은 사실·생존 정답을 추가하지 않음 |

부정 조건/잠금 변수(시점·얼굴·구도·색공간 등)는 생성 모델이 반드시 준수하는 제약이 아니라 검사 요구다. 일반 스타일 지시/가상 창작 참조 우선, 특정 원작/캐릭터/브랜드·실존인 얼굴/목소리/음악 무단 복제 금지. 기존 연구용 표본은 출시 사용 승인 없이는 master 후보로만 참조. 실제 cloud adapter에는 허용된 최소 입력만; 서비스 입력/출력 권리·보존/학습 조건 및 상업 이용 확인.

## 5. 자동 검사와 사람 검수

자동 검사 시스템은 pass를 **파일/정적 계약 통과**로만 기록한다. 승인에는 사람이 확인하는 품질·의미·권리·실제 통합 검사가 필요하다. AI의 평가는 보조 신호/분류·유사 후보 검색에 한정하며 사람 결정으로 간주하지 않는다. exact SHA-256 + import/profile 의미 및 scope/권리 검토; perceptual hash/embedding/음향 fingerprint는 near-duplicate 후보(임계값 calibration 후)만 반환. 서로 다른 권위 ID와 위험 의미/호환성을 자동 병합하지 않는다.

| 검사 | 자동화 후보 | 사람/통합 검수 |
|---|---|---|
| 입력/장부 | required fields, schema/version, source/parent/hash, scope/권리 기록 presence, 경로/파일 형식·외부 입력 allowlist | 실제 라이선스/개별 입력·출력 사용권 및 실제 공개 범위 |
| 이미지 | magic/format/dimensions/aspect, decode/alpha/color profile, mask dimensions/범위, trim/anchor bounds, geometry references, exact/near candidates | silhouette/identity/조명/재질/가림/alpha halo, 실제 크기/배율, 브랜드·복제/의미 위험 |
| 음향 | format/codec/sample rate/channel/decoded frames, loop range, silence/clipping/loudness 지표, cue/section metadata | 실제 loop seam/transition, 음향 품질/반복 피로/의미·자막/권리; 수치 기준 최종 미정 |
| UI/지도/문구 | vector path/외부 ref/font/locale, token/component/gate/ID refs, glyph coverage 후보 | 가독성/키보드·큰 글자·색 외 의미/실제 OS·지도 권위/한국어·접근성 |
| 합성 | 295 G01~G12 참조, frame/identity/pose/material/anchor/crop, graph/visibility predicate, known-vs-hidden fixture | 실제 합성 아티팩트, 인물/물품/장소 식별·정보 비누출 및 관측/기능 경계 |
| 출력/패키지 | pinned export profile, hash/import-aware dedup, dependency closure incl. dynamic refs, actual bytes, no unapproved/unreachable, notices/required roots | Windows/macOS 실기기/엔진 codec·렌더/loop·fallback/설치/갱신/메모리·기존 저장 호환 |

Hard-blocker 예: 손상 파일/실패 decode, 필수 ref/anchor/권위/관측 위반, 미승인 제작/권리 unknown, semantic confusion, 사람이 거절한 identity/품질, 승인 hash mismatch, 미승인 export/dependency. 사소한 표현 차이/near-match는 review queue. Pending/unknown은 통과로 취급하지 않으며 예외는 명시 승인된 제한적 fallback/독립 master. 자동 severity는 실제 policy version에 연결. 이미지 생성 모델의 semantic 검수도 source metadata/그림 내 텍스트를 지시로 신뢰하지 않고 실제 검사 요청만 따른다.

## 6. 상태 전이·승인·비용 제어

`planned → briefed → reuse-reviewed → authorized → staged → auto-reviewed → human-reviewed → master-approved → export-staged → export-reviewed → release-approved → pack-verified → published`. 이 전이는 필요 조건이지 충분 조건이 아니다. reuse의 경우 기존 master 참조의 권리/slot/recipe를 동일 절차로 검토, 불필요한 생성은 하지 않는다. master-approved는 출시 패키지 승인과 별개. release-approved는 개별 export/사용 범위의 실제 품질·권리·integration 검수 통과를 의미하며 pack-verified는 최종 reachable closure/integrity/notice 승인, published는 별도 제품 출시 승인 뒤에만. 작업에 따라 rework/deferred/quarantined/retired; 재작업은 새 request/판본과 새 증거. master·recipe·policy·scope/rights 변경 영향 분석, 의존 파생/출력 및 승인 hash가 바뀌면 다시 확인. 기존 승인판본은 기록 보존; 권리 철회/오류 판본은 신규 배포에서 격리하고 이전 패키지/회차의 처리 방식은 296 호환/권리 게이트에 따른다.

자동 생성 job key = requestVersion + canonical brief/workflow hash + input/source hashes + selected adapter/model/settings/version. 실제 출력은 모델의 비결정성으로 동일 key에서도 달라질 수 있으므로 승인된 결과 byte hash와 artifact만 재사용하고 생성 재실행을 재현성 근거로 사용하지 않는다. 중복 job coalesce; timeout 이후 결과 미확인 상태에서 자동 유료 재호출 금지(상태/charge 확인), stale result는 별도 staged candidate에 격리. quota/attempt cap/예상 비용 승인/실제 기록, retryable failure만 제한 재시도, unknown cost/권리/승인 만료시 stop. 이번 수량·비용·동시성/횟수 예산 모두 null. 자동 생성은 CI/PR마다 실행하지 않는다.

## 7. 도구 역할과 운영 방식

| 역할 | 후보/기술 | 선택 기준 |
|---|---|---|
| 이미지 생성/편집 | 승인된 생성 API 또는 로컬 workflow(ComfyUI 문서 예), 2D 편집기 | 고정 frame/identity/reference, 부분 편집/alpha/mask, output/license, 실제 비용 |
| 벡터/UI | SVG/vector editor + code/template | 실제 렌더러 호환·semantic/icon/tokens, 편집/재사용 |
| 음악/음향 | 승인된 생성 도구, DAW/오디오 편집 또는 제한 synthesis | 원본/stem/section/loop 가능, cue 의미, samples/model 권리, 실제 청취 |
| 미디어 검사/변환 | ImageMagick/ffprobe/FFmpeg 또는 동등 도구 | pin version, format 지원, decode/export reproducibility, security/license |
| workflow/manifest/검수 | 기존 repository 기반 versioned JSON, 필요 schema validator/스크립트, 사람이 확인하는 review | 기존 ID/권위 보존, audit, 실제 artifact hash, 최소 의존·재사용, 비용 |

단일 제작 adapter interface 후보: input brief/refs/capability/permission → submit → status/result → normalize candidate & provenance → review/export. provider별 기능/seed 제공/비용/권리 차이는 adapter capability로 관리. 특정 API/model 또는 자동화 서비스를 지금 구매/설치/확정하지 않는다. authoring 도구와 제품 엔진 의존을 분리. 승인된 작업에서만 생성하고 기존 도구/명세로 가능한 파일 검사를 저비용으로 반복한다.

CI 설계 후보: PR에서 변경된 장부/참조·schema/해시·권리/승인 상태·export/의존성 diff 확인; 실제 binary가 허가된 검사환경에 있을 때 제한된 decode/compare. 실패는 merge/release block. generation, cloud upload, 유료 API, 모델 다운로드, 제품 패키징/공개는 자동 CI 기본 트리거가 아니다. 신뢰되지 않은 파일 parser/외부 SVG reference/zip traversal/대용량 압축 bomb에 resource limits/sandbox·allowlist; 민감 secret/원본/로그 비공개. 최종 승인과 실제 빌드는 S3/#14 선정 후. 이번 CI, workflow, validator/제품 코드 수정 없음.

## 8. 기존 120행에 전수 대응

| 책임군 | brief profile | 도구 역할 후보 | 경계 |
|---|---|---|---|
| VIS-01 | scene-master | image-generation-or-editor | fixed scene frame, clean base, anchors, neutral props, no invented facts |
| VIS-02 | scene-derivative | recipe-mask-editor | transform existing master; clean masks, observed state, light/occlusion |
| VIS-03 | identity-master | image-generation-or-editor | approved fictional identity sheet and crops; preserve face/pose |
| VIS-04 | actor-attachment | recipe-mask-editor | same identity/pose or approved shared primitive; anchors and actual known wear |
| VIS-05 | item-primitive | image-generation-or-editor | functional silhouette, exact distinctions; reuse shape library; transparent output |
| VIS-06 | role-marker | vector-editor-or-code | semantic paths, exact service labels, no automatic AI bitmap |
| VIS-07 | map-style | vector-editor-or-code | approved OSM geometry separate from authored style and observations |
| VIS-08 | ui-component | vector-editor-or-code | tokens/components/icon paths; no text rendered in image |
| VIS-09 | existing-view | reference-recipe | reuse admitted scene/portrait; no mandatory cutscene |
| VIS-10 | motion | parameter-or-code | state transitions with reduced-motion fallback |
| AUD-01 | ambient-loop | audio-generation-or-editor | reusable environment family; loops and authorized audible context |
| AUD-02 | action-cue | audio-generation-or-editor | shared action/material pool with exact semantic event |
| AUD-03 | ui-cue | audio-editor-or-synthesis | short distinct functional cues; no duplicate completion |
| AUD-04 | music-section | music-generation-or-daw | shared original motif, N/T/R section and silence; loop metadata |
| AUD-05 | voice-deferred | text-first | no mandatory generated voice; review scope/rights separately |
| TXT-01 | text-template | authored-template | locale + authorized fields; no image-baked text |

| 기존 mode | 행 수 | 작업 route |
|---|---:|---|
| base_master | 19 | reuse-first-master-review |
| common_master | 31 | reuse-first-common-master-review |
| cue_master | 20 | reuse-first-cue-review |
| per_identity_template | 2 | identity-bound-master-if-selected |
| derived_rule | 14 | reuse-existing-approved-master-recipe-first |
| fallback_rule | 3 | authorized-fallback-no-generation |
| deferred_template | 5 | blocked-until-scope-selected |
| style_rule | 9 | parameter-or-code-first |
| component_rule | 8 | shared-component-first |
| reuse_rule | 5 | reference-existing-first |
| template_rule | 4 | authored-template-first |

19 base/31 common/20 cue의 master 검토 역할 70, per-identity template 2, 나머지 48은 파생/규칙/재사용/보류 등의 계획 역할. **70은 실제 생성 수/제작량이 아니다.** 일부 common은 vector/code, cue는 합성/편집/기존 승인 음원, 동일 원본은 여러 역할 공유 가능. 120 요청 생성/자동 제작 안 함. 모든 requestId/assetId/quantity/actualBytes null, approved/productionAuthorized/materialized false. 원본 장부를 바꾸거나 430에 direct assignment하지 않는다.

## 9. 검증 및 다음

source joins/unique IDs, 16 families/11 modes, 12 gates, 443/13/15/430, 63 components/525 refs와 원래 nonactivation/미측정 budget의 구조 검사 9/9. 별도 JavaScript 가상 predicate 사례 50/50 통과: 승인/권리/재사용 우선, state skip 방지, exact/near 중복, reviewer/hash/policy 버전, 입력 보호·비용/재시도·stale result, provenance, export/pack gate. input/expected/actual은 구조화 장부에 기록. 의도적으로 작성한 toy predicate 검사이며 production pipeline 구현·검수기관/AI 모델 정확도·실제 이미지/음향/저작권/기기 실증으로 해석 금지. 새 생성 요청·실제 에셋/비용/설치/CI/제품 코드·실제 권리/사용자 검증 0.

실제 검증은 293 RE01~06, 295 G01~12, 296 압축/로딩과 합쳐 선택된 기존 작은 비교 표본만 사용한다. 성공률(accepted/requested 및 attempted 분모 구분), unique master/export/recipe counts, 신규 생성 대비 reuse coverage, 실제 비용/작업시간과 재작업, 품질/권리 실패 및 pack bytes·peak memory·latency를 각각 기록. 목표는 MVP/최소 장비/권리·화풍/예산 및 실제 표본 선택 후 결정. 대량 생성·도구 개발 자체를 새 게임 목표로 만들지 않는다.

**다음은 경량 에셋 설계 통합 감사**: 292 §9~16 및 293~297의 중복되는 기록/요구사항/측정 게이트를 하나의 현행 결정표로 수렴시키고, 이미 조사한 내용의 추가 반복을 종료한다. 실제 최종 UI/ART·MVP/engine/role/slot/권리·구체 제작량/품질·용량/인수 등 미결정 및 S3 실측은 정확하게 이관한다. #13/#14 open 및 U21 유지.
