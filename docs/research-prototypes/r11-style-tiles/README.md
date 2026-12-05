# R11 동일 상황 UI 스타일 비교판

[연구 기준258](../../258-r11-design-direction-and-style-taxonomy-study.md) · [R11 #13](https://github.com/JDeun/servive-game-project/issues/13)

기존 기능과 정보를 고정하고 UI-A 절제된 디지털 / UI-B 생활 기록 / UI-C 현장 매뉴얼의 표면 문법을 비교하는 연구 HTML이다. 제품 구현·최종 스타일 선택이나 실제 참가자 검증이 아니다.

| 비교판 | 실행 파일 | 연구 기록 | 사용 조건 |
|---|---|---|---|
| VD01 장소·ART02 | [index.html](index.html) | [263](../../263-r11-style-tile-and-art02-comparison.md) | 저장소의 기존 ART02 PNG 상대 경로 필요 |
| VD02 소지품·배치 | [inventory.html](inventory.html) | [264](../../264-r11-inventory-style-comparison.md) | 독립 HTML. 외부 파일 없이 실행 |
| VD03 받은 정보·지도 | [information-map.html](information-map.html) | [266](../../266-r11-information-map-style-comparison.md) | 독립 HTML. WF04/05 연구 상황 선택 |

GitHub의 파일 페이지는 코드를 보여 준다. 실행하려면 파일 열기가 허용된 환경에서 HTML을 내려받아 브라우저로 연다. VD01은 연결된 기존 이미지 파일도 필요하다.

스타일 순서는 `?order=BCA`처럼 ABC/BCA/CAB/ACB/CBA/BAC 중 하나로 지정할 수 있다. 스타일 전환은 작성 상황의 상태를 보존한다. 독립 과제의 시작 조건은 연구 초기화로 맞춘다. 첫 평가 전 검토자용 설명을 열지 않고 이해도·선호·정서를 각각 기록한다.

자동 브라우저 검사는 [VD02 스크립트](inventory-browser-audit.py), [VD03 스크립트](information-map-browser-audit.py)에서 재현한다. 세부 검사 범위와 한계는 해당 연구 기록을 따른다. 현재 R10 제품/전수 수용 검사나 실제 사용자 검증을 대체하지 않는다.

2026-12-06 기준 VD03은 작성·소스 검토를 마쳤으며, 실행 환경 접근 제한으로 **브라우저 UI 검사 0건·스크린샷 0장**이다. 72개 레이아웃 조건은 검사 스크립트에 적힌 계획이며 실행 결과가 아니다. VD02의 과거 검사 결과는 해당 파일에만 적용한다.

