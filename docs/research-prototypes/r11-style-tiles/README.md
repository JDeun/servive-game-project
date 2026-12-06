# R11 동일 상황 UI 스타일 비교판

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

VD01~VD05의 비교 파일 작성 범위는 갖추었다. 실제 브라우저 검증이 없는 VD01/03/04/05와 과거의 제한된 VD02 검사를 구분하며, 모든 비교판의 사용자 평가와 최종 스타일 선정은 남아 있다. 다음은 R11-4 방향 비교·사용자 평가 준비다.

