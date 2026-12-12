---
title: DNS
description: 도메인 이름을 IP 주소로 바꿔주는 DNS의 계층 구조, 재귀, 반복 조회 과정, 레코드 종류, TTL과 캐시를 정리한다.
updated: 2026-12-12
tags: [cs, 네트워크, dns]
---

## 무엇인가?

DNS(Domain Name System)는 `api.example.com` 같은 이름을 `203.0.113.10` 같은 IP 주소로 바꿔주는 인터넷의 전화번호부다.

사람은 이름을 기억하기 쉽고, 서버 IP가 바뀌어도 이름은 그대로 쓸 수 있다.

## 도메인의 계층 구조

```text
            . (루트)
     ┌──────┼──────┐
    com     kr     org       ← 최상위 도메인 (TLD)
     │      │
  example   co
     │      │
    api   naver              ← 2차, 3차 도메인
```

`api.example.com.` 은 오른쪽에서 왼쪽으로 읽는다: 루트 → com → example → api.

## 조회 과정

```text
1. 앱: "api.example.com의 IP?"
2. 기기 캐시, OS 캐시에 있나? → 있으면 끝
3. 없으면 **리졸버**(통신사/공유기/8.8.8.8/1.1.1.1)에게 질문
4. 리졸버가 대신 찾아다님 (반복 조회):
     루트 서버  → "com은 저쪽 서버에 물어봐"
     com 서버   → "example.com은 저쪽 서버에 물어봐"
     example.com의 권한 있는 네임서버 → "api.example.com = 203.0.113.10"
5. 리졸버가 답을 캐시하고 앱에 전달
```

| 조회 방식 | 누가 | 설명 |
|---|---|---|
| **재귀 조회** | 기기 → 리졸버 | "최종 답을 가져다줘" |
| **반복 조회** | 리졸버 → 각 서버 | "모르면 누구에게 물어볼지 알려줘" |

DNS는 보통 UDP 53번 포트를 쓴다. 질문 하나, 답 하나로 짧기 때문이다.

## 레코드 종류

| 레코드 | 의미 | 예 |
|---|---|---|
| **A** | 이름 → IPv4 | `api.example.com → 203.0.113.10` |
| **AAAA** | 이름 → IPv6 | `→ 2001:db8::10` |
| **CNAME** | 이름 → 다른 이름 (별칭) | `www.example.com → example.com` |
| **MX** | 메일 서버 | `example.com → mail.example.com` |
| **TXT** | 아무 텍스트 | 도메인 소유 인증, 이메일 보안(SPF) |
| **NS** | 이 도메인의 네임서버 | |

## TTL과 캐시

DNS 답에는 TTL(Time To Live, 초)이 붙어 있다. 그 시간 동안 리졸버와 기기가 캐시한다.

| TTL | 장점 | 단점 |
|---|---|---|
| 길게 (하루) | 조회가 빠르고 DNS 서버 부담↓ | IP를 바꾸면 반영이 늦음 |
| 짧게 (60초) | 서버 이전이 빨리 반영 | 조회가 잦음 |

> [!TIP]
> 서버를 옮길 예정이라면 며칠 전에 TTL을 짧게 줄여 두자. 그래야 바꿨을 때 금방 퍼진다. "DNS 바꿨는데 아직 옛날 서버로 간다"는 대부분 캐시 때문이다.

## DNS와 성능, 보안

- 첫 요청이 느린 이유 중 하나가 DNS 조회다. 앱은 같은 도메인을 재사용하고, OkHttp 같은 라이브러리는 결과를 캐시한다.
- CDN은 DNS로 사용자와 가까운 서버의 IP를 알려준다.
- 일반 DNS는 암호화되지 않는다. 그래서 DoH(DNS over HTTPS), DoT(DNS over TLS)가 쓰인다. Android의 "비공개 DNS" 설정이 DoT다.

## 직접 확인하기

```bash
nslookup example.com
dig example.com A +short          # macOS, Linux
dig example.com CNAME
```

## 정리

- DNS = 이름 → IP 전화번호부, 루트 → TLD → 권한 네임서버로 계층 조회.
- 레코드: A(IPv4), AAAA(IPv6), CNAME(별칭), MX(메일), TXT.
- 답은 TTL 동안 캐시 → 이전 전에 TTL 줄이기, 암호화는 DoH/DoT.
