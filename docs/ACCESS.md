# 접근 권한 안내

## GitHub

- 대상 저장소: sh8135/lck_monitor (연결 확인 완료)
- 소스 업로드: GitHub Contents 쓰기 권한 필요 (연결 확인 완료)
- 원본 저장소: tjdgh3228/charon_monitor (현재 GitHub 404, 읽기 권한 또는 소스 제공 필요)

## AWS (배포 전 필요)

1. 사용자 AWS 계정 및 배포 리전 선정 (기본 제안: ap-northeast-2 / 서울)
2. AWS Lightsail 또는 EC2 인스턴스 생성 권한
3. DNS/도메인 설정 권한 (사용자 도메인 보유 시)
4. 비밀 정보 보관 및 로그/백업 설정 권한
5. 추후 RDS/S3/CloudWatch 등 추가 시 해당 최소 권한

**주의:** AWS 루트 계정 암호, 장기 Access Key, Secret Access Key를 채팅이나 GitHub에 공유하지 마세요. 가능하면 IAM Identity Center / 단기 자격 증명과 최소 권한 IAM 역할을 사용하세요. AWS 리소스 생성은 과금이 발생하므로 별도 승인 후 진행합니다.
