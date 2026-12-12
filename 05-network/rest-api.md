---
title: REST API
description: 자원과 HTTP 메서드로 API를 설계하는 REST의 원칙, 좋은 URL 설계, 상태 코드와 오류 응답, 페이지네이션과 버전 관리, GraphQL·gRPC와의 비교를 정리해요.
updated: 2026-12-12
tags: [cs, 네트워크, api]
---

## 무엇인가?

**REST(Representational State Transfer)** 는 HTTP를 이용해 API를 설계하는 **스타일**이에요. 핵심은 하나예요.

> **URL은 "무엇(자원)"을, HTTP 메서드는 "어떻게(행동)"를 나타낸다.**

```text
✗ 동사형 URL                    ✓ REST
POST /getMemoList                GET    /memos
POST /createMemo                 POST   /memos
POST /updateMemo?id=42           PATCH  /memos/42
POST /deleteMemo?id=42           DELETE /memos/42
```

## REST의 원칙

| 원칙 | 의미 |
|---|---|
| **자원 중심** | 모든 것은 URL로 식별되는 자원 (`/users/42`) |
| **표준 메서드** | GET·POST·PUT·PATCH·DELETE의 의미대로 → [HTTP](../http/) |
| **무상태** | 요청 하나에 필요한 정보가 모두 담김 (인증 토큰 포함) |
| **표현** | 자원을 JSON 등 형식으로 주고받음 |
| **캐시 가능** | GET 응답은 캐시 규칙을 가질 수 있음 |
| 계층화 | 중간에 프록시·CDN·게이트웨이가 있어도 클라이언트는 모름 |

## 좋은 URL 설계

```text
GET    /users/42/memos              42번 사용자의 메모 목록
GET    /users/42/memos/7            그 중 7번
GET    /memos?tag=work&sort=-createdAt&page=2   필터·정렬·페이지는 쿼리로
POST   /memos/7/archive             표준 메서드로 표현하기 어려운 동작은 하위 자원으로
```

규칙:
- 자원은 **복수 명사** (`/memos`)
- **소문자 + 하이픈** (`/user-profiles`)
- 동사 대신 메서드, 필터·정렬·검색은 **쿼리 파라미터**
- 깊은 중첩은 2단계 정도까지

## 응답과 오류

```http
POST /memos  → 201 Created
Location: /memos/42
{ "id": 42, "title": "장보기", "createdAt": "2026-12-12T09:00:00Z" }
```

오류는 **상태 코드 + 일관된 형식의 본문**으로 줘요.

```json
// 422 Unprocessable Content
{
  "code": "VALIDATION_FAILED",
  "message": "제목은 1자 이상이어야 해요.",
  "fields": { "title": "too_short" }
}
```

> [!TIP]
> 모든 오류 응답의 **모양이 같으면** 앱에서 한 곳(인터셉터)에서 처리할 수 있어요. `200 OK`에 `{"success": false}`를 담는 방식은 HTTP의 장점을 버리는 거예요.

## 페이지네이션

| 방식 | 요청 | 장점 | 단점 |
|---|---|---|---|
| **오프셋** | `?page=3&size=20` | 단순, 페이지 번호 이동 | 중간에 새 글이 생기면 **중복·누락**, 뒤로 갈수록 DB가 느림 |
| **커서** | `?cursor=eyJpZCI6MTAwfQ&size=20` | 무한 스크롤에 정확하고 빠름 | 특정 페이지로 바로 이동 불가 |

```json
{ "items": [ ... ], "nextCursor": "eyJpZCI6ODB9" }   // null이면 끝
```

> [!NOTE]
> 모바일 **무한 스크롤**에는 커서 방식이 잘 맞아요. Android Paging 라이브러리, Flutter의 무한 스크롤 구현에서 `nextCursor`를 다음 키로 써요.

## 버전 관리

앱은 **옛날 버전이 오래 살아남아요**(업데이트 안 하는 사용자). API를 바꿀 때 옛 앱이 깨지지 않게 해야 해요.

- URL 버전: `/v1/memos`, `/v2/memos` (가장 흔함)
- **추가는 안전**(새 필드), **삭제·이름 변경·타입 변경은 위험** → 새 버전으로
- 클라이언트는 **모르는 필드를 무시**하게 (`ignoreUnknownKeys = true`)

## REST 말고 다른 선택

| | REST | GraphQL | gRPC |
|---|---|---|---|
| 방식 | 자원별 URL | 엔드포인트 하나, **필요한 필드만 질의** | 함수 호출처럼 (Protocol Buffers) |
| 장점 | 단순, HTTP 캐시, 어디서나 | 화면에 딱 맞는 데이터, 요청 횟수↓ | **빠름**, 타입 안전, 스트리밍 |
| 단점 | 과다·과소 조회 | 캐시·서버 구현 복잡 | 브라우저 직접 사용 제약, 사람이 읽기 어려움 |
| 쓰임 | 대부분의 공개 API | 화면이 다양한 앱 | **서버 간 통신**, 일부 모바일 |

## 정리

- REST = **URL은 자원(명사), 메서드는 행동**, 무상태.
- 필터·정렬은 **쿼리**, 오류는 **상태 코드 + 일관된 본문**, 무한 스크롤은 **커서 페이지네이션**.
- 옛 앱을 위해 **버전 관리**, 필요에 따라 GraphQL·gRPC도 선택지.
