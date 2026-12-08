# 데스크톱 실행·저장·배포 인수의 공식 근거 조사

기준일: **2026-12-09 KST** · 원천 커밋: `27fa847d463fb6b25692e741584e2854d3df78cc`

[구조화 조사 장부](research-data/desktop-runtime-acceptance-research-v1-2026-12-09.json)는 공식 출처 15개, 조사 질문 8개와 실제 제품 인수 사례 24개를 연결한다. 현재 선정 Electron 45.6.1/내장 Node 24.23.0, Windows x64·Apple Silicon macOS 범위를 유지한다. 기존 계약·게임 규칙을 변경하지 않았고 U21/S3 경계를 유지했다. 제품 실행·두 OS 시험·패키지 생성·계정 작업·결제는 모두 0이다.

## 1. 이번 조사에서 구체화한 내용

기존 [301 재검토](301-product-design-readiness-review.md)는 실제 OS·저장·UI 검증을 미실행으로 남겼다. 이번 조사는 그 항목을 실제 입력, 성공·실패 판정, 남겨야 할 증거로 나눴다. API 문서 존재나 과거 Linux의 격리 모듈 검사는 이 인수를 통과시켜 주지 않는다.

| 질문 | 확인한 근거와 적용 |
|---|---|
| 종료·잠금 이벤트가 두 OS에서 같은가 | Electron 이벤트에는 OS 범위가 있다. Windows의 세션 종료와 macOS의 종료·로그인 세션 이벤트를 별개로 관찰한다. |
| 화면이 안 보이면 세계 정지를 판정할 수 있는가 | native focus/minimize/power와 renderer visibility는 다르다. 현재 main→authority 상태·revision과 명시적 재개 규칙을 실제 이벤트에 연결한다. |
| 저장 동기화 성공이면 정전 안전성이 보장되는가 | 장치·OS 동기화와 파일 이름 보존까지 보편적으로 보장할 수 없다. 실제 기록 일치·성공 ACK 경계·복구 차단을 검사한다. |
| MSIX 설치 수명주기는 같은 결과인가 | 업데이트, Repair, Reset, 제거, 비패키지 잔재는 각각 시험한다. |
| 공증 성공이면 Mac 첫 실행도 성공하는가 | 최종 서명·ticket·공증 로그와 깨끗한 기기의 오프라인 첫 실행 증거가 필요하다. |
| 스키마로 한글 입력·접근성까지 검증되는가 | 조합 중 Enter, 접근성 트리, 키보드 동선, 화면 배율은 실제 UI에서 따로 확인한다. |

## 2. OS 생명주기: 공급되는 이벤트부터 분리한다

[Electron powerMonitor](https://www.electronjs.org/docs/latest/api/power-monitor)는 suspend/resume 및 잠금 이벤트를 제공하지만 `shutdown`은 Linux/macOS, `user-did-*`는 macOS 항목이다. Windows 종료·재시작·로그오프는 [BrowserWindow의 query-session-end/session-end](https://www.electronjs.org/docs/latest/api/browser-window#event-query-session-end-windows) 경로를 확인한다. 후자의 마지막 이벤트를 받은 뒤에는 종료를 막을 수 없다.

이 근거로 DRA02–06은 실제 콜백 순서와 `nativeRevision`, `engineEpoch`, P0/P7, ACK를 함께 기록한다. 같은 상태를 흉내 내어 내부 함수를 호출한 결과와 실제 잠금·절전 결과를 구분한다. 전달 가능한 pause 뒤에는 새 P0가 시작되지 않아야 하며, 진행 중인 한 분은 기존 P7 경계까지 완료될 수 있다. 예고 없는 중단은 복구 절차로 들어간다. wake/focus/unlock은 `canResume`을 갱신할 수 있지만 자동 실행 허가는 아니다.

renderer visibility만을 신뢰하지 않는다. Electron은 macOS의 창 가림, 처음 숨겨진 창, backgroundThrottling 설정에 따른 차이를 설명한다. 실제 native snapshot 초기화·이벤트 연결 코드는 제품 구현 인수에서 확인한다.

## 3. 저장: SQL 성공·로그 동기화·성공 응답을 별도로 관찰한다

현행 저장 계약의 `journal_mode=DELETE`, `synchronous=EXTRA`, 단일 writer와 별도 복구 로그를 유지한다. [SQLite PRAGMA 문서](https://www.sqlite.org/pragma.html#pragma_synchronous)는 EXTRA의 역할과 알 수 없는 PRAGMA의 무시 가능성을 설명한다. 매 실제 open/reopen에서 설정 readback을 기록해야 한다. macOS의 fullfsync 설정·지원 결과도 별도로 남긴다.

[SQLite 손상 원인 문서](https://www.sqlite.org/howtocorrupt.html)와 [backup API 문서](https://www.sqlite.org/backup.html)에 따라, 진행 중 DB의 단순 파일 복사나 hot journal 제거를 복구 방법으로 사용하지 않는다. [Node FileHandle.sync](https://nodejs.org/api/fs.html#filehandlesync)의 완료도 OS·저장장치 구현에 의존한다. 현재 Node 웹 문서는 26.14.0이므로 API 의미 설명에만 사용했고, 선정 24.23.0 실행 근거로 인용하지 않았다.

DRA07–12는 DB receipt, profile/global log의 append/sync, DB anchor, ACK 사이를 나눈다. 정확한 사실을 입증할 수 없으면 원본을 보존하고 blocked/unknown을 유지한다. 같은 효과를 다시 실행하거나 과거 백업의 active 상태를 자동으로 살려 성공을 만들어서는 안 된다. 용량 부족·권한 거부·sync/rename 실패는 게임 안의 사망으로 처리하지 않는다.

프로세스 종료나 VM 중단 결과를 물리 정전 내구성으로 확대하지 않는다. DRA24는 후속 증거의 종류와 일반화 한계를 기록하기 위한 항목이며, 현재 사용자 기기에서 전원 차단 실험을 요구하거나 실행하지 않는다.

## 4. MSIX: Repair와 Reset을 혼동하면 안 된다

Microsoft의 [Repair/Reset 안내](https://learn.microsoft.com/en-us/windows/msix/desktop/managing-your-msix-reset-and-repair)는 Repair의 데이터 보존과 Reset의 영구 삭제를 구분한다. 따라서 게임 내 복구 버튼과 Windows 설정의 Reset을 같은 기능으로 설명하지 않는다. 내부 technical backup도 같은 앱 데이터 안에 있으므로 제거·Reset 뒤 복구를 보장하지 않는다.

[MSIX 실행·파일 가상화 문서](https://learn.microsoft.com/en-us/windows/msix/desktop/desktop-to-uwp-behind-the-scenes)는 앱 유형/manifest 및 새 AppData 파일과 이미 존재하는 실제 파일의 차이를 설명한다. DRA13–15에서는 최종 manifest, PackageFamilyName, 실제 해석된 경로를 보존한다. clean install과 과거 비패키지 개발판 잔재를 분리하고, foreign/비호환 DB가 보이면 기존 보존 차단 규칙이 적용되는지 확인한다. 같은 identity의 호환 업데이트도 실제 저장·최소 receipt·장벽 보존을 확인해야 한다.

## 5. macOS: 공증 ticket과 실제 오프라인 첫 실행을 연결한다

[Apple 공증 절차](https://developer.apple.com/documentation/security/customizing-the-notarization-workflow)는 staple한 ticket으로 네트워크 없이 Gatekeeper 검증 자료를 찾을 수 있음을 설명한다. DRA16은 온라인에서 이미 실행해 cache가 생긴 상태의 성공을 배제하고, 실제 최종 파일·quarantine·깨끗한 사용자/기기·인터넷 차단 조건을 기록한다. 앱과 utility가 실제 선정 entitlement/fuse로 시작되는지까지 확인한다. DRA17은 앱 종료 후 전체 교체, stable data root, 비호환 schema 차단을 다룬다.

[Developer ID](https://developer.apple.com/help/account/certificates/create-developer-id-certificates)와 [개발자 계정 안내](https://developer.apple.com/help/account/basics/about-your-developer-account)를 기준으로, 유료 멤버십 없음·선납 0원과 현재 선택한 Developer ID/공증 배포의 충돌은 남아 있다. 실제 자격·인증서·공증 파일은 없다. 공식 Apple Support 검색 결과에는 미공증 앱의 사용자 수동 예외가 안내되지만 본문 열기는 실패했다. 이를 모든 버전·관리 환경의 실행 보장으로 쓰지 않으며 현재 unsigned 공개 대체 경로는 선정하지 않았다.

## 6. 한글 입력·접근성·디스플레이·성능

[webContents 입력 이벤트](https://www.electronjs.org/docs/latest/api/web-contents#event-before-input-event)는 조합 중 상태와 단축키 차단의 영향을 드러낸다. DRA18은 한글 조합 확정 Enter가 게임 시작으로 중복 해석되지 않는지 확인한다. 최종 이름은 UI에 보인 값과 DTO·저장·ownName이 일치해야 한다.

[Electron 접근성](https://www.electronjs.org/docs/latest/tutorial/accessibility) 기능 활성화만으로 인수를 끝내지 않는다. DRA19는 Narrator/VoiceOver·키보드로 실제 필수 동선을 수행하고, 접근성 트리에도 비공개 이름·세계 정보가 없는지 확인한다. [screen API](https://www.electronjs.org/docs/latest/api/screen)가 구분하는 DIP·물리 픽셀과 text scale은 DRA20에서 별도로 기록한다.

DRA21은 기존 성능 목표·표본 수·분위수 규칙을 그대로 사용한다. 실패를 제외하거나 서로 다른 OS의 평균으로 통과시키지 않는다. 실제 RAM/CPU/GPU 최소 사양은 여전히 측정 전이다. DRA22는 설치 이후 오프라인 플레이를 확인하며, 게임 속 라디오의 통신 상황과 PC 인터넷 연결 상태를 별개로 취급한다. DRA23은 생산 패키지에서 실제 sandbox·fuse·IPC 권한 경계를 확인한다.

## 7. 실행 순서와 현재 완료 범위

1. 승인된 구현이 준비되면 실제 패키지·manifest·identity·버전 증거를 확보한다.
2. DRA01–12와 DRA23으로 시작·정지·저장·권한 경계를 검증한다.
3. DRA13–20으로 각 OS의 설치 수명주기·한글·접근성·디스플레이를 확인한다.
4. DRA21–22에서 실제 성능과 오프라인 동작을 측정한다. DRA24의 물리 내구성 주장은 별도 증거 범위로 관리한다.

**완료한 것은 위 질문의 자료조사와 인수 방법 구체화다. 24개 사례는 모두 `not_run`이다.** 이 문서는 기존 완료 장부의 검증 수를 늘리지 않고, 후속 제품 인수에 필요한 증거를 추가한다. 실제 지원 OS, 서명 자격, 계정, 제작물·권리·등급·출시 절차의 충족을 의미하지 않는다.
