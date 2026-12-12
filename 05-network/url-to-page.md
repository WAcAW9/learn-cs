---
title: 브라우저에 URL을 입력하면 생기는 일
description: 주소창에 URL을 입력한 순간부터 화면이 그려질 때까지 URL 해석, DNS, TCP·TLS 연결, HTTP 요청, 서버 처리, 렌더링 과정을 한 번에 정리해요.
updated: 2026-12-12
tags: [cs, 네트워크, 면접]
---

## 왜 중요할까?

면접 단골 질문이에요. 이 질문 하나에 **네트워크 장 전체**가 들어 있어요. 앱에서 API를 호출할 때도 ①~⑦은 똑같이 일어나요.

```text
https://www.example.com/products?id=7
 │       │                │          │
 스킴    호스트              경로        쿼리
```

## 전체 흐름

```text
① URL 해석 → ② 캐시 확인 → ③ DNS 조회 → ④ TCP 연결 → ⑤ TLS 핸드셰이크
→ ⑥ HTTP 요청 → ⑦ 서버 처리·응답 → ⑧ 렌더링 → (⑨ 추가 리소스 요청 반복)
```

### ① URL 해석

- 검색어인지 URL인지 판단
- 스킴(`https`) → 기본 포트 **443**
- HSTS 목록에 있는 도메인이면 `http`를 자동으로 `https`로

### ② 캐시 확인

브라우저 캐시에 **유효한 응답**이 있으면 네트워크 없이 바로 사용해요(`Cache-Control: max-age`). 애매하면 서버에 "바뀌었나요?"(ETag)만 물어보고 **304**를 받아요.

### ③ DNS 조회

`www.example.com` → IP 주소. 브라우저 캐시 → OS 캐시 → 리졸버 → 루트 → TLD → 권한 네임서버 순. → [DNS](../dns/)

### ④ TCP 연결

서버 IP의 443 포트로 **3-way 핸드셰이크**(SYN → SYN-ACK → ACK). 패킷은 공유기(NAT) → 통신사 → 여러 라우터를 거쳐 가요. → [TCP와 UDP](../tcp-udp/), [IP](../ip-subnet/)

(HTTP/3라면 TCP 대신 **QUIC(UDP)** 로 ④⑤를 한 번에)

### ⑤ TLS 핸드셰이크

암호 방식 협상, **서버 인증서 검증**(도메인 일치, CA 서명, 기간), 대칭키 생성. → [HTTPS와 TLS](../https-tls/)

### ⑥ HTTP 요청

```http
GET /products?id=7 HTTP/2
Host: www.example.com
Cookie: sid=abc123
Accept: text/html
```

### ⑦ 서버 처리와 응답

```text
CDN/로드밸런서 → 웹 서버 → 애플리케이션 서버 → (캐시·DB 조회) → HTML 생성
```

```http
HTTP/2 200 OK
Content-Type: text/html; charset=utf-8
Cache-Control: max-age=60
```

> [!NOTE]
> 대형 서비스는 **CDN**이 사용자와 가까운 곳에서 이미지·JS·CSS를 대신 응답해요. DNS가 가까운 CDN 서버의 IP를 알려주는 방식이 흔해요.

### ⑧ 렌더링 (브라우저)

```text
HTML 파싱 → DOM 트리
CSS 파싱 → CSSOM 트리
        ↓ 합치기
     렌더 트리 → 레이아웃(위치·크기 계산) → 페인트(픽셀 그리기) → 합성(레이어 합치기)
```

### ⑨ 추가 리소스

HTML 안의 이미지, CSS, JS 파일마다 ②~⑦이 다시 일어나요. HTTP/2·3는 **하나의 연결로 동시에** 받아서 빨라요. JS가 실행되며 API를 또 호출하기도 해요.

## 앱에서 API를 부를 때와 비교

| 단계 | 브라우저 | 앱 (Retrofit, Dio) |
|---|---|---|
| ②캐시 | 브라우저 캐시 | OkHttp 캐시, 앱 DB 캐시 |
| ③~⑤ | 같음 | 같음 (연결 풀로 재사용) |
| ⑥⑦ | HTML 요청·응답 | **JSON** 요청·응답 |
| ⑧ | DOM 렌더링 | JSON → 객체 → **UI 상태 → Compose/Flutter가 그림** |

## 어디서 느려질까?

| 구간 | 줄이는 방법 |
|---|---|
| DNS | 캐시, 같은 도메인 재사용 |
| TCP·TLS 연결 | **연결 재사용(Keep-Alive)**, HTTP/2·3, TLS 1.3 |
| 거리 (지연) | **CDN**, 가까운 지역 서버 |
| 서버 처리 | 캐시(Redis), **DB 인덱스** → [인덱스](../../06-database/db-index/) |
| 전송량 | 압축(gzip, br), 이미지 최적화, 필요한 필드만 |
| 렌더링 | 큰 JS 줄이기, 이미지 지연 로딩 |

> [!TIP]
> 면접에서는 **① DNS → ② TCP → ③ TLS → ④ HTTP 요청·응답 → ⑤ 렌더링** 다섯 덩어리로 먼저 큰 그림을 말하고, 질문에 따라 각 단계를 깊게 들어가면 좋아요.

## 정리

- **URL 해석 → 캐시 → DNS → TCP → TLS → HTTP → 서버 → 렌더링** 순서.
- 각 단계는 네트워크 장의 한 페이지씩: DNS, TCP, TLS, HTTP.
- 성능은 **연결 재사용·CDN·캐시·압축**으로, 앱 API 호출도 같은 흐름.
