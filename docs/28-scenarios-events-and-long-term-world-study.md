# R08 시나리오·사건·장기 세계·모드 연구 v0.1

**U37 후속(2026-12-01):** [강압·배신·생존의 대가 연구 41](41-coercion-betrayal-and-cost-of-survival-study.md)을 연결한다. 플레이어·NPC의 가해와 피해, 이동·시설·귀환 중 사고·공격·사망을 같은 인과·시간·자원 계약으로 연구한다. 기존 축약 장부·코드·실험 결과와 현재 종료·저장 계약은 보존한다.

**U36 후속 갱신:** [시설 경제·필요에 따른 원정 연구 40](40-facility-economy-and-need-driven-expeditions-study.md)을 연결한다. 아래 R08의 기존 비교·축약 장부·계산 결과는 당시 연구 기록으로 보존한다. 현재 D16은 초기 준비 상점·준비 포인트의 경계와 조건부 현장 화폐 거래·물물교환을 구분하는 연구 방향으로 갱신했으며, 구체 거래·가격·저장 규칙과 제품 코드·시험 결과는 변경하지 않는다.

- 기준일: 2026-11-30 / Asia/Seoul. [R08 #10](https://github.com/JDeun/servive-game-project/issues/10), [상위 R00 #2](https://github.com/JDeun/servive-game-project/issues/2).
- 기준 커밋: `4bfdfe557c4ec1eac66b5037e6f146e98e133664`. 기존 [게임 모드](14-game-modes.md), [유한 종료 정책](16-termination-policies.md), [96조합 실험](17-sensitivity-experiments.md), [거점/수면](21-survivalism-duration-and-shelter-study.md), [재난·서비스](22-disaster-services-and-community-study.md), [생존·물품](23-survival-character-and-items-study.md), [정신/연출](24-psychological-state-and-adaptive-presentation.md), [사회/정보](25-social-agents-and-information-study.md), [동행자 갈등/상실](26-companion-conflict-and-loss.md), [지도/권리](27-location-data-and-exploration-study.md)를 연결한다.
- F=공개자료의 사실, I=해석, H=검토 가설, V=후속 검증. 아래의 기간/수량/상태/사건은 가상 비교용이며 현실의 재난 진행표, 생존 확률, 실제 시설 위험/공격·방어 전술이나 확정 제품 규칙이 아니다.
- 범위: 공식 게임 소개·개발 공지와 국제 재난기관 HTML, 기존 문서/기록 및 재현 가능한 축약 장부의 실제 JS 검사. 직접 원작 플레이, 실제 원작 알고리즘 역설계, 신규 Core/NPC/지도 구현, 사람의 플레이 관찰 및 새 96조합 비교는 하지 않았다. 기능 개발 동결 유지.

## 1. 기존 성과와 연구 공백

| 근거 | 확인한 범위 | 다음 문제 |
| --- | --- | --- |
| Core v0.3 / 문서 16 | 유한 기간과 선택적 대피. 대피 기회를 놓쳐도 남은 생존 경로 유지 | 여러 부목표·거점/사회/세계 진행, 무한 종료 정책 미정 |
| 문서 17 | 24/72/168시간, 96개 고정 정책 조합 중 생존 32/21/6(각 32개), 64개 공통 진행 비교 | 적응형 행동, 보온 설치 장소, 수면/위생, 정보도구 가치, 장기 공급·회복을 평가하지 않음 |
| 문서 18 | 첫 하루와 지원 불확실성의 연결 UI, 기존 자동검증 | 서로 다른 핵심 문제가 있는 시나리오 및 실제 사용자 경험 |
| 문서 21~27 | 서비스 상태, 상태/물품, NPC/관계/보고, 정신/연출, 생활권·안개 후보 | 한 세계 시계·사건·자원 계약으로 연결할 필요 |

기존 첫 24시간 결과는 원래 시제품의 회귀 기준이다. 3/7일 감도 실험은 **선택된 고정 행동의 결과**이며 현실의 생존 일수 또는 최적 전략이 아니다. 새 연구에서 계수를 변경하거나 기존 결과와 새로운 추상 모델을 혼합하지 않는다.

## 2. 참고작 및 회복 연구 (F → I)

| 자료 | 확인 사실(F) | 설계에서 취할 원리(I) / 제외 |
| --- | --- | --- |
| S78 Frostpunk (2018) | 2018-11-17 개발 공지의 초기 Endless 두 스타일 Serenity/Endurance, 신규 발견·사건. 공식 상품 페이지의 현행 소개에는 Builders도 포함 | 기간을 제거하는 것뿐 아니라 상황의 제약·압력·활동이 다름. 도시 건설/법률/구체 난이도 이식 아님 |
| S79 RimWorld | 개발사 홈페이지는 사건을 선택하는 AI storyteller 및 인물의 필요/관계/환경을 강조. 공식 콘솔판 안내는 Cassandra의 긴장/완화, Phoebe의 여유, Randy의 불규칙성을 설명 | 사건 **공급 정책**과 사건 자체의 세계 인과를 분리. 다른 곡선을 비교 가능. 원작 내부 확률·공격/전투·정신상태에 따른 폭력/행동 강제를 가져오지 않음 |
| S80 The Long Dark | 공식 Survival Mode 소개: 자유 생존, 시간/환경과 활동의 비용, 별도 경험 난이도/Custom, 목표 기반 Challenge | 동일 상태/행동 모델에 서로 다른 목표와 압력. 소모/시간과 장기 확보의 연결. 현재 상세 버전/난이도 수치/세이브 삭제 방식을 확정하지 않음 |
| S81 60 Seconds! Reatomized | 2019 프레스킷: 짧은 도전 이야기, 여러 회차에 걸친 탈출 이야기, 추가 관계 콘텐츠 | 작성된 사건의 구조와 회차 변주, 작은 콘텐츠 단위. 실제 시간제한/고정 벙커/블랙코미디는 배제 |
| S82 UNDRR | 2017 Recovery/Build back better는 생계·건강과 물리·사회·경제 등의 회복/개선을 다룸 | 정상화와 손실의 복구가 다른 과정이며 적응·일상·회복도 장기 생존 목표 후보 |
| S31 보완 ICRC | 2015 공개 보고서 소개는 장기 도시 분쟁의 누적된 필수 생활서비스 악화와 민간인·인도주의 지원 부담을 강조 | 장기 피해의 지속성과 서비스·자원 회복의 비용, 이탈·지원의 선택. 개별 인프라 취약점/공격 효과는 모델링하지 않음 |

원작 설명은 존재하는 모드·제작 의도의 근거다. 실제 재미, 사건 주기, 최적 정책, 내부 구현 및 원작의 효과 크기는 확인하지 않았다. RimWorld는 새 R03 인접작 참고 후보이며 게임 전체 복제 또는 생성형 LLM 도입을 정당화하지 않는다.

## 3. 사건의 인과 계약 (H)

### 3.1 세 종류의 생성과 실행

| 구분 | 주 역할 | 사례 |
| --- | --- | --- |
| 외생 사건 | 선택과 무관하거나 명시된 조건에서 발생하는 세계 변화. 초기 시드/정의에 결합 | 가상 환경 변화, 외부 서비스 공지/지원 변화 |
| 상태/행동 유발 사건 | 이미 발생한 상태 변화·실제 행위에 따라 후속 후보가 열림 | 배분 약속 불이행, 시설 이용 중단, 관측된 관계/요청 변화 |
| 서사/연출 | 관측 가능한 사건·주인공의 주관 상태에 맞춘 표현 | 후속 대화, 기억/복기, 음악/문구 |

절차적 생성은 원인·조건 없이 임의의 피해를 부여하는 것과 다르다. 작성된 사건 템플릿은 **원인·전제, 실제 상태 변화, 관측/전달·판단, 후속/회복**의 관계와 시점을 기록한다. 실제 피해가 관측·판단보다 먼저 발생할 수도 있다. 사건의 공급기는 적격 후보와 시점을 고르며 물리/자원/정보 계약과 자발적 이전·강압·비동의 이전의 구분을 우회할 수 없다. 미리 정한 사실을 플레이어가 잘 준비했다는 이유로 몰래 바꾸지 않는다. 플레이어 행동 때문에 조건이 실제 바뀌면 새로운 인과 사건을 허용하고 원인을 로그에 남긴다.

### 3.2 최소 사건 스키마 후보

| 필드 | 목적 |
| --- | --- |
| templateId/version, instanceId | 작성 데이터와 회차 발생 ID 분리, 재실행/중복 처리 방지 |
| kind, causeRefs | 외생/상태 유발/인물 행동/관측·전달과 선행 원인 |
| scope, eligibleWhen, validWindow | 적용 범위·전제·시간창. 미정의 장소/상태 참조 금지 |
| dueAt, priority, repeat/cooldown | 실행 후보 시각, 동일 시각 처리 정책, 재발 조건/간격 |
| onIneligible | 취소, 보류, 조건 재평가. 보류시 명시적 새 시각/사유/한도 |
| effects | 허용된 자원·시간·서비스·인물·관계·정보 변화. 원자적 효과/기반 장부 |
| observations/reports | 누가 무엇을 어떤 조건·시각·출처로 관측/전달하는가 |
| interrupts, followups, recovery | 진행 행동과의 충돌, 새로운 사건의 생성/종료/회복 조건 |
| provenance, presentation | 템플릿의 설계 근거/검토 상태, 객관/주관 연출, 이용자 표현 수위 |

각 필드는 책임의 후보이지 공개 API 사양이 아니다. 실제 사건의 위치·대상과 원인, 플레이어가 알고 있는 사실을 분리한다. 사건 발생과 플레이어의 인지는 동일하지 않다. 진행 중인 행동과 무관한 원격 정보가 타이머·선택지·음악을 바꾸지 않는다. 사후 정정/기록은 당시 판단 당시의 정보와 구분된다. 가상 세계의 전역 상황을 실제 지도·기상 경보로 표시하지 않는다.

### 3.3 공통 시계, 동시 사건, 재현과 중단

기존 Core의 분 단위 생리 갱신→시간 전진→해당 시각 외생 사건→사망/중단→완료→종료 순서를 참조한다. 새 다인/장기 모델에서는 인물별 진행 작업과 동일 시각의 재고 경쟁을 추가 검토한다.

1. 플레이어는 보유한 지식으로 계획한다(화면 열람 0 게임 분). NPC는 자기 목표/관측·상태와 행동 조건에 따라 후보를 선정하며 공동 행동의 동의와 강압·비동의 행위를 구분.
2. 공통 게임 시간이 진행되며 개인별 상태와 이미 소비된 자원·활동 경과를 반영.
3. 해당 시각의 세계 사건을 결정적 순서로 평가. 완료 가능한 이전/분배·약속/행동은 하나의 자원 장부에서 충돌을 검사.
4. 사망·실제 중단 및 결과 우선순위, 인지할 수 있는 변화의 관측. 완료하지 못한 행동의 완료 효과는 부여하지 않음.
5. 남은 유효 행동/관측과 후속 사건/복구를 기록. 명시적 재평가가 아니면 같은 사건의 즉시 재귀 폭주 금지.

동시 발생의 공정한 순서/충돌 정책은 별도 결정한다. 단순한 정렬의 일관성은 공정성 자체가 아니다. NPC가 수면/돌봄/작업·이동을 동시에 수행하거나 세계 시계를 사람 수만큼 가속하지 않는다. 회차 시드, 데이터/규칙/템플릿 버전, 외생 사건 식별자/시각, 조건부 결정·상태/원인, 처리 ID/예약, 인물별 진행과 관측을 저장하는 후보. 외생 사건의 난수열은 행동 난수와 분리하거나 회차/사건 키로 정한다. UI 열람, 세이브/재개, 지역 지연 로딩은 난수를 추가 소비하거나 재고를 생성하지 않는다. 사용자에게 제시된 사건을 재접속으로 다시 추첨하지 않는다. 실제 코드/난수/저장 구현 미실행.

## 4. 시나리오 카드의 통합 (H)

기존 C01~04와 SOC01~10을 재사용하는 4개 비교용 시나리오 제안. 장소는 가상 유형이다. 기간은 서사/실험의 후보이며 현실 행동 지침, 생존 예측, 최종 제품 기간이 아니다. 각 카드의 성공과 실패는 같은 엔진의 상태·행동을 사용하되 시작 제약/핵심 질문/선택적 종료가 다르다.

### SC01 — 불이 꺼진 동네 / 전력과 연락

- 시작: 첫 하루 후보, 가상 겨울 주거지, 집 또는 가까운 알려진 장소의 준비 물품. 일부 시설/경로·운영 미확인.
- 주 질문: 익숙한 집에서 유지할 것인가, 지원 거점이나 다른 거처로 옮길 것인가, 정보를 먼저 확인할 것인가?
- 외생 변주: C01의 부분 전력 회복 공지, 일부 연락 서비스의 정상화 지연, 지원 예정/실제 제공과 기능 재중단. 피해/서비스는 한꺼번에 변하지 않음.
- 상태 연결: 보온 장비의 실제 착용/설치, 수분/영양·피로, 라디오/현장·주민 보고. 수면 중 관측 한계와 정신적 긴장. 기존 가방 가격/중량/공간 및 보온 중첩 문제는 R05/R09에서 비교.
- 선택: 잔류·관측/새 정보·알려진 대안 이동·필요시 도움 요청. 지리 탐색과 동행자 여부는 통제 변주.
- 평가: 기간 생존 또는 선택적 대피. 예정 정보 실패 ≠ 사망. 재난/회복의 후속 상태는 해당 시각까지 복기.
- 비교: 같은 시작/정보에서 실제 공급·난방 유지/중단/복구와 적응형 재계획. 기존 24h/96조합의 고정 정책과 구분. 현실 겨울 생존 방법의 평가 아님.

### SC02 — 물이 부족한 동네 / 공급과 공동생활

- 시작: 수일~장기 비교 후보, 가상 더운 계절·제한급수. 보유 물·식량, 일부 공동 이용 장소 및 알려진 공급 예정.
- 주 질문: 현재 비축을 쓸 것인가, 공급을 확인할 것인가, 공유·별도 거처·다른 계획을 택할 것인가?
- 외생 변주: C02의 제한 공급/예정 미이행/추가 지원/정상화. 서비스 용량·이용권·품질과 실제 배급을 구분. 미래 물량을 UI에서 예고한 사실보다 정확히 보여주지 않음.
- 사회/심리: SOC01/03/07의 도움 요청·공동 배분·합의 초과 소비. 개인별 상태, 재고 보존과 관측·추측·책임 분리. RPSY의 긴장/인지 부담/회복을 주관적 표현으로 연결.
- 평가: 기간 또는 가상 안정적 공급 조건 달성 후보. 다른 거점 선택·지속 생존도 가능. 실제 안전 물량이나 물처리 절차를 계산하지 않음.
- 비교: 공급 없음/부족/균형/부분 회복, 같은 외생 조건에서 개인과 공동생활, 자원·정보·이동·휴식 비용과 중복 배급 반례. 고온 상태 계수는 미정.

### SC03 — 돌아갈 집이 없는 날 / 거처와 관계

- 시작: 거주 가능 여부가 달라진 가상 지역. 접근 가능한 비축과 사용할 수 없는 주거 자산의 분리. 여러 일행/지원 요청 후보.
- 주 질문: 임시거처 이용·별도 거처·동행/지역사회 지원 중 어떤 부담과 목표를 선택할 것인가?
- 사건: C03, SOC02/05/06/08/09/10. 공동시설의 수용 조건, 역할 분담/동의, 의견 불일치, 약속 미이행·이탈, 가상의 상실, 관계 회복의 기회. 원인·조건 없이 사망을 끼워 넣거나 반복 비극을 배정하지 않음. 실제 사건의 불의의 사망·회피 실패는 가능.
- 상태 연결: 휴대/착용/설치/거점 보관의 위치와 회수 가능성, 개별 수면/건강·필요, 공동 재고와 이용권, 인물별 정보 및 관계의 변화.
- 평가: 일정 기간 생존·안정 거처 확보 또는 상황 변경. 사망·상실의 인과와 주관적 죄책감/슬픔은 분리하고 개인의 도덕성을 판정하지 않음.
- 비교: 같은 수용·자원 조건에서 단독/동행자, 지원 가능/불가 및 협의/별도 계획. 역할 이득과 추가 비용, 관계에 대한 이해와 선택의 무게.

### SC04 — 길이 다시 열린다는 소식 / 이동과 장기 사회 변화

- 시작: 가상 지역 사이의 연결과 지원 이동이 제한된 상태. 생활권 지식의 차이와 출발 위치에 따른 접근 자산. 실재 교통/대피 경로 안내가 아님.
- 주 질문: 오래된 소식으로 움직일 것인가, 확인하고 기다릴 것인가, 기존 생활권에서 새 계획을 세울 것인가?
- 사건: C04와 SOC04. 이동 재개 예정/확인/재중단, 서로 같은 원천의 전언과 별도 관측, 지원 거점의 부분 회복. 새 경로/장소 발견은 지식과 그래프 계약에 따라 제한.
- 장기 변주: 민간인 생활을 중심으로 한 가상 장기 분쟁/복합 재난의 경우 서비스 제약·돌봄·거주·연락의 변화, 휴식과 관측, 타인의 지원과 갈등/상실·회복. 공격 수단/시점·표적/침입·경계/방어 전술을 구현 과제로 제시하지 않음.
- 평가: 선택적 대피 창, 지역 이탈, 잔류 생존 또는 기간 평가. 놓친 계획과 실패의 원인/새 대안을 복기.
- 비교: 동일 세계·시작 준비에서 초기 지식·정보 채널/전달 지연/경로 기능만 변경. GPS 없이도 완주 가능성. 실제 지도/API는 R07의 권리·검증을 통과한 범위만.

SC01은 기존 코드가 가장 가까운 역사적 시험이므로 통제안으로 활용 가능하나, SC01~04 전체를 제품 콘텐츠로 구현한 것은 아니다. 작성된 카드에서 어떤 결정/상태/역할이 필수인지 먼저 비교하고, 서로 다른 제약이 실제로 다른 준비/계획을 만드는지 사용자와 검토한다.

## 5. 유한·장기·무한 모드 (H)

| 계약 | 유한 시나리오 | 장기 생존 비교 | 무한 생존 후보 |
| --- | --- | --- | --- |
| 상위 목적 | 생존, 시나리오 평가 시각/조건 | 지속 가능한 생활 조건과 적응의 변화 | 성공 종료 시각을 강제하지 않음 |
| 세계 | 작성된 주요 인과 사건+조건 변주 | 동일한 서비스/자원/관계 규칙을 더 오래 진행 | 같은 규칙+장기 공급/회복/새 계획, 반복 관리 압축 |
| 목표 | 기간, 선택적 대피/거처 후보 | 중간 목표·변경과 후속 평가 | 자발적 목표·마일스톤/기록, 새로운 지역/거처 후보 |
| 종료 | 사망, 생존 평가, 대피 완료, 포기 | 시점 평가 또는 선택한 종료 | 사망, 자발적 기록 마감(포기와 구분 후보), 계속하기 |
| 저장/경제 | 회차 버전/준비 상점·포인트 경계와 조건부 현장 거래 검토 | 반복 저장·상태 변화/회복 이력 | 시드/예약·상태의 지속성, 로그 규모, 보상 중복 방지 |

처음에는 유한 시나리오의 비교가 적절하다. 장기 생존 비교는 시간만 늘려 보는 것이 아니라 **비축 소진·이행된 공급·물품의 실제 품질/잔량·사용권·회복·인물별 필요·관계/지식**이 순환하는 검토 단계다. 장기적으로 한 번의 성공이나 특정 거점이 영원한 무위험 상태를 보장하지는 않지만 회복/안정이 실제로 가능해야 한다. 끝이 없는 모드라고 재난이 영원히 악화하거나 끝없는 피해 이벤트를 생성할 필요는 없다. 안정적 생활을 유지하고 인물의 삶/관계/다음 목표를 경험하는 기간도 가치가 있는지 검토한다. 사용자가 원한다면 생존 기록을 마감/보존할 수 있는 정책 후보와 중도 포기를 구분하며 보상 방식은 R09에서 결정한다. U36 이후에는 준비 상점·포인트의 경계와 조건부 현장 화폐 거래·물물교환을 구분해 연구한다.

### 5.1 세계와 재고의 지속

장소·개인·공동 보관함의 실제 자원 수량을 보존한다. 장기 공급/생산은 가상의 허용된 공급원과 가용 조건/용량·지원의 실제 이행으로만 늘고, 소비/손실/외부 이전은 명시적으로 기록한다. 약속/공지, 실제 수령 및 보유량은 별개다. 이동해서 처음 열어 본 지역이 지금까지의 세계 시계와 상관없이 초기 재고로 생성되는 모델은 배제한다. 장기 지역의 요약 처리/시간 압축은 같은 초기조건과 입력의 분할 처리와 합치하는지 비교한다.

물자 흐름의 최소 장부(추상 단위):
```text
다음 보유량 = 이전 보유량 + 실제 수령량 - 실제 소비량 - 명시적 손실 - 외부 이전량
요구량 = 실제 충족량 + 미충족량
```
공동 자산의 단순 내부 이전은 전체 총량을 바꾸지 않는다. 미충족량은 '음수 재고'가 아니다. 나중에 공급을 받아도 이미 충족하지 못한 과거의 요구나 손실이 자동 소급 삭제되지 않는다. 건강/관계/정서 회복은 별도 규칙이다. 유한한 재고만 계속 재분배하면 장기 공급이 성립하지 않는다. 반대로 공급 균형만 맞춘다고 장기 모드의 모든 제약(건강·위생·도구/환경·관계·콘텐츠)이 해결되는 것도 아니다.

### 5.2 긴장 조절과 반복 비용

RimWorld의 사건 공급 곡선에 착안해 가상 선택의 빈도·성격을 조절하는 정책을 비교한다. (A) 작성된 핵심 사건+고정 조건, (B) 조건부 후보의 제한적 변주, (C) 장기 상태 기반 후보 공급. 일정한 강도 상승/주기적 피해를 정답으로 두지 않는다. 긴장감은 의미 있는 판단의 간격·가용 회복·알 수 있는 단서·기존 미해결 사건과 연동한다. 같은 사건을 제목만 바꿔 반복하거나 이미 과부하 상태인 플레이어에게 연출상 이유 없이 사건을 연속 생성하는 것을 피한다. **고의로 불리한 사건을 만들지 않더라도 기존 원인의 누적과 실패 가능성은 남는다.** 접근성 옵션과 압박 모드는 게임 상태/난수/보상에 무단 영향을 주지 않는다. 실제 입력 시간은 가상 시간과 분리한다.

반복 행동의 압축 후보: 긴 대기/생활 활동을 알려진 목적(시간/상태/관측 가능한 중요 사건)까지 진행한다. 실제 사건을 반영한 뒤 살아 있고 행동 가능한 상태에서 중요한 관측/조건 변화를 따라 재판단하는 안이며, 모든 피해 전에 멈춤·회피 기회를 보장하지 않는다. 비용과 경과·누적 상태는 계산하며, 숨은 원격 사건을 미리 멈춤이나 음악으로 알려주지 않는다. 자동으로 생존의 최적 해답을 선택하지 않는다. 평온한 구간도 서사/생활로 의미가 있으면 보존한다. 실제로 의미 없는 버튼 횟수·선택 밀도·반복 피로를 사람 관찰로 측정한다.

## 6. 실제 축약 장부 실험 (재현 코드: 부록)

아래는 **독립 JS에서 실행한 장부 비교이며 제품 코드/생존 시뮬레이션은 아니다.** 단일 가상 보관함, 초기 재고 8, 용량 12, 매 주기 요구 3. 한 주기는 실제 하루나 생리적 필요량이 아니다. 외부에서 제공될 수 있는 수량과 실제 수령·충족을 구분한다. 공급 먼저, 소비 다음이라는 이 연구의 임시 순서를 적용한다. 잉여 제공량은 보관함에 들어오지 않은 것으로 기록하며 외부 공급자의 재고/생산을 모델링하지 않는다. 네 정책의 공급은 다음과 같다.

| 조건 | 주기별 외부 제공 가능량 |
| --- | --- |
| none | 항상 0 |
| deficit | 항상 2 |
| balanced | 항상 3 |
| recovery | 1~5주기 1, 이후 4. 단 15~16주기는 0 |

30/90주기의 실제 결과:

| 조건 | 30주기 재고 | 누적 미충족(30) | 90주기 재고 | 누적 미충족(90) | 최초 미충족 주기 | 90주기 제공/수령/소비 |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| none | 0 | 82 | 0 | 262 | 3 | 0/0/8 |
| deficit | 0 | 22 | 0 | 82 | 9 | 180/180/188 |
| balanced | 8 | 0 | 8 | 0 | 없음 | 270/270/270 |
| recovery | 9 | 2 | 9 | 2 | 5 | 337/269/268 |

회복 조건의 일부 장부:

| 주기 | 제공 | 수령 | 소비 | 해당 주기 미충족 | 종료 재고 |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 4 | 1 | 1 | 3 | 0 | 0 |
| 5 | 1 | 1 | 1 | 2 | 0 |
| 6 | 4 | 4 | 3 | 0 | 1 |
| 14 | 4 | 4 | 3 | 0 | 9 |
| 15 | 0 | 0 | 3 | 0 | 6 |
| 16 | 0 | 0 | 3 | 0 | 3 |
| 17 | 4 | 4 | 3 | 0 | 4 |
| 22 | 4 | 4 | 3 | 0 | 9 |
| 30 | 4 | 3 | 3 | 0 | 9 |
| 90 | 4 | 3 | 3 | 0 | 9 |

I: 매번 지원이 제공되어도 요구보다 부족하면 재고가 고갈되고 미충족이 누적된다. 균형 공급이라면 물량 축의 악화가 필연적이지 않다. 회복 조건에서는 과거 미충족이 발생한 뒤 재고가 다시 확보되지만 미충족 기록은 남는다. 이후 두 차례의 공급 중단은 실제 비축량을 낮추고, 재공급 뒤 다시 회복 가능하다. 이는 가상의 보관함 산술을 설명할 뿐 현실의 공급량·건강·생존을 모델링하지 않는다. 공급이 충분할 때도 사용 가능한 장비·시간·환경·정보·관계·지속성에 따라 다른 선택이 필요할 수 있다.

실제 검증한 25개 축약 단언:

- 1. none capacity, demand and intake bounds
- 2. none stock/demand ledger conservation
- 3. none horizon-independent first 30 cycles
- 4. none checkpoint split/reload parity
- 5. deficit capacity, demand and intake bounds
- 6. deficit stock/demand ledger conservation
- 7. deficit horizon-independent first 30 cycles
- 8. deficit checkpoint split/reload parity
- 9. balanced capacity, demand and intake bounds
- 10. balanced stock/demand ledger conservation
- 11. balanced horizon-independent first 30 cycles
- 12. balanced checkpoint split/reload parity
- 13. recovery capacity, demand and intake bounds
- 14. recovery stock/demand ledger conservation
- 15. recovery horizon-independent first 30 cycles
- 16. recovery checkpoint split/reload parity
- 17. same event ID does not deliver or consume twice
- 18. out-of-order period rejected
- 19. recovery restores stock but does not erase missed demand
- 20. second interruption depletes real existing stock
- 21. balanced supply need not cause worsening
- 22. report is visible only after receipt
- 23. elapsed time does not refresh report
- 24. missed optional objective is not death
- 25. death precedes completion in this example

네 조건에서 용량/요구/재고 보존, 동일 앞 30주기, 30→90 재개 후 결과 동일성을 비교했다. 이벤트 ID 중복·순서 오류, 과거 미충족 보존, 두 번째 중단, 간단한 보고 수신 시점과 선택적 목표 종료 정책도 예시에서 확인했다. 이는 일반적인 조건부 사건 큐, 다인 예약/동시 배분, 실제 질환/수면·사회·그래프·난수/관측/저장 구현의 검증이 아니다. 기존 Node/브라우저 검사 수에 합산하지 않는다.

## 7. 콘텐츠 제작과 가설 검증

### 7.1 작성 데이터와 검수

- 시나리오 브리프와 시작 지식/자원/환경·허용 템플릿, 외생 사건 정의·조건부 후속 규칙·종료 정책을 분리. 같은 공통 규칙에 연결.
- ID/버전/참조/시간창/수량/효과/공개 조건/원천·후속의 유효성을 검수. 의도치 않은 즉시 순환, 동일 사건 중복 실행, 도달 불가능 조건, 수량 음수, 삭제된 ID, 완료 불가능 목표, 미확인 장소 누출을 찾는다.
- 알려진 불가/미확인 실패/중단과 관측 가능성을 구분. 예외/회복/대안을 포함한다. 제약이 많은 특정 판도 실패 가능성은 있지만 선택 전에 제공되는 근거·비용과 실패 후 남는 대안을 확인한다.
- 생성 지도와 지역의 접근성/지식/물자·지원의 균형은 실제 지역의 위험도 추정이 아니라 **가상 플레이의 유효 선택** 검사다. 가상 보완 장소는 명시하고 현실 방문을 강제하지 않는다.
- 위험/상실/관계 변화의 작성 문구와 동적인 관측·주관 연출을 분리. 실제 피해자·시설·거주자/동선을 그대로 사용하지 않음. 초기에는 검토 가능한 템플릿을 권고; LLM 즉석 서사, 복잡한 자율 다인 및 전국 생성은 필요성을 확인하기 전 미채택.

### 7.2 후속 비교 (V; 미실행)

| ID | 통제 비교/반례 | 완료 관찰 기준 |
| --- | --- | --- |
| V-R08-1 | SC01~04 같은 규칙, 다른 핵심 제약 | 다른 준비와 후속 행동을 만드는 이유·대안·선택적 목표/종료의 차이 |
| V-R08-2 | 같은 외생 사건에 선택만 다름. 취소/재평가/중단/같은 시각 사건 | 선행 원인·실제 상태·관측·효과/장부와 시간 보존, 무한 재귀/중복 적용 없음 |
| V-R08-3 | 기존 1/3/7일 고정 행동과 공개 정보 적응형 정책을 따로 비교 | 보온/정보/공급·회복/관계·수면 및 실패 후 재계획, 지배전략과 도구 가치 |
| V-R08-4 | 공급·소비·손실·용량/접근·개별 필요·서비스 복구 및 재중단을 여러 기간에 비교 | 장기 순환·회복 가능성, 보존, 미충족 원인·결과, 누적 불변식. 무한 지속성 단정 금지 |
| V-R08-5 | 작성 고정/조건부/장기 후보 공급 및 긴장 완화·재현 | 미관측 정보 비누출, 행동과 무관한 임의 벌점/리로드 재추첨 없음, 의미 있는 결정/반복 부담 |
| V-R08-6 | 단독/자율 동행자, 협력/갈등·상실·회복, 같은 외생 사건 | 개별 목적·합의·관측/자원과 객관 책임/주관 정서의 분리, 선택권·회복 |
| V-R08-7 | 종료/실패/자발적 기록 마감, 지연 로딩·분할/저장/시간 압축 | 결과와 기록·과거 손실 보존, 중복 보상/초기 재고 리셋 금지, 재현·접근성 |
| V-R08-8 | 작은 작성 카드와 생성 변주, 여러 지식/지역 조건의 종이/실제 사용 관찰 | 가능한 시작/대안·제작/검수량·의미 있는 선택 수·사용자 이해/재시도, 데이터 권리 |

기존 제품 MVP를 아직 결정하지 않는다. 다음 순서 권고: 작성 카드와 사건 계약 비교 → 유한 시나리오와 적응형 계획/사용자 관찰 → 장기 회복·자원/콘텐츠 비교 → 무한 모드 채택 여부 및 R12 제품 범위 검토. 기술 개발은 R00의 승인 조건 이전 재개하지 않는다.

## 8. 출처 및 한계

확인일 2026-11-30. 실제 원작 플레이·내부 코드 검토는 하지 않았다. 공식 소개/개발 공지 및 공개 HTML 기준이며 부속 영상/PDF는 열람하지 않았다. 이전 S20/S22/S26/S31의 근거를 보완한다.

- S78 11 bit studios, [Frostpunk 개발 공지: 2018-11-17 Endless Mode Dev Diary](https://store.steampowered.com/news/posts/?appids=323190&enddate=1544018963&feed=steam_community_announcements), [공식 상품 설명](https://store.steampowered.com/app/323190/Frostpunk/infinite?l=english). 초기 두 스타일과 현재 소개 세 스타일을 분리. 동영상/원작 내부 알고리즘 미검증.
- S79 Ludeon [RimWorld 공식 소개](https://rimworldgame.com/); Double Eleven [RimWorld Console Edition Features](https://rimworld.double11.com/features). 공식 소개의 서로 다른 사건 공급/긴장 방식. PC 최신 판본/콘솔의 구현 동일성, 실제 내부 난수/사건 간격은 확인하지 않음.
- S80 Hinterland [The Long Dark Survival Mode/Challenges](https://www.thelongdark.com/survival-mode/). 공개 설명의 자유 생존/별도 목표/환경·비용·난이도. 페이지의 개별 갱신일 미확인, 세부 모드 개수와 실제 최신 게임 규칙은 단정하지 않음.
- S81 Robot Gentleman [60 Seconds! Reatomized 프레스킷](https://robotgentleman.com/presskit/60SecondsReatomized.htm), 출시 2019-07-26 표기. 작성 이야기/관계 추가 설명.
- S82 UNDRR (2017), [Recovery](https://www.undrr.org/terminology/recovery), [Build back better](https://www.undrr.org/terminology/build-back-better). 용어 정의의 회복과 개선 개념만 적용. 실제 복구 기간·발생률·개별 재난 처치법의 근거가 아님.
- S31 보완 ICRC (2015-10-05 소개), [Urban services during protracted armed conflict](https://www.icrc.org/en/document/urban-services-protracted-conflict-report). 공개 소개 HTML 범위; 보고서 PDF 전문이나 특정 인프라 분석은 포함하지 않음.

R08은 이번에 시나리오 카드·사건/장기 계약·작은 장부 비교를 마련했다. 사용자 검토와 V-R08-1~8의 실제 비교·콘텐츠 제작량·시드/상태/지식·관계·장기 종료 검증이 남아 있어 #10을 닫지 않는다.

## 부록 A. 실행한 축약 장부 및 경계 검사의 재현 코드

이 코드 블록만 복사해 독립 JS 환경에서 실행할 수 있다. 제품 엔진이나 기존 테스트 스위트를 변경하지 않는다.

```js
function runResearch(){
  const checks=[],assert=(x,label)=>{if(!x)throw Error(label);checks.push(label)};
  const copy=x=>JSON.parse(JSON.stringify(x)), equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const schedules={
    none:()=>0,
    deficit:()=>2,
    balanced:()=>3,
    recovery:t=>t<=5?1:(t===15||t===16?0:4)
  };
  const make=()=>({cycle:0,stock:8,capacity:12,offered:0,received:0,consumed:0,unmet:0,firstUnmet:null,history:[],processed:[]});
  function apply(s,e){
    if(s.processed.includes(e.id))return copy(s);
    if(e.cycle!==s.cycle+1||!Number.isSafeInteger(e.offered)||e.offered<0||e.demand!==3)throw Error("invalid cycle");
    const n=copy(s),received=Math.min(n.capacity-n.stock,e.offered);
    n.stock+=received;
    const consumed=Math.min(n.stock,e.demand),unmet=e.demand-consumed;
    n.stock-=consumed;n.cycle=e.cycle;n.offered+=e.offered;n.received+=received;n.consumed+=consumed;n.unmet+=unmet;
    if(unmet&&n.firstUnmet===null)n.firstUnmet=n.cycle;
    n.processed.push(e.id);n.history.push({cycle:n.cycle,offered:e.offered,received,consumed,unmet,stock:n.stock});
    return n;
  }
  function advance(s,to,policy){
    let n=copy(s);
    for(let t=n.cycle+1;t<=to;t++)n=apply(n,{id:"period:"+t,cycle:t,offered:schedules[policy](t),demand:3});
    return n;
  }
  const metrics=s=>({stock:s.stock,offered:s.offered,received:s.received,consumed:s.consumed,unmet:s.unmet,firstUnmet:s.firstUnmet});
  const results=[];
  for(const policy of Object.keys(schedules)){
    const s30=advance(make(),30,policy),s90=advance(make(),90,policy);
    assert(s90.history.every(x=>x.stock>=0&&x.stock<=12&&x.received<=x.offered&&x.consumed+x.unmet===3),policy+" capacity, demand and intake bounds");
    assert(8+s90.received-s90.consumed===s90.stock&&s90.consumed+s90.unmet===270,policy+" stock/demand ledger conservation");
    assert(equal(s30.history,s90.history.slice(0,30)),policy+" horizon-independent first 30 cycles");
    assert(equal(s90,advance(copy(s30),90,policy)),policy+" checkpoint split/reload parity");
    results.push({policy,cycles30:metrics(s30),cycles90:metrics(s90)});
  }
  const before=advance(make(),1,"balanced");
  assert(equal(before,apply(before,{id:"period:1",cycle:1,offered:3,demand:3})),"same event ID does not deliver or consume twice");
  let rejected=false;try{apply(make(),{id:"period:2",cycle:2,offered:3,demand:3})}catch{rejected=true}
  assert(rejected,"out-of-order period rejected");
  const r=advance(make(),90,"recovery");
  assert(r.firstUnmet===5&&r.unmet===2&&r.history.at(-1).stock===9,"recovery restores stock but does not erase missed demand");
  assert(r.history[14].stock===6&&r.history[15].stock===3,"second interruption depletes real existing stock");
  assert(advance(make(),90,"balanced").unmet===0&&advance(make(),90,"balanced").stock===8,"balanced supply need not cause worsening");
  // Separate one toy service and report; does not simulate physical infrastructure.
  const fact={at:10,status:"limited"},report={id:"notice1",factAt:10,receivedAt:20,status:"limited"};
  const visible=(now)=>report.receivedAt<=now?[{...report}]:[];
  assert(visible(19).length===0&&visible(20).length===1,"report is visible only after receipt");
  assert(equal(visible(30),[{...report}])&&visible(30)[0].factAt===10,"elapsed time does not refresh report");
  const end=(alive,optionalComplete,deadlineReached)=>!alive?"DEAD":optionalComplete?"EVACUATED":deadlineReached?"SURVIVED":"ACTIVE";
  assert(end(true,false,false)==="ACTIVE"&&end(true,false,true)==="SURVIVED","missed optional objective is not death");
  assert(end(false,true,true)==="DEAD","death precedes completion in this example");
  return {checks,results,recoveryTrace:r.history.filter(x=>[4,5,6,14,15,16,17,22,30,90].includes(x.cycle))};
}
console.log(JSON.stringify(runResearch(), null, 2));
```

## U36 후속 — 시설의 공존·회복과 필요에 따른 원정

같은 건물의 물리적 손상, 운영 주체·시간, 품목별 재고, 소유·예약, 출입 가능성, 화폐·교환의 수락을 분리하는 안을 [연구 40](40-facility-economy-and-need-driven-expeditions-study.md)에서 검토한다. 현금 거래가 계속되는 시설, 배급 중인 거점, 특정 물품만 교환하는 집단, 접근할 수 없는 빈 시설은 같은 시각에 공존할 수 있다. 운영 중단이나 소진은 회복될 수도 있으며, 세계 전체를 화폐→교환→약탈의 일방향 단계로 전환하지 않는다. 이는 U36을 구체화하는 검토 가설이며 빈도·가격·전이 조건을 확정한 것은 아니다.

쉘터의 병·부상·결핍은 원정의 목적과 감수할 비용을 바꾸되 목적지의 재고나 제공을 보장하지 않는다. 이미 비었거나 다른 주체가 먼저 확보한 장소에 도착하는 사례는 세계의 인과 이력, 시각 있는 보고, 플레이어가 실제 관측한 범위와 연결한다. 이동·탐색에 든 시간·소모와 그동안의 쉘터·NPC 변화는 같은 게임 시계에 남는다. 돌아가기·다른 후보 확인·협의·기다리기 등의 재계획은 각각 비용·불확실성을 가지며 전투나 구제 물품을 자동 발생시키지 않는다. 기존 사건 장부·종료·저장 계약과 제품 개발 동결은 유지한다.

## U37 후속 — 이동 중 피해와 사건의 공정함

공격·사고는 이동·시설 방문·귀환 어느 구간에서도 실제 조건에 따라 발생할 수 있다. 공격을 선택하지 않은 피해자도 부상·사망할 수 있으며, 사람을 만났다는 이유로 자동 전투를 시작하지 않는 원칙과 양립한다. 사건 시각의 실제 위치·활동 진행·피해·이전을 같은 장부에 기록하고, 중단된 이동의 도착이나 미완료 수색의 획득을 지급하지 않는다. 이미 다른 사람이 가져간 물품은 그 사람·보관 장소의 재고로 추적한다.

사건의 공정함은 원인·규칙·관측 경계의 일관성으로 검토한다. 모든 공격을 미리 알거나 피하고 생존할 수 있는 경로를 보장한다는 뜻은 아니다. 도움 실패와 의도적 배신, 생존과 가한 피해·관계·인간성 변화를 나누는 비교는 [연구 41](41-coercion-betrayal-and-cost-of-survival-study.md)에 연결한다. 사건 빈도·치명성·평가 방식은 미정이며 기존 코드·시험 결과·종료·저장 계약과 개발 동결은 유지한다.

## U45 후속 — 지연된 생산과 회복의 지속성

[연구 48](48-long-term-production-maintenance-and-skill-transmission-study.md)은 기존 단일 보관함 공급 장부와 별개의 LT01~03 비교를 추가한다. 생산 투자/수확 전 결핍, 기술 전승/인력 부재, 복구/가동/수령 및 운영 자원과 외부 교역의 후보를 장기 세계에 연결한다. 8주기는 가상 단위이며 반복 생존·적응형 정책/무한 모드·실제 참여자 검증 아님. 기존 결과/제품 개발 동결 유지.

## U49 후속 — 세계 시간과 활동 경계

[연구 52](52-world-time-weather-sleep-and-field-supplies-study.md)의 공통 시계, 날씨/전력/정보/수면·동시 작업과 중단, 단계 진행/JSON 체크포인트 비교를 기존 16/28의 사망·종료 계약과 연결한다. 실제 시간 점프/저장·동시 처리/사람 검증 미실행.
