---
title: 이 노트에 대하여
description: 컴퓨터 구조부터 자료구조, 알고리즘, 운영체제, 네트워크, 데이터베이스까지 개발자가 알아야 할 CS 기초를 개념 하나씩 핵심만 정리하는 노트예요.
---

## 목차

| 폴더 | 페이지 |
|---|---|
| `00-시작하기/` | [CS 공부하는 법]({{ '/00-start/how-to-study/' | relative_url }}) · [학습 로드맵]({{ '/00-start/roadmap/' | relative_url }}) |
| `01-컴퓨터-구조/` | [컴퓨터의 구성 요소]({{ '/01-computer-architecture/components/' | relative_url }}) · [데이터 표현 (2진수 · 부동소수점)]({{ '/01-computer-architecture/data-representation/' | relative_url }}) · [CPU의 동작 (명령어 사이클)]({{ '/01-computer-architecture/cpu/' | relative_url }}) · [메모리 계층과 캐시]({{ '/01-computer-architecture/memory-cache/' | relative_url }}) · [인터럽트]({{ '/01-computer-architecture/interrupt/' | relative_url }}) |
| `02-자료구조/` | [배열과 연결 리스트]({{ '/02-data-structures/array-linked-list/' | relative_url }}) · [스택과 큐]({{ '/02-data-structures/stack-queue/' | relative_url }}) · [해시 테이블]({{ '/02-data-structures/hash-table/' | relative_url }}) · [트리와 이진 탐색 트리]({{ '/02-data-structures/tree-bst/' | relative_url }}) · [힙과 우선순위 큐]({{ '/02-data-structures/heap/' | relative_url }}) · [그래프]({{ '/02-data-structures/graph/' | relative_url }}) · [트라이]({{ '/02-data-structures/trie/' | relative_url }}) |
| `03-알고리즘/` | [시간 · 공간 복잡도]({{ '/03-algorithms/complexity/' | relative_url }}) · [정렬]({{ '/03-algorithms/sorting/' | relative_url }}) · [이진 탐색]({{ '/03-algorithms/binary-search/' | relative_url }}) · [DFS와 BFS]({{ '/03-algorithms/dfs-bfs/' | relative_url }}) · [최단 경로]({{ '/03-algorithms/shortest-path/' | relative_url }}) · [동적 계획법]({{ '/03-algorithms/dynamic-programming/' | relative_url }}) · [그리디]({{ '/03-algorithms/greedy/' | relative_url }}) · [투 포인터와 슬라이딩 윈도우]({{ '/03-algorithms/two-pointer-window/' | relative_url }}) |
| `04-운영체제/` | [운영체제의 역할과 시스템 콜]({{ '/04-os/os-system-call/' | relative_url }}) · [프로세스와 스레드]({{ '/04-os/process-thread/' | relative_url }}) · [CPU 스케줄링]({{ '/04-os/scheduling/' | relative_url }}) · [동기화 (뮤텍스 · 세마포어)]({{ '/04-os/synchronization/' | relative_url }}) · [교착 상태]({{ '/04-os/deadlock/' | relative_url }}) · [메모리 관리 (페이징)]({{ '/04-os/paging/' | relative_url }}) · [가상 메모리]({{ '/04-os/virtual-memory/' | relative_url }}) · [파일 시스템]({{ '/04-os/file-system/' | relative_url }}) |
| `05-네트워크/` | [OSI 7계층과 TCP/IP]({{ '/05-network/osi-tcp-ip/' | relative_url }}) · [IP 주소와 서브넷]({{ '/05-network/ip-subnet/' | relative_url }}) · [TCP와 UDP]({{ '/05-network/tcp-udp/' | relative_url }}) · [HTTP 메서드와 상태 코드]({{ '/05-network/http/' | relative_url }}) · [HTTPS와 TLS]({{ '/05-network/https-tls/' | relative_url }}) · [DNS]({{ '/05-network/dns/' | relative_url }}) · [쿠키 · 세션 · JWT]({{ '/05-network/cookie-session-jwt/' | relative_url }}) · [REST API]({{ '/05-network/rest-api/' | relative_url }}) · [브라우저에 URL을 입력하면 생기는 일]({{ '/05-network/url-to-page/' | relative_url }}) |
| `06-데이터베이스/` | [관계형 데이터베이스]({{ '/06-database/relational-db/' | relative_url }}) · [SQL 기초]({{ '/06-database/sql/' | relative_url }}) · [JOIN]({{ '/06-database/join/' | relative_url }}) · [인덱스]({{ '/06-database/db-index/' | relative_url }}) · [트랜잭션과 ACID]({{ '/06-database/transaction-acid/' | relative_url }}) · [격리 수준]({{ '/06-database/isolation-level/' | relative_url }}) · [정규화]({{ '/06-database/normalization/' | relative_url }}) · [NoSQL]({{ '/06-database/nosql/' | relative_url }}) |
| `07-소프트웨어-설계/` | [객체지향 4대 특성]({{ '/07-software-design/oop/' | relative_url }}) · [SOLID 원칙]({{ '/07-software-design/solid/' | relative_url }}) · [디자인 패턴]({{ '/07-software-design/design-patterns/' | relative_url }}) · [함수형 vs 객체지향]({{ '/07-software-design/functional-vs-oop/' | relative_url }}) |
| `08-개발-실무-기초/` | [Git과 브랜치 전략]({{ '/08-dev-basics/git-branch/' | relative_url }}) · [리눅스 기본 명령어]({{ '/08-dev-basics/linux-commands/' | relative_url }}) · [웹 보안 기초 (XSS · CSRF · SQL Injection)]({{ '/08-dev-basics/web-security/' | relative_url }}) · [Docker와 배포 기초]({{ '/08-dev-basics/docker-deploy/' | relative_url }}) · [문자 인코딩 (유니코드 · UTF-8)]({{ '/08-dev-basics/encoding/' | relative_url }}) |
| `부록/` | [면접 질문 모음]({{ '/appendix/interview/' | relative_url }}) · [용어 사전]({{ '/appendix/glossary/' | relative_url }}) · [FAQ]({{ '/appendix/faq/' | relative_url }}) |

## 정리 원칙

1. **한 페이지 = 한 개념**으로 쓴다.
2. 모든 페이지는 같은 순서로 쓴다: *무엇인가 → 왜 필요한가 → 핵심 개념 → 비교 → 예제 → 정리*.
3. 설명 바로 아래에 **실행할 수 있는 짧은 예제**를 붙인다.
4. 헷갈렸던 부분은 `> [!WARNING]` 박스로 따로 표시한다.

> [!TIP]
> 왼쪽 목차에서 주제를 고르거나, `/` 키로 검색할 수 있어요.
