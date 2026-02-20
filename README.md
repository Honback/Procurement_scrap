# 나라장터 입찰공고 검색 시스템

공공조달 입찰공고(행사/이벤트)를 키워드로 검색하는 웹 애플리케이션

## 기술 스택

| 구분 | 기술 | 역할 |
|------|------|------|
| Frontend | React 18 | 검색 UI, 결과 테이블 |
| Backend | Spring Boot 3.2 (Java 17) | 나라장터 API 호출, 데이터 가공 |
| Web Server | Nginx (Alpine) | 정적 파일 서빙, API 리버스 프록시 |
| 컨테이너 | Docker Compose | 가상환경 오케스트레이션 |

## 메모리 사용량

| 컨테이너 | 제한 | 설명 |
|-----------|------|------|
| backend | 400MB | JVM: Xms128m, Xmx256m, SerialGC |
| frontend (nginx) | 64MB | 정적 파일 서빙만 수행 |
| **합계** | **~464MB** | 1GB 이내 |

## 프로젝트 구조

```
.
├── docker-compose.yml              # 컨테이너 오케스트레이션
├── .env                            # API 키 설정 (git 제외 대상)
├── .env.example                    # API 키 설정 예시
│
├── backend/
│   ├── Dockerfile                  # 멀티스테이지 (Maven 빌드 → JRE 실행)
│   ├── pom.xml                     # spring-boot-starter-web 단일 의존성
│   └── src/main/
│       ├── java/com/procurement/
│       │   ├── ProcurementApplication.java     # Spring Boot 진입점
│       │   ├── controller/
│       │   │   └── BidController.java          # REST API 컨트롤러
│       │   └── service/
│       │       └── NaraMarketService.java      # 나라장터 API 호출 서비스
│       └── resources/
│           └── application.yml                 # 서버 설정
│
└── frontend/
    ├── Dockerfile                  # 멀티스테이지 (Node 빌드 → Nginx 서빙)
    ├── nginx.conf                  # Nginx 설정 (SPA 라우팅 + API 프록시)
    ├── package.json
    ├── public/
    │   └── index.html
    └── src/
        ├── index.js
        ├── index.css
        ├── App.js                  # 메인 검색/결과 컴포넌트
        └── App.css                 # 반응형 스타일
```

## 사전 준비: API 키 발급

이 시스템은 [공공데이터포털(data.go.kr)](https://www.data.go.kr) API를 사용합니다.

### 신청 절차

1. [공공데이터포털](https://www.data.go.kr) 회원가입/로그인
2. **[조달청_나라장터 입찰공고정보서비스](https://www.data.go.kr/data/15129394/openapi.do)** 페이지로 이동
3. **"활용신청"** 버튼 클릭하여 API 활용 신청
4. 승인 후 (보통 1시간 이내) **마이페이지 > 활용신청현황**에서 API 키 확인
5. **"인코딩"** 키를 복사하여 `.env` 파일에 입력

> 주의: "디코딩" 키가 아닌 **"인코딩"** 키를 사용해야 합니다.

## 실행 방법

### 1. 환경변수 설정

```bash
cp .env.example .env
```

`.env` 파일을 열어 발급받은 API 키 입력:

```
DATA_GO_KR_API_KEY=발급받은_인코딩_키
```

### 2. Docker 빌드 및 실행

```bash
docker compose up --build
```

백그라운드 실행:

```bash
docker compose up --build -d
```

### 3. 접속

브라우저에서 [http://localhost](http://localhost) 접속

### 4. 종료

```bash
docker compose down
```

## 주요 기능

### 키워드 검색
- 자유 키워드 입력 검색
- 빠른 검색 버튼: 행사, 이벤트, 축제, 행사대행, 행사용역, 페스티벌, 공연, 전시

### 카테고리 선택
- **용역**: 행사대행, 이벤트 기획 등 서비스 발주
- **물품**: 행사 물품 구매 발주
- **공사**: 시설/설치 공사 발주

### 날짜 범위 지정
- 기본값: 최근 30일
- 시작일/종료일 직접 지정 가능

### 결과 테이블
| 표시 항목 | 설명 |
|-----------|------|
| 공고번호 | 입찰 고유번호 |
| 공고명 | 클릭 시 나라장터 상세 페이지 이동 |
| 공고기관 | 공고를 낸 기관 |
| 수요기관 | 실제 발주 기관 |
| 공고일 | 입찰공고 게시일 |
| 마감일 | 입찰 마감일 |
| 추정가격 | 억/만 단위 자동 변환 |

### 페이지네이션
- 20건 단위 페이지 이동

## API 엔드포인트

### Backend REST API

```
GET /api/bids/search
```

| 파라미터 | 기본값 | 설명 |
|----------|--------|------|
| keyword | 행사 | 검색 키워드 |
| category | service | 카테고리 (service/thing/construction) |
| pageNo | 1 | 페이지 번호 |
| numOfRows | 20 | 페이지당 건수 |
| startDate | 30일전 | 조회 시작일 (yyyyMMdd) |
| endDate | 오늘 | 조회 종료일 (yyyyMMdd) |

### 나라장터 API (data.go.kr)

```
Base URL: https://apis.data.go.kr/1230000/ad/BidPublicInfoService
```

| 카테고리 | 엔드포인트 |
|----------|-----------|
| 용역 | /getBidPblancListInfoServc |
| 물품 | /getBidPblancListInfoThng |
| 공사 | /getBidPblancListInfoCnstwk |

## Docker 설정 상세

### 메모리 최적화 (docker-compose.yml)

```yaml
backend:
  mem_limit: 400m
  environment:
    JAVA_OPTS: -Xms128m -Xmx256m -XX:+UseSerialGC -XX:MaxMetaspaceSize=128m

frontend:
  mem_limit: 64m
```

- **SerialGC**: 싱글 스레드 GC로 메모리 오버헤드 최소화
- **MaxMetaspaceSize**: 클래스 메타데이터 메모리 제한
- **Tomcat 스레드**: max-threads=10, min-spare=2로 메모리 절약

### Nginx 설정 (nginx.conf)

- `/` : React SPA 정적 파일 서빙
- `/api/` : Spring Boot 백엔드로 리버스 프록시
- gzip 압축 활성화

## 트러블슈팅

### "서버 연결 실패" 에러
- Docker 컨테이너가 실행 중인지 확인: `docker compose ps`
- 백엔드 로그 확인: `docker logs procurement-backend`

### "API 호출 실패" 에러
- `.env` 파일의 API 키 확인 (인코딩 키 사용)
- API 활용 신청 승인 여부 확인 (data.go.kr 마이페이지)
- API 일일 호출 한도 초과 여부 확인

### 검색 결과 없음
- 날짜 범위를 넓혀서 재검색
- 다른 카테고리(용역/물품/공사)로 시도
- 키워드를 더 일반적인 용어로 변경
