# R11 동일 상황 UI 스타일 비교판

**NPC 공통 응답 의미·표현 연결:** [284 설계](../../284-r10-dialogue-intent-action-response-mapping.md) · [공통 응답 목록](../../research-data/dialogue-intent-registry-v0.1-2026-12-06.json).283의 공통 템플릿·의도 우선 원칙을 기존63행에 연결했다. NPC17개 응답 역할과 시스템6개·실제 결과1개를 분리하고, 수신 확인 뒤 요청·제공 의사와 권리 주장·기존 조건 유지처럼 여러 의미를 순서대로 보존한다. NPC별 대본이나 역할×말투 전체 조합을 만들지 않으며 최종 문구/모델/말투 품질 검증은 아직 없다. 기존 초상·비교판·폰트/음성·평가표 및 UI/ART 미선정은 유지하고 새 렌더·모델·사람 평가는0회다.

**초기 진입·준비 상세 가안 연결:** [R10 DEP01](../r10-desktop/entry-preparation.html) · [설계281](../../281-r10-desktop-entry-preparation-detailed-design.md). 조건 선택E·준비 후보/배치P와 실제 시작L을 원본 모형으로 연결했다. 준비 위치·미확정 배치·시작 검토·실제 자산을 구별하고 기존 UI-A/A+Balanced를 임시 표현 기준으로 사용한다. 새 인물/장면 아트·스타일 비교판·평가 응답은 추가하지 않았으며 기존 이미지·초상·빈 기록표를 보존한다. 최종 UI/ART와 실제 렌더/입력/사용자 검증은 미완료다.

**개인 상태 상세 가안 연결:** [R10 DK01](../r10-desktop/personal-state.html) · [설계280](../../280-r10-desktop-personal-state-detailed-design.md). VD05의 현재 상태·미확정 요청·당시 실제 결과 구분을 원본 WF02→K에 연결했다. 다섯 상태 축과 미기록/미확인, 관련 자료,20분 휴식 결과를 구별하며 원본 독립 건강 자료는 활성 화면 밖에 둔다. UI-A/A+Balanced는 임시 기준이고 기존 비교판·초상·이미지·빈 평가표는 보존한다. 최종 UI/ART 선정과 실제 화면/사용자 검증은 미완료다.

**LLM 대사와 인물 표현의 연결:** [279](../../279-r10-llm-dialogue-handoff-and-ui-contract.md)는 기존 자유 입력 해석·승인된 대사 표현·적격 NPC 반응 제안 범위를 유지한다. NPC의 허용된 거짓말을 세계 정답으로 교정하거나 숨은 진위 표식을 표시하지 않으며, 실제 발화와 효과를 구별한다. 이번 문서는 캐릭터 아트·표정·애니메이션의 최종 선택이나 실제 모델 성능 평가가 아니다. 새 미술 자산과 실제 LLM 호출은 추가하지 않았다.

**접촉 선택 대표 상황 연결:** [R10 DC02](../r10-desktop/contact-choices.html) · [설계278](../../278-r10-contact-choice-scenarios-and-interface.md). 전체 문장과 의도 표식, 상대 발화와 실제 이전·피해를 다섯 작성 상황/11개 고정 조건에서 비교한다. 협박·비동의 취득·거짓말·은폐와 NPC의 자율 대응을 포함하며, 기존 UI-A/A+Balanced는 임시 표현 기준이다. 새 화면은 문자 식별을 사용하고 기존 초상3개·비교 HTML·이미지·평가표는 보존한다. 최종 UI/ART 선택과 실제 렌더·입력·사용자 검증은 미완료다.

**접촉 선택의 표현 보완:** [277 협상·기만·강압·비동의 취득](../../277-r10-contact-choices-coercion-deception-and-fallout-reference.md). 기존 가해/피해·정보 선택 범위를 전체 대사/행동 문장과 의도 표식으로 드러내는 후속 비교안을 작성했다. 플레이어의 의도적 거짓말 표식과 NPC의 숨은 진위 판정을 구분한다. 현재 협의 교환 표본의 대표성 보완이며, 최종 스타일 선택이나 기존 비교판·초상·평가표 변경은 아니다.

**인물·접촉 상세 가안 연결:** [R10 DC01](../r10-desktop/people-contact.html) · [설계276](../../276-r10-desktop-people-contact-detailed-design.md). VD04의 인물 식별·현재 접촉·마지막 확인과 동의/인계 구분을 원본 WF06의 데스크톱 흐름으로 작성했다. 이번 상세 시안은 문자 식별을 사용하며 기존 초상3개·비교 HTML·이미지·빈 평가표는 보존한다. 원본의 사전 작성 대화 해석은 별도 연구 영역이며 실제 발화/모델 호출이 아니다. 최종 UI/ART 미선정, A+Balanced/UI-A 임시 기준·U21과 실제 렌더/사용자 검증 미실행을 유지한다.

**통신·정보 상세 가안 연결:** [R10 DN01](../r10-desktop/communications-information.html) · [설계275](../../275-r10-desktop-communications-information-detailed-design.md). VD03/VD05의 받은 기록·정책·청취 구분을 원본 WF05의 데스크톱 작업 흐름으로 작성했다. 정정 주장을 원문과 비교하고 미수신 내용은 유지한다. [지도 표현274](../../274-r10-map-representation-scope.md)는 지도 상세도와 UI/ART 표면 문법을 구분한 권고다. 최종 방향을 선택하거나 기존 비교 HTML·이미지·빈 평가표를 변경하지 않았다. DN01 실제 렌더/사용자 검증은 미실행이며 A+Balanced/UI-A 임시 기준과 U21을 유지한다.

**지도·이동 상세 가안 연결:** [R10 DM01](../r10-desktop/map-movement.html) · [설계273](../../273-r10-desktop-map-movement-detailed-design.md). VD03/VD05의 선택·관측·실제 이동 구분을 바탕으로 원본 WF04의 데스크톱 작업 흐름을 상세화했다. 현재 선택·초안·수락 요청을 따로 읽고 공개 관측만으로 제한 정보를 표시한다. A+Balanced/UI-A는 임시 기준이며 기존 비교 HTML·이미지·빈 평가표와 과거 검사 기록은 보존한다. DM01의 브라우저/사용자 검증이나 최종 방향 선정은 미완료다.

**소지품 상세 가안 연결:** [R10 DI01 소지품](../r10-desktop/inventory.html) · [설계272](../../272-r10-desktop-inventory-detailed-design.md). VD02의 동일 물품·선택/예약/초안 구분을 참고하고 R10 원본 모형을 그대로 재사용해 데스크톱 작업 흐름을 구체화했다. UI-A는 임시 표현이며 기존 VD02 파일과59/59 기록, 다섯 비교판·빈 평가표는 보존한다. DI01의 실제 브라우저·참가자 검증이나 최종 방향 선정은 미완료다.

**연결된 상세 화면 가안:** [R10 DL01 현재 장소](../r10-desktop/current-place.html) · [설계271](../../271-r10-desktop-current-place-detailed-design.md) · [검토 안내](../r10-desktop/README.md). Windows·macOS의 현재 장소 판단·휴식 흐름을 A+Balanced/UI-A 임시 기준으로 구체화했다. 이 파일은 아래 다섯 스타일 비교판을 대체하거나 UI-A/미술의 최종 선택을 기록하지 않는다. 실제 사용자 평가·브라우저 검증 결과도 추가하지 않았다.

**현행 대상 플랫폼 (2026-12-06):** Windows·macOS 데스크톱. [270 추가조사 결론](../../270-desktop-ui-research-closure-and-platform-scope.md)의 입력·배율·접근성 보충을 이후 검토에 적용한다. 모바일 전용 UI·터치 비교는 이번 범위에서 제외한다. 작은 데스크톱 창·큰 글자 검토는 유지하며, 기존 HTML/이미지/평가 기록표와 과거 검사 수치는 변경하지 않는다.

[연구 기준258](../../258-r11-design-direction-and-style-taxonomy-study.md) · [R11 #13](https://github.com/JDeun/servive-game-project/issues/13)

기존 기능과 정보를 고정하고 UI-A 절제된 디지털 / UI-B 생활 기록 / UI-C 현장 매뉴얼의 표면 문법을 비교하는 연구 HTML이다. 제품 구현·최종 스타일 선택이나 실제 참가자 검증이 아니다.

| 비교판 | 실행 파일 | 연구 기록 | 사용 조건 |
|---|---|---|---|
| VD01 장소·ART02 | [index.html](index.html) | [263](../../263-r11-style-tile-and-art02-comparison.md) | 저장소의 기존 ART02 PNG 상대 경로 필요 |
| VD02 소지품·배치 | [inventory.html](inventory.html) | [264](../../264-r11-inventory-style-comparison.md) | 독립 HTML. 외부 파일 없이 실행 |
| VD03 받은 정보·지도 | [information-map.html](information-map.html) | [266](../../266-r11-information-map-style-comparison.md) | 독립 HTML. WF04/05 연구 상황 선택 |
| VD04 인물·접촉·캐릭터 미술 | [people-contact.html](people-contact.html) | [267](../../267-r11-people-contact-and-character-art-comparison.md) | 아래 `assets/vd04-neighbor-art-a.png`, `-b.png`, `-c.png` 세 파일 필요 |
| VD05 현재 상태·행동·실제 결과 | [state-action-result.html](state-action-result.html) | [268](../../268-r11-state-action-result-style-comparison.md) | 독립 HTML. WF02/04/05/08의 휴식·이동·수신기·거절 상황 |

GitHub의 파일 페이지는 코드를 보여 준다. 실행하려면 파일 열기가 허용된 환경에서 HTML을 내려받아 브라우저로 연다. VD01은 연결된 기존 이미지 파일도 필요하다.

VD04는 `people-contact.html` 옆의 `assets` 폴더에 세 초상 PNG를 함께 둔다. UI 비교에서는 ART-A를 고정하고 UI-A/B/C만 바꾸며, 인물 미술 비교에서는 UI-A를 고정한다. 초상은 연구용 외형 가안이며 기존 NPC의 나이·직업·상태 정보가 아니다. B는 도트 방향의 생성 초안으로, 제한 팔레트 제작용 스프라이트가 아니다.

스타일 순서는 `?order=BCA`처럼 ABC/BCA/CAB/ACB/CBA/BAC 중 하나로 지정할 수 있다. 스타일 전환은 작성 상황의 상태를 보존한다. 독립 과제의 시작 조건은 연구 초기화로 맞춘다. 첫 평가 전 검토자용 설명을 열지 않고 이해도·선호·정서를 각각 기록한다.

VD04 미술 순서는 `?artorder=CAB`처럼 별도로 지정한다. 실제 URL 이동 및 브라우저 입력 검사는 미실행이다. 작성한 미술 표본의 폭·높이는 48×48/96×96/240×240 CSS px이며 실제 화면 측정값이 아니다.

자동 브라우저 검사는 [VD02 스크립트](inventory-browser-audit.py), [VD03 스크립트](information-map-browser-audit.py)에서 재현한다. 세부 검사 범위와 한계는 해당 연구 기록을 따른다. 현재 R10 제품/전수 수용 검사나 실제 사용자 검증을 대체하지 않는다.

2026-12-06 기준 VD03은 작성·소스 검토를 마쳤으며, 실행 환경 접근 제한으로 **브라우저 UI 검사 0건·스크린샷 0장**이다. 72개 레이아웃 조건은 검사 스크립트에 적힌 계획이며 실행 결과가 아니다. VD02의 과거 검사 결과는 해당 파일에만 적용한다.

VD04도 HTML 작성·원본 상태 및 표시 코드 대조와 세 생성 PNG의 직접 관찰까지 수행했다. 실제 브라우저·키보드·레이아웃 검사 및 HTML 스크린샷은 0건이다. PNG 초상 세 장은 생성 미술 원본이며 브라우저 스크린샷이 아니다. 실제 참가자 0명, 최종 스타일 선정 전이다.

VD05는 현재 상태, 미확정 요청, 실제 이동 경과, 당시 시각이 붙은 결과 기록을 비교한다. 휴식·청취에는 원본에 없는 진행률을 추가하지 않고, 이동 경과와 작중 시각을 구분한다. WF08의 일반 접수 거절 기록을 특정 초안의 실패로 연결하지 않는다. 조건부/인과 그래프는 별도 연구 과제로 남긴다. 실제 브라우저·키보드·레이아웃·HTML 스크린샷·참가자 검증은 미실행이다.

VD01~VD05의 비교 파일 작성 범위는 갖추었다. 실제 브라우저 검증이 없는 VD01/03/04/05와 과거의 제한된 VD02 검사를 구분하며, 모든 비교판의 사용자 평가와 최종 스타일 선정은 남아 있다.

## R11-4 디자인 방향 비교와 평가 준비

[269 방향 대조·평가 안내](../../269-r11-design-direction-comparison-and-evaluation-plan.md) · [구조화 평가 계획](../../research-data/r11-direction-evaluation-plan-v0.1-2026-12-06.json) · [빈 평가 기록표 CSV](../../research-data/r11-direction-evaluation-record-template-v0.1-2026-12-06.csv)

세 UI는 같은 정보·행동·레이아웃 규칙에 표면색·모서리·구획선을 다르게 적용한 어두운 시안이다. 실제 종이 질감·손글씨, 밝은 테마, 다른 정보 밀도나 탐색 구조를 비교한 자료로 취급하지 않는다. UI-A와 ART-A는 임시 비교 기준이며 최종 선정이 아니다.

평가 준비는 VD01~05의 첫 노출 이해 과제 5개, 같은 상태에서의 UI 표면 비교, 배경·초상의 독립 미술 비교로 나눈다. CSV의 26행은 계획된 기록칸이며 참가자·응답·시간·점수는 비어 있다. 반복해서 익힌 과제 시간을 다른 스타일의 최초 이해 성능으로 합산하지 않는다.

VD03은 상황 선택이 바뀌면 즉시 초기화되지만 같은 상황을 재사용할 때는 재시작 버튼을 누른다. VD05는 상황 선택 후 재시작이 필요하다. VD04의 상황 재시작은 UI/미술 모드를 바꾸지 않는다. 미술 모드에서는 세 초상이 동시에 보이므로 `artorder`를 순차 단독 첫 노출로 해석하지 않는다. UI 과제에서 ART-A를 이미 본 이력도 남긴다.

배경 ART02는 기존 [U151 비교 화면](../../../experiments/u151-review/index.html)의 공통 UI·무음에서 비교하며, 현재 VD01 UI-A 고정 비교와 다른 맥락이다. U151은 JSON·module·CSS·PNG 등 기존 의존 파일이 필요하다. 허용된 환경에서 실제 로드·입력·초기화·확대·초점 등 해당 세션의 기술 조건을 확인한 뒤 평가한다. 이번 R11-4.1에서는 소스 비교와 절차·기록표 작성만 수행했고, 새 브라우저 실행·사람 평가·스타일 선정은 하지 않았다.

