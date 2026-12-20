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
