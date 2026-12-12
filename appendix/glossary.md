---
title: 용어 사전
description: CS 노트에 나오는 주요 용어를 가나다, 알파벳 순으로 한두 줄씩 짧게 풀이하고 관련 페이지를 연결했다.
updated: 2026-12-12
tags: [cs, 용어]
---

모르는 용어가 나오면 `Ctrl + F`(또는 사이트 검색 `/`)로 찾아보자.

## 가 ~ 하

| 용어 | 뜻 | 관련 |
|---|---|---|
| 가상 메모리 | 각 프로세스에 독립된 큰 주소 공간을 주고 필요한 부분만 RAM에 두는 기술 | [가상 메모리](../../04-os/virtual-memory/) |
| 결과적 일관성 | 지금은 달라도 결국 같아지는 일관성 모델 | [NoSQL](../../06-database/nosql/) |
| 경쟁 상태 | 여러 스레드가 공유 데이터를 동시에 바꿔 결과가 달라지는 문제 | [동기화](../../04-os/synchronization/) |
| 교착 상태 (데드락) | 서로가 가진 자원을 기다리며 영원히 멈춘 상태 | [교착 상태](../../04-os/deadlock/) |
| 기아 (Starvation) | 계속 밀려서 영원히 차례가 오지 않는 상태 | [스케줄링](../../04-os/scheduling/) |
| 기본키 (PK) | 테이블에서 각 행을 유일하게 구분하는 열 | [관계형 DB](../../06-database/relational-db/) |
| 다형성 | 같은 호출이 객체에 따라 다르게 동작하는 성질 | [객체지향](../../07-software-design/oop/) |
| 동적 계획법 (DP) | 작은 문제의 답을 저장해 재사용하는 풀이법 | [DP](../../03-algorithms/dynamic-programming/) |
| 라우터 | IP 주소를 보고 패킷을 다음 네트워크로 전달하는 장비 | [IP](../../05-network/ip-subnet/) |
| 레지스터 | CPU 안의 아주 작고 빠른 저장 공간 | [CPU](../../01-computer-architecture/cpu/) |
| 멱등성 | 같은 요청을 여러 번 보내도 결과가 같은 성질 | [HTTP](../../05-network/http/) |
| 문맥 교환 | 실행 대상을 바꿀 때 상태를 저장, 복원하는 과정 | [프로세스](../../04-os/process-thread/) |
| 뮤텍스 | 한 번에 하나만 임계 구역에 들어가게 하는 락 | [동기화](../../04-os/synchronization/) |
| 반정규화 | 읽기 성능을 위해 일부러 중복을 허용하는 것 | [정규화](../../06-database/normalization/) |
| 버퍼 | 데이터를 모아 두었다가 한꺼번에 처리하는 임시 공간 | [시스템 콜](../../04-os/os-system-call/) |
| 부동소수점 | 실수를 지수, 가수로 나눠 저장하는 방식 (IEEE 754) | [데이터 표현](../../01-computer-architecture/data-representation/) |
| 빅오 (Big-O) | 입력 크기에 따른 증가율을 나타내는 표기 | [복잡도](../../03-algorithms/complexity/) |
| 서브넷 | 큰 네트워크를 나눈 작은 네트워크 | [IP](../../05-network/ip-subnet/) |
| 세마포어 | 최대 N개까지 동시에 들어가게 하는 동기화 도구 | [동기화](../../04-os/synchronization/) |
| 세션 | 서버가 로그인 상태 등을 저장해 두는 방식 | [쿠키, 세션, JWT](../../05-network/cookie-session-jwt/) |
| 스래싱 | 메모리 부족으로 페이지 교체만 하느라 일을 못 하는 상태 | [가상 메모리](../../04-os/virtual-memory/) |
| 시스템 콜 | 앱이 운영체제 커널에 일을 부탁하는 창구 | [시스템 콜](../../04-os/os-system-call/) |
| 안정 정렬 | 값이 같은 원소의 원래 순서가 유지되는 정렬 | [정렬](../../03-algorithms/sorting/) |
| 외래키 (FK) | 다른 테이블의 기본키를 가리키는 열 | [관계형 DB](../../06-database/relational-db/) |
| 인덱스 | DB 검색을 빠르게 하는 찾아보기 구조 (B+Tree) | [인덱스](../../06-database/db-index/) |
| 인터럽트 | CPU에게 급한 일을 알리는 신호 | [인터럽트](../../01-computer-architecture/interrupt/) |
| 임계 구역 | 공유 데이터를 다뤄서 한 번에 하나만 실행해야 하는 코드 | [동기화](../../04-os/synchronization/) |
| 정규화 | 중복을 없애도록 테이블을 나누는 과정 | [정규화](../../06-database/normalization/) |
| 지역성 | 최근, 근처 데이터를 곧 다시 쓰는 경향 | [캐시](../../01-computer-architecture/memory-cache/) |
| 캐시 | 자주 쓰는 데이터를 빠른 곳에 복사해 두는 것 | [캐시](../../01-computer-architecture/memory-cache/) |
| 캡슐화 | 데이터를 숨기고 정해진 방법으로만 바꾸게 하는 것 | [객체지향](../../07-software-design/oop/) |
| 커널 | 운영체제의 핵심, 하드웨어를 직접 관리 | [시스템 콜](../../04-os/os-system-call/) |
| 컨테이너 | 앱과 실행 환경을 포장해 어디서나 같게 실행하는 단위 | [Docker](../../08-dev-basics/docker-deploy/) |
| 트랜잭션 | 전부 성공하거나 전부 취소되는 작업 묶음 | [트랜잭션](../../06-database/transaction-acid/) |
| 페이지 폴트 | 접근한 페이지가 RAM에 없어서 생기는 예외 | [가상 메모리](../../04-os/virtual-memory/) |
| 페이징 | 메모리를 고정 크기 조각으로 나눠 관리하는 방식 | [페이징](../../04-os/paging/) |
| 포트 | 한 컴퓨터 안에서 프로그램을 구분하는 번호 | [OSI](../../05-network/osi-tcp-ip/) |
| 프로세스 | 실행 중인 프로그램 (독립된 메모리) | [프로세스](../../04-os/process-thread/) |
| 해시 함수 | 값을 고정 크기 숫자로 바꾸는 함수 | [해시 테이블](../../02-data-structures/hash-table/) |
| 핸드셰이크 | 통신 전에 서로 준비를 확인하는 절차 | [TCP](../../05-network/tcp-udp/), [TLS](../../05-network/https-tls/) |

## A ~ Z

| 용어 | 뜻 | 관련 |
|---|---|---|
| ACID | 트랜잭션의 원자성, 일관성, 격리성, 지속성 | [트랜잭션](../../06-database/transaction-acid/) |
| API | 프로그램끼리 기능을 주고받는 약속 | [REST API](../../05-network/rest-api/) |
| ASCII | 영어, 숫자, 기호 128개 문자 표 | [인코딩](../../08-dev-basics/encoding/) |
| B+Tree | 노드에 키가 많고 리프가 연결된 균형 트리, DB 인덱스 | [트리](../../02-data-structures/tree-bst/) |
| Base64 | 바이너리를 텍스트로 바꾸는 인코딩 (암호화 아님) | [인코딩](../../08-dev-basics/encoding/) |
| BFS / DFS | 너비 우선 / 깊이 우선 탐색 | [DFS와 BFS](../../03-algorithms/dfs-bfs/) |
| CA | 인증서를 보증하는 인증 기관 | [HTTPS](../../05-network/https-tls/) |
| CAP | 분산 시스템에서 일관성, 가용성, 분할 내성 중 둘만 보장 | [NoSQL](../../06-database/nosql/) |
| CDN | 사용자와 가까운 서버에서 콘텐츠를 주는 네트워크 | [URL 입력 시](../../05-network/url-to-page/) |
| CI/CD | 자동 빌드, 테스트 / 자동 배포 | [Docker](../../08-dev-basics/docker-deploy/) |
| CORS | 다른 출처의 응답 읽기를 서버가 허용하는 브라우저 규칙 | [웹 보안](../../08-dev-basics/web-security/) |
| CSRF | 사용자 몰래 요청을 보내게 하는 공격 | [웹 보안](../../08-dev-basics/web-security/) |
| DAG | 방향이 있고 사이클이 없는 그래프 | [그래프](../../02-data-structures/graph/) |
| DNS | 도메인 이름을 IP 주소로 바꾸는 시스템 | [DNS](../../05-network/dns/) |
| FIFO / LIFO | 먼저 들어온 게 먼저 / 나중에 들어온 게 먼저 | [스택과 큐](../../02-data-structures/stack-queue/) |
| HTTP/3 | QUIC(UDP) 위에서 동작하는 HTTP | [TCP와 UDP](../../05-network/tcp-udp/) |
| JWT | 정보를 담고 서명한 토큰 | [쿠키, 세션, JWT](../../05-network/cookie-session-jwt/) |
| LRU | 가장 오래 안 쓴 것부터 버리는 교체 정책 | [가상 메모리](../../04-os/virtual-memory/) |
| MAC 주소 | 네트워크 장치의 물리 주소 | [OSI](../../05-network/osi-tcp-ip/) |
| MVCC | 여러 버전을 두어 읽기와 쓰기가 서로 막지 않게 하는 방식 | [격리 수준](../../06-database/isolation-level/) |
| NAT | 사설 IP를 공인 IP로 바꿔주는 기술 | [IP](../../05-network/ip-subnet/) |
| ORM | 객체와 DB 테이블을 연결해 주는 도구 (Room, JPA) | [SQL](../../06-database/sql/) |
| QUIC | UDP 기반의 빠르고 안전한 전송 프로토콜 | [TCP와 UDP](../../05-network/tcp-udp/) |
| REST | 자원(URL)과 메서드로 API를 설계하는 스타일 | [REST API](../../05-network/rest-api/) |
| RTT | 요청이 갔다가 응답이 돌아오는 왕복 시간 | [TCP와 UDP](../../05-network/tcp-udp/) |
| SOLID | 객체지향 설계 5원칙 | [SOLID](../../07-software-design/solid/) |
| SQL 인젝션 | 입력값으로 SQL을 조작하는 공격 | [웹 보안](../../08-dev-basics/web-security/) |
| TLB | 주소 변환 결과를 담는 CPU 안의 캐시 | [페이징](../../04-os/paging/) |
| TLS | 통신을 암호화하는 프로토콜 (HTTPS의 S) | [HTTPS](../../05-network/https-tls/) |
| TTL | 유효 시간 (DNS 캐시) / 남은 홉 수 (IP 패킷) | [DNS](../../05-network/dns/) |
| UTF-8 | 유니코드를 1~4바이트로 저장하는 인코딩 | [인코딩](../../08-dev-basics/encoding/) |
| WAL | 데이터보다 로그를 먼저 기록해 복구를 보장하는 방식 | [트랜잭션](../../06-database/transaction-acid/) |
| XSS | 악성 스크립트를 다른 사용자 브라우저에서 실행시키는 공격 | [웹 보안](../../08-dev-basics/web-security/) |
