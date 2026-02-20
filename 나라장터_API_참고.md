# 나라장터 입찰공고정보서비스 API 참고

> 출처: 조달청 OpenAPI 참고자료 v1.1 (2025.09.28)

## 서비스 기본 정보

| 항목 | 내용 |
|------|------|
| 서비스 ID | `BidPublicInfoService` |
| Base URL | `https://apis.data.go.kr/1230000/ad/BidPublicInfoService` |
| 인증 방식 | 서비스 Key (공공데이터포털 발급) |
| 데이터 형식 | XML, JSON |
| 호출 방식 | REST (GET) |
| 일일 호출 제한 | 1,000건 |
| 데이터 갱신 | 수시 |
| 담당자 | 차도빈 / 조달청 전자조달기획과 / 042-724-7124 |

## 오퍼레이션 목록 (25개)

### 업무별 목록 조회 (4개)

| # | 오퍼레이션 | 설명 |
|---|-----------|------|
| 1 | `getBidPblancListInfoCnstwk` | 공사 조회 |
| 2 | `getBidPblancListInfoServc` | 용역 조회 |
| 3 | `getBidPblancListInfoFrgcpt` | 외자 조회 |
| 4 | `getBidPblancListInfoThng` | 물품 조회 |

### 나라장터 검색조건 조회 (5개)

| # | 오퍼레이션 | 설명 |
|---|-----------|------|
| 11 | `getBidPblancListInfoCnstwkPPSSrch` | 나라장터 검색 - 공사 |
| 12 | `getBidPblancListInfoServcPPSSrch` | 나라장터 검색 - 용역 |
| 13 | `getBidPblancListInfoFrgcptPPSSrch` | 나라장터 검색 - 외자 |
| 14 | `getBidPblancListInfoThngPPSSrch` | 나라장터 검색 - 물품 |
| 22 | `getBidPblancListInfoEtcPPSSrch` | 나라장터 검색 - 기타 |

### 기초금액 조회 (3개)

| # | 오퍼레이션 | 설명 |
|---|-----------|------|
| 5 | `getBidPblancListInfoThngBsisAmount` | 물품 기초금액 |
| 6 | `getBidPblancListInfoCnstwkBsisAmount` | 공사 기초금액 |
| 7 | `getBidPblancListInfoServcBsisAmount` | 용역 기초금액 |

### 변경이력 조회 (3개)

| # | 오퍼레이션 | 설명 |
|---|-----------|------|
| 8 | `getBidPblancListInfoChgHstryThng` | 물품 변경이력 |
| 9 | `getBidPblancListInfoChgHstryCnstwk` | 공사 변경이력 |
| 10 | `getBidPblancListInfoChgHstryServc` | 용역 변경이력 |

### 기타 조회 (10개)

| # | 오퍼레이션 | 설명 |
|---|-----------|------|
| 15 | `getBidPblancListInfoLicenseLimit` | 면허제한정보 |
| 16 | `getBidPblancListInfoPrtcptPsblRgn` | 참가가능지역정보 |
| 17 | `getBidPblancListInfoThngPurchsObjPrdct` | 물품 구매대상물품 |
| 18 | `getBidPblancListInfoServcPurchsObjPrdct` | 용역 구매대상물품 |
| 19 | `getBidPblancListInfoFrgcptPurchsObjPrdct` | 외자 구매대상물품 |
| 20 | `getBidPblancListInfoEorderAtchFileInfo` | e발주 첨부파일정보 |
| 21 | `getBidPblancListInfoEtc` | 기타공고 |
| 23 | `getBidPblancListPPIFnlRfpIssAtchFileInfo` | 혁신장터 첨부파일정보 |
| 24 | `getBidPblancListBidPrceCalclAInfo` | 입찰가격산식A정보 |
| 25 | `getBidPblancListEvaluationIndstrytyMfrcInfo` | 평가대상 주력분야 |

---

## 공통 요청 파라미터

| 파라미터 | 국문 | 크기 | 필수 | 샘플 | 설명 |
|----------|------|------|------|------|------|
| `ServiceKey` | 서비스키 | 400 | O | - | 공공데이터포털 인증키 |
| `numOfRows` | 한 페이지 결과 수 | 4 | O | `10` | 한 페이지 결과 수 |
| `pageNo` | 페이지 번호 | 4 | O | `1` | 페이지 번호 |
| `type` | 타입 | 4 | - | `json` | `json` 지정 시 JSON 응답 |
| `inqryDiv` | 조회구분 | 1 | O | `1` | 1:등록일시, 2:입찰공고번호, 3:변경일시 |
| `inqryBgnDt` | 조회시작일시 | 12 | - | `202507010000` | `YYYYMMDDHHMM` (조회구분 1,3 필수) |
| `inqryEndDt` | 조회종료일시 | 12 | - | `202507012359` | `YYYYMMDDHHMM` (조회구분 1,3 필수) |
| `bidNtceNo` | 입찰공고번호 | 40 | - | `R25BK00932003` | 조회구분 2 선택 시 필수 |

### 나라장터 검색(PPSSrch) 추가 파라미터

| 파라미터 | 국문 | 설명 |
|----------|------|------|
| `bidNtceNm` | 입찰공고명 | 키워드 검색 |

---

## 공통 응답 필드

### 헤더

| 필드 | 국문 | 샘플 | 설명 |
|------|------|------|------|
| `resultCode` | 결과코드 | `00` | 성공: `00` |
| `resultMsg` | 결과메세지 | `정상` | 결과 메시지 |
| `numOfRows` | 한 페이지 결과 수 | `10` | |
| `pageNo` | 페이지 번호 | `1` | |
| `totalCount` | 전체 결과 수 | `1` | |

### 입찰공고 주요 응답 필드

| 필드 | 국문 | 크기 | 설명 |
|------|------|------|------|
| `bidNtceNo` | 입찰공고번호 | 40 | R+년도(2)+단계구분(2)+순번(8) |
| `bidNtceOrd` | 입찰공고차수 | 3 | 재공고/재입찰 시 증가 |
| `reNtceYn` | 재공고여부 | 1 | Y/N |
| `rgstTyNm` | 등록유형명 | 100 | 조달청/나라장터 자체/기타 |
| `ntceKindNm` | 공고종류명 | 100 | 등록공고, 변경공고, 취소공고, 재공고 |
| `intrbidYn` | 국제입찰여부 | 1 | Y/N |
| `bidNtceDt` | 입찰공고일시 | 19 | `YYYY-MM-DD HH:MM:SS` |
| `bidNtceNm` | 입찰공고명 | 1000 | 공사명/사업명 |
| `ntceInsttCd` | 공고기관코드 | 7 | |
| `ntceInsttNm` | 공고기관명 | 400 | |
| `dminsttCd` | 수요기관코드 | 7 | |
| `dminsttNm` | 수요기관명 | 400 | |
| `bidMethdNm` | 입찰방식명 | 500 | 전자입찰, 직찰 등 |
| `cntrctCnclsMthdNm` | 계약체결방법명 | 500 | |
| `ntceInsttOfclNm` | 공고기관담당자명 | 35 | |
| `ntceInsttOfclTelNo` | 공고기관담당자전화번호 | 25 | |
| `bidQlfctRgstDt` | 입찰참가자격등록마감일시 | 19 | |
| `bidBeginDt` | 입찰개시일시 | 19 | |
| `bidClseDt` | 입찰마감일시 | 19 | |
| `opengDt` | 개찰일시 | 19 | |
| `ntceSpecDocUrl1` | 공고규격서URL1 | 800 | |
| `bidNtceDtlUrl` | 입찰공고상세URL | 800 | 나라장터 상세페이지 |
| `presmptPrce` | 추정가격 | 20 | |
| `asignBdgtAmt` | 배정예산액 | 20 | |
| `cntrctMthdNm` | 계약방법명 | 100 | |
| `sucsfbidMthdNm` | 낙찰방법명 | 100 | |
| `sucsfbidMthdCd` | 낙찰방법코드 | 9 | 한글1자리+숫자6자리 |
| `indstrytyCd` | 업종코드 | 4 | |
| `prtcptLmtRgnCd` | 참가제한지역코드 | - | |
| `prtcptLmtRgnNm` | 참가제한지역명 | - | |
| `refNo` | 참조번호 | 105 | 자체 전자조달시스템 공고번호 |

### v1.1 추가 필드 (2025.09.28)

| 필드 | 국문 | 대상 오퍼레이션 |
|------|------|----------------|
| `smkpAmt` | 표준시장단가금액 | 공사기초금액, 입찰가격산식A |
| `smkpAmtYn` | 표준시장단가금액A적용여부 | 공사기초금액, 입찰가격산식A |
| `techAbltEvlRt` | 기술능력평가비율 | 용역, 외자, 물품 + PPSSrch |
| `bidPrceEvlRt` | 입찰가격평가비율 | 용역, 외자, 물품 + PPSSrch |

---

## 입찰공고번호 체계 (차세대 나라장터)

```
R + 년도(2) + 단계구분(2) + 순번(8) = 총 13자리

단계구분:
  BK = 입찰
  TA = 계약
  DD = 발주계획
  BD = 사전규격

예: R25BK00932003
```

---

## 호출 예시

```
GET https://apis.data.go.kr/1230000/ad/BidPublicInfoService/getBidPblancListInfoServc
  ?ServiceKey={인증키}
  &numOfRows=10
  &pageNo=1
  &type=json
  &inqryDiv=1
  &inqryBgnDt=202502010000
  &inqryEndDt=202502192359
```

## API 사용량 확인

- 공공데이터포털은 사용량 조회 API를 제공하지 않음
- [data.go.kr](https://www.data.go.kr) 로그인 > 마이페이지 > 활용현황에서 확인
- 일일 1,000건 제한, 초과 시 호출 차단
