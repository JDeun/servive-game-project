# U198 — 지면·일광·실내외 환경의 상태/잔류 전이 계약

2026-12-03 KST · 기준 main `4d1cb3862a6f6303e6a7052eb9a8bbdedc904805`. [U197 특수 기후189](189-authored-special-climate-profile-study.md), [지역/계절139](139-korean-seasons-and-survival-pressure-contract.md), [U184 물품/기상169](169-compound-civil-weather-and-water-state-study.md), [U185 CSI170](170-compound-state-interaction-contract-and-use-constraint-study.md), [U187 일별 cursor172](172-rolling-weather-calendar-and-worldview-admission-study.md), [P2 선행174](174-p2-data-rights-and-special-climate-priority-gates.md). 일반 기상 알고리즘 비교 종료 유지. **기존 창작 프로필의 보완 연구, 실제 지형/건물/환경 위해·건강·재난 예측 아님.** D24/D26/제품 동결, 기존 15 세계관/16 해금, U197 3 profile 비활성 유지.

## 1. 추가 현실 근거와 자료원 인수

공개 HTML 및 공식 카탈로그 확인 2026-12-03. 자료원별 실제 원본 취득·독립 관측/품질 검증은 수행하지 않았다. 기존 POWER 5변수만으로 적설, 일조, 지면 또는 실내 상태를 추론하지 않는다.

| 출처 | 확인 근거 | 인수 경계 |
|---|---|---|
| [NSIDC](https://nsidc.org/learn/parts-cryosphere/snow/science-snow) | Snow depth and snow-water equivalent are distinct; snow density and thermal effects vary. | public explanatory reference; not a numerical conversion or a bundled data license |
| [ERA5-LAND-HOURLY](https://cds.climate.copernicus.eu/datasets/reanalysis-era5-land?tab=download) | Catalogue includes snow depth, density, water equivalent, snowfall, snowmelt, skin and soil temperatures, soil moisture and radiation. | CC BY catalogue; CDS authentication/terms required; actual raw and license route not admitted; grid not a road or indoor measurement |
| [ERA5-LAND-POINT](https://cds.climate.copernicus.eu/datasets/reanalysis-era5-land-timeseries?tab=overview) | Point time series includes de-accumulated precipitation, solar/thermal radiation, snow depth and snowfall, skin/soil variables; snow density and SWE are not listed in this point form. | CC BY catalogue; login and terms acceptance required, not performed. Use full product for fields absent from point subset; verify units and accumulation conventions. |
| [KMA-RWIS](https://rwis.kma.go.kr/ops/gis/mapRoad.do) | Road surface temperature and condition categories differ from air temperature, rainfall and snow depth. | official description; no raw samples, no nationwide local road inference |
| [KMA-RWIS-API](https://www.data.go.kr/data/15159045/openapi.do) | Official metadata lists 366 highway sites, 14 elements, no fee, no stated use-permission restriction, real-time feed. | metadata only; historic coverage, actual fields/QC/access and package rights unresolved; not all roads |
| [GHCND](https://www.ncei.noaa.gov/products/land-based-station/global-historical-climatology-network-daily) | Station daily records include snowfall and snow depth; availability and period vary by station. | candidate independent observation; verify source flags, dates, units and rights, no acquired new data |
| [POWER-HY](https://power.larc.nasa.gov/docs/methodology/data/sources_hydrology/) | Catalogue includes skin temperature, dewpoint, solar radiation, daily soil moisture/wetness; temporal/community availability differs. | candidate extension only, exact API fields/units and time standard not tested; no borrowing HY units into RE; POWER registry CC BY 4.0, actual release review pending |
| [POWER-RIGHTS](https://registry.opendata.aws/nasa-power/) | POWER registry identifies CC BY 4.0; attribution and package review remain. | metadata only |
| [KASI](https://astro.kasi.re.kr/kor/life/pageView/9) | Date and location based sunrise/sunset and twilight, astronomical geometry not actual light levels. | calculation reference; no file acquisition or distribution approval |
| [NOAA-SOLAR](https://gml.noaa.gov/grad/solcalc/calcdetails.html) | Astronomical calculation with approximate refraction; calculator no longer maintained. | reference only; use independent KASI comparison; no runtime dependency |
| [DOE-HEAT](https://bsesc.energy.gov/energy-basics/heat-flow) | Conduction, convection, radiation and envelope/air leakage affect heat transfer. | explanatory reference; no actual building parameters |
| [ENERGYPLUS](https://bigladdersoftware.com/epx/docs/26-2/engineering-reference/basis-for-the-zone-and-air-system-integration.html) | Zone air heat balance includes surface heat transfer, infiltration, internal loads and system output. | reference to heat-balance structure; no software dependency, no copying model parameters, no actual building calibration |

ERA5-Land full hourly와 point subset을 구분한다. point의 변수 목록에 없는 SWE/밀도/융설을 실제 요청 가능하다고 가정하지 않는다. 시간 구간 누적/비누적 자료, 단위, QC, UTC/KST 경계, source/field별 권리 및 실제 취득 경로를 별도 검사한다. POWER HY parameter metadata는 현재 이전 RE의 5변수와 다른 community/단위일 수 있다. 실제 원본 요청은 다음 검증에서 제한 수행. KMA RWIS는 고속도로 관측 지점이며 그 데이터로 모든 실제 도로·건물의 결빙/안전도를 추정하지 않는다. 국가별 station 자료 및 third-party 권리는 별도.

## 2. 환경 레이어와 시간

고정 세계 history/profile/region → 일별 joint weather reference → 승인된 subdaily interval → 지면/공간/빛의 상태 → P4 행동과 실제 결과 → P5 관측. 같은 기상이어도 지역 셀 및 거처의 조건·잔류 이력과 사용 가능한 설비가 다르다. 일별 합계는 어느 분에 비/눈이 내렸는지, 노면 온도, 햇빛, 실내 상태를 정하지 않는다. `[start,end)` 절대 게임 분 구간과 환경 변경·달력·행동 완료 경계를 사용; 일자료만 있을 때 필요한 구간 변수는 null/미지원. 기존 U187 cursor receipt의 runId/streamId/civilDate 범위 및 P4/P5 원자 저장 인수 요구를 유지. 지역·날짜/일장·고정 역사와 플레이어 선택을 분리. actual effectiveWeather=null.

## 3. 표면 수분·적설·결빙의 잔류

[구조화 계약](research-data/surface-light-indoor-environment-contract-v0.1-2026-12-03.json). 동일 고정 면적/추상 수분량 단위의 장부 후보: snow SWE, surface liquid, surface ice, soil water의 네 pool. 적설 깊이/밀도/피복률, 지표/대기 온도, 지면 재질/배수/차폐, 실제 통행 조건은 독립 필드. 눈 부피를 SWE로 고정 비율 환산하지 않고, 지면 습윤을 토양 수분과 동치 처리하지 않는다.

| 전이 | 입력/출력 |
|---|---|
| 강설/강우 | 외부에서 각각 snow/surface pool에 승인된 양 유입 |
| 융설/해빙 | snow 또는 ice에서 surface liquid로 이전 |
| 결빙 | surface liquid에서 ice로 이전 |
| 침투 | surface liquid에서 soil로 이전 |
| 증발/배수/제설/토양 배수 | 해당 pool에서 명시적 sink/이전 receipt; 실제 다른 셀 전달은 대응 receipt 필요 |

보존식: 종료 pool 합계 = 시작 pool 합계 + 승인 유입 − 승인 유출. 전이량은 **명시적으로 작성된 합성 입력**이며 기온 임계값이나 실제 융설률·제설량을 계산하지 않는다. 전이 이벤트 시각/순서, scope와 source ID, 중복 방지, 입력 누락/초과 출금의 원자 거부. 물량이 남아 있어도 음용 가능 물품이 아니며 실제 물품 lot·품질·접근·사용 조건 별도. 제설은 실제 행위자/장비·비용이 필요한 downstream 결과, 연구에서는 명시 전이 receipt만 사용. 실제 침수량, 빙판 위험, 지면 통행 가능 또는 수질 산출 없음.

## 4. 실내 환경 및 빛

[EnergyPlus heat balance](https://bigladdersoftware.com/epx/docs/26-2/engineering-reference/basis-for-the-zone-and-air-system-integration.html)와 [DOE heat flow](https://bsesc.energy.gov/energy-basics/heat-flow)에서 구조 참고. P2 입력 연구에는 단일 zone 1RC(RC thermal resistance/capacitance) 후보를 비교용으로 둔다. 단순 외기 대비 일정 보정은 축열·지연·이력·설비 변화가 없다. 1RC는 이 차이를 표현한다.

`C dTin/dt = H(Tout - Tin) + Qpassive + Qequipment`. 고정 구간에서 `Teq = Tout + (Qpassive+Qequipment)/H`, `Tin(t)=Teq+(Tin(0)-Teq)*exp(-Ht/C)`. C/H는 시간상수이며 일관된 단위 필요. 구간의 외기/외피/설비가 바뀌면 경계에서 분리. 실제 건물 계수 미승인. 외피/창/문/지붕/침기/열용량/차광, 공간 단위와 열원/냉방/에너지 예약/서비스 검증 필요. 같은 건물명, 실내 태그 또는 전력 availability만으로 결과를 확정하지 않는다. 습기/누수/환기/공기질/응결/조명 별도, 외기 RH를 실내 RH로 쓰지 않음. 열원 사용 안전·건강/인체 효과 산출 없음.

천문 일광 길이, 실제 단파 일사 에너지/flux, 실내/국지 가시 환경, 인공 조명 및 전력 상태를 분리한다. 한국 위치·날짜 일출/일몰/박명은 KASI와 교차검증할 후보; NOAA 계산기는 비유지 상태. 한랭 프로필을 극지 참고자료에서 작성해도 극야를 가져오지 않는다. 핵겨울이라는 이름이나 온도 offset 자체에서 일사 감소를 추론하지 않는다. 실제 일사 변수·창작 대기 감쇠와 지형/공간 차폐를 별도 작성해야 한다. fixture에서는 상대 일광 potential = 명시된 천문 낮 여부 × 작성 sky transmission × 작성 scene transmission만 비교(0..1); lux/시야/태양광 발전량 아님. 인공 조명은 별도 기능/전원/시간/자원; 누락은 null.

## 5. 특수 세계관별 후속 도메인 요구

| 후보 | 지면/공간/빛 상태의 선택 가설 |
|---|---|
| 핵겨울 / 암흑의 겨울 | 적설·얼음 잔류와 일시적 온화한 구간, 외피의 보온/축열, 유한 열원·의복·건조 공간; 같은 기후에서 암흑의 겨울의 전력/통신 별도, 일사/적설 정도는 미정 |
| 고온다습 | 표면 물/토양 수분, 배수·젖음·건조 지연, 차광·환기·냉방과 보관; 침수나 곰팡이 자동 생성 없음 |
| 고온건조 비교 대안 | 표면·토양 수분과 지면 종류, 일사/그늘, 실내 축열과 야간 완화; 자동 사막화, 강수 금지 또는 물 공급 고갈 없음 |
| 일반 기후와 침수·정전·식수 부족 | 외부 사건/서비스/물품의 독립 효과. 강수 종료와 침수·정전·수질·물자 복구 분리 |

기후·표면 변화는 P3~P6에서 실제 물품·공간·이동·행동 결과·관측의 typed binding을 필요로 한다. 같은 효과의 중복 계상 및 다른 domain의 미확인 상태 자동 초기화 금지. 생산경영 확대 없음.

## 6. 격리 실행 결과

[실험](../experiments/u198-environment-state-audit.mjs) · [결과](research-data/surface-light-indoor-environment-results-v0.1-2026-12-03.json). **42/42** 격리 JS 단언. 명시 synthetic 전이 10건, 시작 0, 외부 유입 16, 유출 7, 최종 snow 4/surface 3/ice 1/soil 1 합계 9. 모든 중간 단계 보존, 11개 분할 경계 저장 복원, 동일 receipt 재생/충돌·역순·다른 scope·초과·누락·일별 aggregate의 전이 증거 거부. 같은 적설/융설을 다른 명시 국지 조건(결빙/배수)으로 비교. 실제 전이량/율, 통행/물품/건강은 계산하지 않음.

1RC 합성 비교: 초기 18°C, 외기 −10°C, 4시간, 장치/수동 열입력 0. 작성 시간상수 8h → 6.983°C, 2h → -6.211°C. 시간분할 동일, 변경 외기 경계, 서비스 없는 장치 열입력/미정 계수 거부. 이는 모델 성질 확인이지 특정 주택의 실내 온도 예측이나 권고 수치가 아니다. 빛은 같은 천문 낮에서 감쇠 차이, 야간 별도 조명, 미정 감쇠 null 검증. 새로운 관측 row/실제 game world 0, Node native/CI 미실행. 기존 연구 테스트와 합산하지 않는다.

## 7. 미해결 및 다음 실제 검증

- 고정 기후 후보 수치를 그대로 두고, POWER HY 또는 ERA5-Land 시간자료에서 필요한 변수/단위/권리/동시 관측 검수. 가능한 GHCND 독립 SNOW/SNWD, KMA RWIS 시간자료의 시계열 접근·QC·범위 검수. 인증 필요 경로는 승인 없이 로그인/약관수락하지 않음.
- 보정과 평가 기간 분리. 적설/SWE·강설상·잔류/융설·습윤/결빙 변화와 radiation을 실제 서로 비교 가능한 범위에 한해 평가; grid와 노면을 동일 관측으로 간주하지 않음. 열모델은 검증 가능한 독립 실내 온도/설비/외피 이력 없으면 합성 가설 유지.
- 현 3개 profile의 창작 기후·계절·강수상/일사/시간구간 수치 및 공동 분포, 독립 관측, 전이율 및 국지 초기값은 미승인. 별도 실제 자료를 확보하고 고정 후보를 검수; 일반 기상 알고리즘 최적화 재개하지 않음.

P2-A 독립 관측/KST, P2-B/C 지리 원본·권리, P2-D 환경 검수/승인, P2-E 최종 감사 및 P1 R6 미완료. P3/제품 착수 보류. [장부 v0.42](research-data/p1-research-closure-register-v0.42-2026-12-03.json).
