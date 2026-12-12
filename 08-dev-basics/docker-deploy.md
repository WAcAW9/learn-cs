---
title: Docker와 배포 기초
description: 어디서나 같은 환경으로 실행하게 해주는 컨테이너와 Docker의 이미지·컨테이너·Dockerfile, docker compose, CI/CD 파이프라인과 배포 방식을 정리해요.
updated: 2026-12-12
tags: [docker, 배포, 실무]
---

## 문제: "내 컴퓨터에선 되는데요?"

개발자 PC, 동료 PC, 테스트 서버, 운영 서버마다 **OS 버전, 설치된 라이브러리, 설정**이 달라서 같은 코드가 다르게 동작해요.

## 해결: 컨테이너

**컨테이너**는 앱 + 실행에 필요한 모든 것(런타임, 라이브러리, 설정)을 **하나로 포장**해서 어디서나 똑같이 실행되게 해요. 이름 그대로 **화물 컨테이너**처럼 규격화된 상자예요.

| | 가상 머신 (VM) | 컨테이너 |
|---|---|---|
| 구조 | 하드웨어를 흉내 내고 **OS 전체**를 따로 설치 | **호스트 OS 커널을 공유**, 앱 환경만 격리 |
| 크기 | GB 단위 | MB 단위 |
| 시작 | 수십 초~분 | **1초 안팎** |
| 격리 | 강함 | 프로세스 수준 (충분히 강함) |

```text
VM                               컨테이너
┌─────┐┌─────┐                  ┌─────┐┌─────┐┌─────┐
│ 앱A ││ 앱B │                  │ 앱A ││ 앱B ││ 앱C │
│ OS  ││ OS  │                  └─────┘└─────┘└─────┘
└─────┘└─────┘                  ┌─────────────────────┐
┌─────────────┐                 │ 컨테이너 런타임(Docker)│
│ 하이퍼바이저  │                 └─────────────────────┘
└─────────────┘                  호스트 OS (리눅스 커널)
 호스트 OS
```

> [!NOTE]
> 컨테이너는 운영체제의 **프로세스 격리 기능**(리눅스의 namespace, cgroup)으로 만들어요. → [프로세스와 스레드](../../04-os/process-thread/)

## Docker의 세 가지 개념

| 개념 | 의미 | 비유 |
|---|---|---|
| **Dockerfile** | 이미지를 만드는 **설계도** | 레시피 |
| **이미지 (Image)** | 실행 환경을 굳힌 **템플릿** (읽기 전용) | 밀키트 |
| **컨테이너** | 이미지를 **실행한 것** | 조리된 요리 |

## Dockerfile 예 (Kotlin 서버)

```dockerfile
# 1단계: 빌드
FROM gradle:8-jdk21 AS build
WORKDIR /app
COPY . .
RUN gradle installDist --no-daemon

# 2단계: 실행 (빌드 도구 없이 가볍게)
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/build/install/server /app
EXPOSE 8080
CMD ["/app/bin/server"]
```

```bash
docker build -t memo-server:1.0 .        # 이미지 만들기
docker run -d -p 8080:8080 \
  -e DB_URL=postgres://... memo-server:1.0   # 실행 (PC 8080 → 컨테이너 8080)
docker ps                                # 실행 중인 컨테이너
docker logs -f <id>                      # 로그
docker stop <id>
```

> [!TIP]
> **멀티 스테이지 빌드**(위의 2단계)로 실행 이미지에는 결과물만 넣으면 이미지가 훨씬 작아지고 보안에도 좋아요. 비밀 값은 이미지에 넣지 말고 **`-e` 환경 변수**나 비밀 관리 도구로 주입하세요.

## docker compose: 여러 컨테이너 한 번에

서버 + DB + 캐시를 한 파일로 정의해요. 로컬 개발 환경을 **명령어 하나**로 띄울 수 있어요.

```yaml
# compose.yaml
services:
  api:
    build: .
    ports: ["8080:8080"]
    environment:
      DB_URL: postgres://app:secret@db:5432/memo
    depends_on: [db]
  db:
    image: postgres:17
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: secret
      POSTGRES_DB: memo
    volumes: ["dbdata:/var/lib/postgresql/data"]   # 컨테이너가 지워져도 데이터 유지
volumes:
  dbdata:
```

```bash
docker compose up -d     # 전부 실행
docker compose down      # 전부 정지
```

## CI/CD

| 용어 | 의미 |
|---|---|
| **CI** (지속적 통합) | 푸시할 때마다 **자동으로 빌드·테스트** |
| **CD** (지속적 배포·전달) | 통과하면 **자동으로 배포**(또는 배포 준비) |

```yaml
# .github/workflows/android.yml (GitHub Actions 예)
name: Android CI
on: [push, pull_request]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with: { distribution: temurin, java-version: "21" }
      - run: ./gradlew testDebugUnitTest assembleDebug
```

> [!NOTE]
> 모바일 앱도 CI/CD를 써요: PR마다 테스트, `main`에 병합되면 **서명된 AAB/IPA 빌드 → 스토어 내부 테스트 트랙에 업로드**(fastlane, Gradle Play Publisher 등). 서명 키는 **CI Secrets**에 보관해요.

## 배포 방식

| 방식 | 설명 | 장점 |
|---|---|---|
| 한 번에 교체 | 옛 버전 끄고 새 버전 켜기 | 단순, 잠깐 중단 |
| **롤링** | 서버를 하나씩 교체 | 중단 없음 |
| **블루-그린** | 새 환경(그린)을 다 띄우고 트래픽을 한 번에 전환 | **즉시 되돌리기** |
| **카나리** | 일부 사용자(5%)에게만 먼저 | 문제를 작게 발견 (앱의 **단계적 출시**와 같은 생각) |

규모가 커지면 컨테이너 여러 개를 자동으로 배치·재시작·확장해 주는 **Kubernetes** 같은 오케스트레이션 도구를 써요.

## 정리

- 컨테이너 = **앱 + 실행 환경을 포장**, VM보다 가볍고 빠름.
- **Dockerfile → 이미지 → 컨테이너**, 여러 개는 **docker compose**.
- **CI**(자동 빌드·테스트) + **CD**(자동 배포), 배포는 **롤링·블루-그린·카나리**.
