# LCK Monitor — 아키텍처 초안

## 구성

브라우저 → Next.js UI/API → PostgreSQL (향후 연동)

수집 작업(Python ETL 예정) → 원천 스냅샷 → 정규화/검증 → DB → 통계 집계 → UI

## 주요 원칙

- team, player: 불변 내부 ID, 시즌별 별칭 및 이적 이력 분리
- match와 game(세트)을 별도로 관리
- patch_version, side, tournament, roster를 각 세트와 연결
- 원본(source_record)과 파생(aggregate_metric) 구분
- 출처 URL, 수집 시각, 검증 상태, 재수집 이력 보존
- 실데이터 모드에서 아직 데이터가 없으면 0 또는 '데이터 없음' 표시; 가짜 결과는 표시하지 않음. 현재 UI 개발 모드의 예시 데이터는 전 페이지에서 명시하고 실제 경기 데이터와 분리합니다.
- 관리자 API는 인증/권한 검증 및 변경 감사 로그 구축 전 공개하지 않음
- 크롤링/라이선스 이용 약관 검증 후 데이터 소스 연결

## AWS 전략

초기: 서울 리전 Lightsail Linux 인스턴스에서 Docker로 Next.js 구동; TLS는 역방향 프록시로 종단 처리. PostgreSQL은 운영 전에 암호·백업·접근통제 설계를 완료한 별도 DB로 연결.

확장: ECS Fargate/ALB + RDS PostgreSQL + S3 + CloudWatch + EventBridge 스케줄러. 트래픽과 비용을 보고 단계적으로 이전.

현재 구성은 로컬 실행 가능한 UI 스캐폴드이며 AWS 리소스는 생성하지 않았음.

## 프론트엔드 배포 독립성

현재 세 페이지는 Next.js 정적 사전 렌더링과 클라이언트 상호작용으로 동작합니다. 데이터 원본 및 통계 계산은 `lib/league-data.ts`에 모여 있으며, API 또는 DB 공급자로 교체할 때 화면 컴포넌트 계약을 유지합니다. `npm run build:static`은 `out/` 정적 파일을 생성하므로 AWS 초기 Docker 운영 이후 Cloudflare 정적 호스팅에 배포할 수 있습니다.
