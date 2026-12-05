# R11 아트·사운드·서사·적응형 표현 가이드 v0.1

**War Hospital 인물 아트 보완 (2026-12-05):** [연구265](265-war-hospital-reference-and-character-art-study.md) · [근거 장부](research-data/war-hospital-reference-and-art-study-v0.1-2026-12-05.json). 사용자 지정 참고작의 공개 컨셉·게임 화면·개발자 설명을 기존 DV06, TM03/04/05와 연결했다. 이 문서 끝의 후속 브리프는 VD04 및 ART03/05의 비교 후보이며, 기존 ART-A/B/C·UI-A/B/C와 U151 ART02 시안을 유지한다. 아래 과거 기록의 당시 미제작/미검증 범위와 이번 자료 관찰을 구분한다.

**U42 후속(2026-12-01):** [45의 제작 단위 장부](45-first-scope-platform-and-production-study.md#6-콘텐츠-생산량-확인한-수량과-다음에-셀-단위)와 연결한다. 이 문서의 72개 조합·22개 레이어 산술은 실제 완성 자산 수나 제작 시간·절감률의 관측이 아니다.

- 기준일: 2026-11-30 / Asia/Seoul. [R11 #13](https://github.com/JDeun/servive-game-project/issues/13), 상위 [R00 #2](https://github.com/JDeun/servive-game-project/issues/2).
- 기준 커밋: `84284d1d47dc0ee3b6529058ac8986a90c78ff36`. [기존 화면·미술](06-experience-ui-and-art-direction.md), [정서 방향](12-narrative-tone.md), [정신 상태](24-psychological-state-and-adaptive-presentation.md), [사회·정보](25-social-agents-and-information-study.md), [갈등·상실](26-companion-conflict-and-loss.md), [시나리오](28-scenarios-events-and-long-term-world-study.md), [인물/가방](30-character-background-and-container-study.md), [UX](31-ux-onboarding-and-playtest-study.md), [휴대 부담](32-condition-dependent-load-study.md).
- F=공개자료에서 확인한 사실, H=검토 가설, V=미실행 비교. 본 문서는 아트·사운드·서사의 제작 브리프와 비교 계획이다. 실제 일러스트·음원·영상 제작, 원작 플레이/자산 분석·추출, 감정 효과·사용자 관찰, 실제 작업시간/비용 실측은 하지 않았다. 엔진/미술/플랫폼 확정 및 기능 개발 재개 아님.

## 1. 참고 자료와 아트 철학

| 근거 | F: 확인한 내용 | H: 적용/배제 |
| --- | --- | --- |
| S104 This War of Mine 제작진 인터뷰 (2015-02-17) | 아트 디렉터는 사실적 재현 자체보다 소설 같은 느낌과 연필 스케치풍의 시간적 표현, 색·분위기를 테마에 맞춰 설계했다고 설명 | 일상적인 공간에 일어난 변화, 절제된 삽화/질감 비교. 원작의 표현·구도·팔레트·캐릭터를 복제하지 않음 |
| S105 ACM SIGGRAPH 제작진 인터뷰 (2014 원게시/2015 게시) | 일상에서 만나는 사람처럼 보이는 캐릭터를 위해 팀원 기반 스캔 등을 활용했다고 설명 | 영웅/전투 장비 중심이 아닌 일상의 인물, 직업·의복/가방과 상태 표현. 실제 이용자/동료의 얼굴 스캔 수집이나 실존 인물 이미지 사용을 요구하지 않음 |
| S106 de Smale·Kors·Sandovar (2017 online/2019 issue) | 제작진 4명 인터뷰 기반 연구는 도덕적 선택의 설계에서 연구/서사/반복적 플레이어 중심 설계를 다룸 | 서사와 게임 규칙/사용자 검증을 연결. 모든 이용자에게 죄책감/공감을 유발한다는 증거 아님 |
| S107 Piotr Musiał 작곡가 인터뷰 (2020-07-21) | Frostpunk에서 도시 환경음과 사람의 정서를 구분하고, 도시/서사 진행에 따라 모티프와 악기 편성 변화 | 같은 음악 테마의 상태·시간별 변주와 환경음 분리. 원작 멜로디·음원·실제 법률별 트리거를 가져오지 않음 |
| S108 Game environment art with modular architecture (2022) | 공개 초록은 표준 치수/계획과 모듈형 키트, 변형 및 반복 피로를 연구 | 유형별 장소 모듈을 설계. 3D 연구의 원리를 2D 합성 후보로 적용하는 가설이며 우리 게임의 절감률을 입증하지 않음 |
| S109 Game Audio Learning, 적응형 음악 기법 | 층을 더하고 빼는 vertical layering과 섹션 전환 horizontal resequencing 등을 설명 | 제한된 모티프의 변주·전환 후보. 특정 오디오 미들웨어 선정 아님 |
| S110 Microsoft XAG 103/104/105/117 | 주요 시청각 정보의 대체 표현, 자막/캡션, 음량 분리, 움직임 조절을 안내 | 무음/효과 감소/정지 화면에서도 정보·조작·보상 동일. 인증이나 법적 준수 결론 아님 |

디자인 헌장 후보: **평범한 생활공간의 변화, 사람이 치르는 대가, 작은 연대와 회복.** 비극이 곧 끝없는 어둠·잔혹 이미지·공포게임의 점프스케어라는 뜻이 아니다. 시각은 읽기 쉬운 기능층과 이야기의 정서층을 분리하고 음악은 판단을 지원하는 정보와 감정을 표현하는 연출을 구분한다.

## 2. 시각 스타일·카메라 비교

| 비교 후보 | 장점 가설 | 비용/위험과 검증 |
| --- | --- | --- |
| A: 저채도 반실사 삽화 + 간결한 고해상도 UI | 한국 생활공간의 디테일과 인물/가방 상태 표현, 장면 카드 중심 조작 | 장소·의복·조명 변주의 일관성, 모바일 가독성, 자산 레이어 작업량 |
| B: 제한 팔레트의 도트 + 고해상도 UI | 작은 아이템의 기능 구분, 재사용 가능한 기호/장면 | 픽셀 축척·인물 감정/물품 식별, 해상도·프레임 제작. 무조건 저비용 아님 |
| C: 목탄/연필 질감의 스타일화된 2D + 고해상도 UI | 기억·상실·불안·일상 대비의 서사적 표현 | 명암·실루엣·텍스처가 핵심 정보 가독성을 침해할 수 있음. 원작 스케치 연출 복제 금지 |

A를 문서 비교의 우선 후보로 두고 B/C와 같은 장면에서 비교한다. 실제 시안/사용자 관찰 전 스타일을 확정하지 않는다. 카메라는 (1) 현재 장소의 고정 장면과 초상/소지품의 조합, (2) 개념 지도와 장소 카드 전환, (3) 제한적인 측면 또는 등각 장면 후보. 실시간 캐릭터 자유 이동/완전한 3D 내부 제작·전투 카메라는 첫 비교 필수 조건이 아니다. 기존 R10의 장소 중심/지도 중심 A/B와 분리해 같은 화면 정보/규칙을 유지한 채 미술 방식만 바꾼다.

### 2.1 같은 장면 제작 브리프 (미제작)

장소: 가상의 한국 아파트 실내/복도. 인물: 평범한 성인 1명, 동일한 일상 배낭·옷·물품. 실제 주소/상표/개별 주민과 연결하지 않는다. 모든 비교 후보에서 같은 시점, 동일 장면 정보, 선택지와 보고의 시각, 텍스트 크기·개체수, 관측 가능한 상태를 유지한다.

| 장면 카드 | 관측 사실 | 표현할 변화 |
| --- | --- | --- |
| ART01 평상시의 기억 | 정상적인 생활 공간 | 생활 흔적, 익숙한 공간/소품. 회상과 현재 상태의 구분 |
| ART02 정전 이후 | 현재 장소의 조명과 난방 중단을 확인 | 같은 공간의 변화, 광원/기기·인물의 상태. 재난 예고/미관측 위험 없음 |
| ART03 휴대 부담 | 동일 물품·가방, 관측 가능한 피로/부담 변화 | 캐릭터 자세/표정·장비 착용 상태·텍스트와 아이콘. 실제 질량/부담은 규칙에서 읽음 |
| ART04 일부 회복 | 장소 기능이 일부 복구됐음을 직접 관측 | 같은 공간/소품의 기능 복귀, 다른 문제는 남아 있음 |
| ART05 관계와 상실 | 작성된 가상 사건 및 인물의 관측된 후속 상태 | 빈 자리/남은 생활 흔적, 절제된 문구 및 정서 모티프. 잔혹한 직접 묘사나 죄책감 강제 금지 |

세 표현 후보 × 같은 다섯 카드의 비교 계획. 각 후보에 동일한 기본 자산/기능 정보와 조작을 사용하고 일부 후보만 과도하게 풍부한 연출을 추가하지 않는다. 제작 시간(초안/리뷰/수정/변주), 식별과 정보 이해, 정서·선호 및 피로를 별도 기록한다. 시안은 아직 제작하지 않았다.

## 3. 한국 생활공간과 자산 생산

### 3.1 공간·캐릭터·물품

| 범주 | 초기 표본 후보 |
| --- | --- |
| 주거 | 일반 공동주택의 실내/공용 공간 |
| 상업 | 동네 상점/편의시설의 공통 장면 |
| 생활지원 | 약국 등 일반 생활 서비스 장소, 실제 제품·재고를 표시하지 않음 |
| 공공/임시거처 | 가상의 관리/공동 이용/지원 공간 |
| 교통 | 일반적인 역·정류장 주변, 실제 제한구역·내부/우회 정보 없음 |
| 야외 | 주거 골목/공용 보행 공간의 추상 장면 |

시설의 기본 형태와 소품을 유형별 재사용하는 후보. 현실 한국의 모든 지역을 동일하다고 간주하지 않고 계절/밀도/주거 유형의 차이는 R07 표본 조사와 검수한다. 실제 시설의 피해·운영·출입 가능성, 구조적 취약점 또는 실제 위험을 그림으로 사실처럼 전달하지 않는다. 특정 브랜드/공공 표장/실제 안내와 혼동할 디자인을 피하며 가상임을 명시한다.

인물의 정체성/직업·나이/성별의 다양한 외형 표현과 능력/정신 상태/도덕성은 분리한다. 의복·가방은 착용/휴대 상태 및 실제 물품 기능을 표현하고 특정 외형을 공격 대상 또는 적대성의 시각적 신호로 규정하지 않는다. 실제 개인의 얼굴·주소·사진을 필수 수집하지 않는다. 캐릭터 자세의 변화가 건강/피로·휴대 부담에 의한 것이라면 텍스트 상태 설명과 일치하도록 한다. 소유하지 않는 장비를 장면에 자동 표시하지 않는다.

### 3.2 레이어 및 제작 계약 (H)

| 층 | 자산/규칙 |
| --- | --- |
| 환경 기본 | 장소 유형/시점, 배경·중간·전경, 기준 해상도·앵커 |
| 관측 상태 | 보이는 조명/운영 변화·사용 가능한 기기·실제로 관측된 흔적 |
| 시간/날씨 | 알려진 가상 환경, 시간/기상 변주와 마스크; 실제 실황과 분리 |
| 인물/물품 | 초상·의복·가방/소유·착용·설치 상태. 소유/위치에 맞는 레이어 |
| 주관 표현 | RPSY에서 허용한 인물의 인식·정서 상태와 장기 모티프 |
| UI/정보 | 글자·아이콘·출처·시각·상태·선택/비용. 아트와 독립, 숨은 상태 비노출 |

AssetManifest 후보: id/version/type, source/license/author/consent, derivedFrom, sceneSlot/anchor, observedStateTags, compatibleVariantIds, safeFallback, caption/altLabel, reducedMotionVariant, reviewStatus. 실제 출처/저작권/초상 및 상표·상용 사용/배포/수정 범위를 확인한 자산만 채택. 원작 스크린샷·음원·캐릭터·로고를 제품에 복사하지 않는다. 외부/AI 생성 자산은 출처·권리/개인정보·모사 위험·일관성·검수에 대한 별도 정책이 필요하다. 자동 생성의 유효성이나 비용 절감을 확정하지 않는다.

작은 조합 계산(실제 제작량/비용 아님): 6개 장소 유형 × 3개 상태 × 2개 조명 × 2개 날씨 = 전부 개별 배경을 그리는 경우 72개 조합. 기본 배경 6 + 유형별 추가 상태 레이어 12 + 공통 조명 변주 2 + 날씨 변주 2 = 22개 기본 자산/레이어 항목이라는 이상화 예시. 22개와 72개는 동일 작업 단위가 아니므로 비용/시간 절감률을 주장하지 않는다. 마스크, 추가 구도·인물·가방·상태 호환성·색 조정·QA·음향/문구는 별도. 72개 조합 모두 자연스럽게 합성된다는 보장 없음. 실제 제작 검수와 작업 시간의 표본을 R12에서 측정한다.

## 4. 사운드와 상태 기반 음악

### 4.1 레이어, 입력과 정보 경계

| 레이어 | 상태/이벤트의 입력 | 예시 및 원칙 |
| --- | --- | --- |
| 환경음 (diegetic ambience) | 현재 인물이 관측 가능한 장소/환경 | 실내·거리·바람/비·기기의 작동 여부. 알려지지 않은 위험을 미리 알리는 소리 금지 |
| 행동음/정보 | 완료·중단·관측된 사건 | 가방 정리, 실제 이동/휴식·보고 수신·대화. 중요한 음향은 텍스트/자막·접근 가능한 표시 |
| 주관 효과 | 공개 신체 부담·정신/인지 상태 | 절제된 숨소리·음향 밀도/내적 독백 후보. 실제 가상 상태와 독립적인 공포/위험 신호를 만들지 않음 |
| 음악 | 알려진 서사 단계/감정 상태/회복 | 같은 모티프의 편성·밀도·쉼 및 섹션 전환. 사망을 승리 음악/획득 효과로 처리하지 않음 |
| UI 피드백 | 명시적 입력/확정/거절 | 가독성·조작 확인. 소리 없이도 동일 결과 전달 |

같은 음악 테마를 고정하는 A, 여러 동기/섹션을 상태에 따라 전환하는 B(horizontal resequencing), 같은 테마의 악기/질감 레이어를 섞는 C(vertical layering) 비교. 첫 제작 표본에서는 중립/긴장/회복의 하나의 짧은 모티프와 세 가지 상태 변주를 비교하는 가설. B/C를 조합할 수 있지만 실제 악기 구성, 템포/곡 길이, 미들웨어는 정하지 않는다. 원작 음악을 재현하거나 작곡가의 음원을 사용하지 않는다.

### 4.2 장면과 전환 계약

관측된 장소와 현재 인물 상태, 사건/관계의 공개 기록에서 PresentationInput을 구성한다. 원시 world/미래 이벤트/실재 GPS의 비공개 값을 아트·사운드 엔진에 제공하지 않는다. 객관적 알림/행동 결과는 즉시 읽을 수 있어야 하고, 정서 음악/색조는 변화가 너무 빈번하지 않도록 지속/완충/전환 조건을 비교한다. 숨은 이벤트로 전환을 미리 예약하지 않는다. 음악/연출의 RNG나 사용자의 화면 열람은 세계 RNG와 분리한다. 저장/재개 시 동일한 가상 상태와 의미를 복원하되 정확히 동일한 재생 샘플의 위치가 요구되는 것은 아님. 연출 길이가 게임 시간/수면/행동 비용을 변경하지 않는다.

예시: 같은 4.5kg 가방에서 휴대 부담이 증가하면 이동 예상 시간과 '휴대 부담 높음'의 객관 정보가 먼저 반영된다. 주관적 호흡/자세/내적 독백은 그 상태를 보조한다. 피로가 회복되거나 물자를 명시적으로 보관하면 실제 부하가 바뀌고 연출도 바뀔 수 있다. 음악의 전환만으로 체력/부담이 회복되는 일은 없다. 인물의 슬픔과 죄책감은 객관적인 책임 판정 또는 특정 행동 강제가 아니다.

### 4.3 접근성

- 중요 정보에는 자막/캡션, 명확한 출처·시각·표시 문구. 화면을 보지 못하는 사용자를 위한 의미 있는 낭독 대안도 검토.
- 마스터/음악/환경/행동 효과/대사·낭독을 별도 조절/음소거하는 후보. 중요한 정보가 음악/환경음에 묻히지 않도록 우선순위를 검토.
- 주관적 효과음/동작 감소, 애니메이션 생략, 글자 크기/명암 및 입력 대안. 강한 화면 흔들림·점멸·급격한 큰 소음·지나치게 흐린 글자 강제 배제.
- 현실 재난 알림/공식 경보와 게임 경보를 혼동시키지 않는다. 콘텐츠 안내와 쉬기/종료·효과 감소 선택이 경제/행동 권한/가상 상태를 바꾸지 않는다. 정신건강 치료나 실제 재난 대응 능력 인증을 주장하지 않는다.

## 5. 서사·문구의 제작 규칙

서사는 **관측 가능한 사실, 인물의 주장, 주인공의 주관적 해석, 회고**를 각각 분리한다. 사람이 말한 약속을 실제 이행과 혼동하지 않고, 관계·자원·상실·회복에 대한 기록을 게임 상태와 연결한다. 숨은 미래·원인·NPC 의도/위험을 대사나 효과음으로 노출하지 않는다.

| 상황 | 객관 정보 | 주관적 표현 예시 (가상) |
| --- | --- | --- |
| 가방 부담 | 휴대 질량 및 예상 행동 비용 | '발걸음이 무겁다.' |
| 정보의 노후화 | 예정 공지·관측/입수 시각 | '이번에도 기다려야 하나.' |
| 동행자의 과소비 의심 | 확인된 재고/공동 사용 약속. 실제 원인 미확인 | '무슨 일이 있었던 걸까.' |
| 상실 | 가상 인물의 사망 확인과 알려진 근거 | '함께 쓰던 자리가 비어 있다.' |
| 일부 회복 | 실제로 관측한 서비스/관계 변화 | '오늘은 조금 달랐다.' |

위 문구는 확정 대본이 아니다. 사건의 맥락·관측 정보·인물의 표현에 맞게 선택한다. 감정의 심각도는 정신질환/폭력성의 판정이 아니다. 상실을 기계적인 피해 보너스나 윤리적 등급으로 바꾸지 않고, 피해자의 실명/실제 주소·실제 공격 사건의 재현 또는 현실 실행법을 담지 않는다. 중요한 선택 비용을 시적 문구로만 전달하지 않는다. 대사/서사의 데이터에는 관측 전제·사건 원인·발화자·시점·표현 수위/대체 문구·번역/검수 상태를 둔다. 콘텐츠 버전과 원인 기록을 재도전 비교에 사용한다.

## 6. 제한된 독립 예시 확인 및 평가 계획

U31 휴대 부담 연구와 공통으로 독립 JS의 13개 단언(휴대/진행 L01~L08, 연출/제작 P01~P05)을 실행했다. 연출 5개는 동일 공개 상태와 다른 숨은 사건에서 예시 표현 동일성, 무음/동작 감소 시 핵심 사실·선택지·캡션 동일성, 주관 음악 상태 전환과 사실 분리, 조합 수 산술이다. 실제 렌더러/오디오/접근성 준수/게임 시간/권리·제작 비용·사용자 감정의 검증이 아니다. 기존 제품 검사와 합산하지 않는다.

| ID | 비교 | 관찰/판정 (미실행) |
| --- | --- | --- |
| V-R11-1 | ART01~05의 A/B/C 동일 장면 시안 | 장소/아이템 식별, 상태·시간/정보 이해, 한국 생활공간의 느낌, 과장/불필요한 불안 |
| V-R11-2 | 고정 장면/지도 카드/제한적 다른 시점 및 동일 UI | 정보 접근, 모바일/PC·확대 및 가독성, 자산 제작량·반복 부담 |
| V-R11-3 | 고정 음악/섹션 변주/레이어 변주 및 무음 | 긴장·회복 인식, 실제 정보 이해와 정서의 구별, 과도한 반복/음량/피로 |
| V-R11-4 | 상태/관측·정보만 같고 숨은 세계 상태 변경, 효과 감소 대조 | 시각/음향/문구/추천의 비누출, 핵심 사실·행동·보상의 동일성 |
| V-R11-5 | 같은 가방/무게·다른 가상 상태, 동행 갈등/상실/회복 | 객관 정보·주관 표현의 납득, 낙인/죄책감 강제 없음, 대안/선택 이유 이해 |
| V-R11-6 | 개별 장면 제작 vs 레이어 합성 표본 | 실제 제작/수정·검수 시간, 변주 호환·반복 피로, 저작권/출처 기록 및 용량 |
| V-R11-7 | R10 형성 평가의 동일 카드 비교 및 접근성 설정 | 도움 필요/오류·식별·정서/편안함·자발적 재시도, 접근성 문제와 수정 우선순위 |

아트 스타일/장면 구성·음악 모티프·대본/권리 및 실제 제작비를 확정하기 전 소수 시안을 만들어 R10의 형성 평가 절차로 비교해야 한다. 이번에는 텍스트 브리프와 논리/제작 수량 예시를 작성했으며 시안·음원 및 실제 사람의 관찰은 없다. #13 열린 상태 유지. 개발 동결 해제 및 엔진/기술 결정 아님.

### U42 / 실제 제작량으로 연결할 단위

[45](45-first-scope-platform-and-production-study.md)는 장소+상태, 원출처+전달/정정, 인물+요청/실제 이전의 작은 묶음을 제작·검수 시간 측정 후보로 제안한다. 자산별 기본 그림·상태 변형·소리·캡션·문구·권리·호환 검수와 새 작성/재사용/수정 작업을 나누어 기록한다. 레이어 수가 줄어도 조합 호환·가독성·수정 작업이 사라지는 것은 아니다.

현재 실제 시안·음원 제작시간, 단가, 권리 검토, 사람의 정서·반복 피로·무음 이용 결과는 없다. U21 동결 아래 이번 작업은 생산 장부와 비교 방법을 마련한 것이며 새 제품 표현의 제작 착수가 아니다. 실제 측정은 선택한 범위와 작업 조건을 기록한 뒤 별도 증거로 추가한다.

## 7. 출처 (확인일 2026-11-30)

- S104 Leigh Alexander (2015-02-17), [Road to the IGF: 11Bit studios' This War of Mine](https://www.gamedeveloper.com/design/road-to-the-igf-11bit-studios-i-this-war-of-mine-i-), 개발진 인터뷰 HTML.
- S105 ACM SIGGRAPH, [Indie Game Exposes the Intimate Horror of War](https://www.siggraph.org/news/indie-game-exposes-the-intimate-horror-of-war/), 2014-12-22 원게시, 2015-11-01 게시 표시. 제작진 인터뷰.
- S106 de Smale, S., Kors, M. J. L., Sandovar, A. M., [The Case of This War of Mine: A Production Studies Perspective on Moral Game Design](https://journals.sagepub.com/doi/full/10.1177/1555412017725996), Games and Culture 14(4), 온라인 2017-08-29, 2019 저널호. 공개 HTML, 제작진 4명 인터뷰 연구. 원자료 재분석 및 우리 게임 이용자 효과 검증 없음.
- S107 Jacek Wandzel, [Interview with composer Piotr Musiał (Frostpunk, This War of Mine) — Part 1](https://ustatkowanygracz.pl/piotr-musial-interview-part-1/), 2020-07-21. 기존 S55a 보완. 실제 개별 법률의 오디오 트리거 미검증.
- S108 [Game environment art with modular architecture](https://www.sciencedirect.com/science/article/pii/S1875952121000732), Entertainment Computing 41 (2022), 100476, DOI 10.1016/j.entcom.2021.100476. 검색 공개 초록 확인, 직접 본문 열기 403. 3D 연구의 개념만 참고.
- S109 Greg Lester, [How To Make Music For Video Games](https://www.gameaudiolearning.com/knowledgebase/how-to-make-music-for-video-games), 공개 교육 글(페이지 일자 3 May, 연도 직접 확인 미완). 실제 미들웨어/엔진 사용권·동작은 미확인.
- S110 Microsoft [Xbox Accessibility Guidelines](https://learn.microsoft.com/en-us/xbox/accessibility/guidelines), [103 다중 감각 단서](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/103), [104 자막/캡션](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/104), [105 음량/오디오](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/105), [117 움직임](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117). 기존 S97 보완, 공개 HTML.

## 부록 A. 축약 논리 확인의 재현 코드

아래 함수는 독립 JS에서 실행한 13개 예시 논리 검사를 재현한다. 제품 코드나 제품 검증 기록을 변경하지 않는다.

```js
function research(){
 const checks=[],assert=(x,label)=>{if(!x)throw Error(label);checks.push(label)};
 const clone=x=>JSON.parse(JSON.stringify(x)),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 // Abstract fictional mass values, not an empirical or medical model.
 const current=(b,m,S,I)=>Math.max(1,Math.ceil(b*(100000+12*m)*(S<25?125:100)*(100+15*I)/(142000*10000)));
 // C: fictional reference burden, not an individual safe maximum.
 const proposed=(b,m,C)=>{if(!(b>0&&m>=0&&C>0))throw Error("invalid input");return Math.ceil(b*(4*C+m+2*Math.max(0,m-C))/(4*C))};
 const profiles=[{label:"A 안정",C:6000,S:90,I:0},{label:"B 피로",C:4500,S:20,I:0},{label:"C 부상",C:3000,S:20,I:1}];
 const cases=profiles.flatMap(p=>[3000,4500,6000].map(m=>({profile:p.label,refG:p.C,loadG:m,ratio:m/p.C,oldMinutes:current(60,m,p.S,p.I),candidateMinutes:proposed(60,m,p.C)})));
 assert(profiles.every(p=>proposed(60,3000,p.C)<=proposed(60,4500,p.C)&&proposed(60,4500,p.C)<=proposed(60,6000,p.C)),"L01 higher carried mass never reduces illustrative movement cost");
 assert(proposed(60,4500,6000)<proposed(60,4500,4500)&&proposed(60,4500,4500)<proposed(60,4500,3000),"L02 same mass, different fictional current capacity");
 assert(proposed(60,0,3000)===60,"L03 illustrative load-only surcharge is zero for zero load (not overall injury model)");
 const s={massG:4500,containerMaxG:6000,referenceG:6000,items:["bag","kit"]};
 const loaded={...s,referenceG:3000};
 assert(loaded.massG===s.massG&&eq(loaded.items,s.items)&&loaded.massG<=loaded.containerMaxG,"L04 capacity decline changes burden, not contents or physical bag capacity");
 const classify=x=>x.massG>x.containerMaxG?"CONTAINER_LIMIT":x.massG>x.referenceG?"HIGH_BURDEN":"WITHIN_REFERENCE";
 assert(classify(s)==="WITHIN_REFERENCE"&&classify(loaded)==="HIGH_BURDEN"&&classify({...loaded,massG:6100})==="CONTAINER_LIMIT","L05 separate container limit from reversible carrying burden");
 // A small progress ledger; units are a fictional distance index.
 const journey={distance:100,progress:0,t:0};
 const advance=(j,minutes,rate)=>({...j,progress:Math.min(j.distance,j.progress+minutes*rate),t:j.t+minutes});
 const first=advance(journey,10,3),after=advance(first,5,1);
 assert(first.progress===30&&after.progress===35&&after.t===15,"L06 mid-route rate change preserves travelled progress and elapsed time");
 assert(eq(advance(first,10,1),advance(advance(first,5,1),5,1)),"L07 identical conditions give the same split progress in this example");
 assert(eq(after,clone(after)),"L08 illustrative snapshot roundtrip");
 // Presentation projection toy example: hidden facts cannot enter sensory cues.
 const present=(pub,options={})=>({facts:pub.facts.slice(),actionLabels:pub.actions.slice(),scene:pub.scene,motif:options.musicOff?"silent":pub.mood,physical:options.reduceMotion?"static":pub.loadCue,captions:pub.facts.slice()});
 const p={facts:["현재 장소 난방 중단","휴대 부담 높음"],actions:["휴식","가방 확인"],scene:"home-observed",mood:"tense",loadCue:"slow"};
 const one={public:p,hidden:{nextEvent:"supply"}},two={public:p,hidden:{nextEvent:"closure"}};
 assert(eq(present(one.public),present(two.public)),"P01 identical public state gives identical illustrative cues despite hidden events");
 const normal=present(p),quiet=present(p,{musicOff:true,reduceMotion:true});
 assert(eq(normal.facts,quiet.facts)&&eq(normal.actionLabels,quiet.actionLabels)&&eq(normal.captions,quiet.captions),"P02 reduced audio/motion preserves critical text and actions");
 assert(quiet.motif==="silent"&&quiet.physical==="static","P03 optional effect suppression changes presentation only");
 const recovery=present({...p,mood:"settled"});
 assert(eq(recovery.facts,normal.facts)&&recovery.motif!==normal.motif,"P04 emotional motif changes without changing objective facts");
 const asset={types:6,conditions:3,lighting:2,weather:2};
 const baked=asset.types*asset.conditions*asset.lighting*asset.weather;
 const layered=asset.types+asset.types*(asset.conditions-1)+asset.lighting+asset.weather;
 assert(baked===72&&layered===22,"P05 illustrative baked vs layered asset-count arithmetic");
 return {cases,checks,asset:{...asset,baked,layered}};
}
console.log(JSON.stringify(research(), null, 2));
```


## U76 — 지역 적응형 공간 표현·환경음·인물 서사 및 자산 권리/제작 범위 보완 (2026-12-01)

R11 #13의 남은 연구를 [35 U75](35-design-charter-and-success-criteria.md), [28 U68~72](28-scenarios-events-and-long-term-world-study.md), [56 U69](56-building-facility-and-vehicle-catalogue-study.md), [61](61-fictional-interior-space-abstraction-study.md), [25 U71](25-social-agents-and-information-study.md), [55 U72/73](55-autonomous-characters-beliefs-goals-and-decision-study.md), [20 U67](20-reference-game-study.md)의 Little City 고정판 검토와 연결. F 공개 자료, H 설계 후보, P 수동 작성/계수, V 미검증. 기존 S104~110 및 ART01~05, 72/22의 산술과 13개 과거 독립 단언은 그대로 보존. 이번에는 실제 이미지/음원·3D/제품 화면 제작·외부 자산 다운로드/반입/실행·자동 시험·사람 관찰 없음. 최종 아트 스타일/엔진·지역/라이선스 계약/제품 범위 미승인. U21 동결. 모든 장소·인물·장면은 가상이며 실제 피해 재현/시설 운영·취약성/동선·위험/군사 전술·오염 확산 및 현실 안전 판단에 사용하지 않는다.

### A. 공개 기술 및 권리 근거 (F, 2026-12-01)

- Microsoft [XAG 103](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/103), [104](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/104), [105](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/105), [117](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117): 중요 정보의 다른 감각 경로, 색 외 텍스트/형태 및 자막/캡션, 음량 분리/무음·모노, 움직임 조절. 105 페이지 2026-11-13 갱신 표시. [123](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/123)의 민감 콘텐츠 사전 안내/표현 완화와 사용자 참여 원칙 추가 확인. XAG는 권고이며 법적 준수/접근성 인증·정신건강 효과 검증 아님.
- [Three.js InstancedMesh](https://threejs.org/docs/pages/InstancedMesh.html): 동일 메시/재질과 다른 변환의 반복 표시로 draw call 감소의 설계 목적. [Godot stable MultiMesh](https://docs.godotengine.org/en/stable/tutorials/performance/using_multimesh.html): 대량 반복 표시 및 인스턴스별 개별 프러스텀 컬링 한계, 공간 단위의 분할 후보. 공개 문서의 기술적 가능성이지 본 제품·모바일 성능, 아트 제작량 또는 엔진 선정의 실증 아님. Little City의 World→Shape→Dressing/메시 및 차분 갱신을 U67 고정 소스 감사에서 재사용. 표시되는 개체와 권위 있는 인구/재고/시간의 동일시 금지.
- [inkle ink 공식 저장소](https://github.com/inkle/ink)의 공개 설명·MIT 표기: 조건부/분기형 대화 작성 도구 후보. 저작권/허가 고지 등 해당 판본의 라이선스 확인이 필요하며 런타임·저장/오프라인·한국어/현 제품 호환 및 성능을 검증하지 않음. 도구 내부 변수/대사가 실제 세계의 자산·NPC 권한/선택·시간을 임의 확정하지 않도록 별도 권위 판정 필요. 도구 도입/의존성 추가 없음.

### B. 표현 구조: 세계 상태가 아니라 관측 가능한 모습을 합성 H

기존 2D A(반실사 삽화)/B(도트)/C(목탄/연필 질감)와 ART01~05의 동일 정보 비교를 유지. **추가 D(등각형 모듈/절차적 외부 표현 + 2D 장소/정보/초상 화면)**를 지역적 공간 관계의 비교 후보로 둔다. 시각 스타일과 카메라/조작 방식을 별도 변수로 통제. 우선 비교는 2D 장소 카드와 고정 등각형 지역 표현의 공간 가독성/검수량을 분리한 작은 샘플로 한다. 실시간 자유 카메라/전 건물의 실제 내부·전면 3D/전투 애니메이션은 이번 필수 후보 아님. 도트/삽화/3D 중 실제 저비용/최적 스타일을 측정하지 않음.

| 계층 | 표현 책임 |
| --- | --- |
| 지역 지도 | 권리/판본 확인된 기반 지리의 가상 변환, 지역 특성/건물 형태·도로/피복과 관측된 정보·상태. 미확인 장소/지도 결측 명시 |
| 장소 외부 | 형태/규모·지역별 건축 문법/모듈, 관측된 물리 상태와 가상의 현재 시각·환경 |
| 가상 내부 | U69 시설 기능 및 61의 L1 기능 구역을 장소 카드/그래프에 연결. 실제 평면·재고·출입을 추정하지 않음 |
| 인물/물품 | 관측 가능한 복장·실제 소유/착용/장비·자세와 활동, 대화/의견·필요의 표현. 외형/직업/인구 특성을 선악·숨은 상태로 치환하지 않음 |
| UI/기록 | 행위 비용·상태·관측 범위/시각·출처, 요청/동의/이행과 결과, 미확인 및 대체 선택, 회차 복기 |
| 음향·정서 | 실제 수신/관측 가능한 환경 신호와 주관 정서·음악/장식 분리. 표현 설정이 권위 상태나 난수·보상 변경의 원인이 아님 |

프로필 REG01~07/LocalProfile에서 공간의 밀도, 건물 규모·기능, 환경/일과의 차이를 입력으로 사용. 동일 거시 지역에서도 혼합주거·업무·산업 등 국지 특성이 다를 수 있다. 지역별 실제 사진/시설 복사·간판/상표·공식 표장/개인 주소 없이 가상 형태 및 일반 소품의 조합으로 한국 생활권의 인지 가능성을 비교. 실제 기반 지리/SGIS 등 지도 권리는 #9 유지. 실제 공간이나 특정 주민이 재난 후 어떤 상태일지 예측하지 않는다.

기존 시나리오와 지역별 공간의 외형은 고정 단계/전역 필터가 아니라 독립 상태의 조합. 전쟁 초기에도 일상 기능을 유지하는 장소, 일부 물리 피해는 남아 있으나 서비스가 회복된 장소, 붕괴 이후 가상 용도가 전환된 정착지 및 안정적인 새 생활을 모두 표현할 수 있어야 한다. 정전/폐쇄/가상 물리 손상/인구 변화/품질·재고/실제 서비스·정보를 같은 색/조명으로 판정하지 않는다. 시간 경과 자체로 어두워지거나 모든 장소를 파괴하는 규칙 금지.

### C. 제작 브리프: 4개 가상 공간과 4개 관측 상태 H/P

기존 ART01~05는 그대로 두고, 다음 작은 환경 표본을 작성한다. 실제 지역/건물·지도 자료나 이미지가 아니다. 아래 네 장소는 U69의 기존 형태/시설 정의와 연결하되 표시 자산이 실제 시설이나 기능을 생성하지 않는다.

| ID | 지역 맥락(가상) | 재사용할 형태/기능과 장면의 관측 요소 |
| --- | --- | --- |
| ENV01 | 고밀도 공동주택 생활권 | form.apartment-block / facility.home·공동생활 기능. 가상 공용 공간/주거 형태와 일상 소품 |
| ENV02 | 저층 혼합 상업·주거 | form.small-shop / facility.grocery 등 식료품 소매. 간결한 가상 영업 안내와 생활 소품 |
| ENV03 | 읍면 중심 생활권 | form.institutional / facility.public-health 또는 facility.community의 해당 가상 기능. 정보/서비스의 관측 상태, 실제 의료 효능/기능 자동 판정 금지 |
| ENV04 | 농어촌형 분산 생활권 | form.agricultural / facility.farm의 추상적 생산·생활 공간. 실제 생산 기술/시설 내부가 아닌 지역 기능 표현 |

동일한 네 가지 작성 상태: S0 평상 또는 현재 기능 유지, S1 일부 기능 제한/중단(물리 형태 유지 가능), S2 관측된 생활공간 변화/일부 사용 제한, S3 부분 회복·기능 전환(기존 손실 이력 유지). S0~3은 시간 순서나 필연적인 진행 단계가 아니다. 낮/밤 2개, 건조/비 2개의 작성된 관측 환경. 예시에서 모든 4×4×2×2 조합을 시각 비교 대상으로 가정(실제 유효하지 않은 조합은 검수에서 제외/수정, 아래 숫자는 상한 비교).

- 장면 완성형: 4장소 × 4상태 × 2조명 × 2기상 = **64개 비교 출력 후보**.
- 레이어형: 4기본 + 4×3 장소별 상태 변화 + 2 공통 조명 + 2 공통 기상 = **20개 표시 제작 단위 후보**. 64개 전체 조합의 호환·가독성 검수 및 충돌/예외 추가 작업은 여전히 필요. 상태별 조명·비/실내 반응을 공통 레이어로 구현할 수 있다는 가정이 틀리면 별도 변형 수가 늘어난다.
- 절차적 등각형: 기본 형태와 표면·가상 기능 표기/조명·기상·장식 규칙으로 같은 64개 비교 출력을 만들 수 있는지 검토. 모듈/메시·표면, 공간 앵커·형태/기능 제약, 대체 표현 및 규칙·청크/LOD 검수는 별도 제작 단위다. 20개 레이어를 20개 실제 3D 자산/작업시간으로 간주하지 않음.

2D의 44개 단위 차이(64−20)는 **작성 단위 수의 단순 차이**이며 제작비/시간 68.75% 절감의 실측이 아니다. 표본 실측 시 같은 관측 장면을 완성형/레이어/절차적 표시로 만들고 기본/변형, 수정·권리 확인·조합 호환/가독성 검수·내보내기 및 파일 크기/렌더링을 개별 기록. 실제 단가·작업시간·엔진/렌더 성능/사람 평가 전 대규모 제작량을 확정하지 않는다. U42의 다른 72/22 사례와 합산하지 않는다.

### D. 음향, 대화, 서사의 의미 계약 H/P

| ID | 동일 가상 사건/조건 | 정보·정서 표현의 계약 |
| --- | --- | --- |
| AV01 | 장소 운영 중단을 직접 확인 | 환경음/조명 변화 중 직접 관측 부분과 현재 서비스 표기를 같이 제공. 미관측 다른 서비스의 중단/재고를 암시하지 않음 |
| AV02 | 운영 재개 예정 보고, 실제 재개 여부 미확인 | 보고 출처·발행/수신 시각 및 예정임을 텍스트로 표시. 음악이나 밝아진 배경이 실제 미래 결과를 공개하지 않음 |
| AV03 | 부분 회복 후 동일 장소에 재방문 | 관측된 기능·생활 흔적만 변화, 과거 손실·미확인 자원/사람의 상태는 유지. 항상 불길한 음악을 강제하지 않음 |
| AV04 | 동일 지원 제안에 다른 실제 재공급(CTX01/02) | 선택 전 같은 관측/정보. 이후 실제 전달·미충족 및 인물별 의견/주관 반응을 표현. 착한 인물에게만 밝은 음악/정답 효과음 금지 |
| AV05 | 같은 과제 결과와 다른 권한/동의(CTX09) | 당사자의 실제 동의/행위·관측된 결과 및 이견을 별도 기록. 성공 효과음이 권한 남용을 정당화하지 않음 |
| AV06 | 동행자의 행방 미확인 또는 상실을 확인 | 빈 자리·관측된 소식·절제된 문구. 미확인=사망/배신 확정 금지. 잔혹 이미지·고통 보상/강제 죄책감 없음 |
| AV07 | 동일 가상 인물의 현재 피로/정서 변화, 실제 하중 동일 | 자세/가방의 실제 소유·활동 상태와 명시된 기능/부담, 주관 표현을 분리. 정신 상태=폭력성/실제 심리 진단 아님 |
| AV08 | 동일 관측과 행동에서 무음/동작 감소/장면 건너뛰기 | 핵심 자막·캡션/텍스트·선택 및 비용/결과의 동등성. 표시의 변경만 허용. 기존 시간·소비/관계·난수·보상에 불이익 없음 |

음향 레이어: (1) 현재 공간/환경음(관측된 작중 조건에 연결), (2) 실제 행동/사건의 음향·텍스트와 방향/출처(알 수 있는 범위만), (3) 대화/보고(화자 및 시각, 실제로 수신했는지), (4) 주관 정서/비작중 모티프. 같은 음악 테마의 변주로 긴장과 회복/일상을 표현하는 후보이며 미래 숨은 사건/악인/실제 재고에 대한 알림으로 쓰지 않음. 음악/대화/중요 효과/배경음의 별도 음량/무음과 모노, 자막/텍스트 기반 표시 및 중요한 화면 정보를 다른 감각 경로로 읽을 수 있는 보조를 검증. 실제 보이스/스피커/보조기술·시안/음량 실측 없음.

서사는 작성 사건/상호작용의 기능(요청·거절·조건·동의/철회·실제 인계/작업·관측·관계 변화)과 표현 문구를 구분. 가상 NPC의 현재 알려진 정보, 가치·유대/원칙/관계·이전 실제 결과에서 허용되는 대사 후보를 선택. 성향에 따라 무조건 같은 선택/대사를 반복하지 않으며 NPC가 말한 의견은 진실/실행/동의·심리 진단이 아니다. 고정 12페르소나별 전체 대본을 만들기보다 공통 의사소통 행위 및 문구 슬롯에 가치/상황 조건을 연결하는 후보. 55의 제한 행동 카탈로그/권위 판정과 독립. LLM/ink 같은 기술 채택 또는 자동 문구·권리·비누출 보장 아님.

가상 문구 대조 예: 지원 인물의 말 '지금 드릴 수 있는 건 한 개뿐이에요. 다른 사람 몫도 남겨야 해서요.' / 기록 '제안: Q1. 실제 인계: 미완료.' 이후 실제 동의·이행이 성립한 경우에만 '인계 완료: Q1'로 갱신. 대사에서 제안과 실제 자산의 증가를 동일시하지 않는다. 별도 회차 복기는 의도/관측된 사실/실제 결과·피해/책임 및 주관 반응을 분리. 미확인 타인의 생각과 이후 결과를 전지적 내레이션으로 공개하지 않음.

민감 주제(전쟁·상실·강압 등)의 사전 안내/완화·건너뛰기 후보를 준비하되 현재 숨은 세계의 특정 사건을 스포일러처럼 미리 공개하지 않는 범주 수준 안내를 우선 비교한다. 필요하면 사용자가 상세 안내를 선택할 수 있게 별도 검토. 실제 게임 시간/경제·정서의 '정답'을 강제하지 않으며 주관 표현과 실제 상태/사건·관측을 구분. 실제 사람의 트라우마/가족·정신건강 자료 요구 없음. AV01~08은 문서상 반례/작성 요구이며 실제 아트/음원/사용자·제품의 검사 결과 아님.

### E. 후보 자산 권리 확인 장부 F/H/V

후보의 공개 메타데이터/공급자 이용 조건 확인일 2026-12-01. 직접 다운로드/이미지/음원 검사·파일 버전/해시·개별 계약·최종 권리 승인 없음. 실제 출시 시에는 사용한 파일별 원본/파생/판본/고지·취득 방법과 초상·상표·음성·장소/자료·제3자 권리를 확인. CC0/오픈소스라고 모든 권리와 웹사이트의 데이터 수집 권한까지 자동 허가되는 것은 아니다.

| 후보 | 공개 라이선스/메타데이터 확인 | 적용/보류 |
| --- | --- | --- |
| [Poly Haven Concrete](https://polyhaven.com/a/concrete), Rob Tuytel | 개별 페이지 CC0, 콘크리트 재질 텍스처. [공급자 라이선스](https://polyhaven.com/license)는 상업 사용 가능 자산과 사이트 이용조건을 구분; 무단 스크래핑/데이터 마이닝 제한 | 가상 외장/재질 샘플 후보, 실제 자산 내용/버전/크기·미술 적합성 및 취득 경로 검수 전 반입 없음 |
| [Freesound #860933 Room Tone Small Apartment](https://freesound.org/people/artemditkovsky/sounds/860933/), artemditkovsky, 2026-07-02 | 개별 CC0, 110.430초 WAV, 30.3MB, 스테레오, 48kHz/24bit. 작성자 설명상 실내 기기 소리/약한 비 포함 | 일반 실내 환경음 후보, 실제 작중 전원/기상 조건과 내용이 맞을 때만. 다운로드/청취/음성·제3자 권리·실제 루프 품질 미검증 |
| [Freesound #881436 Kitchen Room Tone](https://freesound.org/people/richwise/sounds/881436/), richwise, 2026-11-21 | 개별 CC0, 155.001초 WAV, 42.6MB, 48kHz/24bit 스테레오. 작성자 설명상 시계/가동 중 보일러·냉장고 및 루프 | 일상/부분 복구 시의 실내 음향 후보, 기기가 중단된 장면에 자동 재생 금지. 실제 청취·루프 검수/파일·권리 미확정 |
| [Freesound #607228 Raining In the City Ambience](https://freesound.org/people/RyanKingArt/sounds/607228/), RyanKingArt, 2021-11-06 | 개별 CC0, 98.615초 M4a, 1.5MB, 44.1kHz/128kbps 스테레오. 작성자 설명상 비·차량 소리 | 가상 도시의 일반 환경 후보; 차량이 관측되지 않는 장면의 실제 사건/정보로 오해될 수 있어 별도 검수. 실제 청취/권리 미확정 |
| [Noto CJK Sans LICENSE](https://github.com/notofonts/noto-cjk/blob/main/Sans/LICENSE) | SIL OFL 1.1 공개 본문: 폰트 자체 단독 판매 제한, 소프트웨어 묶음/임베드·재배포 가능 조건, 파생 폰트의 예약명/라이선스 및 고지 | 한국어 UI 폰트 후보. 정확한 KR 폰트 파일/릴리스와 적용 라이선스/고지 및 가독성·용량 검증 전 반입/배포 없음 |
| 직접 제작/의뢰·AI 보조 | 독자적 가상 건물·인물·모티프/문구를 작성할 때 계약/출처·도구/모델/판본·제3자 권리·검수 필요 | 실제 창작/의뢰·AI 생성 및 결과물 권리 확인 없음. 타 작품의 스타일·인물/대사/음원·로고 복제 금지; 저작권·상표/초상/데이터 권리를 별도 검수 |

[Freesound FAQ](https://freesound.org/help/faq/)는 CC0/CC BY/CC BY-NC와 과거 Sampling+의 차이 및 사용자 업로드의 권리 위반 가능성을 설명. 상업 배포 검토에서는 개별 CC0 또는 고지/조건을 충족할 수 있는 CC BY 후보부터 검토하고 BY-NC/미확인·구판은 별도 허가 없이는 보류. [Creative Commons 설명](https://creativecommons.org/cc-and-nfts/)도 CC0가 상표/초상/개인정보 등 모든 권리를 포괄하지 않음을 명시. Kenney 공식 도메인과 OpenGameArt는 이번 조회 robots 차단으로 개별 자산 권리 미확인/보류. 신규 권리 자료는 앞선 지도 데이터 권리 미확인을 해결하지 않는다. 실제 사용 후보는 기존 AssetManifest의 source/license/author/version/derivedFrom/reviewStatus에 retrievalDate, immutableFileId/hash, attribution/notice, acquisitionTerms, thirdPartyReview, permittedPlatforms/uses, transformation/compatibility, approvalEvidence를 추가하여 추적.

음원 3개의 공개 표시 용량 합 30.3+42.6+1.5=74.4MB는 사이트의 표시값 산술로 실제 다운로드/게임 패키지 크기 아님. 같은 소리를 사용하더라도 장면 상태/포맷·루프·압축 및 장치에 따른 재생/가독성/제작 비용의 검증이 필요하다.

### F. 완료 범위 및 잔여 V

- U76의 비교 후보/장소 및 상태·제작 단위/대사·음향·가독성/비누출, 권리 후보 메타데이터 및 원작 비복제·민감 콘텐츠 완화의 설계 가이드는 문서로 보완 완료.
- #13의 복합 완료 조건 중 **실제 시안/음원·권리/파일 확정 및 제작량(작업·수정·조합 검수 시간) 확인은 미완료**. 단순 산술과 공개 라이선스 확인을 실제 제작량/출시 자산 권리 승인으로 바꾸지 않는다. #13은 open 유지, 실제 V-R11-1~7/RPSY-4/5 및 U64/65/71~75·LC01~04의 표현/가독성·권리·호환·반복 피로/사용자 관찰을 #12/#14와 연결. #9 실제 지리/자료 이용 조건 미확인 유지.
- 첫 비교는 승인된 범위에서 실제 위치/피해/개인 정보 없는 한 가상 장소·기능과 같은 관측 카드의 작은 시안을 제작하고 작업 시간·권리/출처·상태 변형/호환을 기록한 뒤 사용자 평가. 시안 제작 및 실제 외부 파일 반입을 이번 연구에서 수행하지 않는다. 사용자 선택(그래픽/카메라·음향·정서/콘텐츠 수위·첫 범위·엔진) 및 R00 재개 승인 전 제품 구현 없음. R01의 E04/E06~10 및 R10의 기존 소수 과제 대체/실제 관찰, R12의 생산/플랫폼·비용 판단과 연결. 기존 33의 자료·시험/카탈로그·저장/종료 및 U21 동결 유지.

## War Hospital — 인물 아트 비교 브리프 보완 (2026-12-05)

[연구265](265-war-hospital-reference-and-character-art-study.md)는 인물의 얼굴·짧은 생활 정보와 판단용 카드의 결합을 [259의 DV06](259-r11-reference-visual-design-review.md), [258의 TM03/04/05](258-r11-design-direction-and-style-taxonomy-study.md)에 연결한다. 기존 인물 식별·관측·표현 계약을 구체화하는 H 후보로, 새 전역 스타일이나 병원 운영 기능을 추가하지 않는다.

| 후속 비교 | 고정할 내용과 확인할 질문 |
|---|---|
| VD04 인물/접촉 | 기존 WF06의 같은 인물·초상·문구·유효 접촉·제안/수락/실제 인계 상태를 고정하고 UI-A/B/C만 비교. 인물을 기억하면서도 초안/응답/실제 결과를 구별하는지 확인한다. |
| 인물 아트 | 같은 UI·얼굴 구조·복장·소지품·자세·공개 정보를 고정한 ART-A/B/C 비교. 작은 목록 초상과 상세 그림의 동일 인물 식별을 확인하며, 초상 크기/의복/표정을 도덕성·능력·현재 신뢰도의 정답으로 쓰지 않는다. |
| ART03 휴대 부담 | 같은 인물·물품·가방과 실제 질량을 유지하고 이미 공개된 부담/피로의 자세 표현을 비교. 소유하지 않은 장비나 미관측 진단을 그림으로 추가하지 않는다. |
| ART05 관계와 상실 | 동일한 확인된 사건·기록에서 생활 흔적·빈 자리·초상의 절제 수준을 비교. 행방 미확인과 확인된 상실을 구별하고 타인의 현재 마음이나 숨은 후속 결과를 공개하지 않는다. |

기본 초상과 마지막 관측 시점의 모습을 구별하는 후보를 검토한다. 접촉이 끊긴 뒤 초상을 계속 표시하더라도 현재 피로·감정·부상으로 원격 갱신하지 않는다. 생활 문장은 실제 대화/기록에서 알게 된 범위로 제한하며 사연의 비극성을 도움의 우선순위 점수로 만들지 않는다. VD03에는 출처 인물과 기록의 연결에 한정해 적용하고, VD05에는 발화/정서 문구와 실제 실행 결과의 분리를 연결한다.

이번 보완은 공개 자료·정적 이미지 분석과 브리프 작성이다. 원작 직접 플레이·영상 전체 관찰·음향 청취·참가자 검증 및 새 인물 시안 제작은 미실행이다. 원작 이미지 파일을 저장소/제품 자산으로 반입하지 않았으며 제작량·권리·최종 스타일은 미확정이다. [264의 다음 과제](264-r11-inventory-style-comparison.md)인 VD03 정보/지도·관측 안개 비교, R11-4 이후 방향 선정, #12/#13의 잔여 검증과 U21 동결을 유지한다.

