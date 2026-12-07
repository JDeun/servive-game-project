# R11/R12 — 압축·패키징·리소스 로딩 연구 (2026-12-07)

기준 `59e058cb52038751c2f5d8f709d07a3aabe2c9e1` · [293](293-resource-efficient-asset-architecture-study.md) · [294](294-minimum-asset-primitive-and-sharing-boundary-study.md) · [295](295-asset-composition-and-compatibility-contract-study.md) · [연구 장부](research-data/asset-packaging-loading-research-v0.1-2026-12-07.json).

사용자 방향: AI 오프라인 생성 전제, 최소 고유 원본·변형/배포 용량·실행 메모리 연구. 기존 120 planningId/16군, 443 정본·13 비교 구성/15 context·430 직접 미할당, 295의 12 gate 보존. Windows/macOS, OSM 기본 원천/D26 고정 회차, 선택적 1:1 LLM 및 U21 동결 유지. 실제 에셋·제품 엔진/포맷·물리 DB·출시 범위/예산 동결 없음.

## 1. 공개 근거 (2026-12-07 조회)

| 공식 자료 | 적용 및 한계 |
|---|---|
| [Godot image import latest](https://docs.godotengine.org/en/latest/tutorials/assets_pipeline/importing_images.html) | 손실/무손실 disk 압축과 GPU VRAM compression 구별, 2D block artifact, mip 약 1/3 추가. latest 불안정 문서; 최종 stable engine 검수 |
| [Khronos KTX 2](https://registry.khronos.org/KTX/specs/2.0/ktxspec.v2.html), [developer guide](https://github.com/KhronosGroup/3D-Formats-Guidelines/blob/main/KTXDeveloperGuide.md) | ETC1S/UASTC 전송 컨테이너와 GPU format transcode 분리, 블록 수 산술. 실제 GPU 호환/지원/품질 미검증 |
| [Godot audio 4.5](https://docs.godotengine.org/en/4.5/tutorials/assets_pipeline/importing_audio_samples.html) | 짧은 반복 cue WAV 계열/긴 음악 압축 후보; CPU/음질/loop 비교 |
| [Godot export latest](https://docs.godotengine.org/en/latest/tutorials/export/exporting_projects.html), [PCK/patch stable](https://docs.godotengine.org/en/stable/tutorials/export/exporting_pcks.html), [ResourceLoader stable](https://docs.godotengine.org/en/stable/classes/class_resourceloader.html) | 선택 리소스/의존성 export, 별도 package, cache/load 후보. 동적 참조 및 비리소스 파일 직접 확인, 신뢰되지 않은 pack 실행 금지 |
| [fontTools subset](https://fonttools.readthedocs.io/en/latest/subset/index.html), [SIL OFL FAQ](https://openfontlicense.org/ofl-faq/) | subset 및 레이아웃 feature, 수정/배포/RFN 조건. 실제 개별 폰트/한글 자유 입력·fallback 미검증 |
| [OSMF tiles](https://operations.osmfoundation.org/policies/tiles/), [PMTiles concepts](https://docs.protomaps.com/pmtiles/) | 공용 타일 대량 다운로드 금지; 자체 데이터 가공·읽기 전용 tiled archive/range 후보. 기존 OSM 원천/권리 책임 유지 |
| [SQLite VACUUM](https://sqlite.org/lang_vacuum.html) | 정적 DB의 빈 페이지 재패킹 가능; 실제 데이터/인덱스·쓰기 공간/저장 내구성 확인 전 최종 DB 미선정 |
| [Electron distribution](https://www.electronjs.org/docs/latest/tutorial/application-distribution), [Tauri architecture](https://v2.tauri.app/concept/architecture/) | Electron 번들 런타임, Tauri 시스템 WebView 구조 비교. Godot 포함 기존 #14 후보와 같은 지원·OS/arch·의존/서명/성능을 대조, 엔진 채택 아님 |

공식 기술 설명은 이 제품의 실제 크기, 호환, 품질, 배포 비용을 보장하지 않는다.

## 2. 크기 측정 경계와 용량 장부

- Authoring: 원본/생성 참조/편집/마스크/DAW master, 프롬프트 및 권리·검수 기록. 제품 실행에 불필요한 원본, 연구 샘플, debug/test/tool/cache·중간 출력은 출시 번들에서 제외. 출처/라이선스 고지와 실제 필요한 대응 원천 배포 의무는 제외하지 않는다.
- Download: 스토어/설치 압축·서명된 실제 전송 bytes. 이미 압축한 이미지/음향에 이중 압축 적용은 실측으로 판단.
- Installed: 파일별 실제 logical bytes 및 필요시 filesystem allocated bytes 구분. OS 의존성/별도 다운로드/선택 팩/언어·arch를 별도 기록.
- RAM/VRAM: 활성 데이터/객체, decoder/transcode buffers·upload staging, GPU allocation, 렌더타깃, 기존/새 화면 overlap, cache와 metadata; Apple silicon unified memory는 RAM+VRAM을 독립 물리 메모리처럼 단순 합산하지 않는다. steady와 peak, cold/warm 구분.
- Patch: 변경 blob/pack/manifest 실제 배포 bytes와 staging/rollback 필요 여유 디스크, 플랫폼 자체 patch 알고리즘과의 차이. 저장 파일은 교체 대상 아님.

설치량 = 동일 OS/arch별 실제 runtime+의존 + 공통 UI/폰트/텍스트 + 시각 + 음향 + 정적 게임 데이터 + 선택 지역 패키지/인덱스 + 기타 필수 runtime + package metadata/고지. 별도 선택 local LLM model/runtime은 별도 합계. dedup된 실제 물리 payload로 산정(동일 hash라도 서로 다른 import 설정이 별도 output이면 둘 다 비용). 필수 항목의 크기 null이면 합계도 null. 모든 10 분류의 actualBytes/targetBytes 미확정. 120행/443정의를 수량 또는 가상의 전체 게임 MB로 곱하지 않는다.

## 3. 이미지·텍스처 압축 비교와 적용 후보

| 자원 | 우선 비교 후보 | 금지/예외 |
|---|---|---|
| 큰 불투명 배경 | PNG/lossless WebP 기준 vs lossy WebP/JPEG/엔진 importer | 저채도 gradient·밴딩, 암부/관측 단서, 반복 재인코딩 금지 |
| 인물/아이템 | 투명도 보존 lossless PNG/WebP 또는 엔진 native; 큰 초상 lossy RGB 조건부 | 48/96/240 논리 px 및 1x/2x 실제 crop, halo·identity·작은 기능 형상 확인 |
| mask | lossless coverage, single-channel R8 후보(지원 시) | sRGB transfer/alpha 재적용 금지, 실제 importer가 RGBA로 expand하면 R8 절감 아님 |
| UI/지도 symbol | vector/코드/토큰 우선, 필요한 raster만 | 텍스트 이미지화, 전체 화면별 PNG export, 모든 DPI 중복 금지 |
| GPU 압축 | BC1 불투명, BC7/기타 alpha 보존 GPU format, KTX2 Basis ETC1S/UASTC 전송 후보 | 작은 2D/도트/icon/mask에 일괄 적용 금지; OS/GPU/backend별 transcode·fallback·색공간/alpha 품질 검수 |

저장 codec과 GPU format은 독립. WebP/PNG 손실/무손실 파일이 동일 RGBA8 upload면 같은 GPU payload. KTX2는 container이며 ETC1S/UASTC를 지원 target format으로 변환해야 한다. BC1/BC7은 계산 대상 후보일 뿐 모든 Windows/macOS GPU가 동일 형식을 지원한다고 간주하지 않는다. 플랫폼 전용 export/범용 transcoding/무압축 fallback의 저장·CPU·peak staging 비교. source master→approved export 한 번; source 원본의 hash와 실제 export hash/encoding version, color/alpha/sampler 포함.

### 3.1 정확한 이론 payload 계산

RGBA8=4WH bytes, R8=WH. BC1/BC7은 4×4 block의 ceil(W/4)×ceil(H/4)×8/16 bytes. 전체 mip chain은 각 차원을 floor(/2), 최소1, 1×1까지 각 level의 실제 block 반올림 값을 합산. GPU allocator·row alignment·headers·staging·render targets는 제외.

| 예시 크기 | RGBA8 base (MiB) | BC7 base (MiB) | RGBA8 all mips (MiB) | BC7 all mips (MiB) |
|---|---:|---:|---:|---:|
| 1920×1080 | 7.910 | 1.978 | 10.546 | 2.638 |
| 480×480 | 0.879 | 0.220 | 1.172 | 0.293 |
| 128×128 | 0.063 | 0.016 | 0.083 | 0.021 |
| 512×512 | 1.000 | 0.250 | 1.333 | 0.333 |

512² R8 mask 이론 0.25 MiB vs RGBA8 1 MiB. 5×5 BC7은 4 block=64 bytes; 4×4부터 2×2,1×1 chain도 3 block=48 bytes. Mipmaps는 큰 축소/줌이 실제 필요한 경우만 사용하고 작은 고정 UI에는 미사용 우선. 파일 크기/품질/실제 메모리 측정이 아님.

### 3.2 Atlas와 독립 리소스 비교

동일 usage/lifetime/format/alpha/sRGB/sampler/mip group에서만 packing. 후보 A 개별, B 작은 atlas 고정 grid/shelf, C MaxRects 또는 skyline 같은 사각형 packer 비교. 실제 편집/geometry 및 원래 trim/pivot/anchor 보존. padding/extrusion/블록 정렬·mip bleed를 검증; 2px는 아래 산술의 가상 입력이지 universal 규격 아님. 회전 금지 기본, 명시 허용 및 좌표 변환 검수. 실제 limit는 장비·엔진/atlas shader와 페이지 사용 수명에 따름. 서로 다른 활성 화면/지역을 큰 atlas 하나에 묶지 않는다. 동일 원본을 개별 파일과 atlas 양쪽에 기본 배포 금지.

| 가상 uniform shelf 입력 | 페이지 크기 | 페이지 수 | RGBA8 전체 allocation MiB | 실제 비패딩 독립 합 MiB |
|---|---:|---:|---:|---:|
| 26×48², 양쪽 2px | 128² | 7 | 0.438 | 0.229 |
| 26×48², 양쪽 2px | 256² | 2 | 0.500 | 0.229 |
| 26×48², 양쪽 2px | 512² | 1 | 1.000 | 0.229 |
| 13×128², 양쪽 2px | 256² | 13 | 3.250 | 0.813 |
| 13×128², 양쪽 2px | 512² | 2 | 2.000 | 0.813 |
| 13×128², 양쪽 2px | 1024² | 1 | 4.000 | 0.813 |

26개 의미 icon 후보 및 13 비교 물품에서 수를 빌린 가상 출력 규격. 실제 출력 수/실제 packer 성능이 아님. 13×128²의 경우 독립 0.8125 MiB vs 512² atlas 2개 2 MiB. atlas는 draw call 감소 가능성/로드 동시성/실제 allocation/patch bytes가 함께 개선되는지 판단. 한 icon을 쓰는데 전체 page가 resident 되는 비용을 포함한다.

## 4. 음원과 폰트

음악/긴 환경 loop: 기존 N/T/R motif/section, 압축 Ogg Vorbis 또는 엔진 지원 대안, bounded decode buffer 또는 streaming. 96/128/160 kbps 등은 비교 조건, 최종 bitrate 아님. 짧은 반복 UI/action cue는 PCM16 mono vs ADPCM/QOA(지원 시) 비교, 소리 의미·loop frame과 decoder delay/padding·seek 검수. PCM24/48kHz WAV master와 편곡/stems는 제품 제외 기본. 불필요한 묵음/중복 tail은 실제 loop/정서에 영향 없는 구간만 trim. 실제 source sample rate 변환/압축 후 frame loop·음량 및 무음/캡션 동등성 확인.

가상 600초 48kHz stereo 24bit PCM=172,800,000 B vs nominal 128kbps=9,600,000 B; 2초 48kHz mono PCM16=192,000 B vs 96kbps=24,000 B. 헤더/VBR/codec decode 품질/실제 총 재생시간 제외. compressed playback memory는 파일 bytes+decoder+ring buffers+mix voices 등 별도 측정; stream 선택이 전체 source 파일이 메모리에 없음을 보장하지 않음.

한국어: 기존 system font 후보와 단일 선택 OFL font의 정적/variable weight 비교. 시스템 글꼴을 무단 번들하지 않고 OS fallback의 실제 한글 glyph/폭/IME/접근성 확인. authored UI 고정 문자열 subset만으로 NPC 자유 대화·지역명·플레이어 입력·한자/기호/자모/NFD·IME를 모두 지원한다고 간주하지 않는다. 필요한 전체 한글 coverage 또는 locale 분할+offline fallback, shaping/layout tables/weight/기호·숫자/공백·조합형 검수. WOFF2는 웹 계열 지원 시, native OTF/TTF/engine importer는 별도 비교; 실제 font/variable 지원·OFL/RFN/고지 검사 후 subset 채택. 런타임 glyph cache 제한, UI 크기/배율에 필요한 glyph만 rasterize. 전체 한글을 사전 bitmap으로 굽지 않는다.

## 5. OSM 지도·정적 데이터·LLM

- 220/221의 실제 OSM PBF 원천·판본/해시/품질/권리 및 지역 선택 유지. raw PBF는 제작 입력 기본(파생 DB 제공 의무와 고지/권리 필요시 별도 제공), 공용 서버 타일 bulk download 금지. 확정 생활권 단위 지역 패키지의 authoritative graph/장소·geometry와 표시용 simplified vector/marker, 관측/작중 상태 분리.
- 지역 패키지 후보 A compact SQLite/GeoPackage 계열 + 필요 spatial index; B 정적 vector tile/PMTiles(읽기 전용 렌더 전용) + 권위 graph 별도; C 작은 지역의 versioned binary/JSON geometry+필요 index. 현재 선택 없음. 실제 source 권리/ID mapping/정확도·graph connectivity·크기·viewport latency·offline 검수. 시각 simplify는 원래 권위 노드/접근/경로를 삭제하지 않는다. 같은 지리 geometry의 중복 저장이 있다면 권위·렌더 책임과 실제 비용 명시. 전국 해상도별 raster tiles 제작 제외. RegionPackage 실제0 유지.
- 291 선정 정적 definition과 world instance/lot/관측/저장 분리. enum/dictionary 참조·stable ID·version·필요 field만 선정 및 compact serialization 비교. SQLite는 연구 projection의 과거 사용이지 제품 DB 채택 아님. 정적 DB 배포 전에 불필요 index/빈 page 확인; VACUUM 후보는 실제 검수된 copy에만 적용. 활성 save에 용량 절감을 이유로 history/권위 삭제·무단 VACUUM/migration 금지.
- TDD290 선택적 LLM B 경로, 작성 선택지/응답의 동일 권위 흐름 기본. local model weights/runtime/tokenizer/quantization/cache는 별도 선택 팩/측정 그룹; 필수 설치에 포함하거나 자동 다운로드하지 않는다. 원격 API 또한 기본 play 필수 아님. 기존 287 실제 모델 비교/보안/응답 지연·권리 게이트 유지. 모델 없이도 규칙 기반 경로 완결; local model의 byte size를 UI/asset 압축률로 추정하지 않는다.

## 6. 패키징과 버전

논리 chunk: core(필수 실행/공통 UI/텍스트/선정 규칙), shared media(승인 공통 자원), selected region(해당 지역의 권위 데이터+검수/출처), locale/media optional(승인 범위에 한정), optional LLM(별도 동의/선택 이후). 첫 제품의 필수 전체 offline play 범위는 설치/선택 전에 완전성 검증. 필요 없는 전국 데이터·다른 OS/arch runtime·고해상도/voice variants를 기본 탑재하지 않는다. Windows x64/ARM, macOS arm64/x64/universal은 실제 지원 CPU·최소 OS 선정 후 패키지 비교. universal은 편의 vs 중복 native executable의 trade-off; 지원 arch를 임의로 결정하지 않는다. Electron은 자체 runtime, Tauri는 system WebView 의존, Godot는 native export/runtime을 갖는다. 동일 기능/의존 설치 포함하여 비교; 엔진 수치 추측 또는 용량만으로 채택하지 않음.

빌드: selected roots+동적 참조 register+locale/fallback/region dependencies → transitive closure → 승인/권리/버전 확인 → canonical exports, exact content hash/import profile dedup → pack/chunk index & file manifest → integrity/coverage verify. 저장소의 실제 Git 크기 또는 원본 수로 제품 크기 추정 금지. 동적 string ID/런타임 조회를 static tree shaking만으로 누락하지 않는다. 순환 관계는 visited closure, 실제 필수 dependency 누락은 build fail. 파일 metadata: content hash, stored bytes, decompressed estimate(검증/가정), import profile, version, dependencies, requiredForScope, lifetime, optional rights/notice and path. 압축 codec 또는 package library 버전 pin. 라이선스·권리 제공물은 reachable art 여부와 무관하게 필수 root. PCK/ZIP/native packaging/OS store 등은 실제 #14 엔진 결정 이후. hash만으로 출처 신뢰를 보장하지 않으므로 신뢰된 배포자 서명/스토어 검증 등 실제 integrity 및 authenticity 설계가 필요.

업데이트는 변경 자원/호환 manifest 단위 후보, 플랫폼 제공 delta 기능 우선 검토. 자체 launcher/update server 필수 도입 금지. 완전한 새 package 준비·hash/서명/의존성 확인 → 원자적 activation; 실패 시 이전 정상본 유지, staging/rollback disk 측정. 저장은 exact rule/region/catalogue binding 유지, 새 버전으로 묵시 이전 금지. 기존 회차에 필요한 옛 authoritative package를 유지하거나 명시 검수 migration/호환 실패 안내. 표시 자원만 없으면 기존 authorized fallback, 필수 권위 region/rules 누락은 회차 시작/복원 차단. OSM 권리·고지와 store/DRM 조건은 #9/#14 실제 검수. 공식 지원 영역 외 임의 다운로드 및 공용 타일/모델 자동 취득 금지.

## 7. 로딩·캐시 수명

| lifetime | 후보 | 전환 원칙 |
|---|---|---|
| app | core UI, 승인 font, 최소 cue/text/fallback | 필요한 작은 공통 자원만 pinned |
| run | 해당 회차 권위 지역·정적 rule metadata와 활성 music | region 고정; 권위 데이터는 deterministic query/cache만, 표시 cache eviction과 분리 |
| view/context | 장면, 인물, 인벤토리/지도 viewport | 실제 허용 view만 요청, 필요한 크기, 화면 종료 release |
| stream | 긴 BGM/ambience, 표시 tile | 제한 buffer·seek·cancel, 가려진 사건으로 prefetch 금지 |
| optional | voice/local LLM/선택 언어 | 사용자가 선정/필요한 경우만, release와 설치 상태 분리 |

상태: absent→queued→loading/decode→ready→referenced→idle→evicted; error/cancel branch. 동일 (id/version/output profile) 요청 coalesce, view generation/package binding token으로 stale completion 폐기, 참조/진행 중 upload 안전, 렌더 thread upload 및 동시 decode 상한. 캐시는 bytes budget의 LRU(기본 후보), pinned/active/inflight 제외, idle만 퇴거. peak에는 old/new scene overlap+decode staging+GPU, glyph atlas/cache와 OS 통합 메모리 포함. 압박 시 불필요 prefetch 취소→idle evict→낮은 승인 해상도/중립 대체; 권위 상태/행동·관측을 감소시키지 않는다. 권위 저장/시간/시드/LLM 정책을 캐시 상태가 바꾸지 않는다. cache miss로 숨은 상황 노출하지 않으며, 실제 로딩 상태만 표시하고 진행률 조작 금지. 예산의 정확한 MB, 동시 decode/job 수, frame time은 최소 장비/OS/선택 엔진에서 RE03 실측 후.

## 8. 120행 packaging profile과 검증

| 책임군 | profile | 수명 후보 | 저장/출력 |
|---|---|---|---|
| VIS-01 | scene-image | scene | standalone |
| VIS-02 | masked-layer | scene | standalone-or-compatible-small-atlas |
| VIS-03 | portrait | visible-actor | standalone-or-compatible-small-atlas |
| VIS-04 | actor-attachment | visible-actor | compatible-small-atlas-or-standalone |
| VIS-05 | item-icon | inventory-view | compatible-small-atlas-or-standalone |
| VIS-06 | vector-marker | map-view | vector-or-compatible-atlas |
| VIS-07 | map-style | map-view | vector-rules |
| VIS-08 | ui-shared | app | vector-or-compatible-atlas |
| VIS-09 | existing-view | view | reference-only-default |
| VIS-10 | motion-rule | app | code-or-token |
| AUD-01 | ambience-loop | audible-context | stream-or-bounded-buffer |
| AUD-02 | action-cue | run-or-active-view | small-decoded-cue-pool |
| AUD-03 | ui-cue | app | small-decoded-cue-pool |
| AUD-04 | music-section | run-or-menu | stream-or-bounded-buffer |
| AUD-05 | voice-deferred | optional | text-first-no-required-audio |
| TXT-01 | text-template | app-or-locale | utf8-table |

기존 mode의 fallback/reuse/style/component/template/deferred는 기본 신규 media 파일 없음; 실제 승인된 locale/resource 또는 코드의 필요 용량은 별도 포함. 295의 12 gate, 294의 443/기존 13/15 및 430 직접 미할당 보존. 8개 구조 검사 8/8, 가상 산술 및 metadata predicate 30/30 통과. 장부에 input/expected/actual 기록. dependency closure와 eviction은 작은 연구 함수의 가상 입력 검증이고 실제 importer/packer/loader/제품 runtime 구현/테스트가 아니다. 실제 압축 codec 실행, 이미지/음원 생성·청취·렌더, 폰트/지도/LLM 다운로드, 패키지 빌드/기기/권리/사용자 검증 0.

후속 실제 시험은 기존 RE01~06과 #14에 연결: A 같은 승인 표본으로 PNG/lossless vs lossy vs GPU compression(실제 bytes/가독성/alpha), B 개별 vs small atlas(페이지/배칭/peak), C 음원 codec/loop, D OS/arch별 runtime·selected region/폰트·선택 모델/설치·update·offline, E cold/warm latency/p95·RAM/GPU/메모리 pressure/취소·재로드/오류. 최소 장비·지원 범위와 실제 측정 전 목표 설치량/엔진/format/asset count 모두 null.

## 9. 다음

제작·검수 자동화 파이프라인 연구. 생성형 AI를 실제 제품 실행 의존으로 두지 않고 prompt/refs/version·권리·identity/style/frame·mask·export preset·hash/dedup·pack reachability·검수 승인·변경 이력을 단일 제작 장부에 연결한다. 도구는 기능·권리·출력의 역할 기준으로 비교, 실제 생성/설치/발주 없음. 최종 통합 감사에서 기존 292–296의 중복을 정리하고 S3 실제 검증/선정 게이트만 남긴다. #13/#14 open 및 U21 유지.
