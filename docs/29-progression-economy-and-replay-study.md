# R09 회차 경제·해금·난이도·재플레이 밸런스 연구 v0.1

**U36 후속 갱신:** [시설 경제·필요에 따른 원정 연구 40](40-facility-economy-and-need-driven-expeditions-study.md)에 따라 준비 상점·준비 포인트와 현장의 작중 화폐·물물교환을 구분한다. 아래 R09의 전수 열거·축약 장부와 그 결과는 이전 실험 계약의 기록으로 보존하며 새 현장 경제를 구현하거나 검증한 결과로 해석하지 않는다.

- 기준일: 2026-11-30 / Asia/Seoul. [R09 #11](https://github.com/JDeun/servive-game-project/issues/11), [상위 R00 #2](https://github.com/JDeun/servive-game-project/issues/2).
- 기준 커밋: `4a935268b7a2d08c3aa60fcefc9dea1a67c71c34`. [시스템 구상 §8](02-systems-design.md), [결정 기록](03-decisions-and-open-questions.md), [감도 실험](17-sensitivity-experiments.md), [물품/상태 연구](23-survival-character-and-items-study.md), [사회/정보](25-social-agents-and-information-study.md), [지도/생활권](27-location-data-and-exploration-study.md), [장기 세계](28-scenarios-events-and-long-term-world-study.md).
- 사용자 방향 D05(다회차 보상→시작 물품), D14(가격/중량/구매 한도), D19(공간 배치)를 유지한다. D16은 U36에 따라 초기 준비 상점·포인트의 경계와 조건부 현장 화폐 거래·물물교환을 구분하는 연구 방향으로 갱신했으며 세부 규칙은 미정이다. D06의 상한/무작위 후보/재추첨과 P03/P04의 누적 해금·준비예산 분리/기본 대응 후보 보장은 검토안이다. 100P·후보 6개·5P 재추첨·최대 2회는 과거의 예시이며, 이번 연구의 비교값도 최종 확정이 아니다.
- F=자료 확인, I=해석, H=설계 가설, V=후속 검증. 공개 개발 자료/학술 초록 및 실제 기존 JSON에서의 정적 조합 열거, 축약 경제 장부 계산만 수행했다. 제품 코드 변경, 새 Core 실행, 실제 사람의 플레이, 실제 현금 결제/확률형 상품 및 시장 검증 없음. 기능 개발 동결 유지.

## 1. 참고작과 동기 연구

| 근거 | F: 확인한 사실 | I/H: 적용 범위 |
| --- | --- | --- |
| S83 Against the Storm | 개발사의 2023-06-22 Cycles Reforged(0.53.1) 기록은 기본 출발 예산과 주기 단위의 예비 출발 예산을 구분하고, 짧은 승리/패배의 진행 우회 문제를 보완한 변경을 명시한다. 2022 초기 접근 Progression/Prestige 기록은 해금·영구 강화·난이도 진행의 구분을 다룬다. | 경제의 수명·진행 조건·우회를 분리한다. 건설 게임의 영구 강화/희생·보상 배수, 구체적인 주기 페널티를 우리 게임에 그대로 옮기지 않는다. 역사적 패치의 의도를 확인한 것이며 현재 버전의 실제 전수 비교 아님. |
| S84 Into the Breach | Subset Games 공식 Advanced Edition은 다른 부대·무기·목표·난이도 관련 추가 콘텐츠를 소개한다. 2022 공식 패치 기록은 코인으로 부대를 해금하는 비용 조정을 설명한다. | 강화 대신 선택 가능한 시작 전략을 확장하는 사례. 모든 부대가 동등하거나 최적 균형이라는 근거 아님. 전투 역할/보상 시스템을 복제하지 않는다. |
| S85 The Long Dark | 공식 Survival Mode 소개는 목표형 Challenge, 장기 이득을 주는 Feats, 경험 난이도 및 Custom Mode를 소개한다. | 연습/별도 목표와 자유 생존의 차이, 난이도 선택을 비교한다. 정확한 최신 Feat 해금 조건/난이도별 제한은 직접 확인하지 않았다. 생존 시간/노출·고통을 반복 달성 과제로 이식하지 않는다. |
| S86 Hades | 공식 FAQ 및 2019-12 업데이트 공지는 영구 진행, 선택형 난이도 보조 God Mode 및 사망 이후 보조 강화와 다른 도전 방식이 있음을 설명한다. | 좌절 완화와 자율적인 도전의 원리 참고. 이 작품의 죽음/부활 서사와 달리 우리 게임에서 사망 자체에 경제적 보상을 지급하는 방식은 배제 후보. 보조 설정은 명시적 옵션으로 비교. |
| S87 Ryan·Rigby·Przybylski(2006) | 4개 연구의 초록은 게임 내 지각된 자율성·유능감·관계성이 즐거움/선호/향후 플레이와 연관될 수 있음을 설명한다. | 포인트의 양만으로 재플레이 동기를 평가하지 않는다. 전략 발견·선택 이유·관계 경험과 재도전 의사를 별도 관찰한다. 우리 제품에서의 인과/효과 크기를 입증하지 않음. |

## 2. 경제의 세 층을 분리하는 비교안 (H)

| 층 | 목적 | 수명 |
| --- | --- | --- |
| ProfileProgress (누적 성장) | 첫 완료/새로운 상황 경험에 대한 기록, 조건 충족 시 해금 포인트·콘텐츠/장비 후보 확장 | 회차 밖의 메타 포인트. 회차 안의 작중 화폐나 실제 이용자의 돈과 구분 |
| PreparationBudget (준비 예산) | 처음 준비할 때 품목 가격과 선택적 재추첨에 지출하는 한도 | 해당 준비/회차만, 게임 시작과 동시에 준비 상점·포인트 구매 종료 |
| RunAssets (회차 물자) | 휴대·착용·설치·거점 보관 및 실제 자원 흐름. U36의 작중 화폐·교환 대상도 별도 후보 | 회차 내부. 수집/배급/동의 제공 및 조건부 현장 거래·교환의 실제 이전으로 변화 |

비교 정책 A: 누적 포인트로 준비 예산을 늘리는 수직 성장. 이전 성과의 가치를 명확히 주지만 초반 실패의 악순환, 비축·중량이 늘어나는 지배 전략과 난이도 비교 왜곡 위험.
B: 같은 시나리오/난이도의 고정 준비 예산 + 누적 포인트로 대체 장비/구성/시나리오를 해금하는 수평 성장. 같은 예산/부피/중량에서 새로운 선택지를 제공. 새 장비가 실제로 대안인지 검증 필요. 사용자 D05를 보존하면서 P03에 가장 가까운 **우선 검토 후보**.
C: 전체 기본 기능과 비교 콘텐츠를 제공하고 달성/회고 기록만 해금. 파밍 유인이 작고 실험 통제에 유리하지만 성장 체감이 약할 수 있음. 비교 대조군. 장비 해금을 유료 상품으로 전환하지 않는다.

B의 준비 흐름 후보:

1. 새 회차의 시나리오/난이도/공개 브리핑/초기 지리와 seed, rules/catalogue/progression version을 기록.
2. 프로필의 해금 목록에서 준비할 수 있는 품목 후보를 결정. 기초 대응 기능과 적어도 하나의 합리적인 저비용 준비 경로는 해금 여부와 무관하게 제공하는 후보. 모든 상황에 무조건 성공하는 가방을 제공하는 의미는 아님.
3. 준비 예산 = 구매 확정액 + 재추첨 지출 + 잔여 예산. 편집 중 물품을 제거하는 것은 구매 확정 취소 정책과 구분한다. 중량·실제 배치·사용 조건을 별도 확인.
4. 준비 확정 후 준비 상점의 포인트 구매/리롤 차단. 남은 예산은 해당 회차에서 소멸하는 후보; 현장 물자/작중 화폐/누적 포인트로 자동 교환하지 않음. 사용하지 않은 포인트 처리·최종 상한은 미결정.
5. 회차 종료 결과와 복기 기록을 만든다. 첫 완료/새로운 검증 과제 등 사전에 정의된 조건을 충족한 보상 후보를 프로필 장부에 한 번만 반영. 사망·타인의 피해·고의적 결핍의 발생 그 자체는 지급 조건이 아니다.
6. 이어하기는 확정된 동일 판/준비를 복원. 같은 조건 재도전과 독립 새 회차/새 변주는 구분. 플레이어가 연습과 재시작을 선택할 수 있게 한다.

### 2.1 실패·포기·재도전

| 결과 | 가상 회차 | 누적 성장 후보 |
| --- | --- | --- |
| 사망 | 해당 진행 종료/복기 | 사망 자체 0P 후보. 이미 정당하게 충족한 독립 과제의 처리 정책은 별도. 기본 예산·해금/이전 기록 차감 금지 |
| 기간 생존 | 평가 결과와 선택·비용 기록 | 사전에 정한 첫 완료 등 해당 조건 달성 시 일회성 지급 후보 |
| 선택 대피/기록 마감 | 해당 모드의 종료 사유 | 별도 달성 조건. 놓친 선택적 목표는 전체 생존 실패와 다름 |
| 포기 | 사용자 명시 확인, 기록/새 판 | 포기 자체에 보상 없음; 기본 준비 박탈·실시간 대기 페널티 없음 |
| 연습/동일 조건 재도전 | 결과 비교·학습 | 기존 획득을 복제하지 않으며 기본 기능·접근성 옵션 이용 가능 |

달성 기록은 claimId=(profileId, 안정적인 challengeId, rewardPolicyVersion의 호환 계보 등)의 후보로 관리한다. 단순 runId/재접속/재시작만으로 같은 첫 완료 보상을 새로 생성하지 않는다. 정책 변경·버전 이전시 같은 의미의 달성을 중복 발급하지 않는 매핑 검토. 실제 저장/원자성·오프라인 충돌·기기 간 복구는 아직 검증하지 않았다. 실제 플레이의 정당한 반복을 제재하거나 싱글플레이를 서버 인증에 종속시키는 것을 목표로 삼지 않는다. 실시간 스트릭/로그인 강제, 실패 벌금, 실제 위치 이동/방문 보상, 사망·타인 피해의 업적은 배제한다. 접근성 설정으로 보상을 삭감하지 않는다. 어려운 난이도 전용 경제 배수/장비 독점은 비교 전 채택하지 않는다.

## 3. 후보 물품·재추첨 설계

기본 카탈로그 전체 선택(A)을 우선 대조군으로 둔다. 기본 기능 보장 + 선택적 추가 후보(B), 기능 카테고리별 선택(C)과 비교한다. 추가 후보를 반드시 사용해야 하는 구조로 만들지 않는다. 어떤 기능이 특정 시나리오에서 꼭 필요하다면 기본 접근 또는 충분히 알려진 현장 대안이 존재해야 한다. 대체 기능을 모르는 신규 플레이어의 이해도도 검증한다.

균등 비복원 표본에서 N종 중 k=3종을 뽑을 때 특정 물품 하나가 포함될 확률은 k/N이다. 이는 한 개의 **추가 후보**에 대한 단순 가정이며 실제 게임의 후보 가중치/플레이 확률이 아니다.

| 추가 후보 전체 N | 3종 추첨의 특정 품목 등장 | 기본 슬롯으로 보장하는 기능 |
| ---: | ---: | ---: |
| 4 | 75.0% | 100% (등장 조건만) |
| 8 | 37.5% | 100% (등장 조건만) |
| 12 | 25.0% | 100% (등장 조건만) |
| 24 | 12.5% | 100% (등장 조건만) |

해금할수록 후보군이 늘어 원하는 장비가 보기 어려워질 수 있다. 기본 대응 기능의 별도 가용성은 이 문제를 완화하지만 특정 장비의 최적성·가격·적재 가능성을 증명하지 않는다. 기본 슬롯의 '100%'는 목록에 제공된다는 뜻이며 구매/생존의 성공 확률이 아니다. 추첨 없는 준비와 제한적 추가 후보를 먼저 비교한다. 희귀 필수템/구매권 판매/무제한 리롤을 도입하지 않는다.

재추첨을 채택한다면 다음 후보 계약을 사용한다.
- 초기 후보 및 재추첨의 순서/비용/횟수/구매 목록을 준비 세션에 저장. 동일 초안 이어하기는 같은 후보와 지출을 유지. 실제 무작위 순서 생성은 미구현.
- 같은 조건 재도전은 동일한 초기 후보/재추첨 열을 재현하는 후보. 새 변주(다른 시드/지역/조건)도 명시적으로 선택 가능. 같은 판을 계속 재개해 후보를 바꾸거나 동일 보상을 복제하지 않게 비교한다. 연습과 새로운 판 선택을 숨기거나 실제 대기시간을 강제하지 않음.
- 재추첨은 준비 예산에서만 차감하며 기존 구매한 물품은 유지. 새 후보를 구입할 수 있는 잔여 예산이 없으면 재추첨 유용성이 낮음. 부적격 요청은 원자적으로 거절. 기본 기능은 리롤 후에도 유지.
- 난수는 외생 세계/후보/행동의 목적별로 분리. 화면 열람/저장/위치 권한/접근성으로 난수 소비 변경 금지. 준비 확정 후 준비 상점의 리롤·포인트 구매 없음.

## 4. 실제 기존 카탈로그 전수 조합 계산

기준 JSON: [winter-evacuation-demo](../scenarios/winter-evacuation-demo.json), 8종, 100P, 6×4, 가방 자체 650g 및 최대 8000g. 구매 후보 전부 제공, 물품별 판매 수량 제한 없음, 0개부터 예산이 허용하는 수량까지의 벡터를 열거. 같은 품목의 개별 인스턴스나 서로 다른 좌표 배치는 별도 조합으로 세지 않는다. 빈 가방도 포함한다.

배치 알고리즘: 실제 고정 방향 직사각형을 큰 모양부터 가능한 모든 위치의 비트 마스크로 탐색하고 동일 부분 상태를 캐시한다. 1×1 품목은 남은 칸이면 언제든 채울 수 있어 전체 면적 검사로 처리. 회전/스택/착용/설치/외부 보관을 적용하지 않는다. 현재 Core의 prepare를 전수 실행한 것이 아니라 독립적인 정적 계산이다.

| 항목 | 결과 |
| --- | ---: |
| 예산 이내 수량 벡터 | 6675 |
| 전체 면적 24칸 이하 | 6654 |
| 실제 배치 가능 | 6556 |
| 면적 이내이나 배치 실패 | 98 |
| 현재 모든 제약 만족 | 6556 |
| 최대 준비 질량 | 6150g |

독립 제약 예시:
- 물 11개: 110P, 6700g, 22칸, 실제 배치 가능. 예산 때문에 거절.
- 매트 4개: 80P, 3850g, 총 24칸이지만 2×3 직사각형 네 개를 실제 배치할 수 없음. 공간 제약만으로 거절.
- 물 10개: 100P, 6150g, 20칸, 실제 배치 가능. 가정으로 최대 중량을 5500g으로 바꾸면 무게만으로 거절. 기존 8000g에서는 유효.
- 담요 5개: 100P, 3650g, 20칸, 배치 가능. R05의 보온 효과 단순 합산 문제와 연결. 이 가방이 실제 생존 최적이라는 근거 아님.

임시 중량 한도를 변화시킨 정적 비교(기존 품목/가격/형상/예산 동일):

| 최대 중량 후보 | 유효 조합 | 기존보다 제외된 조합 |
| --- | ---: | ---: |
| 3.5kg | 5250 | 1306 |
| 4.5kg | 6403 | 153 |
| 5.5kg | 6548 | 8 |
| 8.0kg | 6556 | 0 |

중량 상한을 낮추면 적재 선택은 달라지지만 수량 벡터를 균등하게 고른다는 가정으로 실제 플레이 비율을 추정할 수 없다. 특정 제한이 기계적으로 더 많은 조합을 배제한다는 것이 더 좋은 밸런스라는 뜻도 아니다. 착용·설치·용기/부분 사용·보관·실제 품목 표본 연구와 함께 검토. 기존 계수 및 8kg 상한을 그대로 유지한다.

## 5. 보상 파밍과 축약 장부 확인

가상의 잘못된 보상 정책 비교: 빠른 실패 2분당 5P, 완료 60분당 25P이면 같은 현실 플레이 한 시간에 각각 150P, 25P가 가능하다(준비/로딩 등 비용 생략, 가정값). 실패 1회 보상이 더 적어도 빠른 실패의 효율이 높아진다. 보유 상한은 최대 누적만 제한하고 상한에 도달하기까지의 유인을 제거하지 않는다. 실제 제품 보상률은 아님.

대안은 실패 자체가 아니라 중복 없는 정의된 성취/새 상황 이해의 기록으로 해금할 수 있게 하는 후보와, 보상 없이 비교/복기하는 대조안이다. 특정 고통·희생·현실 장소 방문이나 강제 수면 박탈/고의 위험 노출을 반복할 이유를 만들지 않는다. 완료 조건이 의도치 않은 안전한 대안 회피나 의미 없는 반복을 유도하지 않는지도 검토한다. 성취가 도덕성 점수나 생존 실력의 절대 평가가 아니다.

독립 JS에서 확인한 19개 이름 붙인 축약 단언(부록 재현 코드). 일부는 위의 실제 카탈로그 정적 결과, 나머지는 **가정한 준비/보상 장부**를 확인한다. 실제 보안/프로필 저장/경제 엔진 또는 완전한 부정행위 검증이 아니다.

- 1. enumerated quantity vectors and area bound
- 2. exact fixed-orientation packing result
- 3. current mass ceiling is redundant in preparation
- 4. price-only counterexample
- 5. geometry-only counterexample
- 6. mass-only under illustrative alternative ceiling
- 7. duplicate thermal gear remains possible under original catalogue
- 8. optional-pool dilution for a specified item
- 9. reroll uses preparation budget and retains purchases
- 10. reroll limit and remaining-budget conservation
- 11. purchase rejected after budget exhausted
- 12. no runtime shop or reroll
- 13. committed draft restore preserves offer and reroll ledger
- 14. same illustrative offer sequence and stable basics
- 15. failure itself grants no award and does not reduce baseline
- 16. achievement credit separate from preparation budget
- 17. idempotent qualified milestone across replay/restore
- 18. different qualified milestone can unlock further options
- 19. flat terminal reward can favor quick failures despite lower payout

비교 장부의 100P/5P/2회, 고정 후보열, 성취 10P는 사례를 설명하는 임시 계약이다. 실제 후보 생성 RNG/구매 배치/판매 한도/성취 충족 판정/저장 원자성/동시 세션·버전 이전을 구현하지 않았다. 테스트의 qualified 값은 외부에서 주어진 가정이지 성취의 진실성을 검증한 것이 아니다. 실제 제품 261개 검사와 합산하지 않는다.

## 6. 난이도: 수치가 아닌 제약의 구성 (H)

기존 96개 고정 정책에서 24/72/168h 생존 조합이 32/21/6이었으나 실제 난이도 등급이나 플레이 확률이 아니다. 난방 상실 후 재계획 부재, 수면/보온 모델, 장비의 정보 가치 미검증 때문에 난이도를 먼저 조정할 수 없다.

| 축 | 비교할 가상 조건 | 확인 질문 |
| --- | --- | --- |
| 초기 준비 | 동일 기능 접근, 예산/공간/중량·초기 비축 또는 대안 차이 | 신규·반복 이용자에게 합리적 경로 존재 여부 |
| 정보 | 공개 안내·출처/신선도·확인 비용/도구 및 대안 | 정보 부족과 불공정한 정보 은폐 구분 |
| 환경/서비스 | 시설 기능, 실제 공급량/접근/보관, 회복·재중단 | 잔류·이동·공유·재확보가 각각 의미 있는지 |
| 개인/사회 | 필요/동행·수면/회복, 협력/관계·합의 | 사회적 선택과 단독/동행 비용, 타인 피해에 보상 없음 |
| 시간/사건 | 조건부 사건의 압력과 회복 여지, 목표 기간 | 불가능 시작, 강제 정답, 반복 피로 및 회복/새 목표 |
| 조작 보조 | 정보 읽기·대체 표시, 배치 보조, 시간압박 끄기 | 게임 상태/경제 보상과 독립; 읽기 속도로 보상 불이익 금지 |

후보: 안내가 충분한 학습형, 표준 선택/정보 조건, 별도의 제약 도전 및 사용자 조정형. 명칭/단계/조건/보상은 미정. 같은 지리·외생 사건·해금 상태에서 한 난이도 축만 바꾸어 원인을 확인한다. 지역별 실제 시설 밀도와 생활권 지식은 조건이지 플레이어의 건강/능력이나 위험도를 나타내지 않는다. 권한 거부/신규 이용자도 게임 안에서 탐색과 학습으로 충분히 회복할 수 있는 경로를 검증한다. 실제 방문·이동·GPS·결제 강요로 경제 이득을 만들지 않는다.

### 6.1 밸런스 지표 및 실험 설계 (V)

| ID | 비교 | 관찰/판정 |
| --- | --- | --- |
| V-R09-1 | 수직 성장 vs 고정 예산+수평 해금 vs 성장 없음, 동일 시나리오/시드 및 정책 | 시작 자원/가능 준비, 신규·반복 이용자의 대안 및 해금/보상 유인. 실패 악순환·정답 장비 방지 |
| V-R09-2 | 전체 카탈로그 vs 기본 보장+추가 후보 vs 카테고리 선택 | 기본 기능 실제 구매/배치, 물품별 등장률과 해금 이후 희석, 예산 소모 및 재추첨 이유 |
| V-R09-3 | 성공/실패/포기/재시작/재개 및 반복 보상, 다른 보상 정책 | 실제 분당 보상/시도, 멈춤/연습의 자유, 중복 지급·피해/고의 실패의 이득·진행 중 준비 상점·포인트 구매 우회 없음 |
| V-R09-4 | 현재 8종 및 후속 표본, 가격·질량·공간 독립 반례, 착용/설치 및 보온 중첩 | 제약이 이유 있는 절충을 만들고 불용/필수/무조건 우월 물품이 없도록 비교 |
| V-R09-5 | SC01~04의 같은 외생 조건, 가방/정보 도구, 공개 정보 기반 고정·적응형 정책 | 생존/실패 사유, 상태 최저, 남은 물자·시간, 도구를 쓸 기회·관계/회복, 계획 변경과 선택 이유. 단일 종합점수/실제 생존 확률 금지 |
| V-R09-6 | 동일 가방·세계에서 지식과 서비스·자원·정보 등 한 축씩 변화 | 난이도의 원인이 드러나고 시작 조건의 유효 대안, 정보 접근/재계획·회복 기회. 장기 공급/사회와 R08 연결 |
| V-R09-7 | 실제 사람에게 다른 해금/보상/복기 및 난이도를 종이 과제/시제품으로 비교 | 자발적 재도전, 다른 준비를 택한 이유, 규칙 이해·불필요한 반복·상실의 표현·접근성. 사용자 관찰 없이 동기 효과 주장 금지 |

지배 전략은 하나의 가방/경로가 **검토한 조건 및 지표**에서 모두 더 좋거나 같고 일부에서 더 낫다는 제한된 의미로 본다. 개인의 가치/관계·윤리적 선택을 생존·보상 수치 하나에 환산하지 않는다. 특정 실험 환경의 우위를 모든 시나리오의 최적해로 단정하지 않는다. 평가 시 보상 자원·게임 시간·현실 조작 시간·선택과 결과의 이유를 따로 기록. 96조합의 이전 기록을 보존하고 새 정책은 동일 외생 조건에서 별도 검증한다. 현재 8kg 한도, 장비 효과/수면/관계, 무한 모드와 인벤토리 개선은 사용자 검토 후 기획 결정한다. 기능 개발 동결 유지.

## 7. 출처 및 한계

확인일 2026-11-30, 공개 공식 HTML/개발 기록 및 학술 공개 초록 기준.
- S83 Eremite Games [Cycles Reforged Update](https://eremitegames.com/cycles-reforged-update/) (2023-06-22, v0.53.1), [Early Access Roadmap](https://eremitegames.com/ats-roadmap/)의 Progression/Prestige 항목(2022-03). [Progression Update](https://eremitegames.com/progression-update/)는 검색 색인의 공개 발췌를 확인했으나 직접 재열람이 시간 초과. 세부 역사적 수치와 현재 버전을 혼합하지 않음.
- S84 Subset Games [Advanced Edition 공식 소개](https://subsetgames.com/itb_ae.html) (2022 업데이트), [개발사 FAQ](https://subsetgames.com/faq.html), [공식 Steam 뉴스](https://steamcommunity.com/app/590380/allnews/)의 2022 Advanced Edition 변경 기록(부대 해금 코인 조정). 실제 플레이/모든 부대의 밸런스 미확인.
- S85 Hinterland [The Long Dark Survival Mode](https://www.thelongdark.com/survival-mode/), 기존 S22/S80 보완. 공식 소개의 Challenge/Feats/Custom 설명, 개별 갱신일 미확인. 최신 버전 상세 수치/개수는 일반화하지 않음.
- S86 Supergiant Games [Hades FAQ](https://www.supergiantgames.com/blog/hades-faq/), [Welcome to Hell Update Patch Notes](https://www.supergiantgames.com/blog/hades-welcome-to-hell-update-patch-notes/) (2019-12-03). God/Hell Mode의 목적과 영구 진행 소개. 실제 난이도 효과/최종 버전 수치 미검증.
- S87 Ryan, R. M., Rigby, C. S., Przybylski, A. (2006). The motivational pull of video games: A self-determination theory approach. [DOI 10.1007/s11031-006-9051-8](https://doi.org/10.1007/s11031-006-9051-8), [OpenAIRE 공개 서지/초록](https://explore.openaire.eu/search/publication?pid=10.1007%2Fs11031-006-9051-8), [이화여대 연구정보](https://pure.ewha.ac.kr/en/publications/the-motivational-pull-of-video-games-a-self-determination-theory-/). 초록만 사용. 논문 PDF 전문 및 원자료 재분석 없음.

R09에는 실제 카탈로그 표본/상태 모델, 사용자 성장 정책 검토, V-R09-1~7, 난이도 및 실제 플레이/재도전 동기 확인이 남아 있으므로 #11을 닫지 않는다. 가상의 포인트는 현금/확률형 결제/상품의 최종 정책이 아니다. 원작 플레이·기능 내부 구현의 확인은 미실행.

## 부록 A. 재현 가능한 독립 JS 계산

아래 함수는 기준 커밋의 winter-evacuation-demo JSON 객체를 입력으로 사용한다. 독립 JS 환경에서 JSON을 cfg에 넣고 실행하면 위의 정적 계산과 예시 장부 확인을 재현한다. 제품 파일/기존 테스트를 변경하지 않는다.

```js
function auditCatalogue(cfg){
 const kinds=Object.keys(cfg.items),W=cfg.bag.w,H=cfg.bag.h,all=[],cache=new Map(),shapeMasks=new Map(),shapes=["2x3","2x2","1x2","2x1","1x1"];
 if(W*H>30)throw Error("this illustrative bitmask supports at most 30 cells");
 function masks(w,h){const key=w+"x"+h;if(!shapeMasks.has(key)){const a=[];for(let y=0;y<=H-h;y++)for(let x=0;x<=W-w;x++){let m=0;for(let j=0;j<h;j++)for(let i=0;i<w;i++)m|=1<<(W*(y+j)+x+i);a.push(m)}shapeMasks.set(key,a)}return shapeMasks.get(key)}
 function fits(counts){const key=counts.join(",");if(cache.has(key))return cache.get(key);const area=counts.reduce((s,n,i)=>s+n*shapes[i].split("x").map(Number).reduce((a,b)=>a*b),0);if(area>W*H){cache.set(key,false);return false}
 const pieces=[];for(let i=0;i<4;i++){const [w,h]=shapes[i].split("x").map(Number);for(let n=0;n<counts[i];n++)pieces.push(masks(w,h))}
 const seen=new Set();function search(i,occ){if(i===pieces.length)return true;const k=i+":"+occ;if(seen.has(k))return false;seen.add(k);for(const m of pieces[i])if((occ&m)===0&&search(i+1,occ|m))return true;return false}
 const ok=search(0,0);cache.set(key,ok);return ok;
 }
 function describe(counts){let price=0,g=cfg.bag.g,area=0;const sc=[0,0,0,0,0];for(const [i,k] of kinds.entries()){const d=cfg.items[k],n=counts[i];price+=n*d.p;g+=n*d.g;area+=n*d.w*d.h;const ix=shapes.indexOf(d.w+"x"+d.h);if(ix<0)throw Error("unhandled shape");sc[ix]+=n}return {counts,price,g,area,fit:fits(sc)}}
 function enumerate(i,left,counts){if(i===kinds.length){all.push(describe(counts));return}const p=cfg.items[kinds[i]].p;for(let n=0;n*p<=left;n++)enumerate(i+1,left-n*p,[...counts,n])}enumerate(0,cfg.budget,[]);
 const feasible=all.filter(x=>x.fit&&x.g<=cfg.bag.maxG),caps=[3500,4500,5500,8000].map(g=>({g,feasible:all.filter(x=>x.fit&&x.g<=g).length}));
 const example=counts=>describe(kinds.map(k=>counts[k]??0));
 const examples={costOnly:example({water:11}),geometryOnly:example({mat:4}),weightHypothetical:example({water:10}),blankets:example({blanket:5})};
 return {kinds,total:all.length,areaWithin:all.filter(x=>x.area<=W*H).length,geometryFits:all.filter(x=>x.fit).length,geometryFailsWithinArea:all.filter(x=>x.area<=W*H&&!x.fit).length,feasible:feasible.length,emptyIncluded:true,maxG:Math.max(...feasible.map(x=>x.g)),caps,examples,packingPatterns:cache.size};
}

function auditPolicies(catalogue){
 const checks=[],assert=(x,label)=>{if(!x)throw Error(label);checks.push(label)},clone=x=>JSON.parse(JSON.stringify(x)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 assert(catalogue.total===6675&&catalogue.areaWithin===6654,"enumerated quantity vectors and area bound");
 assert(catalogue.geometryFits===6556&&catalogue.geometryFailsWithinArea===98,"exact fixed-orientation packing result");
 assert(catalogue.maxG===6150&&catalogue.feasible===catalogue.geometryFits,"current mass ceiling is redundant in preparation");
 const {costOnly,geometryOnly,weightHypothetical,blankets}=catalogue.examples;
 assert(costOnly.price>100&&costOnly.g<=8000&&costOnly.fit,"price-only counterexample");
 assert(geometryOnly.price<=100&&geometryOnly.g<=8000&&geometryOnly.area===24&&!geometryOnly.fit,"geometry-only counterexample");
 assert(weightHypothetical.price<=100&&weightHypothetical.fit&&weightHypothetical.g>5500,"mass-only under illustrative alternative ceiling");
 assert(blankets.fit&&blankets.price===100,"duplicate thermal gear remains possible under original catalogue");
 const counts=[4,8,12,24].map(N=>({N,k:3,hit:3/N,guaranteedBasic:1}));
 assert(counts.every((x,i)=>!i||counts[i-1].hit>x.hit),"optional-pool dilution for a specified item");
 const init=()=>({budget:100,bought:0,reroll:0,attempt:0,phase:"PREPARE",sequence:["opt-a","opt-b","opt-c"],awards:[],meta:0});
 function reroll(s){if(s.phase!=="PREPARE"||s.attempt>=2||s.budget-s.bought-s.reroll<5)return clone(s);return {...clone(s),attempt:s.attempt+1,reroll:s.reroll+5}}
 function offer(s){return {base:["basic-water","basic-food"],optional:s.sequence[s.attempt]}}
 function buy(s,p){if(s.phase!=="PREPARE"||!Number.isInteger(p)||p<1||s.bought+s.reroll+p>s.budget)return clone(s);return {...clone(s),bought:s.bought+p}}
 const p=buy(init(),90),r=reroll(p),r2=reroll(r);
 assert(r.bought===90&&r.reroll===5&&r.budget-r.bought-r.reroll===5,"reroll uses preparation budget and retains purchases");
 assert(r2.bought+r2.reroll===100&&same(reroll(r2),r2),"reroll limit and remaining-budget conservation");
 assert(same(buy(r2,1),r2),"purchase rejected after budget exhausted");
 const active={...r,phase:"ACTIVE"};
 assert(same(buy(active,1),active)&&same(reroll(active),active),"no runtime shop or reroll");
 assert(same(offer(r),offer(clone(r)))&&same(reroll(r),reroll(clone(r))),"committed draft restore preserves offer and reroll ledger");
 assert(offer(init()).optional===offer(init()).optional&&same(offer(r).base,offer(r2).base),"same illustrative offer sequence and stable basics");
 const achievement=(s,id,qualified)=>{
  if(!qualified||s.awards.includes(id))return clone(s);
  return {...clone(s),awards:[...s.awards,id],meta:s.meta+10};
 };
 const failed=achievement(init(),"chapter-a:first-completion",false);
 const achieved=achievement(failed,"chapter-a:first-completion",true);
 assert(failed.meta===0&&failed.budget===100,"failure itself grants no award and does not reduce baseline");
 assert(achieved.meta===10&&achieved.budget===100,"achievement credit separate from preparation budget");
 assert(same(achievement(clone(achieved),"chapter-a:first-completion",true),achieved),"idempotent qualified milestone across replay/restore");
 assert(achievement(achieved,"chapter-b:first-completion",true).meta===20,"different qualified milestone can unlock further options");
 // This is a hypothetical fixed per-end payout, not the game's policy.
 const naive={fast:{durationMin:2,reward:5},complete:{durationMin:60,reward:25}};
 const rates={fast:60/naive.fast.durationMin*naive.fast.reward,complete:60/naive.complete.durationMin*naive.complete.reward};
 assert(rates.fast===150&&rates.complete===25&&rates.fast>rates.complete,"flat terminal reward can favor quick failures despite lower payout");
 return {checks,counts,rates,naive};
}

// const cfg = ...; // 기준 커밋의 scenarios/winter-evacuation-demo.json
// const catalogue = auditCatalogue(cfg);
// console.log(JSON.stringify({catalogue, policy: auditPolicies(catalogue)}, null, 2));
```

## U30 가방 선택과 준비 예산 비교

[연구 30](30-character-background-and-container-study.md)의 가상 A/B/C 가방 가격을 기존 100P에 포함하는 9개 정적 비교를 추가했다. 가방을 기본 제공하거나 미리 소유하는 방식과 별도 구매 방식은 비교 후보, 기존 R09의 6×4/8kg 카탈로그 전수 결과와 혼합하지 않는다. 실제 제품 가격/물성·사회적 사건 확률·게임 밸런스 확정 아님.

## U36 후속 — 준비 경제와 현장 거래의 구분

초기 준비 포인트, 회차 밖 누적 성장, 회차 안에서 인물이 가진 작중 화폐를 별도로 다룬다. U36의 화폐 거래·물물교환은 실제 이용자의 유료 결제를 뜻하지 않으며 준비 포인트로 재난 중 물품을 호출하는 상점도 아니다. 시설과 상대가 운영·접근·재고·소유·수락 조건을 충족해야 한다. 작중 현금의 단위·시작 보유량·가격·환율·교환비·준비와의 연결은 미정이며 기존 100P 계산에서 가져오지 않는다.

같은 시각에도 화폐 거래·교환·배급·무상 제공·거절이 지역과 상대에 따라 공존하고 재개될 수 있는 안을 연구한다. 합의·예약과 실제 지급을 구분하고, 물품과 작중 화폐가 실제로 이전할 때 양쪽 소유·재고·휴대 제약·시간 비용이 맞는지 확인해야 한다. 필요가 급하다는 이유로 거래를 강제하거나 NPC의 비축을 무주물로 처리하지 않는다. 현장 재고의 소진·실패·손실에 대한 보상 지급도 자동 도입하지 않는다. 이 후속 연구는 기존 정적 조합 수·축약 장부 결과·보상 정책·제품 코드·저장 규칙을 변경하지 않으며 기능 개발 동결을 유지한다.

## U43 후속 — 상황별 가치와 거래 조건

[46](46-context-dependent-resource-value-study.md)은 실제 사용 가치·교환 제안·주관 기대·미래 선택을 구분한다. 이들은 겹치거나 같은 자원에 대한 대안이므로 단순 합산해 가격을 정하지 않는다. 필요·보유량·대체/보완·보존/운반·시간·관측·상대의 수용 조건이 변할 때 실제 선택과 거래 가능성이 달라지는 H다.

희소성이 높아도 기능 밖 과제를 해결하지 못하며 구매자·결제·인계가 없으면 거래는 성립하지 않을 수 있다. 지원·공유·동의 거래·강압 이전을 구별한다. 가격 변화는 잔량/이력·실제 수신/이동/소비와 연결하며 거래마다 새 재고나 공짜 잔량을 만들지 않는다.

준비 P·누적 성장·작중 자산의 세 층, 기존 실패 파밍/리롤 반례·전수 조합 계산·저장/지급 정책의 미검증 상태를 보존한다. V-CV-6/7은 새 가격/시장 실험의 결과가 아닌 비교 질문이다. 실제 제안 수용·가격 표현·절충·재도전 관찰과 구현은 남아 있다.


## U74 — 전쟁·붕괴 경제와 회차 성장·난이도 통합 연구 (2026-12-01)

R09 #11의 사전 자료·개념·종이 연구를 보완한다. 기존 29의 전수 조합·19개 축약 단언 및 [17](17-sensitivity-experiments.md)의 96개 고정 정책 실험, [30](30-character-background-and-container-study.md), [32 U61](32-condition-dependent-load-study.md), [40](40-facility-economy-and-need-driven-expeditions-study.md), [46](46-context-dependent-resource-value-study.md), [48](48-long-term-production-maintenance-and-skill-transmission-study.md), [23 U60/U70](23-survival-character-and-items-study.md), [25 U71](25-social-agents-and-information-study.md), [28 U72](28-scenarios-events-and-long-term-world-study.md), [55 U72/U73](55-autonomous-characters-beliefs-goals-and-decision-study.md)을 연결. F=공개 근거, H=설계 후보, P=수동 계산/반례, V=미검증. 실제 이용자의 현금/확률형 상품, 실제 투자·재난 행동/안전·군사/범죄 지침을 다루지 않는다. 신규 제품/실행 코드·Core 실행/자동 시험·사람·실물/지도·시장 조사 없음. U21 동결.

### A. 공개 근거 및 기존 연구 감사 F (2026-12-01)

- WFP [Market Functionality Index, 2026-01-05](https://www.wfp.org/publications/market-functionality-index-mfi) 및 [기술 안내 소개, 2025-10-10 수정](https://vamresources.manuals.wfp.org/docs/market-functionality-index): 물품의 구색·가용성·가격·공급망 회복력·경쟁·인프라·서비스·식품 품질·접근과 보호의 9개 차원을 구별. 시장의 운영을 단일 가격 배수로 대체하지 않는 근거. 실제 기술지침 PDF/산식 및 시장 원자료·임계값은 채택/분석하지 않음. 기존 S169의 재확인.
- ICRC [Cash Transfer Programming in Armed Conflict, 2018-09-10](https://www.icrc.org/en/publication/cash-transfer-programming-armed-conflict-icrcs-experience), IFRC [Cash and voucher assistance](https://www.ifrc.org/our-work/disasters-climate-and-crises/cash-and-voucher-assistance): 분쟁/위기에서도 화폐 사용이 가능한 경우가 있으며 현금 지원 자체와 필요 충족은 다르고 시장의 실제 기능에 따라 현물 등 방식이 달라질 수 있음. S167~168 재확인. 실제 한국/개별 지역 지원·시장 운영/효과를 예측하지 않음.
- World Bank [Yemen Economic Monitor Spring 2025, 2025-06-02](https://www.worldbank.org/en/news/press-release/2025/06/02/economic-fragmentation-and-external-shocks-hamper-yemen-s-recovery-path) 및 [Fall 2025, 2025-11-17](https://www.worldbank.org/en/news/press-release/2025/11/17/economic-hardship-deepens-in-yemen), [Spring 2026, 2026-05-21](https://www.worldbank.org/en/news/press-release/2026/05/21/economic-strain-deepens-in-yemen-as-regional-risks-intensify)의 기관 발표: 장기 분쟁의 제도/통화·경제권 분절과 화폐/교환의 공존, 구매력/지원·서비스/시장 제약 및 변화. RW02 보완. 이는 관측된 지역 사례이며 모든 전쟁의 진행·환율/물가/경제 붕괴의 일반 법칙이나 가상 게임의 실측 계수가 아니다. PDF/통계 전문 분석 없음.
- Supergiant [Hades FAQ](https://www.supergiantgames.com/blog/hades-faq/) 재확인: 영구 진행과 선택형 난이도 보조, God/Hell Mode의 목적. 기존 S86의 해석을 유지하되 죽음 자체를 반복 경제의 자원으로 만드는 규칙을 옮기지 않는다. S83~85/87은 이전 연구의 확인 범위·판본/초록 한계를 보존한다. 원작 실행·효과 크기/실제 재플레이 동기 및 최신 수치 재검증 없음.

### B. 경제의 세 층과 작중 시장 H

기존 D05/D14/D16 방향과 D06/P03/P04 검토안의 구분을 유지한다. ProfileProgress(계정/회차 밖 해금·성취 기록), PreparationBudget(초기 준비의 P), RunAssets(개인/시설/공동체의 실제 가상 물품·화폐/소유/위치) 간 암묵 변환을 금지. 회차 시작 뒤 준비 상점/리롤 종료. 미사용 P의 소멸은 후보이며 최종 선택 미정. 준비 P로 산 물품은 물리적 자산으로 초기화하되 구매 영수증의 P를 현장 화폐로 쓰거나 중복 지급하지 않는다. 현장 초기 보유 화폐/일상 보유품·준비 구입품의 기원은 따로 기록. 미사용 메타 포인트/회차 자산을 다른 회차로 옮기는 기능은 승인 전 없음.

| 세계 조건(고정 단계가 아닌 가상 예시) | 가능한 거래·생활 경제 | 실제 판정 |
| --- | --- | --- |
| SC/W01 기존 제도/서비스 일부 유지 | 기존 작중 현금·전자결제, 정상/제한 영업, 공적 지원 | 지급 수단의 실제 가용성, 상대 수락, 품목/서비스·유한 재고·권한 |
| W02 장기 전쟁/W03 전후 | 지역별 현금·일부 결제/교환·배급·지원, 생산·서비스의 부분 회복 | 공급/운송/보관·인력/자원, 구매력/정책·신뢰/실제 이행. 화폐 전역 소멸 금지 |
| A01 지역 기능 분절 | 지역별 화폐/배급·현물/조건부 교환·공동체 서비스 | 해당 거래 상대/기관의 수락·유효 범위, 실제 소유·사용권 및 시간 |
| A02 장기 광역 붕괴/A03 이후 | 잔존 물품, 유한 생산·유지보수/노동·지역 교역/지원, 새로운 거래 규칙 | 필요한 재료/장비·숙련/동의/실제 작업·시간 및 산출/품질·저장. 외부 공급·생산 완료 없는 재고 생성 금지 |

동일 시기에도 서로 다른 경제 조건이 병존한다. 지역 프리셋/세부 생활권은 시설 기능·규모·연결·가상 공급/인구 및 필요의 입력일 뿐 자동 가격/인물의 성향 또는 실제 지역 위험도 아님. MarketState는 기능/품목 구색·재고/품질, 공급/생산, 결제 방식의 실제 사용 가능, 운영 인력/용량·접근/시간 및 정책/정보·관측으로 구성. 가격은 경제 상태의 한 관측이며 보유 재고/현장 이용·실제 거래 성립을 보장하지 않는다. NPC가 가진 정보와 현재/미래 필요·대체재·관계/약속·가용 예산/시간에 따라 제안/거절/부분 수락·협의 후보 평가. 46의 사용/교환/주관·미래 선택 가치를 합산한 만능 가치표, 희소품 강제 구매/무한 가격 폭등·전역 교환비, 호감도만으로 확정 할인/지원 금지. 재난 가치나 현실 가격 예측이 아닌 가상 거래 조건이다.

거래/배급/공유/서비스를 요청→제안 및 실제 동의/권한→예약→실제 이행→관측/관계로 기록. 교환의 양쪽 이전은 같은 완료 ID에서 원자적으로 판정하고 조건 불충족 시 양쪽 실제 이전 없음(이미 실제 사용한 시간/이전 비용은 보존). 부분 수락은 새 제안/동의로 처리. 예약은 이용 가능 수량만 구속하고 보유/소유는 실제 이전 때 갱신. 현물 배급은 가격0일 수 있으나 유한 재고/인력/시간·실제 수령 필요. 서비스는 실제 작업자와 시간을 소모하고 결과가 조건에 따라 발생한다. 아직 도착하지 않은 물품이나 지원 발표는 현재 재고 아님. U62/U71의 개인/공동/외부 장부와 U73의 의도/행위·동의/실제 결과 및 책임·관계 구분 유지.

### C. 같은 초기 자산의 거래 방식 대조 P

가상 플레이어 P: 물품 Q0, 작중 화폐 C10, 교환 가능한 도구 T1. 상인 S: Q4/C2/T0. 공동체 G: Q2/C0/T0. 목표 Q2(실제 식량·의학적 필요 아님). 시작 합계 Q6/C12/T1. 모든 가지의 초기 상태는 동일하고 지급 수단/운영·정책, 요청 상대와 동의/실제 이행 조건을 작성하여 비교한다. 다음 표는 실제 소비 전의 최종 소유량이며 실제 가격·교환 조건·구매력 아님.

| ID | 작성된 실제 이행 | P(Q/C/T) | S(Q/C/T) | G(Q/C/T) | 목표 미충족 |
| --- | --- | --- | --- | --- | ---: |
| EC01 | 현금 6과 Q2 교환 | 2/4/1 | 2/8/0 | 2/0/0 | 0 |
| EC02 | 현금 수락 불가, T1과 Q2의 자발 교환 | 2/10/0 | 2/2/1 | 2/0/0 | 0 |
| EC03 | G의 Q1 무상 지원, S의 Q1과 C3 교환 | 2/7/1 | 3/5/0 | 1/0/0 | 0 |
| EC04 | 거래 합의 후 실제 인계 조건 불성립 | 0/10/1 | 4/2/0 | 2/0/0 | 2 |
| EC05 | 별도 부분 수락의 실제 인계 Q1/C3 | 1/7/1 | 3/5/0 | 2/0/0 | 1 |

각 가지 Q6/C12/T1 보존. EC01/02/03은 동일 Q 수령이지만 화폐·도구/공동체 부담 및 미래 선택지가 다르다. EC02의 T가 앞으로 필요한 작업 조건이라면 현재 목표 충족과 장기 생계의 비용이 충돌. EC03은 G의 현재/후속 수요와 실제 수령/관계가 중요하며 선행 포인트·자동 보답 없음. EC04의 약속/실패는 거래 완료나 상대의 악의 증거 아님. 가상 시간 비용/품질·신체 부담·다른 필요가 포함되지 않아 최적 전략을 정할 수 없다. 모든 값은 명시 수동 산술. U73 CTX01~04의 지원 후 외부 공급 유무(같은 행동, 다른 결과), U71 POP01/03의 16명/Q17 지역 인구·기관 수요, U72의 8가지 공급/생산 및 U70의 실제 입력/품질·정비/노동 시간 장부를 별도 증거로 유지한다. 반복 방문/세력 소속·준비 P/리롤로 자산 복제 금지. 비동의 이전/피해는 별개의 가상 사건/책임 이력이며 보상·할인·효율 계산으로 정당화하지 않는다.

### D. 준비 경제와 동적 하중·실제 공개 사양을 연결한 비교 P/H

U60의 실제 제품 사양 9개와 U61의 제조사 권장 하중을 **이전 관측**으로 재사용. 같은 1L 용기 표본 3.5oz/6.25oz와 당시 미국 표시가 12/17 USD는 용량 동일·자체 질량과 가격 차이가 있을 수 있음을 보여 준다. 2.75oz(약 78g) 차이는 내용물 질량과 별개. 22L 배낭/8.3L 압축 침낭의 용량 표기만으로 실제 입구/형상/수납 성공을 확정할 수 없고 펼친 담요의 크기를 포장 격자로 변환하지 않는다. 장비의 활성/설치 위치·조건, 예비품과 실제 중첩 효과는 U60/61/70 유지. USD→준비 P/실제 한국 가격 및 제조사 권장→구조 파손/신체 안전 한도의 직접 환산 금지. 한국 대표 품목·가격/실제 치수·내구/사용성 및 실제 생존 모델 검증은 여전히 필요.

[30 §4](30-character-background-and-container-study.md)의 과거 독립 정적 비교 중 유효한 구성에만 U61의 개별 지속 부담을 추가하는 수동 대조. A/B/C는 이전 가상 가방(가격10/20/30P), 가방 포함 기존 총질량 제약 및 실제 배치 결과를 유지. K1(물2/식량2/담요1), K2(물3/식량1/매트1/담요1), K3(매트3/물1의 배치 스트레스 사례, 권장 준비 아님). 공통 착용/손 휴대품을 별도 0으로 설정한 통제 예시. 개인의 현재 지속 기준 c=5 또는 3kg을 **임의의 게임 비교값**으로 두고 기존 가방+내용물 총질량/c를 수동 계산(실제 허용 중량/안전·성별/연령별 값 아님). 가방의 물리 적재와 개인의 소프트 부담 기준/행동별 하드 조건을 독립 적용하고 실제 생존/이동 속도·부상 결과를 계산하지 않음.

| 기존 유효 조합 | 준비가격 / 잔여P | 총질량 | c=5의 비 | c=3의 비 |
| --- | --- | ---: | ---: | ---: |
| K1+A | 70/30 | 2.65kg | 0.53 | 0.88 |
| K1+B | 80/20 | 2.95kg | 0.59 | 0.98 |
| K1+C | 90/10 | 3.50kg | 0.70 | 1.17 |
| K2+B | 100/0 | 4.00kg | 0.80 | 1.33 |
| K3+C | 100/0 | 4.15kg | 0.83 | 1.38 |

같은 K1에서 A가 가격/현재 하중에서는 유리하지만 B/C의 다른 공간·장비 및 운반 특성이 이후 선택을 바꿀 수 있다. K2+A는 배치 불가, K2+C는 예산 초과, K3+B는 면적 내라도 배치 불가라는 이전 결과 보존. 큰 가방의 수평 해금 자체가 항상 우월하다는 근거 아님. c의 변화는 보유 자산 삭제/구조 한도 변경이 아니며 실제 행동 가능/비용은 별도. 단일 8kg을 전역 상한으로 채택하지 않음. 167개 전체 카탈로그나 실제 신체/생존 성능을 시험하지 않았다.

### E. 성장/해금/난이도와 재플레이 H/P

- D05의 다회차 성취→시작 물품 구성은 유지하되 기존 세 정책 A(준비 예산 증가), B(고정 기준 예산+수평 해금), C(전체 기본 선택+기록 해금)를 통제 비교. B를 우선 검증 후보로 유지하며 누적 점수/리롤·상한/잔여 P·정확한 해금 정책 미확정. 시작할 때 필요한 기본 기능 접근/실제 적재 가능한 대안은 해금 전에도 검수; 특정 희귀 필수템/현실 위치 방문/유료 구매의 강제 금지.
- 예시: 기존 기준 100P의 K2+B는 100P, K2+C는 110P. 가상 수직 성장 120P에서는 K2+C도 예산/이전 배치상 유효하지만 총질량은 4.55kg(임의 c=3일 때 1.52). 더 높은 예산이 더 많은 조합을 열어도 신체/구획/행동과 실제 도구 가치의 제약을 무시하지 않는다. 고정 100P의 수평 해금에서는 C를 열어도 K2+C는 구매 불가, K3+C는 기존 유효. 신규 이용자의 기본 대비 경로와 새로운 대안의 가치를 검증해야 하며 가방 하나의 우열/실제 난이도 판단 아님.
- 기본 준비와 선택적 후보의 구분: 기존 k/N 후보 희석 반례를 유지. 후보/리롤은 준비 세션/시드·규칙·목록·비용에 묶고 동일 세션 재개/재시작에 무료 재추첨·중복 구매 금지. 다른 시드의 연습/새 회차는 명시적으로 선택 가능, 보상 때문에 실제 시간을 강제하거나 기본 준비/해금을 박탈하지 않는다. 접근성 설정·GPS 권한/수동 지역 선택이 준비 예산/성취/난수를 변경하지 않음.
- 회차 평가는 개인 생존, 선택적 목표의 실제 결과/과거 미충족·물자/시간·건강·거처 및 타인에게 발생한 피해/지원·약속/관계/실제 관측을 분리. 선행·악행/고통·사망 자체에 보상 배율 부여 금지. 일회성 첫 완료 등 명시적 달성 조건의 후보를 안정적 claimId로 지급, 실제 저장/재개·정책 버전 변경에도 중복 금지. 기존 실패당 5P/2분 vs 완료25P/60분의 가상 파밍 반례 유지. 가상 추가 반례: 완료 보상 10P가 지역/시드/모드 별 runId로 재지급되면 같은 달성 3회 복원·재도전에서 30P, 동일 의미의 claimId라면 10P. 다른 진정한 성취의 정의/호환 계보는 사용자 선택과 실제 테스트 필요. 재도전의 자발성과 콘텐츠 변주/관계·학습 경험은 포인트 지급과 별개.
- 난이도는 기존 6축의 독립성 유지. 정보의 신선도/지원 실제 제공·환경/개별 기능·가용 자원/품질/시간과 장기 회복, 지역별 기능의 차이를 명시. 낮은 난이도는 공개 안내/배치 보조/작성된 여유 등 선택형 보조 후보. 조작·읽기/접근성 보조를 불리한 보상이나 숨은 세계의 변화로 연결하지 않음. 지역 프리셋을 생존 난이도 등급/보상 배수로 자동 치환하지 않고 데이터 누락과 실제 가상 자원 부족·지원 미이행을 분리.
- 고정/적응형 비교 프로토콜: 외생 사건/세계·시드/난이도/지역·개별 능력과 초기 가방/해금 고정, 공개 정보의 갱신 후 행동 변경 여부만 비교. 예를 들어 예정된 지원이 실제 미이행이고 관측 후 대체 선택이 생기는 작성 구간에서 고정 정책과 적응형 정책을 비교하되 이미 쓴 시간/자원/관계 이력과 당시 관측 보존. 평가 벡터는 생존/목표·미충족, 자원/시간/건강/회복, 실제 관측/재계획, 동의/피해·관계와 사용자 선택 이유. 24/72/168h 실제 적응형/장기 실행은 미실행이며 17의 96회 고정 정책 결과를 새로운 성능으로 대체하지 않는다.

### E-1. 고정/적응 계획의 작은 통제 예시 P

같은 초기 가상 정보, Q0, 선택적 Q1 확보 목표, 평가 t30. 공개된 첫 계획은 지역 지원의 t20 실제 인계를 기다리는 것. 별도 정보 확인 행동은 t0~5에 한 가용 구간을 사용하며 이후 t10에 수신 가능한 작성된 갱신 보고의 준비 조건을 충족한다고 가정한다. 별도의 가상 대안은 작성된 실제 제공자/동의·재고가 충족된 때 15분의 활동 완료로 Q1을 받을 수 있으며 양쪽 제공자의 실제 Q를 각각 한 단위 감산. 공급처의 실제 위치·구조/위험/경로·현실 재난 시간 아님. 비교상 대기와 정보 확인의 시간은 겹치지 않고 확인 행동 뒤에는 첫 지원을 기다릴 수 있다.

| 외생 조건 | 고정 계획 | 관측 후 적응 계획 |
| --- | --- | --- |
| t20 지원 이행, t10 유효 보고는 이행 예고 | t20 수령, Q1 | t0~5 확인, t10 실제 수신 뒤 대기, t20 수령 Q1; 별도 5분 활동 비용 |
| t20 지원 미이행, t10 보고로 실제 대안 확인 | t20 미이행 확인 뒤 새 15분 활동, t35 필요(평가 t30에는 Q0) | t10 보고 수신 뒤 15분 활동, t25 실제 수령 Q1 |
| t20 지원 미이행, t10 보고 미수신 | t20 실패 확인, 평가 t30에는 Q0 | 확인에 5분을 사용했으나 실제 미수신; 미래를 알고 행동하지 않음. t20 실패 확인 후 동일 대안은 t35 필요 |

지원 이행 여부 및 대안의 실제 가용량은 두 정책에서 각각 같은 외생 조건으로 고정. t30을 넘긴 활동은 그 시점까지의 진행/비용과 미완료로 기록한다. 지원과 대안의 수령을 중복 지급하지 않는다. 성공 세계에서는 확인 비용의 기회비용이 있고 실패 세계에서는 정보가 실제 전달되어야 적응의 이득이 발생한다. 정보 확인/대기/거절·다른 과제와 건강·관계 등은 단순 시간 비교의 범위 밖. 3개 작성 대조는 실제 적응형 엔진/생존율·최적 전략 또는 참가자 결과가 아니다. 기존 96개 실행 기록과 분리.

### F. 사전 연구 완료 범위 및 남은 실제 검증 V

상단 3개 완료 조건, 기존 자료·실행된 정적 검사, U36~73의 가상 장부/반례 및 이번 EC01~05·가방 하중/성장 대조와 실제 검증 계약을 종합하여 **R09 사전 자료·개념·종이 연구의 범위**는 완료로 정리. D05/D06/P03/P04 및 예산·해금/리롤·보상·난이도/사용자 정책 선택, 국내 실제 품목 대표 표본/가격·공간/중량·장비·계수 및 개인 하중/생존·실제 적응형 24/72/168h/장기 비교, V-R09-1~7·V-R05-1/2·V-U31-2/U61·V-R06-1/3·V-NPC-3·V-R08-3/4/7 및 U65~73의 실제 장부·거래/배분·품질/인구·생산·지역/정보·저장/정책 이전·사람/제품 검증은 미완료. #3의 핵심 역할·성장/난이도·사용자 판단, #9의 지역/권리·바인딩/비GPS 및 데이터 품질, #12의 실제 재플레이/경제·동의/정보/접근성 관찰, #13의 결과/관계·복기 표현, #14의 실제 경제/적재·동시 실행/저장/재현·장기 균형/품목·가격/제작·플랫폼 및 #2의 전체 검토에 추적. 실제 조건을 지우거나 완료로 표시하지 않는다. 현재 값/가설·기존 코드/시험·카탈로그/저장·종료 계약 및 U21 동결 유지.

**U179 후속:** [조건부 무한 세계관 해금164](164-conditional-endless-worldview-unlock-study.md). 누적 ProfileProgress와 회차 자원 분리 계약을 시나리오 성공 및 세계 상황 기반의 모드 해금에 재사용; 세부 규칙/프로필 저장/검증 미완료.
