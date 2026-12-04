# U224 — 대표 생존 기술 조건·결과 및 참고작 비교

2026-12-04 KST · U223 기준 `6ff9b0614f29731fb3d004385802572bb72800e9`. [구조화 계약](research-data/u224-representative-survival-technique-contracts-v0.1-2026-12-04.json) · [검증](../experiments/u224-survival-technique-contract-audit.mjs). U223 P2 및 시제품 CI 성공 확인. 기존 U221 37행을 그대로 route하되 10개 대표 계약(9개 좁은 후보, 1개 임상 계획 보류)을 작성. U222 원인/질문, U223 회차 격리, D24~27/U21/P1 R6/P2-E 마지막/P3 보류 유지. 정본443/31규칙1119칸 불변.

## 1. 공식 참고작 및 현실 근거
- R01 [Hinterland — The Long Dark — Survival Mode](https://www.thelongdark.com/survival-mode/): Official overview: hunger, thirst, fatigue, cold, resource and time trade-offs; no current-build empirical measurement.
- R02 [Hinterland — Resolute Outfitter (historical update)](https://www.thelongdark.com/time-capsule/resolute-outfitter/): Historical clothing layers, wetness, freezing, drying and distinct warmth and mass; not a latest-version claim or physical coefficient.
- R03 [Creepy Jar — Green Hell — About](https://greenhell-game.com/green-hell-game/): Official design overview of survival techniques, body inspection, environmental and psychological condition. No verified procedure or treatment effectiveness.
- R04 [The Indie Stone — Project Zomboid — official Steam description](https://store.steampowered.com/app/108600/ProjectZomboid/): Urban scavenging, power disruption, cooking and illness; not a test of current mechanics.
- R05 [The Indie Stone — Status and Build History (2017)](https://projectzomboid.com/blog/news/2017/02/buildstatus/): Historical sleep-place quality and wet-item drying; no transfer of numerical balance, zombie rules, crops or crafting.
- S01 [CDC — What to Do to Protect Yourself During a Power Outage](https://www.cdc.gov/natural-disasters/response/what-to-do-protect-yourself-during-a-power-outage.html): Qualitative CO risk in enclosed spaces; no exposure/dose or equipment placement model.
- S02 [CDC — Preventing Hypothermia](https://www.cdc.gov/winter-weather/prevention/index.html): Wetness and cooling matter independently of air temperature; no medical or thermal coefficients.
- S03 [CDC — Discarding Food After a Power Outage](https://www.cdc.gov/natural-disasters/psa-toolkit/discarding-food-after-a-power-outage.html): Prior power loss matters; tasting does not establish safety. No real durations or thresholds copied.
- S04 [CDC — Drinking Water Advisories: An Overview](https://www.cdc.gov/water-emergency/about/drinking-water-advisories-an-overview.html): Use-purpose restrictions distinguish drinking/other use. Specific real advice must follow applicable official guidance.
- S05 [NPS — Outdoor Emergency Plan](https://home.nps.gov/articles/gtgemergencyplan.htm): Conditional stay/move decisions, current route, shelter and signaling; signal does not imply rescue. No real route or rescue guarantee.
2026-12-04 공개 HTML 발췌 확인. 원작 직접 플레이, 최신 패치 전수 확인, 의학/식품/장비 실측 없음. 공식 게임 설명은 게임 디자인 근거일 뿐 현실 안전/효과 근거가 아니다. 게임 수치·재료·제작법·자산 복제 금지. CDC/NPS는 일반 정성 근거이며 국내 실제 안전 지침/법규/시설 현황을 대체하지 않는다.

## 2. 선택된 대표 기술 (모두 연구 후보)
| 기존 기술 | 전제 | 효과/제약 |
|---|---|---|
| fire.heat | Working heat source, actual fuel, supported use context, location, authorization. Known versus actual suitability separate. | Authorized narrow thermal benefit, finite input, distinct safety/health evidence; no CO physics or unsafe use procedure. |
| thermal.dry | Same garment ID, wetness, chosen drying slot, suitable authored environment, elapsed work. | Wetness transition only after explicit completion; stopped rain alone does not dry clothing; no medical recovery. |
| shelter.portable | Reuse U213 actual aggregate, footprint, actual occupant and U219 zone usability. | Reserve and use available places, no rest/healing guarantee, occupancy remains on interruption. |
| food_process.cook | Existing finite lot, exact selected process, actual compatible heat and vessel, purpose-scoped water use authorization. | Selected preparation state; quality, source and unresolved hazards retained; no generic detox or recipe. |
| food_process.cold | Actual storage configuration, power/cooling support, occupancy and elapsed storage history. | Prospective preservation support only; previously recorded loss persists; no shelf-life or real food safety rate. |
| hygiene.hands | Actual supplies, selected purpose-scoped water/lot compatibility, zone/access; unknown not approval. | Narrow hygiene role only, no automatic decontamination, no clinical effects. |
| firstaid.initial | U214 care plan plus actual person/tool/authority/consent; no approved medical plan. | Help-seeking and observation remain separate; clinical execution deferred. |
| navigation.detour | Current observed route versus actual passage condition; actor and destination identity. | Public options from knowledge; execution rechecks actual passage; no real navigation/route safety prediction. |
| communication.signal | Exact selected signaling function, resource if required, receiver and channel context. | Emission, receipt and assistance three separate records; no guaranteed rescue or unlimited signals. |
| rest.pace | Current burden, actual shelter, available time and place, actor condition. | Time cost and rest opportunity; no forced full recovery, universal stamina rule or mandatory wait. |
각 항목은 기존 item profile 및 service requirement의 정확한 ID/JSON pointer를 기록한다. 정본이나 시설·행동을 신규 생성하지 않는다. 37행 전체의 기존 처분을 유지하며 10개를 좁은 계약으로 연결. 나머지 27행은 선행 연구 재사용, 범위 제외, 보류 또는 후속 선정 필요로 명시. 비용·시간·확률·실제 결과는 null. `fire.heat`의 합성 지원 fixture는 휴대 연소기의 실내 안전을 인정하는 계약이 아니다. 지원되지 않은 사용 환경/임상 계획 등은 미선정; 실제 위험 감수 시도/결과 정책은 P4/P5와 G05에서 작성. 물품 참조 자체는 실행 권한, 호환성/실제 설치/재고가 아니다.

## 3. 행동과 피드백
공개 선택은 인물의 현재 관측 기준. 실제 실행 시점에 유한 자원/공간/권한/실제 환경을 재검사하고 확정된 비용·결과·원인 기록을 유지. 같은 request 재처리 금지, 다른 payload 충돌, stale/다른 회차 거부. 강우 종료와 의복 건조, 공급 복구와 품질 손실, 조리와 오염/안전, 신호 송신과 수신/지원, 휴식 기회와 회복을 별도로 다룬다. 의료 효과/오염 제거/건강·CO·열역학·식품 안전/실제 경로 확률은 모델링하지 않는다. 작업의 구체 시간과 자원 비용은 미정; 합성 1단위는 실제 분/에너지/물리값 아님. 사망 원인 설명은 실제 기록에 기반하고 질문형 힌트만 기본 제공. U223대로 복기/힌트가 새 회차 인물·프로필·NPC/LLM context에 자동 이월되지 않는다. 이번 시험은 실제 U222/U223 통합 실행은 아니며 source pin과 작은 guard 비교이다.

## 4. 결과와 다음
고정 자료 10개, 공식 HTML 근거 10개(참고작 5, 현실 5), 37행 route, 대표 10개. 격리 JS 42/42 통과. 카탈로그/참조/기존 규칙 정적 대조 및 합성 상태·영수증·재생 반례; 제품 엔진·실제 DB/시간/확률/임상·교육·사람 검증 아님. 신규 native CI는 작성 당시 미확인. 남은 일반 기술을 무한 확장하지 말고 U225에서 G05 전수 선정/재사용/보류/제외 표를 기존 카탈로그 185/39/55, 시설16, 미등록16 및 과제12에 연결한다. 승인 전 제품 개발·정본 동결 없음. G06 지리/권리, G07 최소 배경/시나리오, P1 R6 별도, E 마지막.
