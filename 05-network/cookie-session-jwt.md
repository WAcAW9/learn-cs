---
title: 쿠키, 세션, JWT
description: 무상태인 HTTP에서 로그인 상태를 유지하는 방법으로 쿠키, 서버 세션, JWT 토큰의 원리와 장단점, 액세스, 리프레시 토큰과 저장 위치를 정리한다.
updated: 2026-12-12
tags: [cs, 네트워크, 인증]
---

## 왜 필요할까?

HTTP는 무상태라서 서버는 "방금 로그인한 그 사람"을 기억하지 못한다. 그래서 요청마다 "나 누구야"를 증명할 무언가를 함께 보내야 한다.

| 방식 | 증명 수단 | 상태를 누가 기억? |
|---|---|---|
| **세션** | 세션 ID (보통 쿠키에 담음) | 서버 |
| **JWT 토큰** | 서명된 토큰 | 토큰 자체 (서버는 서명만 확인) |

## 쿠키 (Cookie)

서버가 `Set-Cookie`로 보내면, 브라우저가 저장했다가 같은 사이트 요청마다 자동으로 `Cookie` 헤더에 붙인다.

```http
HTTP/1.1 200 OK
Set-Cookie: sid=abc123; HttpOnly; Secure; SameSite=Lax; Max-Age=3600
```

| 속성 | 의미 |
|---|---|
| `HttpOnly` | JavaScript가 읽을 수 없음 → XSS로 탈취 방지 |
| `Secure` | HTTPS에서만 전송 |
| `SameSite` | 다른 사이트에서 온 요청엔 안 붙임 → CSRF 방지 |
| `Max-Age` / `Expires` | 만료 |

쿠키는 저장, 전송 수단일 뿐이다. 안에 세션 ID를 넣을 수도, 토큰을 넣을 수도 있다.

## 세션 (Session)

```text
1. 로그인 성공 → 서버가 세션 저장소에 {sid: abc123 → userId: 42} 저장
2. 응답: Set-Cookie: sid=abc123
3. 이후 요청: Cookie: sid=abc123 → 서버가 저장소에서 찾아 "42번 사용자"
4. 로그아웃: 서버에서 abc123 삭제 → 즉시 무효
```

| 장점 | 단점 |
|---|---|
| **서버가 즉시 무효화** 가능 (강제 로그아웃) | 서버가 상태를 저장 → 서버가 여러 대면 공유 저장소(Redis) 필요 |
| 세션 ID에는 정보가 없어 노출 위험 적음 | 매 요청마다 저장소 조회 |

## JWT (JSON Web Token)

토큰 안에 사용자 정보를 담고 서명한다. 서버는 저장하지 않고 서명만 확인한다.

```text
eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiI0MiIsImV4cCI6MTc2NTUwMDAwMH0.sIgNaTuRe
└────── 헤더 ──────┘ └────────── 페이로드 (내용) ──────────┘ └ 서명 ─┘
```

```json
// 페이로드를 Base64로 풀면
{ "sub": "42", "role": "user", "exp": 1765500000 }
```

> [!WARNING]
> JWT의 페이로드는 암호화가 아니라 Base64 인코딩이다. 누구나 풀어서 읽을 수 있다. 비밀번호, 개인정보를 넣지 말자. 서명은 "위조되지 않았음"만 보장한다.

| 장점 | 단점 |
|---|---|
| 서버가 **저장하지 않음** → 서버 확장 쉬움 | 발급 후 중간에 무효화가 어려움 (만료까지 유효) |
| 여러 서비스에서 같은 토큰 검증 가능 | 토큰이 커서 요청마다 전송량 증가 |

## 액세스 토큰 + 리프레시 토큰

JWT의 "무효화 어려움"을 줄이는 표준 방법이다.

| 토큰 | 수명 | 용도 |
|---|---|---|
| **액세스 토큰** | 짧게 (예: 15분~1시간) | API 요청마다 `Authorization: Bearer ...` |
| **리프레시 토큰** | 길게 (예: 2주) | 액세스 토큰이 만료되면 새로 발급받기 |

```text
API 요청 → 401 (액세스 토큰 만료)
  → 리프레시 토큰으로 /auth/refresh
     ├ 성공 → 새 액세스 토큰으로 원래 요청 재시도
     └ 실패 → 로그인 화면으로
```

> [!TIP]
> 앱에서는 이 흐름을 OkHttp `Authenticator` 나 Dio 인터셉터로 한 곳에서 처리한다. 여러 요청이 동시에 401을 받으면 리프레시를 한 번만 하도록 락을 거는 게 포인트다.

## 어디에 저장할까?

| 환경 | 추천 |
|---|---|
| 웹 브라우저 | HttpOnly + Secure 쿠키 (JavaScript 접근 불가). `localStorage`는 XSS에 취약 |
| Android | Keystore로 암호화해서 저장 (DataStore + 암호화) |
| iOS | Keychain |
| Flutter | `flutter_secure_storage` (내부적으로 Keychain/Keystore) |

> [!CAUTION]
> 토큰을 로그에 찍거나, 평문 SharedPreferences에 두거나, URL 쿼리(`?token=...`)에 넣지 말자. URL은 서버 로그, 브라우저 기록에 남는다.

## 정리

- HTTP는 무상태 → 세션(서버가 기억) 또는 JWT(토큰이 정보를 들고 다님).
- 쿠키는 저장, 전송 수단, `HttpOnly`, `Secure`, `SameSite`로 보호.
- JWT는 읽을 수 있고 위조만 못 함, 짧은 액세스 + 리프레시 토큰, 앱은 Keychain/Keystore에 저장.
