# R11/R12 — 재사용 중심 경량 에셋 아키텍처 연구 (2026-12-07)

기준 `7dc432c4dd47f33de1e5c991ecbbd4fe4a3b0907` · [현행 디자인 시스템292](292-current-design-system.md) · [미술/음향33](33-art-audio-and-narrative-direction-study.md) · [제작/배포45](45-first-scope-platform-and-production-study.md) · [기존 120행 장부](research-data/current-asset-production-plan-v0.1-2026-12-07.json) · [120행 재사용 경로 대응](research-data/asset-reuse-routing-v0.1-2026-12-07.json).

## 1. 목적과 범위

사용자 방향: 생성형 AI를 제작 수단으로 전제하고 도구 제품별 상세 선택보다 고유 원본·개별 제작 요소와 전체 배포 용량을 줄이는 설계 연구를 먼저 수행한다. AI가 조합마다 새 이미지를 생성하는 구조는 피한다. Windows/macOS 확정, U21 개발 동결, 최종 UI/ART·MVP/지원·엔진/도구·물리 수량 미선정 유지. 기존 [33 §3 및 U76](33-art-audio-and-narrative-direction-study.md)의 72/22와 64/20 산술, 292의 표현 권한/원본·파생/공통 모티프를 재사용하고 반복 연구하지 않는다. 이 문서는 원본 수 감소, 파일 중복 제거, 압축, 상주 메모리, 생산/QA를 독립 지표로 연결한다. 게임 기능/카탈로그/기획 범위를 변경하지 않는다.

## 2. 공개 근거와 적용 경계

| 근거 (2026-12-07 조회) | 기술 | 적용 및 한계 |
|---|---|---|
| [Nintendo Iwata Asks — Original Super Mario Developers, p4](https://iwataasks.nintendo.com/interviews/wii/mario25th/4/3/) | 구름/녹지 동일 부품 및 팔레트 변경을 개발자가 확인 | 형태와 색을 분리. 원작 자산 복제, 도트 화풍 강제 아님 |
| [NESdev pattern tables](https://www.nesdev.org/wiki/PPU_pattern_tables), [attribute tables](https://www.nesdev.org/wiki/PPU_attribute_tables), [nametables](https://www.nesdev.org/wiki/PPU_nametables) | 8×8 2bpp tile 16 bytes, 참조 기반 배치와 팔레트 | 원본과 배치 recipe 분리; 현대 고해상도 장면에 NES 메모리 수치 이식 금지 |
| [Godot NinePatchRect](https://docs.godotengine.org/en/stable/classes/class_ninepatchrect.html), [Unity 9-slicing](https://docs.unity.cn/Manual/9SliceSprites.html) | 모서리 보존·패널 크기 변경 | 공통 UI, 픽셀/축척/접근성 확인 |
| [Godot AtlasTexture latest](https://docs.godotengine.org/en/latest/classes/class_atlastexture.html) | atlas 영역 참조 | 동일 크기/필터/수명별 소형 icon packing 후보; 큰 atlas가 메모리/용량 항상 절약하는 것은 아님. latest 문서이므로 선정 안정 버전 재검증 |
| [Godot image import latest](https://docs.godotengine.org/en/latest/tutorials/assets_pipeline/importing_images.html), [Khronos KTX2 2.0](https://registry.khronos.org/KTX/specs/2.0/ktxspec.v2.html) | disk lossy/lossless와 GPU block compression 구분; Basis Universal transcoding | 실제 엔진/두 OS·GPU에서 호환/알파/작은 글자·아이콘/VRAM 비교. 2D 전량 VRAM compression 금지. 엔진 선택 아님 |
| [Godot AudioStreamRandomizer](https://docs.godotengine.org/en/stable/classes/class_audiostreamrandomizer.html), [Godot 4.3 audio import](https://docs.godotengine.org/en/4.3/tutorials/assets_pipeline/importing_audio_samples.html) | cue pool, pitch/volume, PCM vs Ogg 비용 | 효과음 family, 긴 loop/BGM 압축 후보. 의미별 cue·loop gap, decode 부담 실측 전 |
| 기존 33 §4 / 292 §9.5 | 수평 섹션과 수직 레이어 음악 | 같은 모티프, N/T/R 섹션 우선, 동시 stems는 별도 품질/상주/CPU 검증 |

공개 문서의 기술 지원은 본 프로젝트의 용량/프레임/공수 실증이 아니다. NES 원작 데이터/그림/음원 반입 없음.

## 3. 표현 아키텍처 후보 (권위 상태와 분리)

`ObservedView + selected role/slot → RecipeResolver → admitted master/version + compatible transforms/layers → render/mix → authorized caption/fallback`.

- 원본: 소수 역할별 기본 장면/인물 identity/물품 기능 형상/의미 아이콘/음향 cue, 필요 mask와 anchor, 편집 가능한 master. 독립된 배포용 파일 수와 다름.
- Recipe: masterRef, version, slot, crop, anchor, layer order, allowed transforms/material palette, visibility guard, compatibility predicate, fallback, optional presentationSeed. 명시된 관측 외에는 읽지 않는다. 같은 관측 입력이면 숨은 세계 상태 변화가 표시/소리를 바꾸지 않아야 한다. 시뮬레이션 RNG와 분리하고 회차/장소의 장식적 identity를 안정적으로 유지한다.
- 정적 변형은 빌드 시 생성하고 동일 출력 해시/설정은 공유; 작은 상태 조합은 렌더 시 적용. 런타임에 AI 생성/외부 호출/모델 다운로드를 요구하지 않는다. 모든 조합 pre-render 저장 금지. 비싼 조합만 제한된 cache 또는 검수된 baked exception; 용량 상한/퇴거/버전 무효화 및 동일 결과 유지.
- 승인된 관측/기능 범위를 못 충족하거나 마스크·조명/시점이 충돌하면 중립 텍스트/실루엣/무음 또는 별도 원본. 이미지에서 재고, 위험, 기능, NPC 능력 추론 금지. 단순 반전은 문자/비대칭/방향 의미가 없을 때만. 지도/렌더 배치/인벤토리 pixel은 권위 데이터 아님.

## 4. 기존 16 책임군 / 120 planningId 대응

- **VIS-01 (8행)** — `fixed_scene_kit`: fixed viewpoint + reusable role templates; additional unique geometry only for meaningful spatial difference.
- **VIS-02 (8행)** — `bounded_overlay`: observed-state mask, anchor, light/weather shader or neutral fallback; compatibility and occlusion gate.
- **VIS-03 (3행)** — `identity_master_crop`: stable individual identity source, crop/resize derivatives; generic silhouette when unapproved.
- **VIS-04 (5행)** — `compatible_actor_attachment`: only compatible fixed pose, garment, bag and wear overlays; identity-specific exception if needed.
- **VIS-05 (15행)** — `functional_shape_master`: functional silhouette + bounded color/label/material variation; semantic distinctions explicit; same master across slots.
- **VIS-06 (7행)** — `vector_marker_family`: shared role geometry, distinct actionable classes, semantic text/legend; no hidden status.
- **VIS-07 (5행)** — `vector_style_recipe`: OSM geometry + shared styling and observation-derived overlays; source rights separate.
- **VIS-08 (34행)** — `ui_component_or_icon`: shared design tokens, vector symbols, parameterized component, optional nine-slice; no image text.
- **VIS-09 (3행)** — `existing_scene_and_identity`: reuse already admitted scene/portrait plus text; no mandatory independent cutscene.
- **VIS-10 (3행)** — `parameterized_motion`: code-driven state transitions; reduced-motion equivalent.
- **AUD-01 (5행)** — `ambience_loop_mix`: shared observed ambience loops, conditional mix/filter, loop points; no hidden source.
- **AUD-02 (7행)** — `action_cue_family`: shared material/action cue pool, modest pitch/volume variation only when meaning unchanged.
- **AUD-03 (6행)** — `semantic_ui_cue`: reuse by identical meaning only; reject/select/complete/received distinctions preserved.
- **AUD-04 (5행)** — `motif_sections`: reuse short motif with horizontal sections first, optional synchronized stems only if measured benefit; silence.
- **AUD-05 (2행)** — `text_first_voice_deferred`: text first; voice not required, no runtime generation assumed.
- **TXT-01 (4행)** — `localized_template`: reuse authored templates and actual observed fields; no baked text or new facts.

기존 모드별 19 base + 31 common + 20 cue = 70 master/cue 역할 후보; 2 identity template, 나머지 48은 파생/규칙/보류/재사용 등. 70은 물리 원본 수가 아니며 dedup 후 확정량도 아니다. 120행에 하나씩 routing overlay를 연결하되 원래 장부를 변경하지 않는다. 13 비교 구성 및 15 공간 맥락, 430 나머지 정본의 처분, 63 components/14 책임/359 요구사항 및 23 비활성 operation 지위 유지.

### 4.1 개별 원본과 조합의 경계

- 장소: 기존 6 base 역할에서 고정 카메라/소실점·anchor를 유지. 벽/바닥/소품·빛·날씨/보이는 손상은 호환되는 부분 mask, shader, shared textures로 후보화. 방 안의 비 효과, 물체 앞뒤·그림자, 관측되지 않은 재고·위험 금지. 모든 건물을 조립하는 건축/3D 시뮬레이터는 요구하지 않는다.
- NPC: 기준 초상 + crop/출력 프로필. 의복/가방/오염 흔적은 검수된 같은 자세/anchor에서만 합성. 완전 paper-doll을 기본으로 하지 않으며 중요한 인물의 identity가 깨지면 독립 원본. 기능/나이/성별/건강은 표시만으로 단정 금지.
- 물품: 용기·기능 형태와 표면/라벨·상태 분리. 예: 두 물병의 형상 공유는 밀봉 여부/용량/사용 구분을 명시하고 혼동이 없을 때만. 전지 규격·약품 등 중요한 차이는 색만으로 구분하지 않는다.
- 지도/UI/텍스트: 벡터 역할·아이콘, 토큰, 공통 컴포넌트, 글꼴/문구 리소스. OSM 원천 및 region package 데이터 용량 별도. 동일 geometry/의미만 공유, 도로·위치·초안·실행/미확인 표시 보존.
- 음악/환경/효과: 공통 motif와 N/T/R 섹션, 호환 loop와 action/material cue pool. 음량·pitch·filter는 의미가 유지될 때만. 음악 정서는 실제 허용된 정보/주관 상태만 반영. 경보/접수·완료음 혼용 금지. 무음/자막 대안.

## 5. 배포/메모리/제작량을 별도 최소화

| 단계 | 후보 원칙 | 검수 |
|---|---|---|
| authoring | AI로 승인 대상 master/마스크를 오프라인 제작, 편집/수정, reference+prompt+모델/버전·입력 권리·해시 보존 | 독창성·형상/identity/일관성·상업/재배포 조건. 실제 도구 약관 확인 전 출시 금지 |
| build | master는 제품 번들 제외, 참조 그래프의 승인된 reachable runtime 파일만 export, exact hash dedup(색공간/alpha/sampler/loop 설정 의미 포함), 필요한 해상도만 | orphan/누락·중복·권리·패키지 diff. 지각 hash는 검토 후보이지 자동 병합 아님 |
| texture | 사진형 배경 WebP/JPEG 등 손실 후보, alpha/아이콘은 PNG/무손실 우선, 벡터는 필요 시 rasterize, KTX2/BC 계열은 비교 후보 | 축소/확대, 작은 기능 식별, alpha fringe, mip/padding/atlas bleed, 실제 GPU 상주량. atlas는 함께 쓰는 자원만 묶음 |
| audio | WAV 편집 원본; 긴 음악/환경음은 Ogg 등 압축 스트림, 짧은 cue PCM/가벼운 압축 비교, mono 가능성/loop points | 시작 지연·동시 decode·seam·클리핑/청취 피로·텍스트 대체 |
| runtime | 공통 자원 로딩, 지역/화면별 lazy loading, bounded cache, 사용 종료 후 해제. 동일 master ID/version 참조; 배포용 atlas/개별 파일 중복 탑재 방지 | first load/transition p95·peak RAM/VRAM·frame time·cold/warm/cache·실패 fallback |

설치 크기 = 엔진/런타임 + 승인 runtime 시각/음향/텍스트 + 지역/OSM 데이터 + 기타 DB/의존. LLM 모델/다운로드 또는 외부 API 여부는 기존 기술 게이트에서 별도 관리; 전체 크기의 개선을 미술 파일 감소만으로 주장하지 않는다. Git master 저장소 크기, 다운로드 압축 패키지, 설치 후 크기, 상주 메모리, peak load를 독립 측정한다. 목표 MB는 MVP/엔진/최소 장비 결정 전 null.

## 6. 기존 가상 비교의 산술 확장 (측정 아님)

33 U76의 4 장소 × 4 상태 × 2 조명 × 2 기상 = 64 출력 vs 4 base + 12 상태 레이어 + 4 조명/날씨 역할 = 20 단위 후보를 재사용한다. 예시로 1920×1080 RGBA8 완성 그림 64개는 530,841,600 bytes (506.25 MiB)의 전체 무압축 픽셀 데이터. 4개 같은 base, 12개 512×512 잘린 RGBA8 상태 mask/overlay, 나머지 4 역할을 별도 큰 이미지가 아닌 parameter rule로 표현할 수 있다는 가정이면 45,760,512 bytes (43.64 MiB). 마스크 크기/형상/호환성 미실측; mipmaps/padding/metadata/합성 버퍼 제외. 모든 상태가 같은 품질로 표현되지 않거나 full-frame mask가 필요하면 차이가 줄어든다. 파일 압축률·동시 resident memory·비용 절감이 아니다. 64 출력의 허용/금지/호환 검수 책임은 남는다.

오디오 단위 예시: 가상 600초, 48kHz 24bit stereo PCM은 172,800,000 bytes (172.8 MB), 명목 128 kbps는 9,600,000 bytes (9.6 MB; 헤더 제외). 실제 VBR·음질·CPU·loop 검증 전이며 600초를 실제 BGM 계획으로 선정하지 않는다. 섹션/스템의 반복재생이 파일 중복을 줄일 수 있으나 동시 stems는 오히려 원본/메모리/믹싱 부담 증가 가능.

## 7. 비교 실험 및 수용 게이트 (미실행)

기존 연구 시안은 수정/생성하지 않는다. S0/S1의 UI/ART, 선택된 MVP·데이터·slot 이후 동일 관측/표현 목표로 A 독립 완성형, B base+layer/recipe, C 제한된 build-baked 예외를 비교한다. 기존 33 V-R11-6 및 292 S2/S3을 대체·구체화하며 별도 전수 제작 프로젝트를 추가하지 않는다.

| ID | 검증 항목 | 기록/판정 |
|---|---|---|
| RE01 | 재사용/생산 단위 | unique approved master/hash, derived recipe, physical export, instance count 각각; AI 생성·수정·권리/조합 QA·재작업 시간. 동일 역할 비교 |
| RE02 | 파일 크기 | 소스/빌드/다운로드/설치 bytes, asset family, OSM/엔진 별도, duplicate+unreachable bytes. 같은 지원/품질에서 더 작은 쪽 |
| RE03 | 렌더 비용 | Windows/macOS 같은 최소 기기 조건에서 cold/warm load, p50/p95 transition/frame, peak RAM/VRAM, draw calls, cache eviction. 압축/atlas/합성 경로 별도 |
| RE04 | 시각·의미 | 같은 상태와 실제 크기에서 구분성, identity/소실점/alpha·조명·반복 피로; 호환/금지 pairwise + 중요한 복합/최악 사례, 미확인/숨은 상태 변경은 동일 관측 표현 |
| RE05 | 음향 | N/T/R 섹션/loop 비교, 시작 지연·decode·동시 voice·전환·의미·무음/캡션/피로; cue 의미 보존 |
| RE06 | 권리·빌드 재현 | 출처/모델·도구/권리, master hash+recipe/version 및 export 설정, reachable-only, no duplicates, offline fallback, 저장/재로드/회차 RNG 비간섭 |

금지 조건: 정보 비누출·권위·접근성·식별성·권리 실패를 용량 감소로 상쇄하지 않는다. 품질/성능 허용 범위·최대 설치 용량은 실제 기준 장비/선정 MVP와 측정 결과로 #14에서 정한다. 도구는 이 출력/호환/권리 요구를 충족하는지 판단할 때만 선정한다. AI의 사용 자체를 품질/권리 승인으로 간주하지 않는다.

## 8. 이번 정적 확인 및 다음

기존 장부 JSON을 실제 읽고 120/120 unique route, 16/16 family, 10/10 mode별 count, 승인/수량/생성 flag 보존, 63 component/15 context/13 직접 구성/430 나머지 일치의 6개 검사 통과. 새 그림/음원/모델·게임 코드/엔진/성능/권리/사람 검증 없음. 실제 최적화/용량/공수 실측 없음. #13 연구/표현과 #14 MVP/배포/생산에 연결, 실제 승인·통합·검수 미완료로 open 유지. 다음은 선택 범위 내 재사용 후보와 예외를 선정하고 실제 용량/품질/작업량 비교를 승인된 S3에서 수행하는 것이다.
