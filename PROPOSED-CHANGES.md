# 서바이벌 게임 저장소 — 제안 변경 집합 (적용 완료, PR로 올림)

> 기준일: 2026-12-11 · 대상 저장소: JDeun/survive-game-project (main) · **최종본 상태 (2026-12-11): 결정 문항 23개 전부 답변 완료(Q1~Q23). Q22·Q23은 사용자의 2026-12-11 "모두 처리" 지시에 따라 추천안(Q22 A, Q23 A)을 적용했다. 감사 4종 재실행 완료. C-01~C-12 전부 적용 완료.**
> 이 문서는 **적용 완료된 변경 집합**이다. 2026-12-11에 로컬 클론에 전부 적용하고, 브랜치 `dev-kickoff/final-package`로 푸시해 PR을 만들었다(머지하지 않음). 정식 명칭은 **'Til When?** (틸웬, 2026-12-11 결정)이며, 내부 식별자는 survive를 유지한다.

## (1) 승인됨·적용 완료 — 오타·링크 정리 (2026-12-11 적용 완료)

### C-01. README 제목 오타 수정 — 적용 완료
- 파일: `README.md` (1행)
- 변경 전: `# servive-game-project`
- 변경 후: `# survive-game-project`
- 이유: 저장소명이 2026-12-10에 survive로 개명됐으나 제목만 옛 오타가 남아 있다.
- 위험: 없음 (표시 제목만 바뀐다).

### C-02. package.json 이름 오타 수정 — 적용 완료
- 파일: `package.json`
- 변경 전: `"name": "servive-game-project"`
- 변경 후: `"name": "survive-game-project"`
- 이유: 저장소명과 일치시킨다. `"private": true`라 퍼블리시 영향은 없다.
- 위험: 낮음. 로컬 스크립트(`npm test` 등)는 이름에 의존하지 않는다. 단, 이름을 참조하는 외부 스크립트가 있으면 별도 확인이 필요하다 (이번 검토에서 확인된 참조는 없음).

### C-03. 문서 내 옛 GitHub URL 수정 (`servive-game-project` → `survive-game-project`) — 적용 완료
- 대상 파일 (검토에서 확인된 것):
  - `docs/00-current-project-baseline.md` §12·§13 (이슈 #2/#9/#12/#13/#14/#15/#17 링크, blob 링크)
  - `docs/03-decisions-and-open-questions.md` (이슈 링크 다수)
  - `docs/223-integrated-preproduction-exit-audit-and-decision-packet.md` §1·§4
  - `docs/19-preproduction-audit.md` (이슈 #2~#14, PR #1, CI 링크)
  - `README.md` (이슈 #19 링크, 고정 커밋 blob 링크)
- 변경: 위 파일들 안의 `github.com/JDeun/servive-game-project`를 전부 `github.com/JDeun/survive-game-project`로 교체한다.
- 이유: 저장소 개명 후의 정확한 주소로 맞춘다.
- 위험: 없음에 가깝다. GitHub는 개명된 저장소의 옛 URL을 자동 리다이렉트하므로, 옛 링크도 현재는 동작한다. 다만 "옛 링크가 실제로 어디로 연결되는지"는 이번 검토에서 접속하지 않아 확인하지 않았다.
- 참고: `docs/` 안에 `servive` 문자열이 더 있을 수 있다. 적용 시 전체 텍스트 검색으로 잔존 여부를 확인한다.

### C-04. 300 §31 목적 수 단독 독해 방지 — 상호 참조 주석 추가 — 적용 완료
- 파일: `docs/300-first-release-scope-selection-proposal.md` §31
- 변경: §31 머리말에 한 줄 주석을 추가한다. 예: "> 본 절의 28목적(I22/R6)은 선정안 초안이며, §34의 사용자 범위 정정(개인위생 제외)으로 현행은 26목적(I20/R6)이다. 현행 값은 00 §13·§14와 290 §34를 따른다."
- 이유: §31만 읽으면 28개로 오인한다. 문서 자체가 §31/33의 위생 의무 가정을 "비교 이력"으로 정정하고 있다.
- 위험: 없음 (주석 추가만으로, 수치 자체를 바꾸지 않는다).

## (2) 내부명 "servive" 개명 — Q23 A 확정, 적용 완료 (2026-12-11)

> Q23 답변 A(전부 `survive`로 개명)를 사용자의 2026-12-11 "모두 처리" 지시에 따라 적용했다(PR 검토에서 변경 가능). C-05~C-07 전부 적용 완료. 단, 이력 문서(연구 장부·과거 RC 문서)의 `servive`는 과거 기록이므로 고치지 않았다. 개명 범위는 살아 있는 파일(매니페스트·스키마·계약·시제품 키·README·package.json·지정 문서 5개)에 한정한다.

### C-05. 런타임 manifest 내부명·bundleId·데이터 폴더 개명 — 적용 완료
- 파일: `docs/product-design/runtime-manifest-v1.json`
- 변경 전: 앱 내부명 `servive-game`, bundleId `app.servive.game`, 데이터 폴더 `servive-game`, privateVersion `0.1.0-dev.1`은 유지
- 변경 후: 앱 내부명 `survive-game`, bundleId `app.survive.game`, 데이터 폴더 `survive-game`
- 이유: 저장소 개명과 일치시키고, 오타를 내부 식별자까지 일관되게 고친다.
- 위험: 중간. bundleId·데이터 폴더 변경은 기존 설치·저장과 호환되지 않을 수 있다. 다만 제품이 아직 공개 출시된 적이 없어(패키지 빌드·서명·스토어 제출 0건) 실제 마이그레이션 부담은 없는 것으로 보인다. 적용 시 manifest의 `status`와 관련 장부(product-runtime-and-packaging-contract)의 참조도 함께 갱신해야 한다.

### C-06. 명령 스키마 $id 개명 — 적용 완료
- 파일: `docs/product-design/product-action-arguments-v1.schema.json`
- 변경 전: `"$id": "https://servive.invalid/design/product-action-arguments-v1.schema.json"`
- 변경 후: `"$id": "https://survive.invalid/design/product-action-arguments-v1.schema.json"`
- 이유: C-05와 같은 일관성 정리. `.invalid`는 문서용 예약 TLD라 실제 도메인 영향은 없다.
- 위험: 낮음. 단, 스키마 $id를 참조하는 감사 스크립트·장부가 있으면 함께 갱신해야 한다 (적용 시 텍스트 검색으로 확인).

### C-07. 시제품 localStorage 키 개명 — 적용 완료
- 파일: `prototype/app.mjs` (키 `servive-prototype-v1:<id>`)
- 변경 전: `servive-prototype-v1`
- 변경 후: `survive-prototype-v1`
- 이유: C-05와 같은 일관성 정리.
- 위험: 낮음. 기존 로컬 데모 저장(브라우저 localStorage)은 새 키에서 읽히지 않으므로, 기존 시제품 세션은 복원되지 않는다. 데모용이므로 영향은 제한적이다.

## (3) 조건부 정리 — 결정 답변에 따라 문구가 달라진다 (전부 적용 완료)

### C-08. 사건 수 51 vs 28 정리 (Q1 답변 A 확정 — 적용 완료)
- 대상: `docs/00-current-project-baseline.md` §14, `docs/300-first-release-scope-selection-proposal.md` §58.4, 장부 `research-data/product-design-readiness-review-v1-2026-12-09.json`의 `scopeCounts.selectedEvents`
- 내용: Q1 답변 A에 따라 "51건 전체 = 첫 출시 범위"로 명시한다. 51건은 "원본 전체"이자 "첫 출시 사용"이며, 12-09 장부의 28건 선정 부분집합 표기는 "원본 전체 51건 중 첫 출시 사용 51건"으로 정리한다. §58.4의 처분(사용28/후속15/대상부재8)은 "전부 첫 출시 사용"으로 바뀐다.
- 현 상태: 장부마다 51과 28을 다르게 인용해 모순으로 보인다.

### C-09. 최소 OS 표기 정리 (Q16 답변 C 확정 — 적용 완료)
- 대상: `research-data/product-runtime-and-packaging-contract-v1-2026-12-08.json` (L19 "unselected minimum OS" 표기 vs L147–148·L163의 Windows 11 25H2 / macOS 15.8.3)
- 내용: Q16 답변 C에 따라 "미선정" 표기를 삭제하고, Windows 11 25H2 / macOS 15.8.3 엄격안을 "목표"로 명시하며 실제 기기 시험 뒤 동결한다는 조건을 함께 적는다.
- 현 상태: 한 장부 안에서 미선정 표기와 구체 최소 OS가 공존한다.

### C-10. itch share 표기 정리 (Q22 답변 A 확정 — 적용 완료)
- 대상: `docs/300-first-release-scope-selection-proposal.md` §41, `docs/301-product-design-readiness-review.md`, `docs/300-first-release-scope-selection-proposal.md` §60
- 내용: Q22 답변 A(계획값 0% 유지, 사용자의 2026-12-11 "모두 처리" 지시에 따라 추천안 적용)에 따라 "10%는 후보(미선택), 0%는 계획값 선택"이라는 구분을 각 인용처에 한 줄씩 명시했다. §41의 10%를 "후보(미선택)"로 표기했다.
- 현 상태: 후보와 선택이 구분 없이 인용돼 혼동됐다. Q22는 2026-12-11에 A로 확정했다.

### C-11. OSM 확보 기록 정리 (Q2 답변 B 확정 — 대조 결과 추기, 적용 완료)
- 대상: `docs/300-first-release-scope-selection-proposal.md` §58.2 (확보 주장) 및 §44·§48 (실패 기록)
- 내용: Q2 답변 B에 따라, 원천 JSON·manifest의 hash·bytes 대조를 2026-12-11에 실제 수행하고 그 결과를 §58.2에 추기했다. **대조 결과: 기록 간 일치이나, 판정은 "조건부 일치 / 독립 검증 불가"이다.** 원본 XML bytes 6,933,233·SHA256 a561c95d…8103·node 344·way 68·건물 9개가 원천 JSON·manifest·§58.2 주장과 모두 일치하고, 원천 JSON 파일 자체(73,486 bytes, SHA256 11a03c7b…)도 manifest와 일치하며, counts도 `objects` 배열 실측과 일치한다. 그러나 실제 원본 XML 파일이 저장소에 없어(저장소 전체에 `.xml`/`.osm`/`.pbf` 파일 0건) XML 자체의 해시를 직접 재계산할 수 없으므로, **B01/B02 충족을 확정할 수는 없다.** 원본 XML(또는 보관 위치·파일명) 제시가 최종 충족 판정의 조건이다. 실패 기록은 21:57 KST 성공 취득 이전의 시도이며, §58.2가 명시하듯 이전의 "원본 bytes 0"은 이번 판본의 상태가 아니다. 다만 baseline §12는 §58.2 이후에도 미확보 문구를 그대로 두고 있다.
- 현 상태: 같은 문서에 확보 주장과 실패 기록이 공존해 B01/B02 판정이 불가했다. 대조 결과를 §58.2에 추기해 조건부 판정을 명시했다.

## (4) Q13 ART-B 확정에 따른 규격 재검토 (결정 완료, 적용 완료)

### C-12. 도트 제작 규격 재검토 (Q13 답변 B 확정 — 적용 완료)
- 대상: `docs/269-r11-design-direction-comparison-and-evaluation-plan.md` §5, `docs/292-current-design-system.md` V07
- **결정: (a) 규격 완화를 택한다.** 다만 완화할 대상은 동결된 제작 규격이 아니라 그 전제이다. 24~32색은 제작 규격이 아니라 **생성 프롬프트 목표**였다(267 §4.2). 292 V07·V26·270 §5.2 모두 팔레트·네이티브 격자를 "선정 후 표본 단계에서 정할 것"으로 미뤄 두었으므로, 완화는 기존 결정을 뒤집는 것이 아니라 미결이던 규격을 제자리에서 정하는 것이다. **60,301 고유 RGB는 VD04 생성 비교 PNG(1254×1254, 양자화 없음)의 이력 측정값으로만 남긴다.** ART-B 제작 규격은 네이티브 격자·자산별 팔레트 상한 등 실제 제작 표본(V26)에서 정할 생산 규격으로 교체한다. 생성 PNG를 제작 자산으로 쓰지 않는다.
- 기각: (b) 제작물 조정(60,301→24~32색 양자화)은 ART-B의 핵심 인상(강한 피부 대비·각진 명암)을 직접 훼손하고 재작업량도 미측정이라 기각. (c) 적용 범위 제한은 Q13 B의 "기본으로 확정"과 모순되고, 화면별 화풍 혼합이 동일 인물·장소의 identity 일관성을 깨뜨려 기각.
- 후속 과제: V26에서 ART-B 생산 표본으로 네이티브 격자·자산별 팔레트 상한을 정하고, 그때까지 생성 PNG를 제작 자산으로 쓰지 않는다.
- 현 상태: ART-B는 "제작용 스프라이트 규격 미달"로 기록돼 있었으나 사용자가 ART-B를 확정했다(사용자 승인 사항). 269 §5.3과 292 V07에 위 결정을 추기해 충돌을 해소했다.
- 위험: 완화 자체는 품질 기준을 낮추는 것이므로, 대체 규격(자산별 팔레트 상한·네이티브 격자)을 V26 표본 단계에서 반드시 정해야 한다.

## 적용 순서 — 전부 적용 완료 (2026-12-11)

1. (1)의 C-01~C-04를 적용했다 (오타·링크·주석, 위험 낮음). **적용 완료.**
2. 결정 문항 답변 반영: Q1·Q2·Q16 답변 확정으로 (3)의 C-08·C-09·C-11을 적용했다. C-11은 hash·bytes 대조를 먼저 수행한 뒤 그 결과를 추기했다. **적용 완료.**
3. Q22·Q23 답변(Q22 A, Q23 A — 사용자의 2026-12-11 "모두 처리" 지시에 따라 추천안 적용)에 따라 (2)의 C-05~C-07과 (3)의 C-10을 적용했다. **적용 완료.**
4. (4)의 C-12(도트 제작 규격 재검토)를 진행했다 — (a) 규격 완화로 결정했다. **적용 완료.**
5. 적용 뒤 감사 스크립트 4종을 재실행했다 (재실행 명령은 DEV-KICKOFF.md §5 참조; 2026-12-11 재실행 결과는 DEV-KICKOFF.md §4.1 참조). **재실행 완료 — 결과는 아래 "감사 재실행 결과" 참조.**

## 감사 재실행 결과 (2026-12-11, 변경 적용 후)

변경 적용 뒤 감사 4종을 재실행했다(로컬 클론, /tmp/survive-audit-venv jsonschema 4.26.0 + referencing, Python 3.12.3, SQLite 3.45.1).

- **저장 감사: 128/128 통과 (exit 0).** 개명과 무관해 그대로 통과한다.
- **무결성 감사: 11/11 통과 (exit 0).** 개명과 무관해 그대로 통과한다.
- **명령 감사: 197/197 통과 (exit 0).** 개명 직후에는 Python 검사만 165 통과로 이름 검증 32건이 미실행(not_run)이었고, 한때 164/165로 실패한 적도 있다(`action_schema_exact_sha` — 스키마 $id를 `survive.invalid`로 개명(C-06)해 파일 바이트가 바뀌었고, 계약에 기록된 스키마 sha256과 달라졌기 때문). 계약의 기록 sha를 새 파일 바이트에 맞게 갱신하고, Electron 45.6.1 이름 런타임으로 이름 grapheme 검증을 실행해 197/197 전부 통과했다(DEV-KICKOFF.md §4.1 참조).
- **통합 감사: 152/152 통과 (exit 0).** 개명 직후에는 135/152로 실패했었다(실패 17건 전부 승인된 변경의 당연한 결과인 stale pin). 새 기준선으로 pin을 다시 결속했다: `current_pin` 등 개명·수정된 파일의 새 해시·바이트·gitBlob 값을 readiness review 장부(docs/research-data/product-design-readiness-review-v1-2026-12-09.json)의 sourcePins에 반영했고, 통합 감사 스크립트 안의 옛 bundleId(`app.servive.game`)를 `app.survive.game`으로 고쳤으며, `no_implementation_or_existing_package_mutation` 가드는 승인된 변경(패키지명 개명 C-02 + playwright devDependency 추가)만 허용하도록 갱신했다. 과거 장부 JSON의 승인 플래그는 수정하지 않았다. 새 기준선 결속의 자세한 경위는 DEV-KICKOFF.md §4.4 참조.

## 적용하지 않은 것 (의도적으로 제외)

- 제품 구현 코드 작성 없음. 에셋 제작 착수 없음.
- 첫 출시 범위(WAR-KR-01) 변경 없음. 공개 출시 보류 변경 없음.
- 이슈 #19·#2의 종료(닫기) 없음 — 착수 승인 이슈는 사용자가 답한 뒤에 별도로 처리한다.
- 장부 JSON의 `approved`/`developmentAuthorized` 플래그 변경 없음 — 사용자 승인 뒤에 별도로 갱신한다.
- 300 §31의 28목적 수치 자체를 26으로 고치지 않았다 — §31은 선정안 초안의 이력이므로, 주석(C-04)으로 정정 관계를 명시하는 쪽을 택했다.

---
*작성: 2026-12-11, 코디네이터 종합. 최종본 업데이트: 사용자 결정 23개(Q1~Q23) 전부 반영(Q22·Q23은 사용자의 2026-12-11 "모두 처리" 지시에 따라 추천안 적용), 정식 명칭 'Til When? 기록, C-01~C-12 전부 적용 완료, 감사 4종 재실행 결과 반영. 각 변경의 근거는 DEV-KICKOFF.md §6.3과 각 담당 보고서를 참조한다.*
