---
title: 인덱스
description: 데이터베이스 검색을 빠르게 하는 인덱스의 원리와 B+Tree 구조, 인덱스를 타는 쿼리와 안 타는 쿼리, 복합 인덱스, 실행 계획 확인과 비용을 정리해요.
updated: 2026-12-12
tags: [cs, 데이터베이스, 인덱스, 성능]
---

## 무엇인가?

**인덱스(Index)** 는 책 뒤의 **찾아보기**예요. "트랜잭션"이라는 단어를 찾으려고 책을 처음부터 넘기지 않고, 찾아보기에서 **쪽 번호**를 보고 바로 가요.

```sql
SELECT * FROM users WHERE email = 'ga@example.com';
```

| | 인덱스 없음 | `email`에 인덱스 |
|---|---|---|
| 방법 | **풀 테이블 스캔**: 모든 행을 확인 | 인덱스에서 찾아 바로 해당 행으로 |
| 100만 행 | 100만 번 비교 | 약 3~4번 노드 탐색 |
| 복잡도 | O(n) | O(log n) |

## 구조: B+Tree

대부분의 DB 인덱스는 **B+Tree**예요. → [트리](../../02-data-structures/tree-bst/)

```text
                [ M ]                       ← 루트
             /         \
      [ D  H ]          [ R  W ]            ← 중간 노드: 길 안내
     /   |   \         /   |   \
  [A..C][D..G][H..L] [M..Q][R..V][W..Z]     ← 리프: 키 + 행 위치
     ↔     ↔     ↔      ↔     ↔              ← 리프끼리 연결 (범위 검색에 유리)
```

- 노드 하나에 **키가 수백 개** → 높이가 아주 낮음 (수백만 행도 3~4층)
- **정렬된 상태**로 유지 → `=`뿐 아니라 **범위(`>`, `BETWEEN`), 정렬(`ORDER BY`)** 도 빠름
- 리프가 옆으로 연결되어 있어서 범위를 **순서대로 쭉** 읽을 수 있음

> [!NOTE]
> 해시 인덱스는 `=` 비교는 O(1)로 빠르지만 **범위 검색과 정렬은 못 해요.** 그래서 기본은 B+Tree예요.

## 만들기

```sql
CREATE INDEX idx_users_email ON users(email);
CREATE UNIQUE INDEX idx_users_email_u ON users(email);   -- 중복 금지 겸용
```

기본키(PK)와 UNIQUE 제약에는 **자동으로** 인덱스가 생겨요.

```kotlin
// Room
@Entity(
    tableName = "memos",
    indices = [Index(value = ["created_at"]), Index(value = ["folder_id", "created_at"])],
)
data class MemoEntity( /* ... */ )
```

## 복합 인덱스와 순서

여러 열을 묶은 인덱스는 **왼쪽 열부터 정렬**돼요. 전화번호부가 "성 → 이름" 순인 것과 같아요.

```sql
CREATE INDEX idx_orders_user_date ON orders(user_id, created_at);
```

| 쿼리 | 인덱스 사용 |
|---|---|
| `WHERE user_id = 1` | ✅ |
| `WHERE user_id = 1 AND created_at > '2026-12-01'` | ✅ 가장 좋음 |
| `WHERE user_id = 1 ORDER BY created_at DESC` | ✅ 정렬까지 인덱스로 |
| `WHERE created_at > '2026-12-01'` | ❌ (첫 열 없음) — "이름만 알고 성은 모름" |

> [!TIP]
> 복합 인덱스는 보통 **`=`로 비교하는 열을 앞에**, **범위·정렬 열을 뒤에** 둬요.

## 인덱스를 못 타는 경우

```sql
WHERE LOWER(email) = 'ga@example.com'   -- ✗ 열을 함수로 가공
WHERE amount + 1000 > 5000              -- ✗ 열에 연산
WHERE name LIKE '%가영'                  -- ✗ 앞이 와일드카드 (뒤 %는 ✓)
WHERE CAST(phone AS INTEGER) = 1012345678 -- ✗ 타입 변환
```

**열은 그대로 두고, 값 쪽을 가공**하세요: `WHERE amount > 4000`.

## 실행 계획 보기

DB가 인덱스를 쓰는지 직접 확인할 수 있어요.

```sql
-- SQLite
EXPLAIN QUERY PLAN SELECT * FROM users WHERE email = 'ga@example.com';
--  SEARCH users USING INDEX idx_users_email (email=?)   ✓
--  SCAN users                                          ✗ 전체 스캔

-- MySQL / PostgreSQL
EXPLAIN SELECT ...;
```

## 공짜가 아니에요

| 비용 | 이유 |
|---|---|
| **쓰기가 느려짐** | INSERT·UPDATE·DELETE 때마다 인덱스도 고쳐야 함 |
| 저장 공간 | 인덱스도 디스크를 차지 |
| 효과 없는 경우 | 값 종류가 적은 열(성별, Y/N)은 인덱스를 거의 안 씀 |

> [!IMPORTANT]
> 인덱스는 **자주 검색·정렬·JOIN하는 열**에만 만드세요. "혹시 몰라서" 모든 열에 만들면 쓰기만 느려져요. 느린 쿼리를 **실행 계획으로 확인한 뒤** 추가하는 게 정석이에요.

## 정리

- 인덱스 = **찾아보기**, 풀 스캔 O(n) → **O(log n)**, 구조는 **B+Tree**(범위·정렬도 빠름).
- 복합 인덱스는 **왼쪽 열부터**, 열을 **가공하면 못 탐**.
- **실행 계획으로 확인**, 쓰기 비용이 있으니 필요한 곳에만.
