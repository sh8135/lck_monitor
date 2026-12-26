# LCK Monitor

LCK 경기·팀·선수 데이터를 기록하고 가공·분석하는 독립적인 웹 플랫폼입니다.

> 개발 초기 단계. 이 저장소는 charon_monitor와 분리되어 있으며, 기존 서비스의 팀 기록 관련 로직만 검토 후 선택적으로 이식합니다.

## 목표

- LCK 시즌·스플릿·팀·선수·경기·세트 단위 기록 관리
- 경기 결과와 밴픽, 패치, 진영, 오브젝트 정보의 통합 분석
- 데이터 출처·수집 시점·검증 상태 추적
- 자동 수집 + 관리자 수동 보정 및 재처리 지원
- 모바일/데스크톱 반응형 분석 대시보드

## 초기 기술 방향 (제안)

- Frontend: Next.js + TypeScript + Tailwind CSS
- API: Next.js Route Handlers에서 시작하여 필요 시 별도 서비스로 분리
- Database: PostgreSQL + Prisma
- 데이터 수집: 별도 Python ETL 작업 (라이선스 및 데이터 사용 조건 검증 후 연결)
- 시각화: Recharts
- 서버: AWS (초기에는 Lightsail + Docker Compose, 규모에 따라 ECS/RDS 전환 검토)

AWS 비용이 발생하는 인프라 생성/배포는 별도 설정과 승인 후 진행합니다. AWS 액세스 키·비밀 키를 저장소에 커밋하지 마세요.

## 초기 페이지

| 경로 | 내용 |
| --- | --- |
| / | LCK 현황 대시보드 |
| /matches | 경기 일정 및 결과 |
| /teams | 팀 목록과 팀별 기록 |
| /players | 선수 목록과 선수별 기록 |
| /draft | 밴픽/챔피언 통계 |
| /analytics | 비교·고급 분석 |
| /archive | 시즌별 기록 |
| /admin | 데이터 수집·관리 (인증 필수) |

## 데이터 모델 초안

- season, tournament, team, player, roster_membership
- match, game, game_participant, draft_action, objective_event
- source_import, source_record, admin_audit_log

같은 팀/선수가 이름을 바꾸거나 이적해도 과거 전적이 보존되도록 내부 식별자와 표시명을 분리합니다. 경기와 세트 데이터를 구분하고, 분석값은 원천 통계와 별도로 계산합니다.

## 개발 순서

1. 기존 charon_monitor 코드 접근·분석 후 팀 기록 관련 로직 재사용 가능성 평가
2. 디자인 시스템 및 신규 대시보드 구축
3. 스키마·관리자 입력 시스템 구축
4. 경기/팀/선수 상세 페이지 연결
5. 데이터 수집과 검증 파이프라인
6. 밴픽/비교/메타 분석
7. AWS 배포 및 운영 자동화

세부 설계는 [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), 접근 권한은 [docs/ACCESS.md](docs/ACCESS.md)를 참고하세요.

## 프론트엔드 1차 구현

- 기존 Next.js + TypeScript 프로젝트 유지. API나 서버 인프라와 분리된 정적 렌더링 가능한 UI입니다.
- 대시보드 `/`, 경기 일정 `/matches`, 리그 기록 `/league` 구현. 다른 메뉴는 (공사중) 상태.
- 경기 일정은 팀·상태·주차 필터, 월별 달력, 세트 상세를 제공합니다. 리그 기록은 누적 기준, 정렬, 상대 전적을 제공합니다.
- **UI 데모 데이터입니다.** 실제 경기 결과·종료 시각·진행 일정·공식 메타 통계가 아닙니다. 경기 데이터와 파생 통계는 `lib/league-data.ts`에 모아 두었으며 메타 목록은 별도 예시값입니다. 팀 배지는 공식 로고 대신 텍스트 배지를 사용합니다.

### 실행 및 검증

Node.js 22 이상이 필요합니다.

```bash
npm ci
npm run dev
npm test
npm run build
npm start
```

AWS에서 Docker 컨테이너로 실행하려면 기존 `docker-compose.yml`을 이용할 수 있습니다. 기본 바인딩은 127.0.0.1:3000이며 외부 공개 시 TLS 역방향 프록시 설정이 필요합니다.

```bash
docker compose up -d --build
```

Cloudflare 등 정적 호스팅으로 이전하려면 `npm run build:static`을 사용하고 출력 디렉터리 `out/`을 배포합니다. 정적 모드에는 API Route, 서버 세션, 데이터베이스 연결을 추가하지 않습니다. 추후 API 연결 시 프론트엔드 화면과 데이터 공급자를 분리해 유지합니다.

### 프론트엔드 2차 개선 (2026-12-26)

- 3개 주요 페이지의 다크 퍼플 시안에 맞추어 대시보드 KPI, 분석 패널, 최근 경기 카드 및 모바일 주 메뉴를 재구성했습니다.
- 경기 일정은 달력과 목록을 함께 보거나 목록만 볼 수 있으며, 경기 결과 숨김은 대시보드와 경기 일정에서 동일한 기기 설정을 공유합니다. 순위와 리그 통계는 숨기지 않습니다.
- 리그 기록의 종합 순위, 상대 전적, 진영별 기록, 주차별 기록, 순위 변동 탭은 모두 동일한 데모 경기 데이터로 계산됩니다.
- 실제 데이터 연동, 공식 팀 로고와 챔피언 이미지, 라이브 경기·밴픽 및 나머지 분석 메뉴는 아직 개발 범위에 포함되지 않습니다.
