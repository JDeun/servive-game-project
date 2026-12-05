# 235 — 참고작 특화 UI 증거 공백 후속 조사

2026-12-05 (Asia/Seoul). [233](233-reference-interface-screen-and-interaction-audit.md) 및 [234](234-reference-coverage-reconciliation-and-missing-ui-study.md) 후속. R10-1 열린 상태. F-doc=공식/제3자 문헌에 명시된 사실, F-img=검색 도구에서 직접 보인 공개 화면, I=분석, H=우리 게임의 요구사항 추출 후보, V=미실행 검증. 공개 화면은 동작/조작 편의/최신판 검증이 아니다.

## 1. 특화 공백을 우선 확인

| ID / 판본 | 추가 근거 및 관찰 | H: 기존 연구로부터 추출할 과제 | V/제외 |
|---|---|---|---|
| SC-C01 StarCraft classic/Brood War | 블리자드 원작 매뉴얼의 Exploration and the Fog of War p16–17 검색 색인에서 미탐색 영역의 검은 표시, 시야 상실 시 지형 유지, 이전 건물 상태 유지와 재관측 갱신 설명 확보. 직접 PDF 열기/페이지 렌더 실패. 2014 Game Studies Brood War 사례와 Simon Dor의 3단계 캡처 설명으로 교차 대조. 학술 PDF 그림은 검색 색인의 설명만 확인, 실제 이미지 수에 포함하지 않음. | 08/27/120/156/221: 알려진 지리·현재/과거 관측·간접 주장·숨은 사실 분리, 탐색/재관측 전후 지도·검색·추천·목록 투영 동등성. | 원작 직접 화면과 모드별 공개 범위 여전히 미검증. RTS 전투/시야 수치, 안개 색상·투명도 채택 안 함. |
| TLD-C01 조리 | 2018 v1.33 공식 개편 기록: 열원에 올린 조리물의 별도 진행과 다른 작업 병행. 2024-12 포럼 이미지의 레시피 목록, 재료 부족 메시지, 열원 잔여 시간 및 물품 상세 직접 확인. 포럼 게시 사례의 원인을 확정하지 않음. | 155/159/200/203/219/229/231: 목적 작업, 가용 재료/도구/열원, 진행·완료·부분 결과, 알려진 잔여시간, 병행 가능/불가, 중단과 이미 소비된 입력의 구분. | 원작 시간 및 조리 안전 효과 이식 금지. 실제 조리 완료·병행·중단 전이 미실행. |
| TLD-C02 의복 | 2016 Resolute Outfitter 개발 기록: 부위별 슬롯과 겹쳐 입기, 가능한 장비 비교. PC Gamer 공개 이미지에서 인체 형태, 부위별 슬롯, 비어 있는 자리, 장비 상태 표시와 교체 조작 힌트 확인. | 32/53/197/206/229: 착용과 보유 분리, 슬롯/호환성, 젖음·손상·보온의 관측 요약, 교체 이후 부담과 상태의 예상. | 원작 수치, 슬롯 수, 외형/화면 고정 금지. 상태별 표시와 교체/취소 실제 검증 필요. |
| TLD-C03 Trader | 2024-12-02 Broken Silence 공식 공지의 무전 연락·신뢰·물물 교환. 2025 포럼 공개 이미지 2개에서 Trade List/선택 수/품목 상세 및 Journal Active Trade 진행 표시를 각각 관찰. 커뮤니티 위키는 합의, 지정 인계함 제출, 완료/수령·취소를 별도 단계로 설명. | 44/55/101/108/115/200/232: 수신/제안/합의/자산 예약/실제 인계/상대 수령 및 실패의 구분, 보유·인계 중·수령 완료가 혼동되지 않게 표현. | 특정 상인, 무한 공급, 오로라/고정 신뢰 수치 이식 금지. 실제 인계함 및 모든 취소/부분 실패 전이 미관찰. |
| TWM-C01 The Little Ones | 공식 DLC 소개의 아동 필요·놀이·돌봄. 판매처 공개 이미지 두 개: 거처 내 대화/놀이 문구·행동 상호작용 표식과 아동 이름 및 날짜가 있는 My Story 기록. | 26/55/65/67/102/156: 상대 관측 가능한 필요·요청·상호작용·실제 응답·관계 이력. 생존 목적 행동과 정서적 돌봄 비용 구분. | 다인 직접 조종, 아동의 숨은 상태·감정 수치 노출·고정 돌봄 효과 이식 금지. 행동 확정·실행·거절/중단의 연속 전이 미실행. |
| DF-C01 Dwarf Fortress Legends | 2022-01-13 공식 개발 공지의 다중 탭/인물·장소 등 링크, 2022-12-06 공식 출시 공지의 Legends 포함 확인. 위키 설명의 범주 목록→항목→이벤트와 연결 항목 탭. 직접 본 검색 이미지 중 Fortress 관리/캐릭터 시트 또는 외부 Legends Browser는 해당 모드 증거가 아니므로 배제. | 120/133/149/154/156/215/216: 사건과 관련 인물·장소·관측/보고 연결, 이력 탐색과 회차 종료 복기. 당시 관측/나중 확인 원인/아직 모르는 사실을 구분하고 다음 판에 지식 승계 금지. | 네이티브 Legends 화면 직접 관찰 여전히 미완료. 원작 세계 전지적 열람·모든 이력 공개·자동 전역 기록은 배제. |
| FNV-C01 Fallout New Vegas | PC/PS3 매뉴얼 검색 색인에서 집단별 평판과 General 항목 확인, PDF 페이지 렌더 실패. 제3자 가이드의 조건 표기 대화 화면 및 Steam 커뮤니티 가이드의 양측 거래 목록 직접 확인(모드 여부/버전 미상). Revelation 모드 및 소유물 탈취 예시는 거래 증거에서 제외. | 25/41/47/55/99/100/102/156/232: 상대가 아는 사실·관계 이력·맥락 대화의 가능한 선택/의도·거래 제안/실제 인계, 유한 자산·동의/거절. | 원작 전역 평판/수치 검사·정답 표기/거래 가격 복제 금지. 네이티브 평판 화면과 대화→거래→확정/취소 전이 미실행. |

## 2. 재확인 출처

- SC-C01: [Blizzard StarCraft 매뉴얼 p16](https://ftp.blizzard.com/pub/misc/StarCraft.PDF#page=16), [p17](https://ftp.blizzard.com/pub/misc/StarCraft.PDF#page=17), [Game Studies 2014](https://gamestudies.org/1401/articles/dor), [Fulcrum Fig.4](https://www.fulcrum.org/concern/file_sets/8s45qc44x?locale=en). [학술 그림 검색 색인](https://scholarwolf.unr.edu/bitstreams/829b88df-1ddf-4966-8935-ce92401457c4/download#page=23). 원본 PDF 및 스크린샷 호출 실패, 색인 설명을 직접 시각 증거로 세지 않음.
- TLD-C01: [2018 공식 업데이트](https://www.thelongdark.com/news/vigilant-flame-update-now-live/), [2024-12 조리 포럼 캡처 게시글](https://hinterlandforums.com/forums/topic/46218-well-now-all-my-potatoes-are-unusable-false-alarm/). 2014 구형 조리 화면은 현행 시스템과 다르므로 집계 제외.
- TLD-C02: [2016 공식 의복 개편](https://www.thelongdark.com/time-capsule/resolute-outfitter/), [PC Gamer 공개 화면](https://www.pcgamer.com/the-long-dark-reveals-new-locations-in-story-mode-update/). 정확한 빌드 미상.
- TLD-C03: [2024 공식 업데이트](https://www.thelongdark.com/news/tales-from-the-far-territory-part-six-broken-silence-now-available/), [거래 목록 포럼](https://hinterlandforums.com/forums/topic/46853-has-inflation-hit-the-long-dark/), [진행 화면 포럼](https://hinterlandforums.com/forums/topic/47075-trader-sutherland-issuesbugs-mega-thread/), [커뮤니티 Trader 설명](https://thelongdark.fandom.com/wiki/Trader). 버그 스레드의 진행 화면은 UI 형상만 관찰, 정상 기능 보증 아님.
- TWM-C01: [공식 DLC](https://tlo.thiswarofmine.com/us/), [놀이 화면](https://www.instant-gaming.com/nl/2372-betaling-this-war-of-mine-the-little-ones-pc-mac-spel-steam/), [My Story 화면](https://www.fanatical.com/en/dlc/this-war-of-mine-the-little-ones-dlc).
- DF-C01: [2022-01-13 공식 개발 공지 포함 목록](https://store.steampowered.com/news/posts/?appids=975370&enddate=1652288623&feed=steam_community_announcements), [개발사 출시 공지](https://kitfoxgames.itch.io/dwarf-fortress/devlog/460421/dwarf-fortress-is-out-now), [Legends 위키](https://dwarffortresswiki.org/index.php/Legends).
- FNV-C01: [PC 매뉴얼](https://assets.ctfassets.net/rporu91m20dc/7gUUtEuqD6sqWgeeeaeIUM/133047fda6fd947de47e9a7901383c71/manual_fnv-ue_pc_en-int.pdf), [PS3 매뉴얼](https://assets.ctfassets.net/rporu91m20dc/2DjIToIJqoIyAEokCcsqYu/f456c05073824ee3fc835265c775b736/manual_fnv-ue_ps3_en-int.pdf), [대화 화면](https://www.eurogamer.pl/fallout-new-vegas-poradnik-solucja?page=16), [거래 화면](https://steamcommunity.com/sharedfiles/filedetails/?id=749343254). PDF 페이지 렌더 실패.

## 3. 교차 연구의 후속 질문 (H, 명세/화면 배정 아님)

| 질문 | 동일 조건 비교용 반례 | 참조 |
|---|---|---|
| 지식의 수명 | 알려진 건물 위치가 같으나 현재 숨은 재고만 바뀌면 열람/검색/미리보기 결과 동일. 실제 관측 후만 공개 상태 갱신. | SC/IFZ/Pokémon GO |
| 진행 작업 | 열람은 시간 소모 없음. 작업 A 진행 중 B 가능 여부, 중단 전 소모와 남은 진행이 권위 엔진과 일치. | TLD/CDDA/PZ |
| 착용·수납 | 같은 물품을 보유한 상태와 착용한 상태의 사용 가능/중량/공간/상태가 구분되는지 확인. | TLD/Diablo/NEO |
| 자율 인물과 거래 | 제안을 보낸 상태, 합의했으나 미전달, 실제 인계/수령, 거절을 구분. 상대 상태는 관측 및 응답에 근거. | TLD/FNV/TWoM |
| 회차 이력 | 당시 알고 있던 사실과 이후 알게 된 실패 원인을 구별. 복기 열람 후 새 판의 게임 상태에는 영향 없음. | DF/Disco Elysium/233/216 |

## 4. 상태

이번에 7개 특화 과제를 후속 조사했다(5개 기존 게임군, 신규 게임군 없음). 공개 검색 화면 8개를 이번에 직접 보았으나 233/234의 기존 92개와 동일 이미지가 있는지 이미지별 중복 검증을 수행하지 않았으므로 누적 수를 100으로 확정하지 않는다. 화면 캡처 자산을 저장소에 반입하지 않고 원문/게시 페이지 링크만 기록한다. 원작 직접 실행 0, 실제 조작/전이 및 사용자 관찰 0. DF 네이티브 Legends, classic StarCraft 원문 직접 렌더, FNV 평판 화면/거래 전이, TLD 작업 및 인계 전이, TWoM 실제 돌봄 전이 등 열린 공백을 유지한다. 234의 31개 UI 작품군/35개 발견 게임군 분모 및 R10-1 열린 상태 유지. 다음은 기존 추적 장부의 잔여 특화 전이와 구조화 참조 재대조; 이후 사용자 지정 참조 누락 없는지 및 고유 과제의 근거/공백/처분을 검토하여 공개 자료 수렴 여부를 별도 판정한다. R10-2 최종 명세, R10-3 분류, R10-4 화면 배정/시안 미착수. 제품 코드·DB·테스트·신규 브랜치 없음. #12/#13 및 U21/P1/P2/P3/OSM 조건 유지.

## 5. 후속 (2026-12-05)

[236 — 행동 수명·시간 압축·연결 이력](236-reference-action-lifecycle-and-linked-history-study.md): 6개 작품의 행동 수명 비교와 6개 가상 과제. DF 개발사 2022-01-13 Legends 네이티브 개발 화면 2개 및 TLD 시간 분할 화면 직접 확인. DF-C01은 출시 전 시각 근거 확인으로 갱신하되 출시판/직접 조작은 여전히 미검증. 기존 전체 화면 집계 유지, R10-1 open. 구조화 참조 잔여 및 R10-2 이후 단계 미완료.
