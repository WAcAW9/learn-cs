---
title: HTTP 메서드와 상태 코드
description: 웹과 앱 API의 기본 규칙인 HTTP의 요청·응답 구조, GET·POST·PUT·PATCH·DELETE, 멱등성, 상태 코드, 주요 헤더와 버전별 차이를 정리해요.
updated: 2026-12-12
tags: [cs, 네트워크, http]
---

## 무엇인가?

**HTTP(HyperText Transfer Protocol)** 는 클라이언트(앱, 브라우저)와 서버가 **요청과 응답**을 주고받는 규칙이에요. 앱의 API 통신 대부분이 HTTP예요.

- **요청-응답**: 클라이언트가 묻고 서버가 답해요.
- **무상태(Stateless)**: 서버는 이전 요청을 기억하지 않아요. 그래서 로그인 상태는 쿠키·토큰으로 매번 알려줘야 해요. → [쿠키 · 세션 · JWT](../cookie-session-jwt/)

## 메시지 구조

```http
POST /api/memos HTTP/1.1                   ← 시작 줄: 메서드, 경로, 버전
Host: api.example.com                      ← 헤더
Content-Type: application/json
Authorization: Bearer eyJhbGciOi...
                                           ← 빈 줄
{"title": "장보기", "body": "우유"}         ← 본문 (Body)
```

```http
HTTP/1.1 201 Created                       ← 상태 줄: 버전, 상태 코드
Content-Type: application/json
Location: /api/memos/42

{"id": 42, "title": "장보기", "body": "우유"}
```

## 메서드

| 메서드 | 의미 | 본문 | 멱등 | 안전 |
|---|---|---|---|---|
| **GET** | 조회 | ✗ | ✓ | ✓ |
| **POST** | 생성, 그 외 처리 | ✓ | ✗ | ✗ |
| **PUT** | **전체** 교체 (없으면 생성) | ✓ | ✓ | ✗ |
| **PATCH** | **일부** 수정 | ✓ | ✗(보통) | ✗ |
| **DELETE** | 삭제 | 보통 ✗ | ✓ | ✗ |
| HEAD | 헤더만 조회 | ✗ | ✓ | ✓ |
| OPTIONS | 가능한 메서드 확인 (CORS 사전 요청) | ✗ | ✓ | ✓ |

- **안전(Safe)**: 서버 상태를 바꾸지 않음
- **멱등(Idempotent)**: **여러 번 보내도 결과가 한 번 보낸 것과 같음**

> [!IMPORTANT]
> 멱등성은 **재시도**할 때 중요해요. 네트워크가 끊겨서 응답을 못 받았을 때:
> - GET, PUT, DELETE → 다시 보내도 안전
> - POST → 다시 보내면 **주문이 두 번** 생길 수 있음! → 서버가 **멱등 키(Idempotency-Key 헤더)** 로 중복을 막는 설계를 해요.

## 상태 코드

| 범위 | 의미 | 자주 보는 코드 |
|---|---|---|
| **2xx** 성공 | 잘 처리됨 | **200** OK, **201** Created, **204** No Content |
| **3xx** 리다이렉트 | 다른 곳으로 가세요 | **301** 영구 이동, **302** 임시 이동, **304** Not Modified (캐시 사용) |
| **4xx** 클라이언트 오류 | **요청이 잘못됨** | **400** Bad Request, **401** Unauthorized, **403** Forbidden, **404** Not Found, **409** Conflict, **422** 검증 실패, **429** Too Many Requests |
| **5xx** 서버 오류 | **서버가 실패** | **500** Internal Server Error, **502** Bad Gateway, **503** Service Unavailable, **504** Gateway Timeout |

### 401 vs 403

| 코드 | 의미 | 앱이 할 일 |
|---|---|---|
| **401** | **누군지 모름** (로그인 안 됨, 토큰 만료) | 토큰 갱신 → 실패하면 로그인 화면 |
| **403** | 누군지는 아는데 **권한 없음** | "권한이 없어요" 안내 |

> [!TIP]
> 앱의 오류 처리 기준: **4xx는 재시도해도 소용없고**(요청을 고쳐야 함, 429는 잠시 후), **5xx와 네트워크 오류는 잠시 후 재시도**할 만해요.

## 주요 헤더

| 헤더 | 방향 | 의미 |
|---|---|---|
| `Content-Type` | 양쪽 | 본문 형식 (`application/json`) |
| `Accept` | 요청 | 받고 싶은 형식 |
| `Authorization` | 요청 | 인증 정보 (`Bearer 토큰`) |
| `Cache-Control` | 응답 | 캐시 규칙 (`max-age=3600`, `no-store`) |
| `ETag` / `If-None-Match` | 양쪽 | 바뀌었는지 확인 → 안 바뀌었으면 **304** (데이터 절약) |
| `Set-Cookie` / `Cookie` | 응답/요청 | 쿠키 |
| `Location` | 응답 | 리다이렉트 주소, 생성된 리소스 위치 |
| `User-Agent` | 요청 | 클라이언트 정보 |

## HTTP 버전

| 버전 | 특징 |
|---|---|
| HTTP/1.1 | 텍스트 기반, 한 연결에서 **한 번에 하나** 요청(실제로는 연결 여러 개) |
| **HTTP/2** | 바이너리, 한 연결에 **여러 요청을 동시에(멀티플렉싱)**, 헤더 압축 |
| **HTTP/3** | **QUIC(UDP)** 위에서, 손실에 강하고 연결 빠름 → [TCP와 UDP](../tcp-udp/) |

메서드·상태 코드·헤더의 **의미는 모든 버전에서 같아요.** 바뀐 건 전달 방식이에요.

## 정리

- HTTP = **요청·응답, 무상태**, 메시지는 **시작 줄 + 헤더 + 본문**.
- 메서드: **GET 조회 · POST 생성 · PUT 교체 · PATCH 일부 수정 · DELETE 삭제**, 재시도는 **멱등성**을 보고.
- 상태 코드: **2xx 성공, 3xx 이동, 4xx 내 잘못(401 인증·403 권한), 5xx 서버 잘못**.
