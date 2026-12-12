---
title: SQL 기초
description: 테이블 만들기부터 SELECT·INSERT·UPDATE·DELETE, WHERE·ORDER BY·LIMIT, 집계와 GROUP BY, 서브쿼리까지 SQL의 기본 문법을 예제로 정리해요.
updated: 2026-12-12
tags: [cs, 데이터베이스, sql]
---

## 무엇인가?

**SQL(Structured Query Language)** 은 관계형 데이터베이스에 **"무엇을 원하는지"** 말하는 언어예요. "어떻게 찾을지"는 DB가 알아서 정해요(선언형).

| 분류 | 명령어 | 하는 일 |
|---|---|---|
| **DDL** (정의) | `CREATE`, `ALTER`, `DROP` | 테이블 구조 |
| **DML** (조작) | `SELECT`, `INSERT`, `UPDATE`, `DELETE` | 데이터 |
| DCL (제어) | `GRANT`, `REVOKE` | 권한 |
| TCL (트랜잭션) | `COMMIT`, `ROLLBACK` | → [트랜잭션](../transaction-acid/) |

## 예제 테이블

```sql
CREATE TABLE users (
    id         INTEGER PRIMARY KEY,
    name       TEXT    NOT NULL,
    city       TEXT,
    created_at TEXT    NOT NULL
);

CREATE TABLE orders (
    id       INTEGER PRIMARY KEY,
    user_id  INTEGER NOT NULL REFERENCES users(id),
    amount   INTEGER NOT NULL CHECK (amount > 0),
    status   TEXT    NOT NULL DEFAULT 'paid'
);
```

> [!TIP]
> 아래 예제는 [SQLite 온라인 실행기](https://sqliteonline.com/)나 DB Browser for SQLite에 붙여 넣고 직접 돌려 보세요.

## INSERT: 넣기

```sql
INSERT INTO users (id, name, city, created_at) VALUES
  (1, '김가영', '서울', '2026-01-02'),
  (2, '이나래', '부산', '2026-02-11'),
  (3, '박다솜', '서울', '2026-03-20');

INSERT INTO orders (user_id, amount) VALUES (1, 12000), (1, 8000), (2, 30000);
```

## SELECT: 조회

```sql
SELECT name, city FROM users;                       -- 특정 열
SELECT * FROM users WHERE city = '서울';             -- 조건
SELECT * FROM users WHERE name LIKE '김%';           -- 김으로 시작
SELECT * FROM users WHERE city IN ('서울', '부산');
SELECT * FROM users WHERE city IS NULL;              -- NULL은 = 로 비교 불가!
SELECT * FROM orders ORDER BY amount DESC LIMIT 2;   -- 정렬 + 개수 제한
```

> [!WARNING]
> `NULL`은 "값이 없음"이라 `city = NULL`은 항상 거짓이에요. 반드시 **`IS NULL` / `IS NOT NULL`** 을 쓰세요.

### 실행 순서

작성 순서와 **실제 실행 순서**가 달라요. 이걸 알면 "왜 WHERE에서 별칭을 못 쓰지?"가 이해돼요.

```text
작성:  SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY → LIMIT
실행:  FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT
```

## UPDATE · DELETE: 고치기 · 지우기

```sql
UPDATE users SET city = '대구' WHERE id = 2;
DELETE FROM orders WHERE status = 'canceled';
```

> [!CAUTION]
> `WHERE` 없이 `UPDATE`·`DELETE`를 실행하면 **테이블 전체**가 바뀌거나 지워져요. 실행 전에 같은 조건으로 `SELECT`를 먼저 해서 대상을 확인하는 습관을 들이세요.

## 집계와 GROUP BY

```sql
SELECT COUNT(*), SUM(amount), AVG(amount), MAX(amount) FROM orders;

-- 사용자별 주문 합계
SELECT user_id, COUNT(*) AS cnt, SUM(amount) AS total
FROM orders
GROUP BY user_id;

-- 합계가 20000 이상인 사용자만 (그룹 조건은 HAVING)
SELECT user_id, SUM(amount) AS total
FROM orders
GROUP BY user_id
HAVING SUM(amount) >= 20000;
```

| | WHERE | HAVING |
|---|---|---|
| 거르는 대상 | **행** (그룹 만들기 전) | **그룹** (집계 후) |
| 집계 함수 | 사용 불가 | 사용 가능 |

## 서브쿼리

쿼리 안의 쿼리예요.

```sql
-- 평균보다 큰 주문
SELECT * FROM orders WHERE amount > (SELECT AVG(amount) FROM orders);

-- 주문한 적 있는 사용자
SELECT name FROM users WHERE id IN (SELECT user_id FROM orders);
```

여러 테이블을 합쳐서 보는 건 보통 **JOIN**이 더 읽기 쉽고 빨라요. → [JOIN](../join/)

## 앱 코드에서 SQL

```kotlin
// Room
@Query("SELECT * FROM memos WHERE title LIKE '%' || :keyword || '%' ORDER BY created_at DESC")
fun search(keyword: String): Flow<List<MemoEntity>>
```

> [!IMPORTANT]
> 사용자 입력을 SQL 문자열에 **직접 이어 붙이지 마세요.** `"... WHERE name = '" + input + "'"`는 **SQL 인젝션** 공격에 뚫려요. 위처럼 **파라미터(`:keyword`, `?`)** 로 넘기세요. → [웹 보안 기초](../../08-dev-basics/web-security/)

## 정리

- SQL = **원하는 결과를 선언**, DDL(구조) · DML(데이터).
- **SELECT … FROM … WHERE … GROUP BY … HAVING … ORDER BY … LIMIT**, 실행은 FROM부터.
- NULL은 **IS NULL**, UPDATE·DELETE는 **WHERE 확인**, 입력값은 **파라미터 바인딩**.
