# R11/R12 — 에셋 합성 및 호환성 계약 연구 (2026-12-07)

기준 `b677d225bbc92d4d5af070e6458bda0ff0f5f0e5` · [292 §10~13](292-current-design-system.md) · [293](293-resource-efficient-asset-architecture-study.md) · [294](294-minimum-asset-primitive-and-sharing-boundary-study.md) · [호환성 계약 및 검증 장부](research-data/asset-composition-compatibility-contract-v0.1-2026-12-07.json).

생성형 AI로 오프라인 제작하는 서로 다른 원본을 제한적으로 조합할 수 있는 제작/표현 규격 후보를 구체화한다. 120 planningId/16군 및 443 정본/기존 13 직접 구성·15 context의 권위와 미승인 상태를 그대로 둔다. ART-A/UI-A는 기존 작업 후보, Windows/macOS 선정·U21 동결 유지. 새 에셋·제품 renderer/importer·게임 기능·실제 파일 수량/압축/권리·최종 화풍 승인 없음.

## 1. 기술 근거와 설계 경계 (2026-12-07 조회)

- [W3C SVG 2 좌표계](https://www.w3.org/TR/SVG/coords.html): viewBox 및 preserveAspectRatio로 논리 좌표와 실제 viewport 분리. 본 게임의 normalized asset coordinate는 설계 선택이며 SVG를 제품 엔진으로 확정하지 않는다.
- [W3C PNG 3](https://www.w3.org/TR/png-3/): PNG 색 값은 alpha와 비결합; [W3C Compositing and Blending 1](https://www.w3.org/TR/compositing-1/)의 source-over 식과 구분한다. 색공간/alpha 모드 일치가 합성의 선행 조건이다.
- [Godot stable AtlasTexture](https://docs.godotengine.org/en/stable/classes/class_atlastexture.html): region/margin/filter_clip과 atlas 인접 텍셀 누출 문제. [Godot latest image import](https://docs.godotengine.org/en/latest/tutorials/assets_pipeline/importing_images.html)의 alpha border/premult 예는 불안정 최신판 기술 참고, 실제 선택 stable 버전에서 검증. 엔진 선정이나 성능 증거 아님.
- [Godot stable AudioStreamWAV](https://docs.godotengine.org/en/stable/classes/class_audiostreamwav.html): loop begin/end sample 단위, [AudioStreamRandomizer](https://docs.godotengine.org/en/stable/classes/class_audiostreamrandomizer.html): cue pool/pitch/gain 변형. sample/frame 및 끝점 conventions는 실제 엔진 adapter에서 확인; 원본 24-bit WAV 편집 후보가 엔진 직접 재생 보장을 의미하지 않는다.

## 2. 표현 책임과 좌표계

| profile | 292 작업 규격 재사용 | 좌표/구도 |
|---|---|---|
| scene | 2560×1440, working output 1920×1080 | 고정 camera/view ID, 원근/수평선/광원 축, 16:9 |
| portrait | 1024×1024 | identity/pose/crop, 눈/머리 anchor, 1:1 |
| actor | 1024×1536 | 동일 identity·body template/pose/view, 2:3 |
| item | 512×512 | 고정 object view, 원본 투명 여백 및 anchor, 1:1 기본 |
| icon | 24×24 SVG 논리 viewBox | 의미별 vector; 클릭 영역 별도 |
| map | 기존 OSM projection/geometry contract | 지리·viewport·관측 좌표 별도; 장면 좌표와 변환 혼동 금지 |

모든 수치는 기존 작업 후보. 좌상단 원점, +x 오른쪽/+y 아래, source canvas W,H의 edge-based normalized (u,v)=(x/W,y/H). [0,1] 경계점 허용, 정수 픽셀 인덱스는 0..W-1/H-1. 픽셀 중심은 (i+0.5,j+0.5); bounding rectangle은 [x,x+w)×[y,y+h) 반열림, 양의 크기, 원본 bounds 안. 소수 정규화 값은 마지막 raster sampling에서만 반올림한다. source/display logical/physical pixels를 구분하고 UI/OS scaling 및 map transform 별도. normalized point (0.6,0.8) → (1536,1152)@2560×1440, (1152,864)@1920×1080, (768,576)@1280×720. 동일 aspect라도 서로 다른 소실점/pose는 합성 금지.

원본 trim은 sourceRect(x0,y0,w,h), originalSize, anchorSource(u,v), pivot, exportScale, atlasRect를 보존. trimmed anchor pixel=(uW-x0,vH-y0); atlas offset은 저장 위치일 뿐 장면 위치가 아니다. 예: 512² source anchor pixel(240,400), crop(120,100,240,400) → crop-local(120,300); scale 0.5면 (60,150). 원본 여백을 없애도 붙는 지점이 바뀌지 않게 한다. crop 안 anchor가 필수인 profile은 검수하고 의도적으로 crop 밖인 pivot은 명시 허용/검수해야 한다. aspect 변경은 contain/letterbox 우선, 승인된 crop만 cover; 비등방성 stretch·자동 회전·반전 금지(예외 명시). 글자/방향/비대칭 착용/지도 의미가 있는 반전 금지.

### 2.1 anchor / frame 계약

- `frameRef = templateId + frameVersion + viewId + poseId(optional)`, styleVersion/lightRigId, nativeCanvas, identityRef(optional) 및 local 좌표. 베이스·레이어의 frameRef 동일 또는 명시적 검수된 변환이 있어야 한다. pose/identity 호환은 공통 부품의 명시적 적용 범위를 확인; 임의 얼굴/팔 교체 금지.
- `anchorRef = frameRef + anchorName`; 예: floor.contact, window.opening, shelf.surface, hand.r, shoulder.l, back.mount, item.base. 이름만 같아도 동일 자세/깊이/스케일이 아닐 수 있다. parent-local 좌표와 승인 transform을 저장, 임의 좌표에서 손/가방 합성 금지.
- `p_world = T(anchor) * R * S * T(-pivot) * p_local`의 합성 convention(2D 열벡터, 우측부터 적용). 여기서 world는 **표현 장면 좌표**이며 게임 물리 세계가 아님. 각 transform의 frame/단위/허용 구간 기록. 2D 반실사에서 scale/회전 허용은 제한; 중요한 원근 변경은 새 원본.
- 완성 그림을 PNG로 잘라 낸 것만으로 깨끗한 배경/가림 아래 원본·조명 layer가 확보되었다고 간주하지 않는다. occluded background를 복원해야 하면 가상 구성으로 별도 편집·검수 또는 baked exception.

## 3. 레이어와 마스크 계약

기존 BG/LIGHT/ENV/PROP/ACTOR/PRESENTATION 슬롯은 **책임 분류**이지 모든 화면의 강제 z 순서가 아니다. 고정 scene의 일부만 합성한다.

| 슬롯 | 표현 규칙 |
|---|---|
| BG | 고정 장면/공간 role, 관측되지 않은 재고·실내 구조를 단정하지 않는 가상 base |
| PROP | 실제 공개된 소품/물품 + anchor; 장식은 기능/재고/접근 정보가 아닌 중립 형태 |
| ACTOR | 실제 현재 관측/허용 identity와 pose, 실제 착용/휴대; 뒤에 있는 객체 가림 |
| LIGHT | 공개 광원/환경광을 해당 재질/영역 mask에 적용; baked lighting 충돌 시 다른 판본 |
| ENV | 비·눈·보이는 손상/잔류 흔적의 국소 mask; 창밖 비와 실내 물기 별도 |
| PRESENTATION | 주관적 tone/감소 모션, UI/의미 표기와 분리; 숨은 위험/미래 사건 암시 금지 |
| OCCLUSION | 별도 표현용 mask/앞뒤 제약, 기존 슬롯의 메타데이터; 신규 게임 객체/시뮬레이션 기능 아님 |

`behind → in-front` 의존 edge를 갖는 DAG, 유효 node·필수 occluder 존재, cycle/누락 reject. local group 내부 고정 순서 + 명시 tie-break stable layerId; 자동 z-depth 추론 금지. 배경<인물<앞쪽 탁자처럼 가림을 지정; 전체 배경 위에 날씨/파손/그림자를 일괄 덧씌우지 않는다. 가려진 소지품을 UI에서 공개하는 것은 원래 관측 권위에만 따름.

마스크 4 의미를 분리: coverage(alpha), recolor/material region(색 변환 범위), occlusion(가시성), light/environment region(효과 적용 범위). grayscale coverage는 [0,1] 선형 scalar, 색 sRGB transfer 적용 금지. 원본/마스크 동일 frame/trim 변환/anchor, mask hash·meaning·inversion 명시. source alpha a × coverage m × opacity o가 유효 alpha; 같은 마스크를 두 번 곱하지 않는다. 마스크로 세계 상태·가시 권한을 생성하지 않는다. 가려진 형상이 필요한데 완전한 원본이 없으면 합성 거절.

## 4. 색상, 재질, 투명도 및 표현 변형

- 기존 292 §3 의미색/§10.2 참고색 분리. ART-A 저채도 작업 후보를 유지하고 indexed 16/32색 도트 팔레트를 강제하지 않는다. material palette token(wood, fabric, wall 등)과 UI semantic token을 서로 다른 namespace/version으로 관리.
- 오프라인 제작 후보: sRGB/ICC 명시, PNG straight(unassociated) alpha. RGB를 선형 광값으로 변환해 기준 source-over 합성 후 출력 색공간으로 변환(알파/mask에는 sRGB 변환 안 함). 엔진/브라우저 backend의 실제 색공간/블렌딩 동작은 검수. premult 출력이 필요하면 선형 처리에서 정확히 한 번 premultiply 후 해당 렌더 blend와 일치. 파일의 straight alpha와 GPU storage를 혼동 금지.
- 기준 식: premultiplied output c_o=C_s α_s+C_b α_b(1−α_s), α_o=α_s+α_b(1−α_s). 필요시 α_o>0일 때 straight C_o=c_o/α_o. α_o=0이면 출력 RGB 정책 명시. 예: C_s=.8/α_s=.5, C_b=.2/α_b=.5 → c_o=.45, α_o=.75. 실제 이미지 검수 결과가 아닌 scalar 산술.
- 제한적인 palette swap은 지정 material mask 내부의 hue/base color/tone 조정만. 원본 명암/표면 특징/alpha/고정 identity·문자·semantic marker·안전 식별 영역 보존. 소재가 바뀌어 광택/섬유/윤곽이 달라지면 재질 texture 또는 별도 원본. recolor 후보는 실제 승인된 범위를 벗어나면 거절. 광원 변경은 가변 조명과 baked shadow의 충돌 확인.
- 병/약품·전지 규격·의료/일반 장갑, 양방향/수신 전용 기기 등은 형태/표기/기능을 분리; 색만으로 차이를 전달하지 않는다. 상태가 미확인인 경우 오염/안전/고장 색상 자동 추정 금지.
- UI/지도는 같은 의미에서만 icon/vector path 재사용. text는 별도 locale/권위 데이터; SVG 내 raster 삽입/폰트·stroke/축소 등의 실제 배포 검수는 후속. 9-slice 및 mask 수치가 physical grid·click 영역·접근권을 변경하지 않는다.

## 5. Recipe / import / packing 경계

기존 AssetManifest 필드의 보완 후보(새 DB/API/실제 파일 아님):

| record | 필수 책임 |
|---|---|
| MasterRef | stable id/version, source/parent hash, role/slot, approved scope/rights, nativeCanvas/format/style/frame, identity/pose if required |
| Geometry | originalSize, sourceRect, normalized anchor/pivot, required anchor, explicit allowed transform/range, aspect/crop policy |
| Layer | masterRef+frameRef, slot/local group, blend & color space/alpha mode, maskRef/meaning, ordered constraints & occluder refs, visible guard |
| Material | palette/version, protected region, allowed recolor/texture range; review pair not transitive |
| Recipe | ordered refs+parameters, exact observation projection, caption/fallback, presentation-only seed/version, compatibility review status |
| Export | dimensions/codec/profile, alpha/color/sampler/mip/trim/atlas rect/padding/extrusion, source+recipe+settings version/hash |
| Audio | cue role/trigger/source/semantic group; sample rate/channels/frames/loop interval/section/tail, allowed gain/pitch, caption, repeat key |

단일 마스터를 모든 atlas/해상도/페이지에 중복 넣지 않는다. 소형 동일 usage/lifetime/filter/color/alpha/mip 등 호환 그룹에서만 atlas 후보. 소스 rect와 실제 padded atlas allocation 분리, padding/extrusion/rotate metadata 및 bleed·mipmap/압축 block 경계 검사. 정적 포맷/패킹 알고리즘/최대 page/압축 profile/파일 용량은 다음 연구에서 비교. 큰 배경/지역 독립 자원은 별도 load candidate. 자동 trim은 원본 좌표 보존·가독성 검수; strip unused alpha 없이 직사각형 pack이 유리할 수도 있다.

## 6. 오디오 호환성 계약

편집 master 후보 48kHz 24bit PCM; 음악 stereo, 단순 cue mono 우선이라는 292 §10.9 유지. canonical loop [startFrame,endFrame) 정수 sample frame(채널 수만큼 sample이 한 frame), 0≤start<end≤totalFrames. engine API의 samples/end inclusive/exclusive semantics는 선택 후 adapter 변환 및 디코딩된 파일 재검증. 72 BPM/4/4/16 bars→48kHz 기준 2,560,000 frames 산술. codec delay/padding/seek, 실제 재생 loop seam/click/음량 측정은 후속. 섹션 N/T/R 기본, stem 합성은 같은 tempo grid/sample rate/timeline/loop range/phase와 sync 승인 시만.

cue는 실제 의미(event stage) 및 관측 가능한 소리 출처에 연결. 예: accepted와 completed 분리, 접수 시 완료음 금지. 일회 효과 중복 키 `runId + receipt/stageRef + cueRole`(UI 탐색 feedback은 별도 UI event ID). 반복 조회/복원에서 역사적 cue 재발화 금지. loop는 cue가 아니라 별도의 현재 활성 source·context 수명으로 관리, 종료/무음 설정 시 stop/fade. 무음은 작중 라디오 전원/수신을 바꾸지 않는다. 같은 의미 cue pool의 작은 pitch/gain은 실제 청취 확인 후; 중요한 알림 의미 변형 금지. 오디오 표현 seed는 세계 RNG와 분리.

## 7. 허용/거절 절차 및 검증

(1) source/선정 scope/권리 승인 → (2) 허용 관측(현재/과거/미확인 분리) → (3) frame/identity/anchor/재질/slot/변환·가림 DAG 호환 → (4) 의미/접근성 → (5) 출력 설정 및 인수. 실패하면 승인된 대체 recipe/별도 baked variant/중립 텍스트·실루엣/무음. 자동으로 새 자산을 생성하거나 기능을 활성화하지 않는다. 동일 authorized projection과 seed/version이면 숨은 세계 변화는 표현을 바꾸지 않아야 한다. 예: 실제 hazard true/false이나 관측 입력 동일하면 위험 overlay/cue가 다르지 않음.

### 7.1 12 gate 및 16 책임군 전수 연결

- G01: source and selected scope: exact asset/version, slot, derivative lineage, rights and production approval; no automatic activation from catalogue review
- G02: observation: only authorized known facts at the required observation time; unknown, stale and current separate; decoration cannot imply facts
- G03: geometry: frame/crop/coordinate space and aspect ratio, bounds, anchor/pivot transform, scale and explicit mirror/rotation permissions
- G04: color/alpha: authored sRGB straight alpha for PNG, mask linear coverage, declared blend/import pipeline, avoid double premultiplication
- G05: compatibility: scene/viewpoint/pose/identity/geometry version, material and allowed transform; explicit rule and no transitive merging
- G06: layer order: local mask/occlusion, stable order and acyclic constraints, required occluders available, no universal painter order
- G07: palette/material: only authored recolor mask, protected channels/regions and no semantic-only color substitutions
- G08: fallback/accessibility: equivalent authorized text/state, no fact generation or change in actions, mute/reduced motion equivalent
- G09: identity: exact character identity and approved pose/crop/attachment; generic fallback never claims another person's identity
- G10: semantic distinction: different actionable meanings explicitly distinct with labels or shape; UI grid/OSM/world data authoritative
- G11: audio geometry: cue/loop/section frame units, valid range and synchronized stems if used; declared channel/sample rate and actual audition later
- G12: audio trigger: authorized source/receipt/stage/semantic role, no duplicate one-shot on re-read, no hidden information; separate presentation randomness

| 책임군 | profile | 관련 gate |
|---|---|---|
| VIS-01 | scene | G01, G02, G03, G04, G06, G08 |
| VIS-02 | scene-layer | G01, G02, G03, G04, G05, G06, G07, G08 |
| VIS-03 | portrait | G01, G02, G03, G04, G08, G09 |
| VIS-04 | actor-attachment | G01, G02, G03, G04, G05, G06, G07, G08, G09 |
| VIS-05 | item | G01, G02, G03, G04, G05, G07, G08, G10 |
| VIS-06 | marker | G01, G02, G03, G08, G10 |
| VIS-07 | map | G01, G02, G03, G08, G10 |
| VIS-08 | ui | G01, G02, G03, G04, G08, G10 |
| VIS-09 | existing-view | G01, G02, G03, G08, G09 |
| VIS-10 | motion | G01, G02, G08, G10 |
| AUD-01 | ambience | G01, G02, G08, G11, G12 |
| AUD-02 | action-cue | G01, G02, G08, G11, G12 |
| AUD-03 | ui-cue | G01, G02, G08, G11, G12 |
| AUD-04 | music | G01, G02, G08, G11, G12 |
| AUD-05 | voice-deferred | G01, G02, G08, G11, G12 |
| TXT-01 | text-template | G01, G02, G08, G10 |

120 planningId의 기존 route에 gate profile만 연결. 필드는 실제 승인·생성된 파일이 아니고 G01에는 실제 scope/rights 조건이 남아 있다. 443 정본과 원래 430 직접 미할당/13 config/15 context, 63 component/14 책임/359 요구사항 보존.

### 7.2 실행한 정적 검사와 가상 입력 사례

기존 JSON joins/flags 등 구조 검사 8/8 및 JavaScript에서 산술/범위/동일성/DAG/정책 predicate 예시 36/36 통과. 장부는 input/expected/actual/pass를 기록한다. 실제 PNG 픽셀/마스크/렌더러/audio decode/제품 state/rights/user test는 아니다.

| ID | gate | 가상 사례 | 결과 |
|---|---|---|---|
| C01 | G03 | normalized point maps to same-aspect exports | 통과 |
| C02 | G03 | trim restoration from source-space anchor | 통과 |
| C03 | G03 | cropped rectangle within source | 통과 |
| C04 | G03 | out-of-bounds crop rejected | 통과 |
| C05 | G03 | same aspect ratio valid uniform scale | 통과 |
| C06 | G03 | square output cannot stretch 16:9 scene | 통과 |
| C07 | G05 | compatible anchor frame | 통과 |
| C08 | G05 | different pose version rejected | 통과 |
| C09 | G05 | anchor absent rejected | 통과 |
| C10 | G03 | unsafe mirror rejected | 통과 |
| C11 | G04 | source-over on premultiplied linear values | 통과 |
| C12 | G04 | alpha zero source leaves destination | 통과 |
| C13 | G04 | premultiplied sample cannot use straight-alpha blend | 통과 |
| C14 | G04 | coverage combines alpha and linear mask | 통과 |
| C15 | G07 | material recolor outside region blocked | 통과 |
| C16 | G07 | protected identity marking not recolored | 통과 |
| C17 | G06 | foreground occluder sorts after actor | 통과 |
| C18 | G06 | cyclic occlusion rejected | 통과 |
| C19 | G06 | missing required occluder rejected | 통과 |
| C20 | G02 | known observed rain allowed | 통과 |
| C21 | G02 | unknown hidden hazard not rendered | 통과 |
| C22 | G02 | last-seen person not rendered as present | 통과 |
| C23 | G09 | identity mismatch does not attach garment | 통과 |
| C24 | G10 | different safety-critical definitions cannot rely only on hue | 통과 |
| C25 | G10 | distinct labeled purpose retained | 통과 |
| C26 | G01 | unapproved candidate remains nonadmitted | 통과 |
| C27 | G01 | synthetic approved metadata gate passes | 통과 |
| C28 | G11 | 16-bar loop range in frames | 통과 |
| C29 | G11 | loop beyond sample frame count rejected | 통과 |
| C30 | G11 | mismatched stem alignment rejected | 통과 |
| C31 | G12 | receipt cue cannot repeat on historical review | 통과 |
| C32 | G12 | unheard source cannot trigger cue | 통과 |
| C33 | G12 | success cue cannot use admission event | 통과 |
| C34 | G08 | fallback preserves fact labels | 통과 |
| C35 | G08 | fallback inventing safe state rejected | 통과 |
| C36 | G02 | projection ignores unobserved state difference | 통과 |

다음 실제 S3 검증은 승인된 기존 작은 비교 범위에서 동일 base+layers의 밝은/어두운 배경 halo, crop/배율, 재질/소실점/가림 복합, 알려짐/미확인 같은 화면, 식별성과 cue/loop/무음 비교로 293 RE01~06을 구체화한다. pairwise cover에 중요 복합/최악 사례와 금지 사례 추가; 실제 품질 통과를 synthetic case 수로 대체하지 않는다.

## 8. 다음 연구

압축·패키징 및 리소스 로딩: 293의 raw/PCM 산술과 본 계약의 color/alpha/frame/trim/loop 조건을 입력으로 동일 출력 품질에서 format·atlas·mipmap/압축 block·lifetime/chunk/cache/전달 크기 후보를 비교. 전체 패키지(엔진/지도/폰트/DB/음향/이미지/LLM 별도) 용량 추정식을 구체화하고 실제 검수 전 용량 목표/엔진/물리 포맷은 동결하지 않는다. 기존 #13/#14 및 U21 유지.
