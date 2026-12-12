---
title: JOIN
description: 여러 테이블을 연결해서 조회하는 JOIN의 종류(INNER, LEFT, RIGHT, FULL, CROSS, SELF)를 그림과 예제로 비교하고, N+1 문제까지 정리해요.
updated: 2026-12-12
tags: [cs, 데이터베이스, sql]
---

## 무엇인가?

관계형 DB는 데이터를 여러 테이블에 **나눠 저장**해요(→ [정규화](../normalization/)). **JOIN**은 나눠진 테이블을 **키로 다시 이어 붙여** 한 번에 조회해요.

## 예제 데이터

```text
users                    orders
┌────┬────────┐          ┌────┬─────────┬────────┐
│ id │ name   │          │ id │ user_id │ amount │
├────┼────────┤          ├────┼─────────┼────────┤
│ 1  │ 김가영 │          │ 10 │ 1       │ 12000  │
│ 2  │ 이나래 │          │ 11 │ 1       │ 8000   │
│ 3  │ 박다솜 │          │ 12 │ 2       │ 30000  │
└────┴────────┘          │ 13 │ 9       │ 5000   │  ← 없는 사용자
                         └────┴─────────┴────────┘
```

## INNER JOIN: 양쪽 모두 있는 것만

```sql
SELECT u.name, o.amount
FROM users u
INNER JOIN orders o ON o.user_id = u.id;
```

```text
김가영 | 12000
김가영 | 8000
이나래 | 30000          ← 박다솜(주문 없음), 주문 13(사용자 없음)은 빠짐
```

## LEFT JOIN: 왼쪽은 전부, 오른쪽은 있으면

```sql
SELECT u.name, o.amount
FROM users u
LEFT JOIN orders o ON o.user_id = u.id;
```

```text
김가영 | 12000
김가영 | 8000
이나래 | 30000
박다솜 | NULL           ← 주문이 없어도 사용자는 나옴
```

### 활용: "한 번도 주문 안 한 사용자"

```sql
SELECT u.name
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
WHERE o.id IS NULL;     -- 박다솜
```

## 그림으로 보는 종류

```text
        A (users)   B (orders)
INNER      ( (█) )            교집합
LEFT     ((██(█) )            A 전부 + 맞는 B
RIGHT      ( (█)██))          B 전부 + 맞는 A
FULL     ((██(█)██))          양쪽 전부 (맞지 않으면 NULL)
```

| JOIN | 결과 |
|---|---|
| **INNER** | 양쪽에 **매칭되는 행만** |
| **LEFT (OUTER)** | **왼쪽 전부** + 매칭되는 오른쪽 (없으면 NULL) |
| RIGHT (OUTER) | 오른쪽 전부 + 매칭되는 왼쪽 (LEFT로 순서를 바꿔 쓰는 경우가 많음) |
| FULL (OUTER) | 양쪽 전부 (MySQL은 미지원 → UNION으로) |
| CROSS | 모든 조합 (3 × 4 = 12행) |
| SELF | 같은 테이블끼리 (직원 – 상사) |

> [!TIP]
> 실무에서는 **INNER와 LEFT**가 대부분이에요. "없어도 보여줘야 하나?"를 생각하면 고를 수 있어요. 주문 0건인 사용자도 목록에 보여야 하면 LEFT.

## JOIN + 집계

```sql
-- 사용자별 주문 수와 합계 (주문 없는 사용자는 0)
SELECT u.name,
       COUNT(o.id)              AS order_count,
       COALESCE(SUM(o.amount), 0) AS total
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
GROUP BY u.id, u.name
ORDER BY total DESC;
```

> [!NOTE]
> `COUNT(*)`가 아니라 **`COUNT(o.id)`** 를 써야 해요. LEFT JOIN에서 주문이 없는 사용자도 NULL 행이 하나 생기는데, `COUNT(*)`는 그것도 1로 세요.

## SELF JOIN

```sql
-- employees(id, name, manager_id)
SELECT e.name AS 직원, m.name AS 상사
FROM employees e
LEFT JOIN employees m ON e.manager_id = m.id;
```

## N+1 문제

앱이나 서버 코드에서 흔히 만드는 성능 문제예요.

```kotlin
val users = db.query("SELECT * FROM users")               // 1번
for (u in users) {
    val orders = db.query("SELECT * FROM orders WHERE user_id = ?", u.id)   // N번
}
// 사용자 100명이면 쿼리 101번!
```

해결: **JOIN 한 번**, 또는 `WHERE user_id IN (...)` **한 번**으로 모아서 가져오기.

```kotlin
// Room: 관계를 한 번에 (내부적으로 IN 쿼리로 묶어서 가져와요)
data class UserWithOrders(
    @Embedded val user: UserEntity,
    @Relation(parentColumn = "id", entityColumn = "user_id")
    val orders: List<OrderEntity>,
)

@Transaction
@Query("SELECT * FROM users")
fun observeUsersWithOrders(): Flow<List<UserWithOrders>>
```

> [!WARNING]
> JOIN 조건(`ON`)을 빠뜨리면 **CROSS JOIN**이 되어 행 수가 곱해져요(1만 × 1만 = 1억 행). 결과 행 수가 이상하게 많으면 ON부터 확인하세요.

## 정리

- JOIN = 나눠진 테이블을 **키로 이어 붙여** 조회.
- **INNER(양쪽 다 있는 것)** · **LEFT(왼쪽 전부)** 가 대부분, 없는 것 찾기는 **LEFT + IS NULL**.
- LEFT + 집계는 **COUNT(오른쪽.id)**, 반복 쿼리(**N+1**)는 JOIN이나 IN으로 묶기.
