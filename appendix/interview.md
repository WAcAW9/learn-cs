---
title: 면접 질문 모음
description: 신입, 주니어 개발자 면접에서 자주 나오는 CS 질문을 분야별로 모으고 핵심 답변 포인트와 관련 페이지를 연결했다.
updated: 2026-12-12
tags: [cs, 면접]
---

답을 통째로 외우기보다 핵심 키워드 2~3개로 30초 안에 설명하는 연습을 하자. 막히면 링크된 페이지의 정리 섹션을 다시 보자.

## 컴퓨터 구조

Q. 0.1 + 0.2가 0.3이 아닌 이유는?

- 부동소수점(IEEE 754)은 2진수로 저장 → 0.1은 2진수로 무한 반복이라 정확히 표현 불가 → 오차.
- 돈 계산은 정수(원 단위)나 BigDecimal. → [데이터 표현](../../01-computer-architecture/data-representation/)

Q. 캐시 메모리가 빠른 이유와 지역성이란?

- CPU 가까이 있는 작고 빠른 메모리. 프로그램은 시간 지역성(방금 쓴 것을 또)과 공간 지역성(근처를 곧)을 가져서 적중률이 높음. → [메모리 계층과 캐시](../../01-computer-architecture/memory-cache/)

Q. 인터럽트란?

- 하던 일을 멈추고 급한 일을 처리하라는 신호. 폴링보다 효율적. 하드웨어, 소프트웨어(시스템 콜), 예외. → [인터럽트](../../01-computer-architecture/interrupt/)

## 자료구조

Q. 배열과 연결 리스트의 차이는?

- 배열: 연속 메모리, 인덱스 접근 O(1), 중간 삽입 O(n). 연결 리스트: 앞 삽입, 삭제 O(1), 접근 O(n), 캐시 효율 나쁨. → [배열과 연결 리스트](../../02-data-structures/array-linked-list/)

Q. 스택과 큐의 차이와 쓰임은?

- 스택 LIFO(콜 스택, 뒤로 가기, DFS), 큐 FIFO(이벤트 루프, 작업 대기열, BFS). → [스택과 큐](../../02-data-structures/stack-queue/)

Q. 해시 테이블의 원리와 충돌 해결은?

- 키 → 해시 함수 → 버킷, 평균 O(1). 충돌은 체이닝, 개방 주소법, 가득 차면 리해싱. 최악 O(n). → [해시 테이블](../../02-data-structures/hash-table/)

Q. 힙이란? 어디에 쓸까?

- 루트가 항상 최소(최대)인 완전 이진 트리. 삽입, 삭제 O(log n). 우선순위 큐, 다익스트라, 상위 K개. → [힙](../../02-data-structures/heap/)

Q. BST의 시간 복잡도와 한계는?

- 평균 O(log n), 한쪽으로 치우치면 O(n) → 균형 트리(레드-블랙), DB는 B+Tree. → [트리](../../02-data-structures/tree-bst/)

## 알고리즘

Q. 시간 복잡도와 빅오 표기법이란?

- 입력이 커질 때 연산이 늘어나는 정도. 최고차항만, 상수 무시. O(1) < O(log n) < O(n) < O(n log n) < O(n²). → [복잡도](../../03-algorithms/complexity/)

Q. 퀵 정렬과 병합 정렬을 비교해 주자.

- 둘 다 평균 O(n log n). 퀵: 추가 메모리 적고 실제로 빠르지만 최악 O(n²), 불안정. 병합: 항상 O(n log n), 안정, O(n) 메모리. → [정렬](../../03-algorithms/sorting/)

Q. DFS와 BFS의 차이는?

- DFS: 깊게 먼저, 스택/재귀. BFS: 가까운 것부터, 큐, 가중치 없는 최단 거리. 둘 다 O(V+E). → [DFS와 BFS](../../03-algorithms/dfs-bfs/)

Q. 동적 계획법과 그리디의 차이는?

- DP: 겹치는 하위 문제의 답을 저장해 재사용, 모든 경우 고려. 그리디: 매 순간 최선만 선택, 빠르지만 조건이 맞을 때만 정답. → [DP](../../03-algorithms/dynamic-programming/), [그리디](../../03-algorithms/greedy/)

Q. 다익스트라 알고리즘을 설명해 주자.

- 가장 가까운 정점부터 꺼내(우선순위 큐) 이웃 거리 갱신. O(E log V). 음수 간선 불가. → [최단 경로](../../03-algorithms/shortest-path/)

## 운영체제

Q. 프로세스와 스레드의 차이는?

- 프로세스: 실행 중인 프로그램, 독립 메모리. 스레드: 프로세스 안의 실행 흐름, 힙 공유, 스택 따로. 스레드가 가볍지만 동기화 필요. → [프로세스와 스레드](../../04-os/process-thread/)

Q. 문맥 교환(Context Switch)이란?

- CPU가 실행 대상을 바꿀 때 현재 상태(레지스터, PC)를 저장하고 다음 것을 복원하는 과정. 비용이 있음.

Q. 뮤텍스와 세마포어의 차이는?

- 뮤텍스: 1개만 진입(락), 잠근 쪽이 해제. 세마포어: N개까지 진입, 자원 수 제한. → [동기화](../../04-os/synchronization/)

Q. 교착 상태의 조건과 해결 방법은?

- 상호 배제, 점유 대기, 비선점, 순환 대기 4가지 모두 성립 시. 하나를 깨면 예방: 실무는 락 순서 통일. → [교착 상태](../../04-os/deadlock/)

Q. 가상 메모리와 페이지 폴트란?

- 각 프로세스에 독립된 큰 주소 공간을 주고 필요한 페이지만 RAM에. 없는 페이지 접근 시 페이지 폴트 → 디스크에서 로드, 가득 차면 LRU 등으로 교체. → [가상 메모리](../../04-os/virtual-memory/)

Q. 코루틴과 스레드의 차이는?

- 코루틴은 언어 런타임이 관리하는 가벼운 작업 단위. 기다릴 때 스레드를 막지 않고 양보(suspend). 결국 스레드 위에서 실행.

## 네트워크

Q. OSI 7계층을 설명해 주자.

- 물리, 데이터 링크(MAC), 네트워크(IP), 전송(TCP/UDP), 세션, 표현, 응용(HTTP). 실제 인터넷은 TCP/IP 4계층. → [OSI 7계층](../../05-network/osi-tcp-ip/)

Q. TCP와 UDP의 차이는?

- TCP: 연결형, 순서, 도착 보장, 흐름, 혼잡 제어. UDP: 비연결, 빠름, 보장 없음(영상 통화, DNS, QUIC). → [TCP와 UDP](../../05-network/tcp-udp/)

Q. 3-way 핸드셰이크를 설명해 주자.

- SYN → SYN+ACK → ACK. 양쪽의 송수신 가능 여부와 시작 순서 번호 확인.

Q. HTTP와 HTTPS의 차이는?

- HTTPS = HTTP + TLS. 암호화, 무결성, 인증서로 서버 인증. 공개키로 대칭키를 교환하고 데이터는 대칭키로. → [HTTPS와 TLS](../../05-network/https-tls/)

Q. GET과 POST의 차이는? 멱등성이란?

- GET: 조회, 본문 없음, 캐시 가능, 멱등. POST: 생성, 멱등 아님. 멱등 = 여러 번 보내도 결과가 같음 → 재시도 안전성. → [HTTP](../../05-network/http/)

Q. 쿠키, 세션, JWT의 차이는?

- 쿠키: 브라우저 저장, 자동 전송 수단. 세션: 서버가 상태 저장. JWT: 서명된 토큰에 정보, 서버는 저장 안 함, 무효화 어려움 → 짧은 액세스 + 리프레시. → [쿠키, 세션, JWT](../../05-network/cookie-session-jwt/)

Q. 브라우저에 URL을 입력하면 일어나는 일은?

- URL 해석 → 캐시 → DNS → TCP → TLS → HTTP 요청, 응답 → 렌더링. → [URL 입력 시](../../05-network/url-to-page/)

## 데이터베이스

Q. 인덱스란? 왜 빠를까? 단점은?

- 정렬된 B+Tree로 O(log n) 검색. 단점: 쓰기 느려짐, 저장 공간. 열을 가공하면 못 탐. → [인덱스](../../06-database/db-index/)

Q. 트랜잭션과 ACID를 설명해 주자.

- 전부 성공 or 전부 취소. 원자성, 일관성, 격리성, 지속성. → [트랜잭션](../../06-database/transaction-acid/)

Q. 격리 수준과 각각의 문제는?

- READ UNCOMMITTED(더티 리드) < READ COMMITTED(반복 불가능한 읽기) < REPEATABLE READ(팬텀) < SERIALIZABLE. → [격리 수준](../../06-database/isolation-level/)

Q. 정규화란? 반정규화는 언제?

- 중복 제거로 이상 현상 방지(1NF, 2NF, 3NF). 읽기 성능을 위해 일부러 중복 = 반정규화. → [정규화](../../06-database/normalization/)

Q. RDB와 NoSQL의 차이는?

- RDB: 스키마, JOIN, ACID. NoSQL: 유연한 구조, 수평 확장, 조회 패턴 중심, 결과적 일관성. → [NoSQL](../../06-database/nosql/)

## 설계, 실무

Q. 객체지향 4대 특성은?

- 캡슐화, 추상화, 상속, 다형성. 실무는 상속보다 조합. → [객체지향](../../07-software-design/oop/)

Q. SOLID 중 하나를 예시와 함께 설명해 주자.

- 예: DIP: ViewModel이 Repository 인터페이스에 의존하고 구현은 주입 → 테스트에서 Fake로 교체. → [SOLID](../../07-software-design/solid/)

Q. 싱글톤 패턴의 장단점은?

- 인스턴스 하나 보장, 공유 자원에 적합. 전역 상태, 테스트 어려움 → DI로 싱글톤 관리. → [디자인 패턴](../../07-software-design/design-patterns/)

Q. merge와 rebase의 차이는?

- merge: 합치는 커밋, 기록 보존. rebase: 내 커밋을 다시 쌓아 기록이 한 줄, 공유된 커밋엔 금지. → [Git](../../08-dev-basics/git-branch/)

Q. XSS와 CSRF의 차이는?

- XSS: 공격자 스크립트가 피해자 브라우저에서 실행(이스케이프, HttpOnly). CSRF: 로그인된 사용자가 원치 않는 요청을 보내게 함(SameSite, CSRF 토큰). → [웹 보안](../../08-dev-basics/web-security/)

> [!TIP]
> 답한 뒤 "제 프로젝트에서는 ~할 때 이걸 겪었다"를 한 줄 붙이면 훨씬 강한 답이 된다. 예: "목록 필터링에서 List.contains를 Set으로 바꿔 속도를 개선했다."
